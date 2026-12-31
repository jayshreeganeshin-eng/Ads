export const FORMAT_META = {
  full: { label: 'Full', dims: 'Interstitial / Fullscreen', ratio: 'full' },
  popup: { label: 'Popup', dims: 'Popunder / Modal', ratio: 'popup' },
  square: { label: 'Square', dims: '250×250 · 300×300', ratio: 'square' },
  rectangle: { label: 'Rectangle', dims: '300×250 · 336×280', ratio: 'rectangle' },
  banner: { label: 'Banner', dims: '728×90 · 468×60 · 320×50', ratio: 'banner' },
  skyscraper: { label: 'Skyscraper', dims: '160×600 · 300×600', ratio: 'skyscraper' },
  native: { label: 'Native', dims: 'In-Feed Editorial Card', ratio: 'native' },
  video: { label: 'Video', dims: 'Pre-roll / Outstream', ratio: 'video' },
  smartlink: { label: 'Smartlink', dims: 'Dynamic Redirect Link', ratio: 'smartlink' }
};

export const VALID_FORMATS = ['auto', ...Object.keys(FORMAT_META)];

export function detectAdFormat({ url = '', label = '', size = '', raw = '' } = {}) {
  const hay = `${url} ${label} ${size} ${raw}`.toLowerCase();

  const sizeMatch = `${size} ${raw} ${url}`.match(/(\d{2,4})\s*[x×]\s*(\d{2,4})/i);
  let detectedSize = size?.trim() || '';
  if (sizeMatch) {
    const w = Number(sizeMatch[1]);
    const h = Number(sizeMatch[2]);
    detectedSize = detectedSize || `${w}x${h}`;
    if (w >= 900 && h >= 500) return { format: 'full', size: detectedSize };
    if (Math.abs(w - h) <= 30 && w >= 180) return { format: 'square', size: detectedSize };
    if (h >= 500 && w <= 320) return { format: 'skyscraper', size: detectedSize };
    if (w >= 280 && w <= 360 && h >= 220 && h <= 300) return { format: 'rectangle', size: detectedSize };
    if (w / Math.max(1, h) >= 3) return { format: 'banner', size: detectedSize };
  }

  if (/(interstitial|vignette|fullscreen|full-page|fullpage|\bfull\b)/.test(hay)) {
    return { format: 'full', size: detectedSize || 'Full' };
  }
  if (/(popup|pop-up|popunder|pop-under|onclick|modal)/.test(hay)) {
    return { format: 'popup', size: detectedSize || 'Popup' };
  }
  if (/(preroll|outstream|instream|vast|vpaid|video|\.mp4|\.m3u8)/.test(hay)) {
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
    return { format: link.format, size: link.size || FORMAT_META[link.format].dims };
  }
  return detectAdFormat(link);
}

export function parseSmartPaste(rawText = '') {
  const results = [];
  const seen = new Set();

  const pushUnique = (url, label, raw = '') => {
    const cleanUrl = (url || '').trim().replace(/[),.;]+$/, '');
    if (!/^https?:\/\/[^\s"'<>]+$/i.test(cleanUrl)) return;
    if (seen.has(cleanUrl)) return;
    seen.add(cleanUrl);
    let hostLabel = '';
    try {
      hostLabel = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      hostLabel = 'Ad Link';
    }
    const detected = detectAdFormat({ url: cleanUrl, label, raw });
    results.push({
      label: (label || `${hostLabel} (${FORMAT_META[detected.format]?.label || 'Link'})`).trim().slice(0, 120),
      url: cleanUrl.slice(0, 2048),
      format: detected.format,
      size: detected.size.slice(0, 40)
    });
  };

  // HTML anchor tags
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of rawText.matchAll(anchorRe)) {
    const inner = m[2].replace(/<[^>]+>/g, '').trim();
    pushUnique(m[1], inner, m[0]);
  }

  // Script / iframe / img src attributes
  const srcRe = /<(?:script|iframe|img)\b[^>]*src=["']([^"']+)["'][^>]*>/gi;
  for (const m of rawText.matchAll(srcRe)) {
    const altMatch = m[0].match(/alt=["']([^"']+)["']/i);
    pushUnique(m[1], altMatch?.[1] || '', m[0]);
  }

  // Plain URLs (optionally "Label | https://..." per line)
  for (const line of rawText.split(/\r?\n/)) {
    const pipe = line.match(/^\s*([^|]{1,100}?)\s*\|\s*(https?:\/\/\S+)\s*$/i);
    if (pipe) {
      pushUnique(pipe[2], pipe[1], line);
      continue;
    }
    const urlMatches = line.match(/https?:\/\/[^\s"'<>]+/gi) || [];
    for (const u of urlMatches) {
      pushUnique(u, '', line);
    }
  }

  return results.slice(0, 15);
}

export function buildCyclicStream(ads = [], totalSlots = 12, globalPointer = 0) {
  if (!ads.length) {
    return Array.from({ length: totalSlots }, (_, idx) => ({
      slotNumber: idx + 1,
      stackIndex: (idx % 3) + 1,
      empty: true
    }));
  }

  const queue = [];
  const maxLinks = Math.max(1, ...ads.map((a) => (a.links?.length || 0)));
  for (let round = 0; round < maxLinks; round += 1) {
    for (let i = 0; i < ads.length; i += 1) {
      const ad = ads[i];
      if (!ad.links?.length) continue;
      const linkIdx = (round + (ad.activeIndex || 0) + globalPointer) % ad.links.length;
      const link = ad.links[linkIdx];
      queue.push({
        adId: ad.id,
        title: ad.title || '',
        paragraph: ad.paragraph || '',
        category: ad.category || 'General',
        link,
        stackIndex: (i % 3) + 1,
        linkNumber: linkIdx + 1,
        totalLinksInAd: ad.links.length
      });
    }
  }

  if (!queue.length) {
    return Array.from({ length: totalSlots }, (_, idx) => ({
      slotNumber: idx + 1,
      stackIndex: (idx % 3) + 1,
      empty: true
    }));
  }

  return Array.from({ length: totalSlots }, (_, idx) => {
    const item = queue[(idx + globalPointer) % queue.length];
    return {
      ...item,
      slotNumber: idx + 1,
      empty: false
    };
  });
}
