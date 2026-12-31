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

  // Layout & visibility (Ads FIRST, Hero shifted down!)
  showHeroOnTop: false,
  showStreamSection: true,
  showParagraphAds: true,
  showEmptyPlaceholders: true,
  showFiltersBar: false,
  showAutoLoadScroll: true,
  showStatsStrip: true,
  showAdBadges: false,
  showResearchAds: true,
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

  // Editable copy / notices
  heroEyebrow: 'Page 1 of 3 · Unlimited Cyclic Ad Stream',
  heroTitle: 'Rotating ad stacks with automatic format detection.',
  heroSubtitle:
    'Built on the 1 Paragraph = 1 Ad model. Ads cycle sequentially (1 → 2 → 3 → 1) between every paragraph on all three public pages and stream endlessly above via infinite scroll.',
  streamTitle: 'Live cyclic ad stream',
  activeNotice: ''
};

export function normalizeSettings(raw = {}) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const clampInt = (val, min, max, fallback) => {
    const n = typeof val === 'number' ? Math.trunc(val) : Number.parseInt(String(val ?? ''), 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };
  const pickStr = (val, maxLen, fallback) => {
    if (typeof val !== 'string') return fallback;
    return val.trim().slice(0, maxLen);
  };
  const pickBool = (val, fallback) => (typeof val === 'boolean' ? val : fallback);

  const validFormats = [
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

  const siteName = pickStr(s.siteName, 60, DEFAULT_SETTINGS.siteName) || DEFAULT_SETTINGS.siteName;
  const defaultFormatRaw = pickStr(s.defaultFormat, 20, DEFAULT_SETTINGS.defaultFormat).toLowerCase();

  return {
    siteName,
    rotationMode: s.rotationMode === 'sequential' ? 'sequential' : s.rotationMode === 'auto-cycle' ? 'auto-cycle' : DEFAULT_SETTINGS.rotationMode,
    autoCycleSeconds: clampInt(s.autoCycleSeconds, 3, 300, DEFAULT_SETTINGS.autoCycleSeconds),
    globalPointer: clampInt(s.globalPointer, 0, 1000000000, DEFAULT_SETTINGS.globalPointer),
    botsAllowed: true,

    initialSlots: clampInt(s.initialSlots, 3, 60, DEFAULT_SETTINGS.initialSlots),
    loadMoreStep: clampInt(s.loadMoreStep, 3, 30, DEFAULT_SETTINGS.loadMoreStep),
    paragraphFrequency: clampInt(s.paragraphFrequency, 1, 5, DEFAULT_SETTINGS.paragraphFrequency),
    maxAdsPerPage: clampInt(s.maxAdsPerPage, 1, 300, DEFAULT_SETTINGS.maxAdsPerPage),
    cardDensity: s.cardDensity === 'compact' ? 'compact' : 'comfortable',

    showHeroOnTop: false,
    showStreamSection: pickBool(s.showStreamSection, DEFAULT_SETTINGS.showStreamSection),
    showParagraphAds: pickBool(s.showParagraphAds, DEFAULT_SETTINGS.showParagraphAds),
    showEmptyPlaceholders: pickBool(s.showEmptyPlaceholders, DEFAULT_SETTINGS.showEmptyPlaceholders),
    showFiltersBar: false,
    showAutoLoadScroll: pickBool(s.showAutoLoadScroll, DEFAULT_SETTINGS.showAutoLoadScroll),
    showStatsStrip: pickBool(s.showStatsStrip, DEFAULT_SETTINGS.showStatsStrip),
    showAdBadges: false,
    showResearchAds: pickBool(s.showResearchAds, DEFAULT_SETTINGS.showResearchAds),
    showAboutAds: pickBool(s.showAboutAds, DEFAULT_SETTINGS.showAboutAds),
    showPreviewButton: pickBool(s.showPreviewButton, DEFAULT_SETTINGS.showPreviewButton),
    defaultViewMode: s.defaultViewMode === 'table' ? 'table' : 'cards',
    defaultCategory: pickStr(s.defaultCategory, 60, DEFAULT_SETTINGS.defaultCategory) || 'All',
    defaultFormat: validFormats.includes(defaultFormatRaw) ? defaultFormatRaw : 'all',

    wholeCardClickable: pickBool(s.wholeCardClickable, DEFAULT_SETTINGS.wholeCardClickable),
    openInNewTab: pickBool(s.openInNewTab, DEFAULT_SETTINGS.openInNewTab),
    showCtaFullWidth: pickBool(s.showCtaFullWidth, DEFAULT_SETTINGS.showCtaFullWidth),
    autoAdvanceOnClick: pickBool(s.autoAdvanceOnClick, DEFAULT_SETTINGS.autoAdvanceOnClick),
    ctaDefaultLabel: pickStr(s.ctaDefaultLabel, 40, DEFAULT_SETTINGS.ctaDefaultLabel) || DEFAULT_SETTINGS.ctaDefaultLabel,
    clickHintText: typeof s.clickHintText === 'string' ? s.clickHintText.trim().slice(0, 80) : DEFAULT_SETTINGS.clickHintText,

    heroEyebrow: typeof s.heroEyebrow === 'string' ? s.heroEyebrow.trim().slice(0, 80) : DEFAULT_SETTINGS.heroEyebrow,
    heroTitle: typeof s.heroTitle === 'string' ? s.heroTitle.trim().slice(0, 120) : DEFAULT_SETTINGS.heroTitle,
    heroSubtitle: typeof s.heroSubtitle === 'string' ? s.heroSubtitle.trim().slice(0, 400) : DEFAULT_SETTINGS.heroSubtitle,
    streamTitle: typeof s.streamTitle === 'string' ? s.streamTitle.trim().slice(0, 80) : DEFAULT_SETTINGS.streamTitle,
    activeNotice: typeof s.activeNotice === 'string' ? s.activeNotice.trim().slice(0, 240) : ''
  };
}

export const SITE_CONFIG = {
  defaultName: 'ads',
  tagline: 'Cyclic Ad Stacks & 2026 Industry Research',
  canonicalOrigin: 'https://adsweb.cloud.run',
  cyclePattern: '1 → 2 → 3 → 1',
  cyclePatternAscii: '1 -> 2 -> 3 -> 1',
  rule: '1 Paragraph = 1 Ad Slot (Unlimited Cyclic Stream)',
  editionYear: 2026,
  researchUpdated: 'December 2026',
  adminEmail: 'jayshreeganesh.in@gmail.com',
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
      title: "Ad's Research — AI Slop, How Ads Work & 2026 Benchmarks | ads",
      description:
        'Verified 2025–2026 research on AI slop in programmatic advertising, how ad companies & RTB auctions work, global regulations, 15 ad platforms, 26 Tier 1–3 countries, RPM calculator, and 28 cited sources.'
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
  openFeeds: [
    { label: 'robots.txt', path: '/robots.txt', kind: 'Text', desc: 'Permanent Allow: / policy for all crawlers & AI agents.' },
    { label: 'sitemap.xml', path: '/sitemap.xml', kind: 'XML', desc: 'XML sitemap listing all 3 public pages and structured feeds.' },
    { label: 'llms.txt', path: '/llms.txt', kind: 'Markdown', desc: 'Concise AI-agent overview, verified highlights, and active ads summary.' },
    { label: 'llms-full.txt', path: '/llms-full.txt', kind: 'Markdown', desc: 'Full 2026 research digest, 28 sources, and live JSON ad queue.' },
    { label: 'ads.json API', path: '/api/public/ads.json', kind: 'JSON', desc: 'Open-CORS live cyclic stack queue and pagination endpoint.' },
    { label: 'research.json API', path: '/api/public/research.json', kind: 'JSON', desc: 'Structured 2026 AI slop research, benchmarks, glossary & 28 sources.' },
    { label: 'formats.json API', path: '/api/public/formats.json', kind: 'JSON', desc: 'Standardized metadata for all 9 auto-detected ad formats.' },
    { label: 'meta.json API', path: '/api/public/meta.json', kind: 'JSON', desc: 'Site identity, stack model rules, and permanent bot policy metadata.' }
  ]
};

export function isAuthorizedAdminUser(user) {
  if (!user || !user.email) return false;
  return (
    user.email.trim().toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase() &&
    user.emailVerified === true
  );
}
