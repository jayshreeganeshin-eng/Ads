import React from 'react';
import { resolveFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';
import { AdEmbed } from './AdEmbed';

export function AdSlot({
  slotNumber = 1,
  ads = [],
  globalPointer = 0,
  compact = false,
  settings = DEFAULT_SETTINGS,
  isDemo = false,
  onTryPreview
}) {
  const cfg = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const openNewTab = cfg.openInNewTab !== false;
  const dense = cfg.cardDensity === 'compact' || compact;
  const validAds = Array.isArray(ads) ? ads.filter((a) => a && Array.isArray(a.links) && a.links.length > 0) : [];

  if (validAds.length === 0) {
    if (cfg.showEmptyPlaceholders === false) return null;
    const stackPos = ((slotNumber - 1) % 3) + 1;
    return (
      <aside className="ad-slot ad-slot-empty" aria-label={`Ad slot ${slotNumber}`}>
        <div className="ad-slot-meta">
          <span className="slot-tag slot-tag-neutral">Ad Slot #{slotNumber}</span>
          <span className="slot-hint">
            Cyclic Stack {stackPos}/3 · {onTryPreview ? 'Try “Try Preview Stack” to test live rotation' : 'Ready for live campaigns'}
          </span>
        </div>
        {onTryPreview && cfg.showPreviewButton ? (
          <button type="button" className="btn btn-sm" onClick={onTryPreview}>
            Try Preview Stack
          </button>
        ) : (
          <span className="slot-hint mono">1 → 2 → 3 → 1</span>
        )}
      </aside>
    );
  }

  const effectivePointer = Math.max(0, Math.trunc(Number(globalPointer) || 0));
  const adIndex = (slotNumber - 1 + effectivePointer) % validAds.length;
  const ad = validAds[adIndex];
  const links = ad.links;
  const linkIndex =
    (Math.floor((slotNumber - 1) / validAds.length) + effectivePointer + (ad.activeIndex || 0)) % links.length;
  const link = links[linkIndex] || links[0];
  const resolved = resolveFormat(link);
  const isInternalPreview = isDemo || ad?.isDemo;
  const rawCopy = (ad.paragraph || '').trim();
  const hasCustomCopy = rawCopy && rawCopy.toLowerCase() !== 'sponsored paragraph placement';

  return (
    <aside
      className={`ad-slot ad-slot-live ad-slot-content-card ad-slot-format-${resolved.format} ${dense ? 'ad-slot-dense' : ''}`}
      aria-label={`Sponsored ad slot ${slotNumber}`}
    >
      {hasCustomCopy ? (
        <div className="ad-slot-content-head">
          <p className="ad-slot-copy" style={{ marginBottom: 0 }}>
            {dense && rawCopy.length > 160 ? `${rawCopy.slice(0, 157)}…` : rawCopy}
          </p>
        </div>
      ) : null}

      {link ? (
        <AdEmbed
          link={link}
          title={ad.title}
          paragraph={hasCustomCopy ? '' : rawCopy}
          format={resolved.format}
          eager={slotNumber <= 2}
          compact={dense}
          isDemo={isInternalPreview}
          openInNewTab={openNewTab}
        />
      ) : null}
    </aside>
  );
}
