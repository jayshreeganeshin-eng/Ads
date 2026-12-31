import React, { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { FORMAT_META, resolveFormat } from '../utils/adFormats';

export function AdSlot({ slotNumber = 1, ads = [], globalPointer = 0, compact = false }) {
  const [localOffset, setLocalOffset] = useState(0);

  if (!ads || ads.length === 0) {
    const stackPos = ((slotNumber - 1) % 3) + 1;
    return (
      <aside className="ad-slot ad-slot-empty" aria-label={`Ad slot ${slotNumber}`}>
        <div className="ad-slot-meta">
          <span className="slot-tag slot-tag-neutral">Ad Slot #{slotNumber}</span>
          <span className="slot-hint">Cyclic Stack {stackPos}/3 · Ready for live campaigns</span>
        </div>
        <span className="slot-hint mono">1 → 2 → 3 → 1</span>
      </aside>
    );
  }

  const effectivePointer = globalPointer + localOffset;
  const adIndex = (slotNumber - 1 + effectivePointer) % ads.length;
  const ad = ads[adIndex];
  const links = ad?.links || [];
  const linkIndex = links.length ? (Math.floor((slotNumber - 1) / Math.max(1, ads.length)) + effectivePointer + (ad.activeIndex || 0)) % links.length : 0;
  const link = links[linkIndex] || links[0];
  const resolved = resolveFormat(link);
  const meta = FORMAT_META[resolved.format] || FORMAT_META.smartlink;
  const stackPos = (adIndex % 3) + 1;

  return (
    <aside
      className={`ad-slot ad-slot-live ad-slot-format-${resolved.format}`}
      aria-label={`Sponsored ad slot ${slotNumber}`}
    >
      <div className="ad-slot-meta">
        <span className="slot-tag">Ad Slot #{slotNumber} · Stack {stackPos}</span>
        <span className="format-badge">{meta.label}{resolved.size ? ` · ${resolved.size}` : ''}</span>
        {ad.category ? <span className="slot-hint">{ad.category}</span> : null}
      </div>

      {ad.title ? <div className="ad-slot-title">{ad.title}</div> : null}
      <p className="ad-slot-copy">
        {compact && ad.paragraph.length > 210 ? `${ad.paragraph.slice(0, 207)}…` : ad.paragraph}
      </p>

      <div className="ad-slot-footer">
        <div className="ad-slot-links">
          {link ? (
            <a
              className="btn btn-primary btn-sm"
              href={link.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              {link.label}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : null}
          {links.length > 1 ? (
            <span className="slot-hint mono">
              Link {linkIndex + 1}/{links.length}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setLocalOffset((prev) => prev + 1)}
          aria-label={`Rotate ad slot ${slotNumber}`}
        >
          <RefreshCw size={13} aria-hidden="true" />
          Next
        </button>
      </div>
    </aside>
  );
}
