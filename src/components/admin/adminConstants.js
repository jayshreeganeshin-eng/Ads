import { normalizeSettings } from '../../../shared/siteConfig.js';
import {
  FORMAT_META,
  VALID_FORMATS,
  compareAds,
  detectAdFormat,
  isValidHttpUrl,
  parseSmartPasteDetailed,
  resolveFormat,
  validateHttpUrl
} from '../../../shared/adFormats.js';

export const EMPTY_LINK = { label: '', url: '', format: 'auto', size: '' };

export const STARTER_ADS = [
  {
    title: 'Global Display Banner Stack',
    category: 'Display',
    paragraph: 'High-viewability responsive leaderboard and inline rectangle rotation designed for desktop and mobile paragraph breaks.',
    links: [
      { label: 'Banner 728x90 Sample', url: 'https://example.com/ads/leaderboard-728x90', format: 'banner', size: '728x90' },
      { label: 'Rectangle 300x250 Sample', url: 'https://example.com/ads/rectangle-300x250', format: 'rectangle', size: '300x250' },
      { label: 'Square 300x300 Sample', url: 'https://example.com/ads/square-300x300', format: 'square', size: '300x300' }
    ]
  },
  {
    title: 'Editorial Native Sponsor Stack',
    category: 'Native',
    paragraph: 'Clean in-feed sponsor recommendations blending naturally with research paragraphs and explicitly labeled as sponsored content.',
    links: [
      { label: 'Native Card Offer 1', url: 'https://example.com/ads/native-feed-1', format: 'native', size: 'Responsive' },
      { label: 'Native Card Offer 2', url: 'https://example.com/ads/native-feed-2', format: 'native', size: 'Responsive' }
    ]
  },
  {
    title: 'Video & Fullscreen Unit Stack',
    category: 'Video',
    paragraph: 'Premium outstream video and frequency-capped interstitial formats optimized for high Tier 1 engagement.',
    links: [
      { label: 'Video Outstream Slot', url: 'https://example.com/ads/video-outstream', format: 'video', size: '16:9' },
      { label: 'Fullscreen Interstitial', url: 'https://example.com/ads/fullscreen-interstitial', format: 'full', size: 'Full' }
    ]
  },
  {
    title: 'Multi-Geo Smartlink Queue',
    category: 'Smartlink',
    paragraph: 'Adaptive smartlinks that route global visitors across Tier 1, Tier 2, and Tier 3 demand sources automatically.',
    links: [
      { label: 'Global Smartlink A', url: 'https://example.com/ads/smartlink-global-a', format: 'smartlink', size: 'Smartlink' },
      { label: 'Global Smartlink B', url: 'https://example.com/ads/smartlink-global-b', format: 'smartlink', size: 'Smartlink' }
    ]
  },
  {
    title: 'Sidebar Skyscraper Stack',
    category: 'Display',
    paragraph: 'Tall vertical 160x600 and 300x600 placements built to stay visible beside long-form industry research sections.',
    links: [
      { label: 'Skyscraper 160x600', url: 'https://example.com/ads/skyscraper-160x600', format: 'skyscraper', size: '160x600' },
      { label: 'Halfpage 300x600', url: 'https://example.com/ads/halfpage-300x600', format: 'skyscraper', size: '300x600' }
    ]
  },
  {
    title: 'Popunder / Modal Fallback',
    category: 'Fallback',
    paragraph: 'Secondary high-fill popup fallback slot kept optional and frequency-capped for broad global traffic coverage.',
    links: [
      { label: 'Popup Fallback Slot', url: 'https://example.com/ads/popup-fallback', format: 'popup', size: 'Popup' }
    ]
  }
];

export function buildSettingsPayload(settings, ownerId) {
  const s = normalizeSettings(settings);
  return {
    ownerId,
    siteName: s.siteName,
    rotationMode: s.rotationMode,
    autoCycleSeconds: s.autoCycleSeconds,
    globalPointer: s.globalPointer,
    botsAllowed: true,
    initialSlots: s.initialSlots,
    loadMoreStep: s.loadMoreStep,
    paragraphFrequency: s.paragraphFrequency,
    maxAdsPerPage: s.maxAdsPerPage,
    cardDensity: s.cardDensity,
    showHeroOnTop: false,
    showStreamSection: s.showStreamSection,
    showParagraphAds: s.showParagraphAds,
    showEmptyPlaceholders: s.showEmptyPlaceholders,
    showFiltersBar: false,
    showAutoLoadScroll: s.showAutoLoadScroll,
    showStatsStrip: s.showStatsStrip,
    showAdBadges: false,
    showResearchAds: s.showResearchAds,
    showCompaniesAds: s.showCompaniesAds,
    showBlogAds: s.showBlogAds,
    showAboutAds: s.showAboutAds,
    showPreviewButton: s.showPreviewButton,
    defaultViewMode: s.defaultViewMode,
    defaultCategory: s.defaultCategory,
    defaultFormat: s.defaultFormat,
    wholeCardClickable: s.wholeCardClickable,
    openInNewTab: true,
    showCtaFullWidth: s.showCtaFullWidth,
    autoAdvanceOnClick: s.autoAdvanceOnClick,
    ctaDefaultLabel: s.ctaDefaultLabel,
    clickHintText: s.clickHintText,
    heroEyebrow: s.heroEyebrow,
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    streamTitle: s.streamTitle,
    activeNotice: s.activeNotice,
    blogSyndicationDomain: s.blogSyndicationDomain,
    updatedAt: Date.now()
  };
}

export function validateLinkRow(link) {
  if (!link || typeof link !== 'object') {
    return { valid: false, reason: 'Invalid link entry' };
  }
  const urlCheck = validateHttpUrl(link.url);
  if (!urlCheck.valid) {
    return { valid: false, reason: urlCheck.reason, suggestion: urlCheck.suggestion || null };
  }
  return { valid: true, reason: '', normalizedUrl: urlCheck.normalized || String(link.url).trim() };
}

export function validateAdDraft({ paragraph = '', links = [] }) {
  const linkIssues = links.map((l) => validateLinkRow(l));
  const seenUrls = new Set();
  const duplicateIndices = new Set();

  linkIssues.forEach((check, idx) => {
    if (check.valid) {
      const key = check.normalizedUrl;
      if (seenUrls.has(key)) duplicateIndices.add(idx);
      else seenUrls.add(key);
    }
  });

  const hasEmptyRowsOnly = links.every((l) => !String(l?.url || '').trim());
  const nonEmptyInvalidCount = links.reduce((count, l, idx) => {
    if (String(l?.url || '').trim() && !linkIssues[idx].valid) return count + 1;
    return count;
  }, 0);

  const paragraphError = !String(paragraph || '').trim() ? 'Paragraph text is required.' : '';
  const linksError = hasEmptyRowsOnly
    ? 'Add at least one valid http:// or https:// link.'
    : nonEmptyInvalidCount > 0
      ? `Fix ${nonEmptyInvalidCount} invalid link row(s) before saving so no URLs are silently dropped.`
      : '';

  return {
    valid: !paragraphError && !linksError,
    paragraphError,
    linksError,
    linkIssues,
    duplicateIndices
  };
}

export function sanitizeLinks(rawLinks, defaultLabel = 'Open Offer') {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks
    .map((l) => {
      if (!l || typeof l !== 'object') return null;
      const rawUrl = String(l.url || '').trim();
      const url = rawUrl.replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`);
      if (!isValidHttpUrl(url)) return null;
      const label = (String(l.label || '').trim() || defaultLabel || 'Open Offer').slice(0, 120);
      const detected = !l.format || l.format === 'auto' ? detectAdFormat({ url, label, size: l.size }) : null;
      const format = VALID_FORMATS.includes(l.format) ? l.format : detected?.format || 'auto';
      const size = String(l.size || detected?.size || '').trim().slice(0, 40);
      const item = {
        label,
        url: url.slice(0, 2048),
        format
      };
      if (size) item.size = size;
      return item;
    })
    .filter(Boolean)
    .slice(0, 15);
}

export function parseBulkBlocks(bulkText = '') {
  const blocks = String(bulkText || '')
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  const validItems = [];
  let skippedBlocks = 0;

  for (const block of blocks) {
    const { links: parsedLinks } = parseSmartPasteDetailed(block);
    if (!parsedLinks.length) {
      skippedBlocks += 1;
      continue;
    }

    // Strip URLs, HTML tags, Markdown link syntax, and "Label | https://..." lines from body copy
    const cleanCopy =
      block
        .split(/\r?\n/)
        .map((line) => {
          if (/^\s*[^|]{1,100}\s*\|\s*https?:\/\/\S+\s*$/i.test(line)) return '';
          return line
            .replace(/\[([^\]]{1,120})\]\(https?:\/\/[^\s)]+\)/gi, '$1')
            .replace(/<[^>]+>/g, '')
            .replace(/https?:\/\/\S+/gi, '')
            .trim();
        })
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 4000) || 'Sponsored paragraph placement';

    const snippet =
      cleanCopy !== 'Sponsored paragraph placement'
        ? cleanCopy.split(/\s+/).slice(0, 5).join(' ').slice(0, 60)
        : parsedLinks[0].label;

    validItems.push({ snippet, cleanCopy, parsedLinks });
  }

  return { totalBlocks: blocks.length, validItems, skippedBlocks };
}

export function computeAdminStats(ads = []) {
  const activeAds = ads.filter((a) => a.status === 'active').length;
  const pausedAds = ads.length - activeAds;
  const totalLinks = ads.reduce((sum, a) => sum + (a.links?.length || 0), 0);
  const totalCycles = ads.reduce((sum, a) => sum + (Number(a.cycleCount) || 0), 0);
  const formatCounts = {};
  const categoryCounts = {};
  Object.keys(FORMAT_META).forEach((k) => {
    formatCounts[k] = 0;
  });

  ads.forEach((a) => {
    const cat = a.category || 'General';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    (a.links || []).forEach((l) => {
      const fmt = resolveFormat(l).format;
      formatCounts[fmt] = (formatCounts[fmt] || 0) + 1;
    });
  });

  const avgLinksPerAd = ads.length ? totalLinks / ads.length : 0;
  const adsWithIssues = ads.filter((a) => !Array.isArray(a.links) || a.links.length === 0 || !String(a.paragraph || '').trim()).length;

  return {
    activeAds,
    pausedAds,
    totalLinks,
    totalCycles,
    avgLinksPerAd,
    adsWithIssues,
    formatCounts,
    categoryCounts
  };
}

export function buildLiveStackPositionMap(ads = []) {
  const activeSorted = ads
    .filter((a) => a.status === 'active' && Array.isArray(a.links) && a.links.length > 0)
    .slice()
    .sort(compareAds);
  const map = new Map();
  activeSorted.forEach((ad, idx) => {
    map.set(ad.id, { order: idx + 1, stackSlot: (idx % 3) + 1 });
  });
  return map;
}

export function formatRelativeTime(ts) {
  const n = Number(ts) || 0;
  if (!n) return '—';
  const diffSec = Math.max(0, Math.round((Date.now() - n) / 1000));
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 48) return `${diffHr}h ago`;
  return new Date(n).toLocaleDateString();
}

export function clampPriority(val) {
  const n = Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-1000, Math.min(100000, n));
}

export function chunkArray(items, size = 400) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
