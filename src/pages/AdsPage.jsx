import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  RefreshCw,
  PlusCircle,
  Play,
  Pause,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowRight,
  MousePointerClick,
  Search,
  ArrowUpRight
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  DEMO_PREVIEW_ADS,
  FORMAT_META,
  buildCyclicStream,
  resolveFormat
} from '../utils/adFormats';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

const INTRO_PARAGRAPHS = [
  'Welcome to the live Ads page—built specifically to display unlimited rotating paragraph ad slots arranged in a repeating 1 → 2 → 3 → 1 cyclic stack.',
  'Every active campaign rotates evenly across both paragraph breaks and the infinite-scroll feed above, automatically classifying banners, rectangles, squares, skyscrapers, fullscreen interstitials, popups, native cards, video placements, and smartlinks.',
  'Scroll down continuously to load additional cyclic batches without limit, switch between Stack Cards and All Links Table views, or click any card directly to open and advance the stack.'
];

export function AdsPage({
  snapshot,
  settings: propSettings,
  globalPointer,
  isAutoCycling,
  onToggleAutoCycle,
  onCycleAll,
  onStepPrev,
  onNavigate
}) {
  const cfg = useMemo(
    () => ({ ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) }),
    [propSettings, snapshot?.settings]
  );

  const liveAds = snapshot?.ads || [];
  const [useDemo, setUseDemo] = useState(false);
  const [viewMode, setViewMode] = useState(cfg.defaultViewMode || 'cards');
  const [categoryFilter, setCategoryFilter] = useState(cfg.defaultCategory || 'All');
  const [formatFilter, setFormatFilter] = useState(cfg.defaultFormat || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('priority');
  const [visibleCount, setVisibleCount] = useState(cfg.initialSlots || 12);
  const [autoLoad, setAutoLoad] = useState(cfg.showAutoLoadScroll !== false);
  const [cardOffsets, setCardOffsets] = useState({});
  const sentinelRef = useRef(null);

  // Sync defaults when admin updates settings from Firestore
  useEffect(() => {
    setViewMode(cfg.defaultViewMode || 'cards');
  }, [cfg.defaultViewMode]);

  useEffect(() => {
    setCategoryFilter(cfg.defaultCategory || 'All');
  }, [cfg.defaultCategory]);

  useEffect(() => {
    setFormatFilter(cfg.defaultFormat || 'all');
  }, [cfg.defaultFormat]);

  useEffect(() => {
    setVisibleCount((prev) => (prev < (cfg.initialSlots || 12) ? cfg.initialSlots || 12 : cfg.initialSlots || 12));
  }, [cfg.initialSlots]);

  useEffect(() => {
    setAutoLoad(cfg.showAutoLoadScroll !== false);
  }, [cfg.showAutoLoadScroll]);

  const activeSourceAds = useDemo && liveAds.length === 0 ? DEMO_PREVIEW_ADS : liveAds;

  const categories = useMemo(() => {
    const set = new Set(['All']);
    activeSourceAds.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [activeSourceAds]);

  const formatCounts = useMemo(() => {
    const counts = { all: 0 };
    Object.keys(FORMAT_META).forEach((k) => { counts[k] = 0; });
    activeSourceAds.forEach((a) => {
      (a.links || []).forEach((l) => {
        const fmt = resolveFormat(l).format;
        counts[fmt] = (counts[fmt] || 0) + 1;
        counts.all += 1;
      });
    });
    return counts;
  }, [activeSourceAds]);

  const filteredAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeSourceAds
      .filter((a) => categoryFilter === 'All' || a.category === categoryFilter)
      .map((a) => {
        if (formatFilter === 'all') return a;
        const matchingLinks = (a.links || []).filter((l) => resolveFormat(l).format === formatFilter);
        return { ...a, links: matchingLinks };
      })
      .filter((a) => a.links && a.links.length > 0)
      .filter((a) => {
        if (!q) return true;
        const inText =
          (a.title || '').toLowerCase().includes(q) ||
          (a.paragraph || '').toLowerCase().includes(q) ||
          (a.category || '').toLowerCase().includes(q);
        const inLinks = (a.links || []).some(
          (l) =>
            (l.label || '').toLowerCase().includes(q) ||
            (l.url || '').toLowerCase().includes(q)
        );
        return inText || inLinks;
      });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'links') return (b.links?.length || 0) - (a.links?.length || 0);
      return (b.priority || 0) - (a.priority || 0) || (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [activeSourceAds, categoryFilter, formatFilter, searchQuery, sortBy]);

  const streamItems = useMemo(
    () => buildCyclicStream(filteredAds, visibleCount, globalPointer),
    [filteredAds, visibleCount, globalPointer]
  );

  // Infinite scroll auto-loader
  useEffect(() => {
    if (!autoLoad || !cfg.showStreamSection) return undefined;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => prev + (cfg.loadMoreStep || 6));
        }
      },
      { rootMargin: '180px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [autoLoad, cfg.showStreamSection, cfg.loadMoreStep, viewMode, filteredAds.length]);

  const totalLinks = activeSourceAds.reduce((sum, a) => sum + (a.links?.length || 0), 0);
  const wholeClickable = cfg.wholeCardClickable !== false;
  const openNewTab = cfg.openInNewTab !== false;
  const fullWidthCta = cfg.showCtaFullWidth !== false;
  const showBadges = cfg.showAdBadges !== false;
  const dense = cfg.cardDensity === 'compact';
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);

  const handleCardLinkClick = (slotNumber) => {
    if (cfg.autoAdvanceOnClick !== false) {
      setTimeout(() => {
        setCardOffsets((prev) => ({ ...prev, [slotNumber]: (prev[slotNumber] || 0) + 1 }));
      }, 150);
    }
  };

  const heroSection = (
    <section className={`hero ${cfg.showHeroOnTop ? 'hero-top' : 'hero-bottom'}`}>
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
              <div className="stat-label">{useDemo && liveAds.length === 0 ? 'Preview Paragraph Ads' : 'Active Paragraph Ads'}</div>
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
    <section className={`section ${!cfg.showHeroOnTop ? 'stream-first-section' : ''}`} id="infinite-ad-stream">
      <div className="container">
        {cfg.activeNotice ? (
          <div className="alert alert-success" role="status" style={{ marginBottom: '12px' }}>
            {cfg.activeNotice}
          </div>
        ) : null}

        <div className="stream-compact-header">
          <div className="stream-compact-title-wrap">
            <div className="section-kicker" style={{ marginBottom: '2px' }}>
              Unlimited Feed · Step #{globalPointer + 1}
              {isAutoCycling ? ` · Auto ${cfg.autoCycleSeconds}s` : ''}
              {useDemo && liveAds.length === 0 ? ' · Preview Mode' : ''}
            </div>
            <h2 style={{ marginBottom: 0, fontSize: 'clamp(1.25rem, 2.2vw, 1.65rem)' }}>
              {cfg.streamTitle || DEFAULT_SETTINGS.streamTitle}
            </h2>
          </div>

          <div className="stream-quick-controls">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onCycleAll}
              title="Advance all ad stacks"
            >
              <RefreshCw size={13} aria-hidden="true" />
              Cycle
            </button>
            <button
              type="button"
              className={`btn btn-sm ${isAutoCycling ? 'btn-active-emerald' : ''}`}
              onClick={onToggleAutoCycle}
            >
              {isAutoCycling ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              {isAutoCycling ? 'Auto On' : 'Auto'}
            </button>
            {cfg.showPreviewButton && liveAds.length === 0 ? (
              <button
                type="button"
                className={`btn btn-sm ${useDemo ? 'btn-active-ochre' : ''}`}
                onClick={() => setUseDemo((d) => !d)}
              >
                <Sparkles size={13} aria-hidden="true" />
                {useDemo ? 'Exit Preview' : 'Try Preview Stack'}
              </button>
            ) : null}
          </div>
        </div>

        {liveAds.length === 0 && !useDemo ? (
          <div className="alert alert-warn" style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <span>
              No live ads are published yet. Click <strong>Try Preview Stack</strong> to preview clickable rotating ads right here.
            </span>
            {cfg.showPreviewButton ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setUseDemo(true)}>
                <Sparkles size={13} aria-hidden="true" />
                Try Preview Stack
              </button>
            ) : null}
          </div>
        ) : null}

        {cfg.showFiltersBar !== false ? (
          <>
            <div className="toolbar toolbar-tight">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <div className="tablist" role="tablist" aria-label="Display mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'cards'}
                    className={`tab-btn ${viewMode === 'cards' ? 'active' : ''}`}
                    onClick={() => setViewMode('cards')}
                  >
                    Stack Cards
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'table'}
                    className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
                    onClick={() => setViewMode('table')}
                  >
                    All Links Table
                  </button>
                </div>

                <div className="tablist" aria-label="Step rotation">
                  <button type="button" className="tab-btn" onClick={onStepPrev} aria-label="Previous step">
                    <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /> Prev
                  </button>
                  <button type="button" className="tab-btn" onClick={onCycleAll} aria-label="Next step">
                    Next <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
                  </button>
                </div>
              </div>

              <div className="stream-search-sort">
                <div className="search-input-wrap">
                  <Search size={14} className="search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="input input-sm"
                    placeholder="Search ads or links…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select select-sm"
                  aria-label="Sort ads"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="priority">Sort: Priority</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="links">Sort: Most Links</option>
                </select>
              </div>
            </div>

            <div className="chip-row" style={{ marginBottom: '8px' }} aria-label="Category filter">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="chip-row" style={{ marginBottom: '16px' }} aria-label="Format filter">
              <button
                type="button"
                className={`chip ${formatFilter === 'all' ? 'active' : ''}`}
                onClick={() => setFormatFilter('all')}
              >
                All Formats ({formatCounts.all || 0})
              </button>
              {Object.entries(FORMAT_META).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  className={`chip ${formatFilter === key ? 'active' : ''}`}
                  onClick={() => setFormatFilter(key)}
                >
                  {meta.label} ({formatCounts[key] || 0})
                </button>
              ))}
            </div>
          </>
        ) : null}

        {viewMode === 'cards' ? (
          <div className="stack-grid">
            {streamItems.map((item) => {
              if (item.empty) {
                if (cfg.showEmptyPlaceholders === false) return null;
                return (
                  <aside
                    key={`empty-${item.slotNumber}`}
                    className="ad-slot ad-slot-empty"
                    style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '16px' }}
                  >
                    <span className="slot-tag slot-tag-neutral">
                      Stream Slot #{item.slotNumber} · Stack {item.stackIndex}
                    </span>
                    <span className="slot-hint">
                      Awaiting active campaign link — cycles endlessly once published.
                    </span>
                  </aside>
                );
              }

              const localShift = cardOffsets[item.slotNumber] || 0;
              const matchedAd = filteredAds.find((a) => a.id === item.adId);
              const allAdLinks = matchedAd?.links?.length ? matchedAd.links : [item.link];
              const rotatedIdx = (item.linkNumber - 1 + localShift) % allAdLinks.length;
              const activeLink = allAdLinks[rotatedIdx] || item.link;

              const fmt = resolveFormat(activeLink);
              const meta = FORMAT_META[fmt.format] || FORMAT_META.smartlink;
              const ctaLabel = activeLink?.label || cfg.ctaDefaultLabel || 'Open Offer';

              return (
                <article
                  key={`card-${item.slotNumber}`}
                  className={`ad-slot ad-slot-live ad-slot-format-${fmt.format} ${wholeClickable ? 'ad-slot-clickable' : ''} ${dense ? 'ad-slot-dense' : ''}`}
                >
                  {showBadges ? (
                    <div className="ad-slot-meta">
                      <span className="slot-tag">
                        {useDemo && liveAds.length === 0 ? `Preview #${item.slotNumber}` : `Slot #${item.slotNumber}`} · Stack {item.stackIndex}
                      </span>
                      <span className="format-badge">
                        {meta.label}{fmt.size ? ` · ${fmt.size}` : ''}
                      </span>
                      <span className="slot-hint mono" style={{ marginLeft: 'auto' }}>
                        {item.category} · {rotatedIdx + 1}/{allAdLinks.length}
                      </span>
                    </div>
                  ) : null}

                  {item.title ? <div className="ad-slot-title">{item.title}</div> : null}
                  <p className="ad-slot-copy">
                    {dense && item.paragraph.length > 150 ? `${item.paragraph.slice(0, 147)}…` : item.paragraph}
                  </p>

                  <div className={`ad-slot-footer ${fullWidthCta ? 'ad-slot-footer-stack' : ''}`}>
                    <a
                      className={`btn btn-primary ad-cta-btn ${wholeClickable ? 'ad-card-stretched-link' : ''} ${fullWidthCta ? 'btn-block' : 'btn-sm'}`}
                      href={activeLink.url}
                      target={openNewTab ? '_blank' : undefined}
                      rel={openNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
                      onClick={() => handleCardLinkClick(item.slotNumber)}
                    >
                      <span>{ctaLabel}</span>
                      {openNewTab ? <ExternalLink size={15} aria-hidden="true" /> : <ArrowUpRight size={15} aria-hidden="true" />}
                    </a>

                    <div className="ad-slot-actions-row">
                      {cfg.clickHintText && wholeClickable ? (
                        <span className="slot-hint ad-click-hint">
                          <MousePointerClick size={12} aria-hidden="true" />
                          {cfg.clickHintText}
                        </span>
                      ) : <span />}
                      {allAdLinks.length > 1 ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm ad-slot-next-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardOffsets((prev) => ({ ...prev, [item.slotNumber]: (prev[item.slotNumber] || 0) + 1 }));
                          }}
                          aria-label={`Next link in slot ${item.slotNumber}`}
                        >
                          <RefreshCw size={12} aria-hidden="true" />
                          Next
                        </button>
                      ) : null}
                    </div>
                  </div>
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
                  <th>Title / Category</th>
                  <th>Paragraph Copy</th>
                  <th>Action</th>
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
                        <td><span className="slot-tag slot-tag-neutral">Open</span></td>
                        <td>—</td>
                        <td className="slot-hint">Ready for live cyclic campaign</td>
                        <td>—</td>
                      </tr>
                    );
                  }
                  const fmt = resolveFormat(item.link);
                  const meta = FORMAT_META[fmt.format] || FORMAT_META.smartlink;
                  const ctaLabel = item.link?.label || cfg.ctaDefaultLabel || 'Open Offer';
                  return (
                    <tr
                      key={`row-${item.slotNumber}`}
                      className={wholeClickable ? 'clickable' : ''}
                      onClick={() => {
                        if (!wholeClickable) return;
                        window.open(item.link.url, openNewTab ? '_blank' : '_self', openNewTab ? 'noopener,noreferrer' : undefined);
                        handleCardLinkClick(item.slotNumber);
                      }}
                    >
                      <td className="mono">#{item.slotNumber}</td>
                      <td className="mono">{item.stackIndex}/3</td>
                      <td><span className="format-badge">{meta.label}</span></td>
                      <td>
                        <strong>{item.title || 'Ad Item'}</strong>
                        <div className="slot-hint">{item.category}</div>
                      </td>
                      <td>{item.paragraph.slice(0, 120)}{item.paragraph.length > 120 ? '…' : ''}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <a
                          href={item.link.url}
                          target={openNewTab ? '_blank' : undefined}
                          rel={openNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
                          className="btn btn-primary btn-sm"
                          onClick={() => handleCardLinkClick(item.slotNumber)}
                        >
                          {ctaLabel}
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
            Showing slots 1–{visibleCount} · {autoLoad ? 'Auto-load on scroll' : 'Manual load mode'}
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

  // Default: Ads FIRST, paragraphs second, Hero + Stats shifted DOWN to the bottom!
  if (cfg.showHeroOnTop) {
    return (
      <>
        {heroSection}
        {introParagraphsSection}
        {streamSection}
      </>
    );
  }

  return (
    <>
      {streamSection}
      {introParagraphsSection}
      {heroSection}
    </>
  );
}
