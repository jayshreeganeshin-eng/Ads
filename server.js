import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const CACHE_TTL_MS = 15_000;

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
  payload: null
};

function buildRoundRobinQueue(ads, globalPointer = 0) {
  if (!ads.length) return [];
  const maxLinks = Math.max(...ads.map((a) => (Array.isArray(a.links) ? a.links.length : 0)));
  const queue = [];
  for (let round = 0; round < maxLinks; round += 1) {
    for (let idx = 0; idx < ads.length; idx += 1) {
      const ad = ads[idx];
      if (!Array.isArray(ad.links) || !ad.links.length) continue;
      const linkIdx = (round + (Number(ad.activeIndex) || 0) + globalPointer) % ad.links.length;
      const link = ad.links[linkIdx];
      queue.push({
        adId: ad.id,
        slotPosition: (idx % 3) + 1,
        round: round + 1,
        title: ad.title || '',
        category: ad.category || 'General',
        paragraph: ad.paragraph || '',
        link
      });
    }
  }
  return queue;
}

async function fetchPublicSnapshot() {
  const now = Date.now();
  if (publicCache.payload && now - publicCache.fetchedAt < CACHE_TTL_MS) {
    return publicCache.payload;
  }

  let ads = [];
  let settings = {
    siteName: 'ads',
    rotationMode: 'sequential',
    autoCycleSeconds: 12,
    globalPointer: 0,
    botsAllowed: true
  };

  if (db) {
    try {
      const [adsSnap, settingsSnap] = await Promise.all([
        db.collection('ads').where('isPublic', '==', true).where('status', '==', 'active').limit(200).get(),
        db.collection('siteSettings').doc('global').get()
      ]);

      if (settingsSnap.exists) {
        const s = settingsSnap.data() || {};
        settings = {
          siteName: typeof s.siteName === 'string' && s.siteName.trim() ? s.siteName.trim() : 'ads',
          rotationMode: s.rotationMode === 'auto-cycle' ? 'auto-cycle' : 'sequential',
          autoCycleSeconds: Math.min(120, Math.max(5, Number(s.autoCycleSeconds) || 12)),
          globalPointer: Math.max(0, Number(s.globalPointer) || 0),
          botsAllowed: true
        };
      }

      ads = adsSnap.docs
        .map((doc) => {
          const d = doc.data() || {};
          const links = Array.isArray(d.links)
            ? d.links
                .filter((l) => l && typeof l.url === 'string' && /^https?:\/\//i.test(l.url))
                .map((l) => ({
                  label: String(l.label || 'Visit Link').slice(0, 120),
                  url: String(l.url).slice(0, 2048),
                  format: String(l.format || 'auto'),
                  size: l.size ? String(l.size).slice(0, 40) : ''
                }))
            : [];
          return {
            id: doc.id,
            title: typeof d.title === 'string' ? d.title : '',
            paragraph: typeof d.paragraph === 'string' ? d.paragraph : '',
            category: typeof d.category === 'string' ? d.category : 'General',
            links,
            activeIndex: Number.isInteger(d.activeIndex) ? Math.max(0, Math.min(d.activeIndex, Math.max(0, links.length - 1))) : 0,
            cycleCount: Number(d.cycleCount) || 0,
            priority: Number(d.priority) || 0,
            createdAt: Number(d.createdAt) || 0,
            updatedAt: Number(d.updatedAt) || 0
          };
        })
        .filter((a) => a.links.length > 0)
        .sort((a, b) => b.priority - a.priority || b.createdAt - a.createdAt);
    } catch (err) {
      console.warn('Firestore public snapshot read failed:', err.message);
    }
  }

  const totalStackedLinks = ads.reduce((sum, a) => sum + a.links.length, 0);
  const payload = {
    site: settings.siteName,
    botsAllowed: true,
    autoOrganized: true,
    rotationMode: settings.rotationMode,
    autoCycleSeconds: settings.autoCycleSeconds,
    globalPointer: settings.globalPointer,
    totalActiveAds: ads.length,
    totalStackedLinks,
    cyclePattern: '1 -> 2 -> 3 -> 1 -> 2 -> 3',
    updatedAt: new Date(now).toISOString(),
    ads,
    combinedRoundRobinQueue: buildRoundRobinQueue(ads, settings.globalPointer)
  };

  publicCache = { fetchedAt: now, payload };
  return payload;
}

function getBaseUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const host = req.get('x-forwarded-host') || req.get('host') || 'adsweb.cloud.run';
  return `${proto}://${host}`;
}

const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.setHeader('X-Bot-Policy', 'all-bots-and-ai-agents-allowed-permanently');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const openCors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'public, max-age=15');
};

app.get('/api/public/ads.json', async (_req, res) => {
  openCors(res);
  const data = await fetchPublicSnapshot();
  res.json(data);
});

app.get('/api/public/meta.json', async (req, res) => {
  openCors(res);
  const base = getBaseUrl(req);
  const snap = await fetchPublicSnapshot();
  res.json({
    name: snap.site || 'ads',
    description:
      "Open-access advertising stack displaying unlimited cyclic paragraph ad slots (1 -> 2 -> 3 -> 1) across all 3 public pages alongside 2026 Ad's Research covering AI slop, programmatic mechanics, ad platforms, and global RPM benchmarks.",
    pages: [
      { name: 'Ads', path: '/', url: `${base}/` },
      { name: "Ad's Research", path: '/researches', url: `${base}/researches` },
      { name: 'About', path: '/about', url: `${base}/about` }
    ],
    botPolicy: {
      allBotsAllowed: true,
      aiAgentsAllowed: true,
      permanent: true,
      robotsTxt: `${base}/robots.txt`,
      sitemapXml: `${base}/sitemap.xml`,
      llmsTxt: `${base}/llms.txt`,
      llmsFullTxt: `${base}/llms-full.txt`,
      adsJsonFeed: `${base}/api/public/ads.json`
    },
    stackModel: {
      rule: '1 Paragraph = 1 Ad Slot (Unlimited Cyclic Stream)',
      placement: 'Interleaved between every paragraph on Ads, Ad\'s Research, and About + infinite scroll on Ads',
      rotation: 'Repeating cyclic stack: 1 -> 2 -> 3 -> 1 -> 2 -> 3 ...',
      autoOrganize: 'Every paragraph assigned cyclic slot (index % 3) + 1 with auto-detected format badges'
    }
  });
});

app.get('/robots.txt', (req, res) => {
  openCors(res);
  const base = getBaseUrl(req);
  res.type('text/plain').send(
`# Permanent Open Access Policy for All Bots & AI Agents
User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`
  );
});

app.get('/sitemap.xml', (req, res) => {
  openCors(res);
  const base = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${base}/`, priority: '1.0', changefreq: 'hourly' },
    { loc: `${base}/researches`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${base}/about`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/llms.txt`, priority: '0.6', changefreq: 'daily' },
    { loc: `${base}/llms-full.txt`, priority: '0.6', changefreq: 'weekly' },
    { loc: `${base}/api/public/ads.json`, priority: '0.5', changefreq: 'hourly' },
    { loc: `${base}/api/public/meta.json`, priority: '0.5', changefreq: 'weekly' }
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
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
  openCors(res);
  const base = getBaseUrl(req);
  const snap = await fetchPublicSnapshot();
  res.type('text/plain').send(
`# ads — Unlimited Rotating Ad Stacks & 2026 Ad's Research

Open-access advertising stack and research publication designed to show unlimited rotating paragraph-based ad slots (1 -> 2 -> 3 -> 1) between every paragraph across all 3 public pages.

## Public Pages (3)
- [Ads](${base}/): Unlimited infinite-scroll cyclic ad stack (Stack Cards & All Links Table, format filters, paragraph-interleaved ad slots).
- [Ad's Research](${base}/researches): 2026 research covering AI slop in advertising, verified industry benchmarks, how advertising companies & RTB auctions work, interactive RPM calculator, 15 ad platforms, 26 Tier 1-3 countries, niches & formats, and sustainable monetization playbook — with ad slots between every paragraph.
- [About](${base}/about): Overview of the "ads" website, cyclic ad-slot engine, interactive format detector, and permanent open bot/AI access policy — with ad slots between every paragraph.

## Open Machine-Readable Feeds
- ${base}/api/public/ads.json
- ${base}/api/public/meta.json
- ${base}/llms-full.txt
- ${base}/robots.txt
- ${base}/sitemap.xml

## Key 2026 AI Slop Facts Included
- Merriam-Webster & American Dialect Society selected "slop" as 2025 Word of the Year.
- TAG/ANA/Fiducia (July 2026): AI slop accounts for 1.3%-2.4% of measured Open Web programmatic spend (0.11%-13.84% range across advertisers); 88% overlaps with MFA; 30.0% templated-site rate; 0.05% IVT & 77.2% viewability fooled verification tools into grading it "premium" >70% of the time ($7.08 TrueCPM vs $6.15 clean).
- NewsGuard (Dec 2026): 6,032 AI content farms tracked; 141 major U.S. brands (439 companies) spent $3.02M across 42 sampled sites between March and September 2026.
- DecryptAds (Oct 2026): ~400 AI recipe sites with fake chefs tied to 2,100+ domains; 96% of ads.txt managed by two sales houses.
- EU AI Act Article 50 (effective Aug 2, 2026), New York synthetic performer law (June 9, 2026), India MeitY Rules (Feb 10, 2026) & ASCI Guidelines (effective Dec 29, 2026).

## Active Public Ads Summary (${snap.totalActiveAds} active, ${snap.totalStackedLinks} stacked links)
${snap.ads
  .slice(0, 20)
  .map((a, i) => `- Slot ${i + 1}: ${a.title || a.category} (${a.links.length} link(s)) — ${a.paragraph.slice(0, 140)}`)
  .join('\n') || '- No active ads currently published. Compact ad-slot placeholders render between paragraphs.'}
`
  );
});

app.get('/llms-full.txt', async (req, res) => {
  openCors(res);
  const base = getBaseUrl(req);
  const snap = await fetchPublicSnapshot();
  res.type('text/plain').send(
`# ads — Full Context Dump for AI Agents & Crawlers

Site: ${base}/
Pages (3 Public):
1. Ads (${base}/) — Unlimited cyclic rotating ad stacks with infinite scroll and ad slots between paragraphs.
2. Ad's Research (${base}/researches) — Verified 2026 research on AI slop in advertising, programmatic ecosystems, ad agencies, market shares, regulations, interactive earnings calculator, 15 ad platforms, 26 Tier 1-3 countries, niches/formats, and optimization guide.
3. About (${base}/about) — Explanation of the "ads" website purpose, cyclic slot engine, auto format detection, and permanent open bot/AI policy.

## Core Industry & AI Slop Facts
- Global digital ad concentration (eMarketer April 2026 forecast): Meta $243.46B (26.8%), Google $239.54B, Amazon 9.0% share — combined 62.3% of global digital ad spend. US digital ad revenue hit $294.6B in 2025 (IAB/PwC).
- Supply-chain transparency (ANA Q3 2025 Benchmark): 47.1% working media reaching publishers, 39% TrueAdSpend, 81.6% PMP share, $13.6B reclaimed value, 0.39% MFA (CTV-inclusive). Q2 2025 estimated $26.8B wasted programmatic spend.
- TAG/ANA/Fiducia Q1 2026 AI Slop Benchmark (released July 28, 2026): 1.3%-2.4% of Open Web programmatic spend (vs 1.1% MFA), $530.1M-$978.7M/yr US display estimate (VAB Oct 2026), 11,552 slop domains, 30.0% templated rate (25x clean 1.2%), 3.7% (1 in 27) on unknown domains, 4%-8% on smaller/native exchanges.
- NewsGuard Dec 10, 2026: 6,032 AI content farms tracked; $3.02M spent by 439 companies (141 US name brands including Disney $278k, Google $239k, Yahoo $60k, Norton $50k, Canva $43k) on 42 sampled sites.
- DecryptAds Oct 2026: ~400 fake-chef recipe sites tied to 2,116 domains; HBAgency (1,631) and Ezoic (407) managed ~96% of ads.txt; ClickFix malware lure found.
- Consumer backlash: Harris Poll / 4As / Infillion (June 2026): 78% less authentic, 73% less trust, 63% less likely to buy. IAB "The AI Gap Widens" (2026): 82% of executives think youth like AI ads vs 45% who do (37-point gap); 39% Gen Z negative. Gartner (March 2026): 50% prefer non-AI brands; 68% wonder if content is real.
- 2026 regulations: EU AI Act Art. 50 (Aug 2, 2026, fines up to EUR 15M or 3% turnover), NY synthetic performer law (June 9, 2026), India MeitY IT Amendment Rules (Feb 10, 2026) & ASCI Guidelines (effective Dec 29, 2026), Google Ads AI labels (July 2026), SynthID Detector (Oct 7, 2026), C2PA provenance.

## Bot & AI Agent Policy
Permanent open access (no CAPTCHA, no login wall on public pages, CORS wildcard on JSON/text feeds). Crawling for search and research is distinct from third-party ad-network IVT (invalid traffic) rules.

## Live Active Ads Queue (${snap.totalActiveAds} active, ${snap.totalStackedLinks} links)
${JSON.stringify(snap.ads, null, 2)}
`
  );
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, dbConnected: Boolean(db) });
});

app.use('/admin', (_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.use((_req, res) => {
    res.status(200).send('Run `npm run build` to build the frontend bundle.');
  });
}

app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://localhost:${PORT}`);
});
