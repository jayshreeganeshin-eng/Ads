export const FORMAT_META = {
  full: {
    label: 'Full',
    dims: 'Interstitial / Fullscreen',
    ratio: 'full',
    shortDim: 'Full View',
    previewW: 44,
    previewH: 26,
    accent: 'emerald',
    desc: 'High-impact viewport transition unit; frequency-cap strictly to protect UX.'
  },
  popup: {
    label: 'Popup',
    dims: 'Popunder / Modal',
    ratio: 'popup',
    shortDim: 'Modal',
    previewW: 36,
    previewH: 24,
    accent: 'ochre',
    desc: 'Secondary overlay or popunder fallback with high global Tier 2/3 fill.'
  },
  square: {
    label: 'Square',
    dims: '250×250 · 300×300',
    ratio: 'square',
    shortDim: '300×300',
    previewW: 24,
    previewH: 24,
    accent: 'ochre',
    desc: 'Balanced 1:1 compact placement suited to cards and inline breaks.'
  },
  rectangle: {
    label: 'Rectangle',
    dims: '300×250 · 336×280',
    ratio: 'rectangle',
    shortDim: '300×250',
    previewW: 32,
    previewH: 26,
    accent: 'ochre',
    desc: 'Workhorse programmatic unit with the deepest open-web buyer demand.'
  },
  banner: {
    label: 'Banner',
    dims: '728×90 · 468×60 · 320×50',
    ratio: 'banner',
    shortDim: '728×90',
    previewW: 52,
    previewH: 14,
    accent: 'emerald',
    desc: 'Horizontal leaderboard or mobile anchor unit offering clean scannable placement.'
  },
  skyscraper: {
    label: 'Skyscraper',
    dims: '160×600 · 300×600',
    ratio: 'skyscraper',
    shortDim: '160×600',
    previewW: 12,
    previewH: 28,
    accent: 'slate',
    desc: 'Vertical sidebar unit suited to long-form editorial research margins.'
  },
  native: {
    label: 'Native',
    dims: 'In-Feed Editorial Card',
    ratio: 'native',
    shortDim: 'In-Feed',
    previewW: 44,
    previewH: 20,
    accent: 'emerald',
    desc: 'Styled editorial recommendation clearly labeled as sponsored.'
  },
  video: {
    label: 'Video',
    dims: 'Pre-roll / Outstream',
    ratio: 'video',
    shortDim: '16:9',
    previewW: 42,
    previewH: 24,
    accent: 'emerald',
    desc: 'High-CPM motion slot; lazy-load and mute by default to preserve CWV.'
  },
  smartlink: {
    label: 'Smartlink',
    dims: 'Dynamic Redirect Link',
    ratio: 'smartlink',
    shortDim: 'Geo Auto',
    previewW: 38,
    previewH: 18,
    accent: 'slate',
    desc: 'Adaptive destination link routing visitors by geography, OS, and device.'
  }
};

export const VALID_FORMATS = ['auto', ...Object.keys(FORMAT_META)];

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x27;/gi, "'");
}

function stripTrailingUrlPunctuation(rawUrl = '') {
  let u = String(rawUrl || '').trim();
  while (u.length > 0) {
    const last = u[u.length - 1];
    if (last === ',' || last === ';' || last === '.' || last === ']' || last === ':' || last === '!' || last === "'" || last === '"') {
      u = u.slice(0, -1);
      continue;
    }
    if (last === ')') {
      const opens = (u.match(/\(/g) || []).length;
      const closes = (u.match(/\)/g) || []).length;
      if (closes > opens) {
        u = u.slice(0, -1);
        continue;
      }
    }
    break;
  }
  return u;
}

export function normalizeUrlInput(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`);
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function validateHttpUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return { valid: false, reason: 'URL is required' };
  if (url.length > 2048) return { valid: false, reason: 'URL exceeds 2048 characters' };
  if (/[\s\u0000-\u001f\u007f"<>]/.test(url)) {
    return { valid: false, reason: 'URL cannot contain spaces or invalid characters' };
  }
  if (!/^https?:\/\//i.test(url)) {
    const candidate = normalizeUrlInput(url);
    if (candidate !== url && isValidHttpUrl(candidate)) {
      return {
        valid: false,
        reason: 'Missing https:// prefix',
        suggestion: candidate
      };
    }
    return { valid: false, reason: 'URL must start with http:// or https://' };
  }
  if (url.length < 10) return { valid: false, reason: 'URL is too short' };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, reason: 'Only http:// and https:// URLs are allowed' };
    }
    const host = parsed.hostname;
    if (host === 'localhost' || (host.length >= 3 && host.includes('.'))) {
      return { valid: true, reason: '', normalized: url.replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`) };
    }
    return { valid: false, reason: 'Enter a valid domain name (e.g. example.com)' };
  } catch {
    return { valid: false, reason: 'Malformed URL syntax' };
  }
}

export function isValidHttpUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (url.length < 10 || url.length > 2048) return false;
  if (/[\s\u0000-\u001f\u007f"<>]/.test(url)) return false;
  if (!/^https?:\/\/[^/ ]+.*$/i.test(url)) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname;
    return host === 'localhost' || (host.length >= 3 && host.includes('.'));
  } catch {
    return false;
  }
}

export function extractDomainLabel(rawUrl) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

export function detectAdFormat({ url = '', label = '', size = '', raw = '' } = {}) {
  const hay = `${url} ${label} ${size} ${raw}`.toLowerCase();

  const sizeMatch = `${size} ${raw} ${url}`.match(/(?:^|[^a-z0-9])(\d{2,4})\s*[x×]\s*(\d{2,4})(?:$|[^a-z0-9])/i);
  let detectedSize = String(size || '').trim();
  if (sizeMatch) {
    const w = Number(sizeMatch[1]);
    const h = Number(sizeMatch[2]);
    // Ignore year-pair tokens like 2025x2026 in article paths
    const looksLikeYearPair = w >= 1990 && w <= 2100 && h >= 1990 && h <= 2100;
    if (!looksLikeYearPair && w >= 50 && h >= 40 && w <= 4000 && h <= 4000) {
      detectedSize = detectedSize || `${w}x${h}`;
      if (w >= 900 && h >= 500) return { format: 'full', size: detectedSize };
      if (Math.abs(w - h) <= 30 && w >= 180 && w <= 800) return { format: 'square', size: detectedSize };
      if (h >= 500 && w <= 320) return { format: 'skyscraper', size: detectedSize };
      if (w >= 280 && w <= 360 && h >= 220 && h <= 300) return { format: 'rectangle', size: detectedSize };
      if (w / Math.max(1, h) >= 3) return { format: 'banner', size: detectedSize };
    }
  }

  if (/(interstitial|vignette|full-?screen|full-?page|full[\s_-]?(?:view|ad|unit|slot))/.test(hay) || hay.trim() === 'full') {
    return { format: 'full', size: detectedSize || 'Full' };
  }
  if (/(popup|pop-up|popunder|pop-under|onclick|modal)/.test(hay)) {
    return { format: 'popup', size: detectedSize || 'Popup' };
  }
  if (/(preroll|outstream|instream|vast|vpaid|video|\.(mp4|m3u8|webm|mov)(?:[?#\s]|$))/.test(hay)) {
    return { format: 'video', size: detectedSize || '16:9' };
  }
  if (/(native|in-feed|infeed|taboola|outbrain|mgid|revcontent|sponsor)/.test(hay)) {
    return { format: 'native', size: detectedSize || 'Responsive' };
  }
  if (/(skyscraper|sidebar|halfpage|half-page|160x600|300x600|120x600)/.test(hay)) {
    return { format: 'skyscraper', size: detectedSize || '160x600' };
  }
  if (/(leaderboard|banner|billboard|728x90|468x60|320x50|970x250|970x90)/.test(hay)) {
    return { format: 'banner', size: detectedSize || '728x90' };
  }
  if (/(rectangle|medium-rect|mpu|300x250|336x280)/.test(hay)) {
    return { format: 'rectangle', size: detectedSize || '300x250' };
  }
  if (/(square|250x250|300x300|200x200)/.test(hay)) {
    return { format: 'square', size: detectedSize || '300x300' };
  }
  return { format: 'smartlink', size: detectedSize || 'Smartlink' };
}

export function resolveFormat(link) {
  if (!link) return { format: 'smartlink', size: '' };
  if (link.format && link.format !== 'auto' && FORMAT_META[link.format]) {
    return { format: link.format, size: link.size || FORMAT_META[link.format].shortDim };
  }
  return detectAdFormat(link);
}

export function parseSmartPasteDetailed(rawText = '', { maxLinks = 15, existingUrls = [] } = {}) {
  const results = [];
  const seen = new Set(
    (existingUrls || [])
      .map((u) => String(u || '').trim().replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`))
      .filter(Boolean)
  );
  let duplicatesSkipped = 0;
  let truncatedCount = 0;

  const pushUnique = (url, label, raw = '') => {
    const decodedUrl = decodeHtmlEntities(url);
    const cleanUrl = stripTrailingUrlPunctuation(decodedUrl).replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`);
    if (!isValidHttpUrl(cleanUrl)) return;
    if (seen.has(cleanUrl)) {
      duplicatesSkipped += 1;
      return;
    }
    if (results.length >= maxLinks) {
      truncatedCount += 1;
      return;
    }
    seen.add(cleanUrl);
    const cleanLabel = decodeHtmlEntities(String(label || '').replace(/\s+/g, ' ').trim());
    const hostLabel = extractDomainLabel(cleanUrl) || 'Ad Link';
    const detected = detectAdFormat({ url: cleanUrl, label: cleanLabel, raw });
    results.push({
      label: (cleanLabel || `${hostLabel} (${FORMAT_META[detected.format]?.label || 'Link'})`).trim().slice(0, 120),
      url: cleanUrl.slice(0, 2048),
      format: detected.format,
      size: detected.size.slice(0, 40)
    });
  };

  const text = String(rawText || '');

  // Markdown links: [Label](https://...)
  const mdLinkRe = /\[([^\]]{1,120})\]\((https?:\/\/[^\s)]+)\)/gi;
  for (const m of text.matchAll(mdLinkRe)) {
    pushUnique(m[2], m[1], m[0]);
  }

  // HTML anchor tags
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of text.matchAll(anchorRe)) {
    const inner = m[2].replace(/<[^>]+>/g, '').trim();
    pushUnique(m[1], inner, m[0]);
  }

  // Script / iframe / img src attributes
  const srcRe = /<(?:script|iframe|img)\b[^>]*src=["']([^"']+)["'][^>]*>/gi;
  for (const m of text.matchAll(srcRe)) {
    const altMatch = m[0].match(/(?:alt|title)=["']([^"']+)["']/i);
    pushUnique(m[1], altMatch?.[1] || '', m[0]);
  }

  // Plain URLs (optionally "Label | https://..." per line)
  for (const line of text.split(/\r?\n/)) {
    const pipe = line.match(/^\s*([^|]{1,100}?)\s*\|\s*(https?:\/\/\S+)\s*$/i);
    if (pipe) {
      pushUnique(pipe[2], pipe[1], line);
      continue;
    }
    const urlMatches = line.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
    for (const u of urlMatches) {
      pushUnique(u, '', line);
    }
  }

  return { links: results, duplicatesSkipped, truncatedCount };
}

export function parseSmartPaste(rawText = '') {
  return parseSmartPasteDetailed(rawText).links;
}

export function compareAds(a, b) {
  return (
    (Number(b?.priority) || 0) - (Number(a?.priority) || 0) ||
    (Number(b?.createdAt) || 0) - (Number(a?.createdAt) || 0) ||
    String(a?.id || '').localeCompare(String(b?.id || ''))
  );
}

export function filterAdsCollection(ads = [], { category = 'All', format = 'all', q = '' } = {}) {
  const cat = String(category || 'All').trim();
  const fmt = String(format || 'all').trim().toLowerCase();
  const query = String(q || '').trim().toLowerCase();

  return (Array.isArray(ads) ? ads : [])
    .filter((a) => a && Array.isArray(a.links) && a.links.length > 0)
    .filter((a) => !cat || cat === 'All' || (a.category || 'General') === cat)
    .map((a) => {
      if (!fmt || fmt === 'all') return a;
      const matchingLinks = a.links.filter((l) => resolveFormat(l).format === fmt);
      return { ...a, links: matchingLinks };
    })
    .filter((a) => a.links.length > 0)
    .filter((a) => {
      if (!query) return true;
      return (
        (a.title || '').toLowerCase().includes(query) ||
        (a.paragraph || '').toLowerCase().includes(query) ||
        (a.category || '').toLowerCase().includes(query) ||
        a.links.some(
          (l) => (l.label || '').toLowerCase().includes(query) || (l.url || '').toLowerCase().includes(query)
        )
      );
    })
    .sort(compareAds);
}

export function buildRoundRobinQueue(ads = [], globalPointer = 0) {
  if (!Array.isArray(ads) || !ads.length) return [];
  const validAds = ads.filter((a) => a && Array.isArray(a.links) && a.links.length > 0);
  if (!validAds.length) return [];
  const maxLinks = Math.max(0, ...validAds.map((a) => a.links.length));
  const baseQueue = [];
  for (let round = 0; round < maxLinks; round += 1) {
    for (let idx = 0; idx < validAds.length; idx += 1) {
      const ad = validAds[idx];
      const linkIdx = (round + (Number(ad.activeIndex) || 0)) % ad.links.length;
      const link = ad.links[linkIdx];
      baseQueue.push({
        adId: ad.id,
        slotPosition: (idx % 3) + 1,
        stackIndex: (idx % 3) + 1,
        round: round + 1,
        title: ad.title || '',
        category: ad.category || 'General',
        paragraph: ad.paragraph || '',
        link,
        linkNumber: linkIdx + 1,
        totalLinksInAd: ad.links.length
      });
    }
  }
  const rawPtr = Math.trunc(Number(globalPointer) || 0);
  if (!rawPtr || !baseQueue.length) return baseQueue;
  const ptr = ((rawPtr % baseQueue.length) + baseQueue.length) % baseQueue.length;
  return baseQueue.slice(ptr).concat(baseQueue.slice(0, ptr));
}

export function buildCyclicStream(ads = [], totalSlots = 12, globalPointer = 0) {
  const safeTotal = Math.max(0, Math.trunc(Number(totalSlots) || 0));
  const validAds = Array.isArray(ads) ? ads.filter((a) => a && Array.isArray(a.links) && a.links.length > 0) : [];
  if (!validAds.length) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      slotNumber: idx + 1,
      stackIndex: (idx % 3) + 1,
      round: Math.floor(idx / 3) + 1,
      empty: true
    }));
  }

  const queue = buildRoundRobinQueue(validAds, globalPointer);
  if (!queue.length) {
    return Array.from({ length: safeTotal }, (_, idx) => ({
      slotNumber: idx + 1,
      stackIndex: (idx % 3) + 1,
      round: Math.floor(idx / 3) + 1,
      empty: true
    }));
  }

  return Array.from({ length: safeTotal }, (_, idx) => {
    const item = queue[idx % queue.length];
    return {
      ...item,
      slotNumber: idx + 1,
      round: Math.floor(idx / validAds.length) + 1,
      empty: false
    };
  });
}

// Local-only illustrative preview dataset (never stored in Firestore or exposed in /api/public/ads.json)
export const DEMO_PREVIEW_ADS = [
  {
    id: 'demo-stack-1',
    title: 'Display Leaderboard & Inline Unit',
    category: 'Display',
    paragraph:
      'High-viewability responsive 728×90 banner and 300×250 rectangle rotation designed for reserved paragraph containers with zero layout shift (CLS).',
    links: [
      { label: 'Explore Ad Formats', url: 'https://adsweb.cloud.run/researches#niches-formats', format: 'banner', size: '728x90' },
      { label: 'Rectangle Specs', url: 'https://adsweb.cloud.run/researches#niches-formats', format: 'rectangle', size: '300x250' },
      { label: 'Square Unit Guide', url: 'https://adsweb.cloud.run/researches#niches-formats', format: 'square', size: '300x300' }
    ],
    activeIndex: 0,
    priority: 30,
    isDemo: true
  },
  {
    id: 'demo-stack-2',
    title: 'Verified Editorial Research Sponsorship',
    category: 'Native',
    paragraph:
      'Transparent in-feed native recommendation card labeled clearly as sponsored—pairing human-authored industry research with clean, non-deceptive advertiser placements.',
    links: [
      { label: 'Read 2026 AI Slop Study', url: 'https://adsweb.cloud.run/researches#ai-slop', format: 'native', size: 'Responsive' },
      { label: 'Check Disclosure Rules', url: 'https://adsweb.cloud.run/researches#regulations', format: 'native', size: 'Responsive' }
    ],
    activeIndex: 0,
    priority: 20,
    isDemo: true
  },
  {
    id: 'demo-stack-3',
    title: 'Video, Sidebar & Multi-Geo Smartlink',
    category: 'Smartlink',
    paragraph:
      'Adaptive rotation demonstrating high-CPM 16:9 outstream video, sticky 160×600 skyscrapers, fullscreen interstitial slots, and geo-routed smartlinks.',
    links: [
      { label: 'Compare RPM Calculator', url: 'https://adsweb.cloud.run/researches#calculator', format: 'video', size: '16:9' },
      { label: 'Global Tier 1–3 Data', url: 'https://adsweb.cloud.run/researches#countries', format: 'skyscraper', size: '160x600' },
      { label: 'Inspect Open Feeds', url: 'https://adsweb.cloud.run/about#feeds', format: 'smartlink', size: 'Smartlink' },
      { label: 'Full Viewport Specs', url: 'https://adsweb.cloud.run/researches#niches-formats', format: 'full', size: 'Full' },
      { label: 'Popup Fallback Policy', url: 'https://adsweb.cloud.run/researches#playbook', format: 'popup', size: 'Popup' }
    ],
    activeIndex: 0,
    priority: 10,
    isDemo: true
  }
];
