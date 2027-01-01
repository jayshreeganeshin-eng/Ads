import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ExternalLink,
  Pause,
  Play,
  PlusCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { AdEmbed, formatDisplayDomain } from '../components/AdEmbed';
import {
  DEMO_PREVIEW_ADS,
  FORMAT_META,
  buildCyclicStream,
  compareAds,
  resolveFormat
} from '../../shared/adFormats.js';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

const INTRO_PARAGRAPHS = [
  'Welcome to the live Ads page—built specifically to display unlimited rotating paragraph ad slots arranged in a repeating 1 → 2 → 3 → 1 cyclic stack.',
  'Every active campaign rotates evenly across both paragraph breaks and the infinite-scroll feed above, automatically classifying banners, rectangles, squares, skyscrapers, fullscreen interstitials, popups, native cards, video placements, and smartlinks.',
  'Scroll down continuously to load additional cyclic batches without limit, or click into Ad’s Research, Ad’s Companies, Blog, and About to inspect every benchmark and article alongside live inline placements.'
];

const AUTO_SCROLL_SOFT_CAP = 120;

export function AdsPage({
  snapshot,
  snapshotStatus = 'ready',
  settings: propSettings,
  globalPointer,
  isAutoCycling,
  onToggleAutoCycle,
  onCycleAll,
  onNavigate
}) {
  const cfg = useMemo(
    () => ({ ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) }),
    [propSettings, snapshot?.settings]
  );

  const liveAds = snapshot?.ads || [];
  const [useDemo, setUseDemo] = useState(false);
  const [visibleCount, setVisibleCount] = useState(cfg.initialSlots || 12);
  const [autoLoad, setAutoLoad] = useState(cfg.showAutoLoadScroll !== false);
  const [cardOffsets, setCardOffsets] = useState({});
  const sentinelRef = useRef(null);
  const clickTimersRef = useRef([]);

  useEffect(() => () => {
    clickTimersRef.current.forEach((t) => clearTimeout(t));
    clickTimersRef.current = [];
  }, []);

  useEffect(() => {
    setVisibleCount(cfg.initialSlots || 12);
  }, [cfg.initialSlots]);

  useEffect(() => {
    setAutoLoad(cfg.showAutoLoadScroll !== false);
  }, [cfg.showAutoLoadScroll]);

  const activeSourceAds = useDemo && liveAds.length === 0 ? DEMO_PREVIEW_ADS : liveAds;

  const filteredAds = useMemo(() => {
    const categoryFilter = cfg.defaultCategory || 'All';
    const formatFilter = cfg.defaultFormat || 'all';
    const list = activeSourceAds
      .filter((a) => categoryFilter === 'All' || a.category === categoryFilter)
      .map((a) => {
        if (formatFilter === 'all') return a;
        const matchingLinks = (a.links || []).filter((l) => resolveFormat(l).format === formatFilter);
        return { ...a, links: matchingLinks };
      })
      .filter((a) => a.links && a.links.length > 0)
      .sort(compareAds);

    // Never leave the public Home page blank if an admin default filter matches 0 live ads
    if (list.length === 0 && activeSourceAds.length > 0) {
      return [...activeSourceAds]
        .filter((a) => a.links && a.links.length > 0)
        .sort(compareAds);
    }
    return list;
  }, [activeSourceAds, cfg.defaultCategory, cfg.defaultFormat]);

  const adsById = useMemo(() => {
    const map = new Map();
    filteredAds.forEach((a) => map.set(a.id, a));
    return map;
  }, [filteredAds]);

  const streamItems = useMemo(
    () => buildCyclicStream(filteredAds, visibleCount, globalPointer),
    [filteredAds, visibleCount, globalPointer]
  );

  const viewMode = cfg.defaultViewMode === 'table' ? 'table' : 'cards';
  const hasRenderableSlots = filteredAds.length > 0 || cfg.showEmptyPlaceholders !== false;
  const isInitialLoading = snapshotStatus === 'loading' && liveAds.length === 0 && !useDemo;

  // Infinite scroll auto-loader with soft cap to avoid runaway iframe mounting
  useEffect(() => {
    if (!autoLoad || !cfg.showStreamSection || !hasRenderableSlots || isInitialLoading) return undefined;
    if (visibleCount >= AUTO_SCROLL_SOFT_CAP) return undefined;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          const step = Math.max(3, cfg.loadMoreStep || 6);
          setVisibleCount((prev) => Math.min(AUTO_SCROLL_SOFT_CAP, prev + step));
        }
      },
      { rootMargin: '180px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [autoLoad, cfg.showStreamSection, cfg.loadMoreStep, hasRenderableSlots, isInitialLoading, visibleCount]);

  const totalLinks = activeSourceAds.reduce((sum, a) => sum + (a.links?.length || 0), 0);
  const dense = cfg.cardDensity === 'compact';
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);

  const handleLinkClick = (slotNumber) => {
    if (cfg.autoAdvanceOnClick !== false) {
      const t = setTimeout(() => {
        clickTimersRef.current = clickTimersRef.current.filter((id) => id !== t);
        setCardOffsets((prev) => ({ ...prev, [slotNumber]: (prev[slotNumber] || 0) + 1 }));
      }, 150);
      clickTimersRef.current.push(t);
    }
  };

  const resolveItemLink = (item) => {
    const localShift = cardOffsets[item.slotNumber] || 0;
    const matchedAd = adsById.get(item.adId);
    const allAdLinks = matchedAd?.links?.length ? matchedAd.links : [item.link];
    const rotatedIdx = (item.linkNumber - 1 + localShift) % allAdLinks.length;
    return allAdLinks[rotatedIdx] || item.link;
  };

  const heroSection = (
    <section className="hero hero-bottom">
      <div className="container hero-grid">
        <div>
          {cfg.heroEyebrow ? <div className="hero-eyebrow">{cfg.heroEyebrow}</div> : null}
          <h1>{cfg.heroTitle || DEFAULT_SETTINGS.heroTitle}</h1>
          <p className="hero-lead">{cfg.heroSubtitle || DEFAULT_SETTINGS.heroSubtitle}</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onCycleAll}>
              <RefreshCw size={15} aria-hidden="true" />
              Cycle All Stacks (1 → 2 → 3)
            </button>
            <button
              type="button"
              className={`btn ${isAutoCycling ? 'btn-active-emerald' : ''}`}
              onClick={onToggleAutoCycle}
            >
              {isAutoCycling ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {isAutoCycling ? 'Auto-Cycling' : 'Auto-Cycle'}
            </button>
            {cfg.showPreviewButton && liveAds.length === 0 ? (
              <button
                type="button"
                className={`btn ${useDemo ? 'btn-active-ochre' : ''}`}
                onClick={() => setUseDemo((d) => !d)}
              >
                <Sparkles size={15} aria-hidden="true" />
                {useDemo ? 'Exit Preview Stack' : 'Try Preview Stack'}
              </button>
            ) : null}
            <a
              href="/researches"
              className="btn btn-ghost"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/researches');
              }}
            >
              Read Ad's Research
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        {cfg.showStatsStrip !== false ? (
          <div className="stat-strip" aria-label="Live stack metrics">
            <div className="stat-item">
              <div className="stat-value">{activeSourceAds.length}</div>
              <div className="stat-label">
                {useDemo && liveAds.length === 0 ? 'Preview Paragraph Ads' : 'Active Paragraph Ads'}
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{totalLinks}</div>
              <div className="stat-label">Total Stacked Links</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{visibleCount}</div>
              <div className="stat-label">Rendered Infinite Slots</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">1→2→3</div>
              <div className="stat-label">Cyclic Rotation Mode</div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );

  const streamSection = cfg.showStreamSection !== false ? (
    <section className="section stream-first-section" id="infinite-ad-stream">
      <div className="container">
        {cfg.activeNotice ? (
          <div className="alert alert-success" role="status" style={{ marginBottom: '12px' }}>
            {cfg.activeNotice}
          </div>
        ) : null}

        {isInitialLoading ? (
          <div className="stack-grid" aria-busy="true" aria-label="Loading">
            {Array.from({ length: Math.min(6, cfg.initialSlots || 6) }, (_, idx) => (
              <div key={`skel-${idx}`} className="ad-slot ad-slot-skeleton-card">
                <img src="/logo-mark.svg" alt="" width="44" height="44" className="ad-embed-loader-logo" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {liveAds.length === 0 && !useDemo ? (
              <div className="alert alert-warn alert-flex" style={{ marginBottom: '12px' }}>
                <span>
                  {snapshotStatus === 'error'
                    ? 'Unable to reach live ad feed right now. Preview the local rotating stack below.'
                    : 'No live ads are published yet. Click '}
                  {snapshotStatus !== 'error' ? <strong>Try Preview Stack</strong> : null}
                  {snapshotStatus !== 'error' ? ' to preview rotating ads right here.' : null}
                </span>
                {cfg.showPreviewButton ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setUseDemo(true)}>
                    <Sparkles size={13} aria-hidden="true" />
                    Try Preview Stack
                  </button>
                ) : null}
              </div>
            ) : null}

            {viewMode === 'cards' ? (
              <div className="stack-grid">
                {streamItems.map((item) => {
                  if (item.empty) {
                    if (cfg.showEmptyPlaceholders === false) return null;
                    return (
                      <aside
                        key={`empty-${item.slotNumber}`}
                        className="ad-slot ad-slot-empty ad-slot-empty-card ad-slot-logo-only"
                        aria-label={`Ad slot ${item.slotNumber}`}
                      >
                        <img
                          src="/logo-mark.svg"
                          alt=""
                          width="44"
                          height="44"
                          className="ad-embed-loader-logo"
                        />
                      </aside>
                    );
                  }

                  const activeLink = resolveItemLink(item);
                  const fmt = resolveFormat(activeLink);
                  const rawCopy = (item.paragraph || '').trim();
                  const hasCustomCopy = rawCopy && rawCopy.toLowerCase() !== 'sponsored paragraph placement';

                  return (
                    <article
                      key={`card-${item.slotNumber}`}
                      className={`ad-slot ad-slot-live ad-slot-content-card ad-slot-format-${fmt.format} ${dense ? 'ad-slot-dense' : ''}`}
                      aria-label={`Sponsored ad slot ${item.slotNumber}`}
                    >
                      {hasCustomCopy ? (
                        <div className="ad-slot-content-head">
                          <p className="ad-slot-copy" style={{ marginBottom: 0 }}>
                            {dense && rawCopy.length > 140 ? `${rawCopy.slice(0, 137)}…` : rawCopy}
                          </p>
                        </div>
                      ) : null}

                      <AdEmbed
                        link={activeLink}
                        title={item.title}
                        paragraph={hasCustomCopy ? '' : rawCopy}
                        format={fmt.format}
                        eager={item.slotNumber <= 2}
                        compact={dense}
                        isDemo={useDemo && liveAds.length === 0}
                        settings={cfg}
                        onLinkClick={() => handleLinkClick(item.slotNumber)}
                      />
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Slot</th>
                      <th>Stack</th>
                      <th>Format</th>
                      <th>Ad Content</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {streamItems.map((item) => {
                      if (item.empty) {
                        if (cfg.showEmptyPlaceholders === false) return null;
                        return (
                          <tr key={`row-empty-${item.slotNumber}`}>
                            <td className="mono">#{item.slotNumber}</td>
                            <td className="mono">{item.stackIndex}/3</td>
                            <td><span className="slot-hint mono">—</span></td>
                            <td>
                              <img src="/logo-mark.svg" alt="" width="28" height="28" className="ad-embed-loader-logo" style={{ width: '28px', height: '28px', borderRadius: '7px' }} />
                            </td>
                            <td>—</td>
                          </tr>
                        );
                      }
                      const activeLink = resolveItemLink(item);
                      const fmt = resolveFormat(activeLink);
                      const meta = FORMAT_META[fmt.format] || FORMAT_META.smartlink;
                      const domain = formatDisplayDomain(activeLink.url);
                      const rawCopy = (item.paragraph || '').trim();
                      const safeCopy = rawCopy && rawCopy.toLowerCase() !== 'sponsored paragraph placement' ? rawCopy : '';
                      return (
                        <tr key={`row-${item.slotNumber}`}>
                          <td className="mono">#{item.slotNumber}</td>
                          <td className="mono">{item.stackIndex}/3</td>
                          <td><span className="format-badge">{meta.label}</span></td>
                          <td style={{ minWidth: '240px', padding: '6px' }}>
                            <AdEmbed
                              link={activeLink}
                              title={item.title}
                              paragraph={safeCopy}
                              format={fmt.format}
                              eager={item.slotNumber <= 2}
                              compact
                              isDemo={useDemo && liveAds.length === 0}
                              settings={cfg}
                              onLinkClick={() => handleLinkClick(item.slotNumber)}
                            />
                          </td>
                          <td>
                            <a
                              href={activeLink.url}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              className="ad-inline-domain-link mono"
                              onClick={() => handleLinkClick(item.slotNumber)}
                            >
                              {domain}
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div ref={sentinelRef} className="load-more-bar">
              <span className="slot-hint mono">
                Showing slots 1–{visibleCount} ·{' '}
                {autoLoad
                  ? visibleCount >= AUTO_SCROLL_SOFT_CAP
                    ? 'Auto-load paused (click to load more)'
                    : 'Auto-load on scroll'
                  : 'Manual load mode'}
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setAutoLoad((prev) => !prev)}
                >
                  {autoLoad ? <Pause size={13} /> : <Play size={13} />}
                  {autoLoad ? 'Pause Auto-Load' : 'Resume Auto-Load'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setVisibleCount((prev) => prev + Math.max(3, cfg.loadMoreStep || 6))}
                >
                  <PlusCircle size={14} aria-hidden="true" />
                  Load {Math.max(3, cfg.loadMoreStep || 6)} More Slots
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                >
                  <ArrowUp size={13} aria-hidden="true" />
                  Top
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  ) : null;

  const introParagraphsSection = (
    <section className="section">
      <div className="container">
        <div className="editorial-flow">
          {INTRO_PARAGRAPHS.map((para, idx) => (
            <div key={idx} className="editorial-pair">
              <p className="editorial-paragraph">{para}</p>
              {cfg.showParagraphAds !== false && (idx + 1) % freq === 0 ? (
                <AdSlot
                  slotNumber={Math.floor(idx / freq) + 1}
                  ads={filteredAds}
                  globalPointer={globalPointer}
                  settings={cfg}
                  isDemo={useDemo && liveAds.length === 0}
                  onTryPreview={liveAds.length === 0 ? () => setUseDemo(true) : undefined}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // Permanently locked: Ads FIRST, paragraphs second, Hero + Stats at bottom
  return (
    <>
      {streamSection}
      {introParagraphsSection}
      {heroSection}
    </>
  );
}
