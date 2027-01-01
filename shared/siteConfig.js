export const SETTINGS_BOUNDS = {
  autoCycleSeconds: { min: 3, max: 300 },
  globalPointer: { min: 0, max: 1000000000 },
  initialSlots: { min: 3, max: 60 },
  loadMoreStep: { min: 3, max: 30 },
  paragraphFrequency: { min: 1, max: 5 },
  maxAdsPerPage: { min: 1, max: 300 }
};

export const VALID_FILTER_FORMATS = [
  'all',
  'full',
  'popup',
  'square',
  'rectangle',
  'banner',
  'skyscraper',
  'native',
  'video',
  'smartlink'
];

export const DEFAULT_SETTINGS = {
  siteName: 'ads',
  rotationMode: 'auto-cycle',
  autoCycleSeconds: 12,
  globalPointer: 0,
  botsAllowed: true,

  // How much & density
  initialSlots: 12,
  loadMoreStep: 6,
  paragraphFrequency: 1,
  maxAdsPerPage: 300,
  cardDensity: 'comfortable',

  // Layout & visibility (Ads FIRST, Hero locked at bottom!)
  showHeroOnTop: false,
  showStreamSection: true,
  showParagraphAds: true,
  showEmptyPlaceholders: true,
  showFiltersBar: false,
  showAutoLoadScroll: true,
  showStatsStrip: true,
  showAdBadges: false,
  showResearchAds: true,
  showCompaniesAds: true,
  showBlogAds: true,
  showAboutAds: true,
  showPreviewButton: true,
  defaultViewMode: 'cards',
  defaultCategory: 'All',
  defaultFormat: 'all',

  // Clickability & automatic behavior
  wholeCardClickable: true,
  openInNewTab: true,
  showCtaFullWidth: true,
  autoAdvanceOnClick: true,
  ctaDefaultLabel: 'Open Offer',
  clickHintText: 'Tap anywhere on this card to open',

  // Editable copy / notices / blog syndication
  heroEyebrow: 'Page 1 of 5 · Unlimited Cyclic Ad Stream',
  heroTitle: 'Rotating ad stacks with automatic format detection.',
  heroSubtitle:
    'Built on the 1 Paragraph = 1 Ad model. Ads cycle sequentially (1 → 2 → 3 → 1) between every paragraph on all five public pages and stream endlessly above via infinite scroll.',
  streamTitle: 'Live cyclic ad stream',
  activeNotice: '',
  blogSyndicationDomain: 'webadsites.blogspot.com'
};

export const LOCKED_SETTINGS = Object.freeze({
  botsAllowed: true,
  showHeroOnTop: false,
  showFiltersBar: false,
  showAdBadges: false,
  openInNewTab: true
});

export const SETTINGS_PRESETS = [
  {
    id: 'balanced',
    label: 'Balanced (Default)',
    description: '12 initial cards, auto-cycle every 12s, ads on every paragraph.',
    values: {
      rotationMode: 'auto-cycle',
      autoCycleSeconds: 12,
      initialSlots: 12,
      loadMoreStep: 6,
      paragraphFrequency: 1,
      cardDensity: 'comfortable',
      defaultViewMode: 'cards',
      showStreamSection: true,
      showParagraphAds: true,
      showResearchAds: true,
      showCompaniesAds: true,
      showBlogAds: true,
      showAboutAds: true,
      showAutoLoadScroll: true,
      showEmptyPlaceholders: true
    }
  },
  {
    id: 'high-density',
    label: 'High Density',
    description: '24 compact cards, faster 8s rotation, loads +12 per scroll.',
    values: {
      rotationMode: 'auto-cycle',
      autoCycleSeconds: 8,
      initialSlots: 24,
      loadMoreStep: 12,
      paragraphFrequency: 1,
      cardDensity: 'compact',
      defaultViewMode: 'cards',
      showStreamSection: true,
      showParagraphAds: true,
      showResearchAds: true,
      showCompaniesAds: true,
      showBlogAds: true,
      showAboutAds: true,
      showAutoLoadScroll: true
    }
  },
  {
    id: 'editorial',
    label: 'Editorial Focus',
    description: 'Calmer reading rhythm: ads every 2nd paragraph, 20s cycle, comfortable cards.',
    values: {
      rotationMode: 'auto-cycle',
      autoCycleSeconds: 20,
      initialSlots: 9,
      loadMoreStep: 6,
      paragraphFrequency: 2,
      cardDensity: 'comfortable',
      defaultViewMode: 'cards',
      showStreamSection: true,
      showParagraphAds: true,
      showResearchAds: true,
      showCompaniesAds: true,
      showBlogAds: true,
      showAboutAds: true,
      showAutoLoadScroll: false
    }
  },
  {
    id: 'table-index',
    label: 'Compact Table Index',
    description: 'Scannable links table view with manual rotation and 18 rows loaded.',
    values: {
      rotationMode: 'sequential',
      initialSlots: 18,
      loadMoreStep: 9,
      cardDensity: 'compact',
      defaultViewMode: 'table',
      showAutoLoadScroll: false,
      showEmptyPlaceholders: false
    }
  }
];

function clampInt(val, min, max, fallback) {
  const n = typeof val === 'number' ? Math.trunc(val) : Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function pickStr(val, maxLen, fallback) {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function pickBool(val, fallback) {
  return typeof val === 'boolean' ? val : fallback;
}

export function normalizeSettings(raw = {}) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const siteName = pickStr(s.siteName, 60, DEFAULT_SETTINGS.siteName) || DEFAULT_SETTINGS.siteName;
  const defaultFormatRaw = pickStr(s.defaultFormat, 20, DEFAULT_SETTINGS.defaultFormat).toLowerCase();

  return {
    siteName,
    rotationMode:
      s.rotationMode === 'sequential'
        ? 'sequential'
        : s.rotationMode === 'auto-cycle'
          ? 'auto-cycle'
          : DEFAULT_SETTINGS.rotationMode,
    autoCycleSeconds: clampInt(
      s.autoCycleSeconds,
      SETTINGS_BOUNDS.autoCycleSeconds.min,
      SETTINGS_BOUNDS.autoCycleSeconds.max,
      DEFAULT_SETTINGS.autoCycleSeconds
    ),
    globalPointer: clampInt(
      s.globalPointer,
      SETTINGS_BOUNDS.globalPointer.min,
      SETTINGS_BOUNDS.globalPointer.max,
      DEFAULT_SETTINGS.globalPointer
    ),
    botsAllowed: LOCKED_SETTINGS.botsAllowed,

    initialSlots: clampInt(
      s.initialSlots,
      SETTINGS_BOUNDS.initialSlots.min,
      SETTINGS_BOUNDS.initialSlots.max,
      DEFAULT_SETTINGS.initialSlots
    ),
    loadMoreStep: clampInt(
      s.loadMoreStep,
      SETTINGS_BOUNDS.loadMoreStep.min,
      SETTINGS_BOUNDS.loadMoreStep.max,
      DEFAULT_SETTINGS.loadMoreStep
    ),
    paragraphFrequency: clampInt(
      s.paragraphFrequency,
      SETTINGS_BOUNDS.paragraphFrequency.min,
      SETTINGS_BOUNDS.paragraphFrequency.max,
      DEFAULT_SETTINGS.paragraphFrequency
    ),
    maxAdsPerPage: clampInt(
      s.maxAdsPerPage,
      SETTINGS_BOUNDS.maxAdsPerPage.min,
      SETTINGS_BOUNDS.maxAdsPerPage.max,
      DEFAULT_SETTINGS.maxAdsPerPage
    ),
    cardDensity: s.cardDensity === 'compact' ? 'compact' : 'comfortable',

    showHeroOnTop: LOCKED_SETTINGS.showHeroOnTop,
    showStreamSection: pickBool(s.showStreamSection, DEFAULT_SETTINGS.showStreamSection),
    showParagraphAds: pickBool(s.showParagraphAds, DEFAULT_SETTINGS.showParagraphAds),
    showEmptyPlaceholders: pickBool(s.showEmptyPlaceholders, DEFAULT_SETTINGS.showEmptyPlaceholders),
    showFiltersBar: LOCKED_SETTINGS.showFiltersBar,
    showAutoLoadScroll: pickBool(s.showAutoLoadScroll, DEFAULT_SETTINGS.showAutoLoadScroll),
    showStatsStrip: pickBool(s.showStatsStrip, DEFAULT_SETTINGS.showStatsStrip),
    showAdBadges: LOCKED_SETTINGS.showAdBadges,
    showResearchAds: pickBool(s.showResearchAds, DEFAULT_SETTINGS.showResearchAds),
    showCompaniesAds: pickBool(s.showCompaniesAds, DEFAULT_SETTINGS.showCompaniesAds),
    showBlogAds: pickBool(s.showBlogAds, DEFAULT_SETTINGS.showBlogAds),
    showAboutAds: pickBool(s.showAboutAds, DEFAULT_SETTINGS.showAboutAds),
    showPreviewButton: pickBool(s.showPreviewButton, DEFAULT_SETTINGS.showPreviewButton),
    defaultViewMode: s.defaultViewMode === 'table' ? 'table' : 'cards',
    defaultCategory: pickStr(s.defaultCategory, 60, DEFAULT_SETTINGS.defaultCategory) || 'All',
    defaultFormat: VALID_FILTER_FORMATS.includes(defaultFormatRaw) ? defaultFormatRaw : 'all',

    wholeCardClickable: pickBool(s.wholeCardClickable, DEFAULT_SETTINGS.wholeCardClickable),
    openInNewTab: LOCKED_SETTINGS.openInNewTab,
    showCtaFullWidth: pickBool(s.showCtaFullWidth, DEFAULT_SETTINGS.showCtaFullWidth),
    autoAdvanceOnClick: pickBool(s.autoAdvanceOnClick, DEFAULT_SETTINGS.autoAdvanceOnClick),
    ctaDefaultLabel:
      pickStr(s.ctaDefaultLabel, 40, DEFAULT_SETTINGS.ctaDefaultLabel) || DEFAULT_SETTINGS.ctaDefaultLabel,
    clickHintText:
      typeof s.clickHintText === 'string'
        ? s.clickHintText.trim().slice(0, 80)
        : DEFAULT_SETTINGS.clickHintText,

    heroEyebrow:
      typeof s.heroEyebrow === 'string' ? s.heroEyebrow.trim().slice(0, 80) : DEFAULT_SETTINGS.heroEyebrow,
    heroTitle:
      typeof s.heroTitle === 'string' ? s.heroTitle.trim().slice(0, 120) : DEFAULT_SETTINGS.heroTitle,
    heroSubtitle:
      typeof s.heroSubtitle === 'string'
        ? s.heroSubtitle.trim().slice(0, 400)
        : DEFAULT_SETTINGS.heroSubtitle,
    streamTitle:
      typeof s.streamTitle === 'string' ? s.streamTitle.trim().slice(0, 80) : DEFAULT_SETTINGS.streamTitle,
    activeNotice:
      typeof s.activeNotice === 'string' ? s.activeNotice.trim().slice(0, 240) : '',
    blogSyndicationDomain:
      pickStr(s.blogSyndicationDomain, 120, DEFAULT_SETTINGS.blogSyndicationDomain) || DEFAULT_SETTINGS.blogSyndicationDomain
  };
}

export function getModifiedSettingKeys(current, saved) {
  const normA = normalizeSettings(current);
  const normB = normalizeSettings(saved);
  return Object.keys(DEFAULT_SETTINGS).filter((k) => normA[k] !== normB[k]);
}

export const SITE_CONFIG = {
  defaultName: 'ads',
  tagline: 'Cyclic Ad Stacks, Blog & 2026–2027 Industry Research',
  canonicalOrigin: 'https://adsweb.cloud.run',
  blogSyndicationDomain: 'webadsites.blogspot.com',
  cyclePattern: '1 → 2 → 3 → 1',
  cyclePatternAscii: '1 -> 2 -> 3 -> 1',
  rule: '1 Paragraph = 1 Ad Slot (Unlimited Cyclic Stream)',
  editionYear: 2027,
  researchUpdated: 'January 2027',
  publicPages: [
    {
      id: 'ads',
      name: 'Ads',
      path: '/',
      priority: '1.0',
      changefreq: 'hourly',
      title: 'Ads — Unlimited Rotating Ad Stacks | ads',
      description:
        'Open advertising stack with unlimited cyclic paragraph ad slots (1 → 2 → 3 → 1), infinite scroll, clean inline live ad embeds, and automatic format detection.'
    },
    {
      id: 'researches',
      name: "Ad's Research",
      path: '/researches',
      priority: '0.9',
      changefreq: 'weekly',
      title: "Ad's Research — Plain-English Guide, 2026–2027 Real Data & AI Slop | ads",
      description:
        'Easy-to-understand guide to online ads, real 2026–2027 market & India data, platform ad costs, cookies/ad-blockers/bot traffic, AI slop research, 15 ad platforms, 26 Tier 1–3 countries, RPM calculator, FAQ, and 44 cited sources.'
    },
    {
      id: 'companies',
      name: "Ad's Companies",
      path: '/companies',
      priority: '0.9',
      changefreq: 'weekly',
      title: "Ad's Companies — Easy to Enterprise Requirements, Mechanics & Worth | ads",
      description:
        'Compare 22 advertising companies ordered from Easy (Adsterra, Monetag, HilltopAds) to High / Enterprise (Google Ads, Meta, Amazon APS, The Trade Desk, AppLovin, Magnite, PubMatic) with entry requirements, payouts, step-by-step mechanics, and verified revenue worth.'
    },
    {
      id: 'blog',
      name: 'Blog',
      path: '/blog',
      priority: '0.9',
      changefreq: 'daily',
      title: 'Blog — webadsites.blogspot.com Articles, Guides & Blogger Export | ads',
      description:
        'Verified 2026–2027 blog posts on AI slop, 22 ad companies & Q3 2026 profits, beginner RPM math in USD/INR, cyclic paragraph ad stacks, and privacy/bot traffic—with RSS 2.0 and Blogger/Blogspot XML & HTML export.'
    },
    {
      id: 'about',
      name: 'About',
      path: '/about',
      priority: '0.7',
      changefreq: 'monthly',
      title: 'About — Cyclic Ad Engine, Brand System & Open Access | ads',
      description:
        'How the ads website operates its 1 → 2 → 3 → 1 cyclic paragraph ad stack, auto format detector, visual logo system, and permanent open bot/AI agent access policy.'
    }
  ],
  researchAliases: ['/researchs', '/research', '/adsresearchs', '/adsresearches'],
  companiesAliases: ['/company', '/ad-companies', '/ads-companies', '/networks'],
  blogAliases: ['/blogpost', '/blogposts', '/posts', '/articles', '/blogspot'],
  openFeeds: [
    { label: 'robots.txt', path: '/robots.txt', kind: 'Text', desc: 'Permanent Allow: / policy for all crawlers & AI agents.' },
    { label: 'sitemap.xml', path: '/sitemap.xml', kind: 'XML', desc: 'XML sitemap listing all 5 public pages, blog posts, and feeds.' },
    { label: 'rss.xml', path: '/rss.xml', kind: 'RSS', desc: 'RSS 2.0 feed for all published blog posts (webadsites.blogspot.com).' },
    { label: 'blogger-export.xml', path: '/api/public/blogger-export.xml', kind: 'Atom', desc: 'Ready-to-import Blogger / Blogspot Atom XML export of published posts.' },
    { label: 'llms.txt', path: '/llms.txt', kind: 'Markdown', desc: 'Concise AI-agent overview, verified highlights, blog index, and active ads summary.' },
    { label: 'llms-full.txt', path: '/llms-full.txt', kind: 'Markdown', desc: 'Full 2026–2027 research digest, companies summary, 44 sources, blog digest, and live JSON ad queue.' },
    { label: 'ads.json API', path: '/api/public/ads.json', kind: 'JSON', desc: 'Open-CORS live cyclic stack queue with filtering & pagination.' },
    { label: 'blog.json API', path: '/api/public/blog.json', kind: 'JSON', desc: 'Published blog posts with ?category=, ?tag=, ?q=, ?limit=, ?offset= filters.' },
    { label: 'research.json API', path: '/api/public/research.json', kind: 'JSON', desc: 'Structured plain-English guide, 2026–2027 data, glossary & 44 sources.' },
    { label: 'companies.json API', path: '/api/public/companies.json', kind: 'JSON', desc: '22 ad companies ordered Easy → Enterprise with requirements, mechanics & revenue.' },
    { label: 'formats.json API', path: '/api/public/formats.json', kind: 'JSON', desc: 'Standardized metadata for all 9 auto-detected ad formats.' },
    { label: 'meta.json API', path: '/api/public/meta.json', kind: 'JSON', desc: 'Site identity, stack model rules, brand tokens, and bot policy metadata.' }
  ]
};
