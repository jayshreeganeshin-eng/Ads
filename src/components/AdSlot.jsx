import React, { useState } from 'react';
import { ExternalLink, RefreshCw, ArrowUpRight, MousePointerClick } from 'lucide-react';
import { FORMAT_META, resolveFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

export function AdSlot({
  slotNumber = 1,
  ads = [],
  globalPointer = 0,
  compact = false,
  settings = DEFAULT_SETTINGS,
  isDemo = false,
  onTryPreview
}) {
  const [localOffset, setLocalOffset] = useState(0);

  const cfg = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const showBadges = cfg.showAdBadges !== false;
  const wholeClickable = cfg.wholeCardClickable !== false;
  const openNewTab = cfg.openInNewTab !== false;
  const fullWidthCta = cfg.showCtaFullWidth !== false;
  const autoAdvance = cfg.autoAdvanceOnClick !== false;
  const dense = cfg.cardDensity === 'compact' || compact;

  if (!ads || ads.length === 0) {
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

  const effectivePointer = globalPointer + localOffset;
  const adIndex = (slotNumber - 1 + effectivePointer) % ads.length;
  const ad = ads[adIndex];
  const links = ad?.links || [];
  const linkIndex = links.length
    ? (Math.floor((slotNumber - 1) / Math.max(1, ads.length)) + effectivePointer + (ad.activeIndex || 0)) % links.length
    : 0;
  const link = links[linkIndex] || links[0];
  const resolved = resolveFormat(link);
  const meta = FORMAT_META[resolved.format] || FORMAT_META.smartlink;
  const stackPos = (adIndex % 3) + 1;
  const isInternalPreview = isDemo || ad?.isDemo;
  const ctaLabel = link?.label || cfg.ctaDefaultLabel || 'Open Offer';

  const handleLinkClick = () => {
    if (autoAdvance) {
      setTimeout(() => setLocalOffset((prev) => prev + 1), 150);
    }
  };

  return (
    <aside
      className={`ad-slot ad-slot-live ad-slot-format-${resolved.format} ${wholeClickable ? 'ad-slot-clickable' : ''} ${dense ? 'ad-slot-dense' : ''}`}
      aria-label={`Sponsored ad slot ${slotNumber}`}
    >
      {showBadges ? (
        <div className="ad-slot-meta">
          <span className="slot-tag">
            {isInternalPreview ? `Preview #${slotNumber}` : `Ad Slot #${slotNumber}`} · Stack {stackPos}
          </span>
          <span className="format-badge">
            {meta.label}
            {resolved.size ? ` · ${resolved.size}` : ''}
          </span>
          {ad.category ? <span className="slot-hint">{ad.category}</span> : null}
          {links.length > 1 ? (
            <span className="slot-hint mono" style={{ marginLeft: 'auto' }}>
              {linkIndex + 1}/{links.length}
            </span>
          ) : null}
        </div>
      ) : null}

      {ad.title ? <div className="ad-slot-title">{ad.title}</div> : null}
      <p className="ad-slot-copy">
        {dense && ad.paragraph.length > 190 ? `${ad.paragraph.slice(0, 187)}…` : ad.paragraph}
      </p>

      <div className={`ad-slot-footer ${fullWidthCta ? 'ad-slot-footer-stack' : ''}`}>
        {link ? (
          <a
            className={`btn btn-primary ad-cta-btn ${wholeClickable ? 'ad-card-stretched-link' : ''} ${fullWidthCta ? 'btn-block' : 'btn-sm'}`}
            href={link.url}
            target={openNewTab ? '_blank' : undefined}
            rel={openNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
            onClick={handleLinkClick}
          >
            <span>{ctaLabel}</span>
            {openNewTab ? <ExternalLink size={15} aria-hidden="true" /> : <ArrowUpRight size={15} aria-hidden="true" />}
          </a>
        ) : null}

        <div className="ad-slot-actions-row">
          {cfg.clickHintText && wholeClickable ? (
            <span className="slot-hint ad-click-hint">
              <MousePointerClick size={12} aria-hidden="true" />
              {cfg.clickHintText}
            </span>
          ) : <span />}

          <button
            type="button"
            className="btn btn-ghost btn-sm ad-slot-next-btn"
            onClick={(e) => {
              e.stopPropagation();
              setLocalOffset((prev) => prev + 1);
            }}
            aria-label={`Rotate ad slot ${slotNumber}`}
          >
            <RefreshCw size={13} aria-hidden="true" />
            Next
          </button>
        </div>
      </div>
    </aside>
  );
}
