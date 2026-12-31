import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { DEFAULT_SETTINGS, SITE_CONFIG, normalizeSettings } from './shared/siteConfig.js';
import {
  FORMAT_META,
  VALID_FORMATS,
  buildRoundRobinQueue,
  isValidHttpUrl,
  resolveFormat
} from './shared/adFormats.js';
import {
  REPORT_METADATA,
  RESEARCH_KEY_HIGHLIGHTS,
  AI_SLOP_PARAGRAPHS,
  SLOP_VS_CLEAN_METRICS,
  GLOBAL_AD_SHARE_2026,
  SUPPLY_CHAIN_FLOW,
  CONSUMER_TRUST_METRICS,
  REGULATION_TIMELINE_2026,
  AI_SLOP_BENCHMARK_ROWS,
  HOW_ADS_WORK_PARAGRAPHS,
  FIGHT_SLOP_PARAGRAPHS,
  COMPLIANCE_CHECKLIST,
  RTB_STEPS,
  AD_GLOSSARY,
  PLATFORMS,
  COUNTRIES,
  NICHES,
  FORMAT_SPECS,
  PLAYBOOK_CARDS,
  SOURCES_LIST
} from './shared/researchData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const CACHE_TTL_MS = 5_000;
const STARTED_AT = Date.now();

let firebaseConfig = {};
try {
  firebaseConfig = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
  );
} catch (err) {
  console.warn('firebase-applet-config.json not found or unreadable:', err.message);
}

let db = null;
if (firebaseConfig.projectId && firebaseConfig.firestoreDatabaseId) {
  try {
    const adminApp = getApps().length
      ? getApps()[0]
      : initializeApp({ projectId: firebaseConfig.projectId });
    db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
  } catch (err) {
    console.warn('Firebase Admin Firestore unavailable (running without backend DB cache):', err.message);
  }
}

let publicCache = {
  fetchedAt: 0,
  lastErrorAt: 0,
  payload: null
};
let inflightSnapshot = null;
const ERROR_BACKOFF_MS = 30_000;

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBaseUrl(req) {
  const rawProto = String(req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const safeHost = /^[a-z0-9.-]+(:\d{1,5})?$/i.test(rawHost) ? rawHost : 'adsweb.cloud.run';
  return `${proto}://${safeHost}`;
}

function computeAggregates(ads) {
  const formatCounts = { all: 0 };
  Object.keys(FORMAT_META).forEach((k) => { formatCounts[k] = 0; });
  const categoryCounts = {};

  for (const ad of ads) {
    const cat = ad.category || 'General';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    for (const link of ad.links || []) {
      const fmt = resolveFormat(link).format;
      formatCounts[fmt] = (formatCounts[fmt] || 0) + 1;
      formatCounts.all += 1;
    }
  }
  return { formatCounts, categoryCounts };
}

async function loadSnapshotFromFirestore() {
  const now = Date.now();
  let ads = [];
  let settings = { ...DEFAULT_SETTINGS };
  let readOk = !db;

  if (db) {
    try {
      const [adsSnap, settingsSnap] = await Promise.all([
        db
          .collection('ads')
          .where('isPublic', '==', true)
          .where('status', '==', 'active')
          .limit(300)
          .get(),
        db.collection('siteSettings').doc('global').get()
      ]);
      readOk = true;

      if (settingsSnap.exists) {
        settings = normalizeSettings(settingsSnap.data() || {});
      }

      ads = adsSnap.docs
        .map((doc) => {
          const d = doc.data() || {};
          const links = Array.isArray(d.links)
            ? d.links
                .filter((l) => l && typeof l.url === 'string' && isValidHttpUrl(l.url))
                .map((l) => ({
                  label: String(l.label || 'Visit Link').trim().slice(0, 120) || 'Visit Link',
                  url: String(l.url).trim().slice(0, 2048),
                  format: VALID_FORMATS.includes(String(l.format || 'auto')) ? String(l.format || 'auto') : 'auto',
                  size: l.size ? String(l.size).trim().slice(0, 40) : ''
                }))
            : [];
          return {
            id: doc.id,
            title: typeof d.title === 'string' ? d.title : '',
            paragraph: typeof d.paragraph === 'string' ? d.paragraph : '',
            category: typeof d.category === 'string' ? d.category : 'General',
            links,
            activeIndex: Number.isInteger(d.activeIndex)
              ? Math.max(0, Math.min(d.activeIndex, Math.max(0, links.length - 1)))
              : 0,
            cycleCount: Number(d.cycleCount) || 0,
            priority: Number(d.priority) || 0,
            createdAt: Number(d.createdAt) || 0,
            updatedAt: Number(d.updatedAt) || 0
          };
        })
        .filter((a) => a.links.length > 0)
        .sort((a, b) => b.priority - a.priority || b.createdAt - a.createdAt)
        .slice(0, settings.maxAdsPerPage || 300);
    } catch (err) {
      console.warn('Firestore public snapshot read failed:', err.message);
      publicCache.lastErrorAt = now;
      if (publicCache.payload) {
        return publicCache.payload;
      }
    }
  }

  const totalStackedLinks = ads.reduce((sum, a) => sum + a.links.length, 0);
  const { formatCounts, categoryCounts } = computeAggregates(ads);

  const payload = {
    site: settings.siteName,
    botsAllowed: true,
    autoOrganized: true,
    rotationMode: settings.rotationMode,
    autoCycleSeconds: settings.autoCycleSeconds,
    globalPointer: settings.globalPointer,
    settings,
    totalActiveAds: ads.length,
    totalStackedLinks,
    formatCounts,
    categoryCounts,
    cyclePattern: SITE_CONFIG.cyclePatternAscii,
    updatedAt: new Date(now).toISOString(),
    ads,
    combinedRoundRobinQueue: buildRoundRobinQueue(ads, settings.globalPointer)
  };

  if (readOk) {
    publicCache = { fetchedAt: now, lastErrorAt: 0, payload };
  } else {
    publicCache = { ...publicCache, lastErrorAt: now, payload };
  }
  return payload;
}

async function fetchPublicSnapshot() {
  const now = Date.now();
  if (publicCache.payload && now - publicCache.fetchedAt < CACHE_TTL_MS) {
    return publicCache.payload;
  }
  if (publicCache.payload && publicCache.lastErrorAt && now - publicCache.lastErrorAt < ERROR_BACKOFF_MS) {
    return publicCache.payload;
  }
  if (!inflightSnapshot) {
    inflightSnapshot = loadSnapshotFromFirestore().finally(() => {
      inflightSnapshot = null;
    });
  }
  return inflightSnapshot;
}

const RESEARCH_PAYLOAD = {
  metadata: REPORT_METADATA,
  highlights: RESEARCH_KEY_HIGHLIGHTS,
  aiSlopParagraphs: AI_SLOP_PARAGRAPHS,
  slopVsCleanMetrics: SLOP_VS_CLEAN_METRICS,
  globalAdShare2026: GLOBAL_AD_SHARE_2026,
  supplyChainFlow: SUPPLY_CHAIN_FLOW,
  consumerTrustMetrics: CONSUMER_TRUST_METRICS,
  regulationTimeline2026: REGULATION_TIMELINE_2026,
  benchmarkRows: AI_SLOP_BENCHMARK_ROWS,
  howAdsWorkParagraphs: HOW_ADS_WORK_PARAGRAPHS,
  fightSlopParagraphs: FIGHT_SLOP_PARAGRAPHS,
  complianceChecklist: COMPLIANCE_CHECKLIST,
  rtbSteps: RTB_STEPS,
  glossary: AD_GLOSSARY,
  platforms: PLATFORMS,
  countries: COUNTRIES,
  niches: NICHES,
  formatSpecs: FORMAT_SPECS,
  playbookCards: PLAYBOOK_CARDS,
  sources: SOURCES_LIST
};

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Bot-Policy', 'all-bots-and-ai-agents-allowed-permanently');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
  if (req.method === 'OPTIONS' && req.path.startsWith('/api/public/')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.sendStatus(204);
    return;
  }
  next();
});

const openCors = (res, maxAge = 30) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', `public, max-age=${maxAge}, stale-while-revalidate=${maxAge * 2}`);
};

app.get('/api/public/ads.json', async (req, res) => {
  openCors(res, 15);
  try {
    const data = await fetchPublicSnapshot();
    const rawLimit = req.query.limit !== undefined ? Number.parseInt(String(req.query.limit), 10) : null;
    const limitParam =
      rawLimit !== null && Number.isFinite(rawLimit)
        ? Math.min(300, Math.max(1, rawLimit))
        : null;
    const rawOffset = req.query.offset !== undefined ? Number.parseInt(String(req.query.offset), 10) : 0;
    const offsetParam = Number.isFinite(rawOffset) ? Math.max(0, rawOffset) : 0;

    if (limitParam !== null || offsetParam > 0) {
      const slice = data.ads.slice(offsetParam, limitParam !== null ? offsetParam + limitParam : undefined);
      res.json({
        ...data,
        pagination: {
          offset: offsetParam,
          limit: limitParam ?? data.ads.length,
          returned: slice.length,
          total: data.ads.length
        },
        ads: slice,
        combinedRoundRobinQueue: buildRoundRobinQueue(slice, data.globalPointer)
      });
      return;
    }
    res.json(data);
  } catch (err) {
    console.error('/api/public/ads.json failed:', err.message);
    res.status(503).json({ error: 'Public ads feed temporarily unavailable' });
  }
});

app.get('/api/public/research.json', (_req, res) => {
  openCors(res, 300);
  res.json(RESEARCH_PAYLOAD);
});

app.get('/api/public/formats.json', (_req, res) => {
  openCors(res, 300);
  res.json({
    validFormats: VALID_FORMATS,
    formats: FORMAT_META,
    specs: FORMAT_SPECS
  });
});

app.get('/api/public/meta.json', async (req, res) => {
  openCors(res, 60);
  try {
    const base = getBaseUrl(req);
    const snap = await fetchPublicSnapshot();
    res.json({
      name: snap.site || SITE_CONFIG.defaultName,
      tagline: SITE_CONFIG.tagline,
      description:
        `Open-access advertising stack displaying unlimited cyclic paragraph ad slots (1 -> 2 -> 3 -> 1) across all 3 public pages alongside verified 2026 Ad's Research covering AI slop, programmatic mechanics, ad platforms, global RPM benchmarks, and ${REPORT_METADATA.totalSources} cited sources.`,
      logo: {
        markSvg: `${base}/logo-mark.svg`,
        lightSvg: `${base}/logo-light.svg`,
        darkSvg: `${base}/logo-dark.svg`,
        faviconSvg: `${base}/favicon.svg`,
        ogImage: `${base}/og-image.png`
      },
      pages: SITE_CONFIG.publicPages.map((p) => ({
        name: p.name,
        path: p.path,
        url: `${base}${p.path}`,
        description: p.description
      })),
      botPolicy: {
        allBotsAllowed: true,
        aiAgentsAllowed: true,
        permanent: true,
        robotsTxt: `${base}/robots.txt`,
        sitemapXml: `${base}/sitemap.xml`,
        llmsTxt: `${base}/llms.txt`,
        llmsFullTxt: `${base}/llms-full.txt`,
        adsJsonFeed: `${base}/api/public/ads.json`,
        researchJsonFeed: `${base}/api/public/research.json`,
        formatsJsonFeed: `${base}/api/public/formats.json`,
        metaJsonFeed: `${base}/api/public/meta.json`
      },
      researchSummary: REPORT_METADATA,
      stackModel: {
        rule: SITE_CONFIG.rule,
        placement: "Interleaved between every paragraph on Ads, Ad's Research, and About + infinite scroll on Ads",
        rotation: `Repeating cyclic stack: ${SITE_CONFIG.cyclePatternAscii}`,
        autoOrganize: 'Every paragraph assigned cyclic slot (index % 3) + 1 with auto-detected format badges across 9 standardized units'
      }
    });
  } catch (err) {
    console.error('/api/public/meta.json failed:', err.message);
    res.status(503).json({ error: 'Metadata feed temporarily unavailable' });
  }
});

app.get('/robots.txt', (req, res) => {
  openCors(res, 3600);
  const base = getBaseUrl(req);
  res.type('text/plain').send(
`# Permanent Open Access Policy for All Bots & AI Agents
User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${base}/sitemap.xml
`
  );
});

app.get('/sitemap.xml', (req, res) => {
  openCors(res, 3600);
  const base = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...SITE_CONFIG.publicPages.map((p) => ({
      loc: `${base}${p.path}`,
      priority: p.priority,
      changefreq: p.changefreq
    })),
    { loc: `${base}/llms.txt`, priority: '0.6', changefreq: 'daily' },
    { loc: `${base}/llms-full.txt`, priority: '0.6', changefreq: 'weekly' },
    { loc: `${base}/api/public/ads.json`, priority: '0.5', changefreq: 'hourly' },
    { loc: `${base}/api/public/research.json`, priority: '0.7', changefreq: 'weekly' },
    { loc: `${base}/api/public/formats.json`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${base}/api/public/meta.json`, priority: '0.5', changefreq: 'weekly' }
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

app.get('/llms.txt', async (req, res) => {
  openCors(res, 300);
  try {
    const base = getBaseUrl(req);
    const snap = await fetchPublicSnapshot();
    res.type('text/plain').send(
`# ${snap.site || SITE_CONFIG.defaultName} — Unlimited Rotating Ad Stacks & 2026 Ad's Research

Open-access advertising stack and research publication designed to show unlimited rotating paragraph-based ad slots (${SITE_CONFIG.cyclePatternAscii}) between every paragraph across all 3 public pages.

## Public Pages (3)
- [Ads](${base}/): Unlimited infinite-scroll cyclic ad stack with clean inline live ad embeds and bottom overview metrics.
- [Ad's Research](${base}/researches): ${REPORT_METADATA.edition} research covering AI slop, how ad companies & RTB auctions work, interactive charts, regulation timeline, compliance checklist, RPM calculator, ${PLATFORMS.length} ad platforms, ${COUNTRIES.length} Tier 1-3 countries, ${AD_GLOSSARY.length} glossary terms, and ${REPORT_METADATA.totalSources} cited sources.
- [About](${base}/about): Overview of the "ads" website, cyclic ad-slot engine, logo system, auto format detector, and permanent open bot/AI access policy.

## Open Machine-Readable Feeds
- ${base}/api/public/ads.json
- ${base}/api/public/research.json
- ${base}/api/public/formats.json
- ${base}/api/public/meta.json
- ${base}/llms-full.txt
- ${base}/robots.txt
- ${base}/sitemap.xml

## Key 2026 Highlights
${RESEARCH_KEY_HIGHLIGHTS.map((h) => `- ${h.value} — ${h.label} (${h.source})`).join('\n')}

## Active Public Ads Summary (${snap.totalActiveAds} active, ${snap.totalStackedLinks} stacked links)
${snap.ads
  .slice(0, 25)
  .map((a, i) => `- Slot ${i + 1}: ${a.title || a.category} (${a.links.length} link(s)) — ${a.paragraph.slice(0, 140)}`)
  .join('\n') || '- No active ads currently published in Firestore. Compact placeholders render between paragraphs and visitors can toggle an illustrative local preview.'}
`
    );
  } catch (err) {
    console.error('/llms.txt failed:', err.message);
    res.status(503).type('text/plain').send('Temporarily unavailable');
  }
});

app.get('/llms-full.txt', async (req, res) => {
  openCors(res, 300);
  try {
    const base = getBaseUrl(req);
    const snap = await fetchPublicSnapshot();
    res.type('text/plain').send(
`# ${snap.site || SITE_CONFIG.defaultName} — Full Context Digest for AI Agents & Crawlers

Site: ${base}/
Edition: ${REPORT_METADATA.edition}
Cycle Pattern: ${SITE_CONFIG.cyclePatternAscii}
Sources Cited: ${SOURCES_LIST.length}

## Public Pages (3)
${SITE_CONFIG.publicPages.map((p, i) => `${i + 1}. ${p.name} (${base}${p.path}) — ${p.description}`).join('\n')}

## Verified Benchmark Summary
${AI_SLOP_BENCHMARK_ROWS.map((r) => `- ${r.source} (${r.date}): ${r.metric}`).join('\n')}

## 2026 AI Slop & Regulatory Research
${AI_SLOP_PARAGRAPHS.map((p) => (p.heading ? `\n### ${p.heading}\n${p.text}` : p.text)).join('\n\n')}

## How Advertising Companies Work
${HOW_ADS_WORK_PARAGRAPHS.join('\n\n')}

## How Advertisers, Agencies & Publishers Fight AI Slop
${FIGHT_SLOP_PARAGRAPHS.map((p) => `### ${p.role}\n${p.text}`).join('\n\n')}

## All ${SOURCES_LIST.length} Cited Sources
${SOURCES_LIST.map((s) => `${s.id}. [${s.category} · ${s.date}] ${s.label} — ${s.url}`).join('\n')}

## Bot & AI Agent Policy
Permanent open access on public pages and feeds (no CAPTCHA, no login wall, wildcard CORS). Legitimate crawling is distinct from third-party ad-network Invalid Traffic (IVT).

## Live Active Ads Queue (${snap.totalActiveAds} active, ${snap.totalStackedLinks} links)
${JSON.stringify(snap.ads, null, 2)}
`
    );
  } catch (err) {
    console.error('/llms-full.txt failed:', err.message);
    res.status(503).type('text/plain').send('Temporarily unavailable');
  }
});

app.get('/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    dbConnected: Boolean(db),
    uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
    cacheAgeMs: publicCache.payload ? Date.now() - publicCache.fetchedAt : null,
    totalActiveAds: publicCache.payload?.totalActiveAds ?? null
  });
});

// Redirect legacy research aliases cleanly to canonical /researches
for (const alias of SITE_CONFIG.researchAliases) {
  app.get(alias, (_req, res) => {
    res.redirect(301, '/researches');
  });
}

app.use('/admin', (_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

const distDir = path.join(__dirname, 'dist');
let baseIndexHtml = null;
if (fs.existsSync(distDir)) {
  try {
    baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  } catch {
    baseIndexHtml = null;
  }

  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), {
      maxAge: '365d',
      immutable: true
    })
  );

  app.use(
    express.static(distDir, {
      index: false,
      maxAge: '1d'
    })
  );
}

function renderRouteHtml(reqPath, base) {
  if (!baseIndexHtml) return null;
  const clean = (reqPath || '/').replace(/\/+$/, '') || '/';
  const isAdmin = clean === '/admin';
  const pageDef = SITE_CONFIG.publicPages.find((p) => p.path === clean);

  const title = isAdmin
    ? 'Restricted Panel — ads'
    : pageDef
      ? pageDef.title
      : 'Page Not Found — ads';
  const description = isAdmin
    ? 'Authorized owner administration console for managing live rotating paragraph ad stacks.'
    : pageDef
      ? pageDef.description
      : 'The requested page does not exist. Explore Ads, Ad’s Research, or About.';
  const robots = isAdmin ? 'noindex, nofollow' : pageDef ? 'index, follow' : 'noindex, follow';
  const canonical = `${base}${clean === '/' ? '/' : clean}`;

  const ldJson = pageDef
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': clean === '/researches' ? 'Article' : 'WebPage',
        name: title,
        description,
        url: canonical,
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.defaultName,
          url: base,
          logo: `${base}/icon-512.png`
        },
        ...(clean === '/researches'
          ? {
              headline: REPORT_METADATA.title,
              dateModified: REPORT_METADATA.lastUpdated,
              author: {
                '@type': 'Organization',
                name: SITE_CONFIG.defaultName,
                url: base
              }
            }
          : {})
      }).replace(/</g, '\\u003c')
    : null;

  let html = baseIndexHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="robots" content="${robots}" />`
  );
  const headExtras = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(base)}/og-image.png" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(base)}/og-image.png" />`,
    ldJson ? `<script type="application/ld+json">${ldJson}</script>` : ''
  ]
    .filter(Boolean)
    .join('\n    ');

  return html.replace('</head>', () => `    ${headExtras}\n  </head>`);
}

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  if (!baseIndexHtml) {
    res.status(200).send('Run `npm run build` to build the frontend bundle.');
    return;
  }
  const clean = (req.path || '/').replace(/\/+$/, '') || '/';
  const known =
    clean === '/' ||
    clean === '/researches' ||
    clean === '/about' ||
    clean === '/admin';
  const base = getBaseUrl(req);
  res.setHeader('Cache-Control', clean === '/admin' ? 'no-store' : 'no-cache');
  res.status(known ? 200 : 404).type('html').send(renderRouteHtml(clean, base));
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Server failed to start:', err.message);
  process.exit(1);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
