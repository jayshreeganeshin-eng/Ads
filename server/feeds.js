import { SITE_CONFIG } from '../shared/siteConfig.js';
import { BLOG_METADATA, BUILTIN_BLOG_POSTS } from '../shared/blogData.js';
import {
  AD_COMPANIES,
  COMPANIES_METADATA,
  COMPANIES_PROGRESSION_STEPS,
  COMPANIES_SOURCES,
  COMPANY_PROFIT_LEADERBOARD,
  DIFFICULTY_TIERS,
  EARNINGS_PROFIT_LADDER,
  EASY_TO_HIGH_PROFIT_PARAGRAPHS
} from '../shared/companiesData.js';
import {
  ABOUT_PARAGRAPHS,
  AD_COST_BENCHMARKS_2026,
  AD_GLOSSARY,
  AI_SLOP_BENCHMARK_ROWS,
  AI_SLOP_PARAGRAPHS,
  BEGINNER_FAQ,
  BEGINNER_GUIDE_CARDS,
  BOT_TRAFFIC_TREND,
  BRAND_SYSTEM,
  COMPLIANCE_CHECKLIST,
  CONSUMER_TRUST_METRICS,
  COUNTRIES,
  FIGHT_SLOP_PARAGRAPHS,
  FORMAT_SPECS,
  GLOBAL_AD_SHARE_2026,
  GLOBAL_CHANNELS_2026_2027,
  HOW_ADS_WORK_PARAGRAPHS,
  INDIA_AD_SNAPSHOT,
  NICHES,
  PLATFORMS,
  PLAYBOOK_CARDS,
  PRICING_MODELS_EXPLAINED,
  PRIVACY_ADBLOCK_BOTS_2026,
  REGULATION_TIMELINE_2026,
  REPORT_METADATA,
  RESEARCH_KEY_HIGHLIGHTS,
  RTB_STEPS,
  SLOP_VS_CLEAN_METRICS,
  SOURCES_LIST,
  SUPPLY_CHAIN_FLOW,
  WORKED_EXAMPLES
} from '../shared/researchData.js';

export const COMPANIES_PAYLOAD = {
  metadata: COMPANIES_METADATA,
  tiers: DIFFICULTY_TIERS,
  progressionSteps: COMPANIES_PROGRESSION_STEPS,
  earningsProfitLadder: EARNINGS_PROFIT_LADDER,
  easyToHighProfitParagraphs: EASY_TO_HIGH_PROFIT_PARAGRAPHS,
  profitLeaderboard: COMPANY_PROFIT_LEADERBOARD,
  companies: AD_COMPANIES,
  sources: COMPANIES_SOURCES
};

export const RESEARCH_PAYLOAD = {
  metadata: REPORT_METADATA,
  highlights: RESEARCH_KEY_HIGHLIGHTS,
  beginnerGuideCards: BEGINNER_GUIDE_CARDS,
  pricingModelsExplained: PRICING_MODELS_EXPLAINED,
  workedExamples: WORKED_EXAMPLES,
  globalChannels2026_2027: GLOBAL_CHANNELS_2026_2027,
  indiaAdSnapshot: INDIA_AD_SNAPSHOT,
  adCostBenchmarks2026: AD_COST_BENCHMARKS_2026,
  botTrafficTrend: BOT_TRAFFIC_TREND,
  privacyAdblockBots2026: PRIVACY_ADBLOCK_BOTS_2026,
  faq: BEGINNER_FAQ,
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
  aboutParagraphs: ABOUT_PARAGRAPHS,
  brandSystem: BRAND_SYSTEM,
  sources: SOURCES_LIST
};

export function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getBaseUrl(req) {
  const rawProto = String(req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const safeHost = /^([a-z0-9.-]+|\[[a-f0-9:]+\])(:\d{1,5})?$/i.test(rawHost) ? rawHost : 'adsweb.cloud.run';
  return `${proto}://${safeHost}`;
}

export function buildMetaPayload(base, snap) {
  const posts = snap.blogPosts || BUILTIN_BLOG_POSTS;
  const syndicationDomain = snap.settings?.blogSyndicationDomain || BLOG_METADATA.brandName;
  return {
    name: snap.site || SITE_CONFIG.defaultName,
    tagline: SITE_CONFIG.tagline,
    description:
      `Open-access advertising stack displaying unlimited cyclic paragraph ad slots (1 -> 2 -> 3 -> 1) across all 5 public pages alongside Ad's Research (${SOURCES_LIST.length} cited sources), Ad's Companies (${AD_COMPANIES.length} platforms from Easy to High/Enterprise), and Blog (${posts.length} articles syndicated for ${syndicationDomain}).`,
    logo: {
      markSvg: `${base}/logo-mark.svg`,
      lightSvg: `${base}/logo-light.svg`,
      darkSvg: `${base}/logo-dark.svg`,
      faviconSvg: `${base}/favicon.svg`,
      ogImage: `${base}/og-image.png`
    },
    brandSystem: BRAND_SYSTEM,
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
      rssXml: `${base}/rss.xml`,
      bloggerExportXml: `${base}/api/public/blogger-export.xml`,
      llmsTxt: `${base}/llms.txt`,
      llmsFullTxt: `${base}/llms-full.txt`,
      adsJsonFeed: `${base}/api/public/ads.json`,
      blogJsonFeed: `${base}/api/public/blog.json`,
      researchJsonFeed: `${base}/api/public/research.json`,
      companiesJsonFeed: `${base}/api/public/companies.json`,
      formatsJsonFeed: `${base}/api/public/formats.json`,
      metaJsonFeed: `${base}/api/public/meta.json`
    },
    researchSummary: REPORT_METADATA,
    companiesSummary: COMPANIES_METADATA,
    blogSummary: {
      edition: BLOG_METADATA.edition,
      syndicationDomain,
      totalPublishedPosts: posts.length,
      rssUrl: `${base}/rss.xml`,
      bloggerExportUrl: `${base}/api/public/blogger-export.xml`
    },
    stackModel: {
      rule: SITE_CONFIG.rule,
      placement: "Interleaved between every paragraph on Ads, Ad's Research, Ad's Companies, Blog, and About + infinite scroll on Ads",
      rotation: `Repeating cyclic stack: ${SITE_CONFIG.cyclePatternAscii}`,
      autoOrganize: 'Every paragraph assigned cyclic slot (index % 3) + 1 with auto-detected format badges across 9 standardized units',
      supportedQueryFilters: ['category', 'format', 'q', 'limit', 'offset']
    }
  };
}

export function buildRobotsTxt(base) {
  return `# Permanent Open Access Policy for All Bots & AI Agents
User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${base}/sitemap.xml
`;
}

export function buildSitemapXml(base, snap = null) {
  const today = new Date().toISOString().slice(0, 10);
  const researchDate = REPORT_METADATA.lastUpdated || today;
  const companiesDate = COMPANIES_METADATA.lastUpdated || today;
  const blogDate = BLOG_METADATA.lastUpdated || today;
  const posts = snap?.blogPosts || BUILTIN_BLOG_POSTS;
  const pageDate = (path) => {
    if (path === '/researches') return researchDate;
    if (path === '/companies') return companiesDate;
    if (path === '/blog') return blogDate;
    return today;
  };
  const urls = [
    ...SITE_CONFIG.publicPages.map((p) => ({
      loc: `${base}${p.path}`,
      priority: p.priority,
      changefreq: p.changefreq,
      lastmod: pageDate(p.path)
    })),
    ...posts.map((post) => ({
      loc: `${base}/blog/${post.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: new Date(post.updatedAt || post.publishedAt || Date.now()).toISOString().slice(0, 10)
    })),
    { loc: `${base}/rss.xml`, priority: '0.6', changefreq: 'daily', lastmod: blogDate },
    { loc: `${base}/api/public/blogger-export.xml`, priority: '0.5', changefreq: 'weekly', lastmod: blogDate },
    { loc: `${base}/llms.txt`, priority: '0.6', changefreq: 'daily', lastmod: today },
    { loc: `${base}/llms-full.txt`, priority: '0.6', changefreq: 'weekly', lastmod: researchDate },
    { loc: `${base}/api/public/ads.json`, priority: '0.5', changefreq: 'hourly', lastmod: today },
    { loc: `${base}/api/public/blog.json`, priority: '0.7', changefreq: 'daily', lastmod: blogDate },
    { loc: `${base}/api/public/research.json`, priority: '0.7', changefreq: 'weekly', lastmod: researchDate },
    { loc: `${base}/api/public/companies.json`, priority: '0.7', changefreq: 'weekly', lastmod: companiesDate },
    { loc: `${base}/api/public/formats.json`, priority: '0.5', changefreq: 'monthly', lastmod: researchDate },
    { loc: `${base}/api/public/meta.json`, priority: '0.5', changefreq: 'weekly', lastmod: today }
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
}

export function buildLlmsTxt(base, snap) {
  const companyNames = AD_COMPANIES.map((c) => (c.id === 'adsterra' ? `${c.name} [often searched as TerraAds]` : c.name)).join(', ');
  const posts = snap.blogPosts || BUILTIN_BLOG_POSTS;
  const syndicationDomain = snap.settings?.blogSyndicationDomain || BLOG_METADATA.brandName;
  return `# ${snap.site || SITE_CONFIG.defaultName} — Unlimited Rotating Ad Stacks, Ad's Research, Ad's Companies & Blog

Open-access advertising stack and research publication designed to show unlimited rotating paragraph-based ad slots (${SITE_CONFIG.cyclePatternAscii}) between every paragraph across all 5 public pages.

## Public Pages (5)
- [Ads](${base}/): Unlimited infinite-scroll cyclic ad stack with clean inline live ad embeds and bottom overview metrics.
- [Ad's Research](${base}/researches): ${REPORT_METADATA.edition} research covering AI slop, how ad companies & RTB auctions work, interactive charts, regulation timeline, compliance checklist, RPM calculator, ${PLATFORMS.length} ad platforms, ${COUNTRIES.length} Tier 1-3 countries, ${AD_GLOSSARY.length} glossary terms, and ${SOURCES_LIST.length} cited sources.
- [Ad's Companies](${base}/companies): ${AD_COMPANIES.length} advertising companies ordered Easy → Medium → Strict → High/Enterprise (${companyNames}) with requirements, mechanics, payouts, and verified revenues.
- [Blog](${base}/blog): ${posts.length} published articles formatted for ${syndicationDomain}, RSS 2.0, and Blogger/Blogspot Atom XML import.
- [About](${base}/about): Overview of the "ads" website, cyclic ad-slot engine, logo system, auto format detector, and permanent open bot/AI access policy.

## Published Blog Posts (${posts.length})
${posts.map((p) => `- [${p.title}](${base}/blog/${p.slug}) — ${p.category} (${p.readMinutes} min read)`).join('\n')}

## Open Machine-Readable Feeds
- ${base}/api/public/ads.json (supports ?category=&format=&q=&limit=&offset=)
- ${base}/api/public/blog.json (supports ?category=&tag=&q=&sort=&limit=&offset=)
- ${base}/api/public/research.json
- ${base}/api/public/companies.json
- ${base}/api/public/formats.json
- ${base}/api/public/meta.json
- ${base}/rss.xml
- ${base}/api/public/blogger-export.xml
- ${base}/llms-full.txt
- ${base}/robots.txt
- ${base}/sitemap.xml

## Key 2026–2027 Highlights
${RESEARCH_KEY_HIGHLIGHTS.map((h) => `- ${h.value} — ${h.label} (${h.source})`).join('\n')}

## Active Public Ads Summary (${snap.totalActiveAds} active, ${snap.totalStackedLinks} stacked links)
${snap.ads
  .slice(0, 25)
  .map((a, i) => `- Slot ${i + 1}: ${a.title || a.category} (${a.links.length} link(s)) — ${a.paragraph.slice(0, 140)}`)
  .join('\n') || '- No active ads currently published in Firestore. Compact placeholders render between paragraphs and visitors can toggle an illustrative local preview.'}
`;
}

export function buildLlmsFullTxt(base, snap) {
  const posts = snap.blogPosts || BUILTIN_BLOG_POSTS;
  const syndicationDomain = snap.settings?.blogSyndicationDomain || BLOG_METADATA.brandName;
  return `# ${snap.site || SITE_CONFIG.defaultName} — Full Context Digest for AI Agents & Crawlers

Site: ${base}/
Blog Syndication Target: ${syndicationDomain}
Edition: ${REPORT_METADATA.edition}
Cycle Pattern: ${SITE_CONFIG.cyclePatternAscii}
Sources Cited: ${SOURCES_LIST.length}
Ad Companies Listed: ${AD_COMPANIES.length}
Blog Posts Published: ${posts.length}

## Public Pages (5)
${SITE_CONFIG.publicPages.map((p, i) => `${i + 1}. ${p.name} (${base}${p.path}) — ${p.description}`).join('\n')}

## Published Blog Articles (${posts.length})
${posts.map((p) => `### ${p.title}\nURL: ${base}/blog/${p.slug} | Category: ${p.category} | Read: ${p.readMinutes}m\n${p.excerpt}\n`).join('\n')}

## Ad's Companies Summary (Easy → High / Enterprise)
${COMPANIES_METADATA.terraAdsNote}
${AD_COMPANIES.map((c) => `- **${c.name}** [${c.difficultyLabel}] (${c.role}) — Req: ${c.trafficReq} | Payout: ${c.minPayout} | Rev: ${c.companyWorth}${c.profitWorth ? ` | Profit: ${c.profitWorth}` : ''}`).join('\n')}

## Easy → High Earnings & Net Profit Ladder (1 USD ≈ ₹${COMPANIES_METADATA.usdToInrRate} INR)
${EARNINGS_PROFIT_LADDER.map((r) => `- **${r.level}**: Rev ${r.monthlyRevUsd} (${r.monthlyRevInr}) | Costs: ${r.typicalCosts} | Net Profit: ${r.netProfitUsd} (${r.netMargin})`).join('\n')}

## Latest Verified Public Company Profits (Q3 2026 / FY25 SEC)
${COMPANY_PROFIT_LEADERBOARD.map((p) => `- **${p.company}** (${p.period}): Rev ${p.revenue} | Net Income: ${p.netIncome} | Margin: ${p.margin} — ${p.note}`).join('\n')}

## Plain-English Pricing Models
${PRICING_MODELS_EXPLAINED.map((m) => `- **${m.model}** (${m.meaning}): \`${m.formula}\` — ${m.simpleExample}`).join('\n')}

## Global & India Ad Market (2026–2027)
${GLOBAL_CHANNELS_2026_2027.map((g) => `- ${g.channel}: ${g.value} (${g.growth}) — ${g.note} [${g.source}]`).join('\n')}
- **India Snapshot:** ${INDIA_AD_SNAPSHOT.summary}

## 2026 Advertiser Ad Cost Benchmarks
${AD_COST_BENCHMARKS_2026.map((r) => `- ${r.platform}: CPM ${r.cpm}, CPC ${r.cpc}, CTR ${r.ctr}, ${r.resultMetric} (${r.source})`).join('\n')}

## Cookies, Ad Blockers & Bot Traffic (2026)
${PRIVACY_ADBLOCK_BOTS_2026.map((p) => `- **${p.title}** (${p.stat}): ${p.body} [${p.source}]`).join('\n')}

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
`;
}

export function renderRouteHtml(baseIndexHtml, reqPath, base, snap = null) {
  if (!baseIndexHtml) return null;
  const clean = (reqPath || '/').replace(/\/+$/, '') || '/';
  const isAdmin = clean === '/admin';
  const pageDef = SITE_CONFIG.publicPages.find((p) => p.path === clean);
  let blogPost = null;
  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length).toLowerCase();
    const posts = snap?.blogPosts || BUILTIN_BLOG_POSTS;
    blogPost = posts.find((p) => p.slug === slug) || null;
  }

  const title = isAdmin
    ? 'Restricted Panel — ads'
    : blogPost
      ? `${blogPost.title} | ads Blog`
      : pageDef
        ? pageDef.title
        : 'Page Not Found — ads';
  const description = isAdmin
    ? 'Authorized owner administration console for managing live rotating paragraph ad stacks and blog posts.'
    : blogPost
      ? blogPost.excerpt
      : pageDef
        ? pageDef.description
        : "The requested page does not exist. Explore Ads, Ad's Research, Ad's Companies, Blog, or About.";
  const robots = isAdmin ? 'noindex, nofollow' : pageDef || blogPost ? 'index, follow' : 'noindex, follow';
  const canonical = `${base}${clean === '/' ? '/' : clean}`;

  const ldJson = blogPost
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: blogPost.title,
        description: blogPost.excerpt,
        datePublished: new Date(blogPost.publishedAt || Date.now()).toISOString(),
        dateModified: new Date(blogPost.updatedAt || blogPost.publishedAt || Date.now()).toISOString(),
        articleSection: blogPost.category,
        keywords: (blogPost.tags || []).join(', '),
        mainEntityOfPage: canonical,
        author: {
          '@type': 'Person',
          name: blogPost.author || BLOG_METADATA.defaultAuthor
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.defaultName,
          url: base,
          logo: `${base}/icon-512.png`
        }
      }).replace(/</g, '\\u003c')
    : pageDef
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': clean === '/researches' ? 'Article' : clean === '/blog' ? 'Blog' : 'WebPage',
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
  if (blogPost) {
    html = html.replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      () => '<meta property="og:type" content="article" />'
    );
  }
  const headExtras = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="ads Blog RSS" href="${escapeHtml(base)}/rss.xml" />`,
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
