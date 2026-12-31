import React, { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { FORMAT_META, resolveFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';
import { AdEmbed, formatDisplayDomain } from './AdEmbed';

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
  const openNewTab = cfg.openInNewTab !== false;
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
  const rawCopy = (ad.paragraph || '').trim();
  const hasCustomCopy = rawCopy && rawCopy.toLowerCase() !== 'sponsored paragraph placement';
  const domain = link ? formatDisplayDomain(link.url) : '';

  const handleLinkClick = () => {
    if (autoAdvance) {
      setTimeout(() => setLocalOffset((prev) => prev + 1), 150);
    }
  };

  return (
    <aside
      className={`ad-slot ad-slot-live ad-slot-content-card ad-slot-format-${resolved.format} ${dense ? 'ad-slot-dense' : ''}`}
      aria-label={`Sponsored ad slot ${slotNumber}`}
    >
      {showBadges || hasCustomCopy ? (
        <div className="ad-slot-content-head">
          {showBadges ? (
            <div className="ad-slot-meta" style={{ marginBottom: hasCustomCopy ? '6px' : 0 }}>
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

          {hasCustomCopy ? (
            <p className="ad-slot-copy" style={{ marginBottom: 0 }}>
              {dense && rawCopy.length > 160 ? `${rawCopy.slice(0, 157)}…` : rawCopy}
            </p>
          ) : null}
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

      <div className="ad-slot-content-foot">
        {link ? (
          <a
            href={link.url}
            target={openNewTab ? '_blank' : undefined}
            rel={openNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
            className="ad-inline-domain-link mono"
            onClick={handleLinkClick}
          >
            <span>{domain}</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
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
          <RefreshCw size={12} aria-hidden="true" />
          Next
        </button>
      </div>
    </aside>
  );
}
