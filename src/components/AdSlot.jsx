import React, { memo, useEffect, useRef, useState } from 'react';
import { resolveFormat } from '../../shared/adFormats.js';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';
import { AdEmbed } from './AdEmbed';

export const AdSlot = memo(function AdSlot({
  slotNumber = 1,
  ads = [],
  globalPointer = 0,
  compact = false,
  settings = DEFAULT_SETTINGS,
  isDemo = false,
  onTryPreview
}) {
  const cfg = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const dense = cfg.cardDensity === 'compact' || compact;
  const validAds = Array.isArray(ads) ? ads.filter((a) => a && Array.isArray(a.links) && a.links.length > 0) : [];
  const [localShift, setLocalShift] = useState(0);
  const advanceTimerRef = useRef(null);

  useEffect(() => () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
  }, []);

  if (validAds.length === 0) {
    if (cfg.showEmptyPlaceholders === false) return null;
    return (
      <aside className="ad-slot ad-slot-empty ad-slot-logo-only" aria-label={`Ad slot ${slotNumber}`}>
        <img
          src="/logo-mark.svg"
          alt=""
          width="36"
          height="36"
          className="ad-embed-loader-logo ad-slot-empty-logo"
        />
        {onTryPreview && cfg.showPreviewButton ? (
          <button type="button" className="btn btn-sm" onClick={onTryPreview}>
            Try Preview Stack
          </button>
        ) : null}
      </aside>
    );
  }

  const effectivePointer = Math.max(0, Math.trunc(Number(globalPointer) || 0));
  const adIndex = (slotNumber - 1 + effectivePointer) % validAds.length;
  const ad = validAds[adIndex];
  const links = ad.links;
  const linkIndex =
    (Math.floor((slotNumber - 1) / validAds.length) + effectivePointer + localShift + (ad.activeIndex || 0)) % links.length;
  const link = links[linkIndex] || links[0];
  const resolved = resolveFormat(link);
  const isInternalPreview = isDemo || ad?.isDemo;
  const rawCopy = (ad.paragraph || '').trim();
  const hasCustomCopy = rawCopy && rawCopy.toLowerCase() !== 'sponsored paragraph placement';

  const handleClick = () => {
    if (cfg.autoAdvanceOnClick !== false && links.length > 1) {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => {
        setLocalShift((s) => s + 1);
      }, 150);
    }
  };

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
          settings={cfg}
          onLinkClick={handleClick}
        />
      ) : null}
    </aside>
  );
});
