import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, RefreshCw, PlusCircle } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { FORMAT_META, buildCyclicStream, resolveFormat } from '../utils/adFormats';

const INTRO_PARAGRAPHS = [
  'Welcome to the live Ads page—built specifically to display unlimited rotating paragraph ad slots arranged in a repeating 1 → 2 → 3 → 1 cyclic stack.',
  'Every active campaign rotates evenly across both paragraph breaks and the infinite-scroll feed below, automatically classifying banners, rectangles, squares, skyscrapers, fullscreen interstitials, popups, native cards, video placements, and smartlinks.',
  'Scroll down continuously to load additional cyclic batches without limit, switch between Stack Cards and All Links Table views, or step every slot manually.'
];

export function AdsPage({ snapshot, globalPointer, onCycleAll, onNavigate }) {
  const ads = snapshot?.ads || [];
  const [viewMode, setViewMode] = useState('cards');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formatFilter, setFormatFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(12);
  const sentinelRef = useRef(null);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    ads.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [ads]);

  const formatCounts = useMemo(() => {
    const counts = { all: 0 };
    Object.keys(FORMAT_META).forEach((k) => { counts[k] = 0; });
    ads.forEach((a) => {
      (a.links || []).forEach((l) => {
        const fmt = resolveFormat(l).format;
        counts[fmt] = (counts[fmt] || 0) + 1;
        counts.all += 1;
      });
    });
    return counts;
  }, [ads]);

  const filteredAds = useMemo(() => {
    return ads
      .filter((a) => categoryFilter === 'All' || a.category === categoryFilter)
      .map((a) => {
        if (formatFilter === 'all') return a;
        const matchingLinks = (a.links || []).filter((l) => resolveFormat(l).format === formatFilter);
        return { ...a, links: matchingLinks };
      })
      .filter((a) => a.links && a.links.length > 0);
  }, [ads, categoryFilter, formatFilter]);

  const streamItems = useMemo(
    () => buildCyclicStream(filteredAds, visibleCount, globalPointer),
    [filteredAds, visibleCount, globalPointer]
  );

  // Infinite scroll loader
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => prev + 6);
        }
      },
      { rootMargin: '160px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [viewMode, filteredAds.length]);

  const totalLinks = snapshot?.totalStackedLinks || 0;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">Page 1 of 3 · Unlimited Cyclic Ad Stream</div>
            <h1>Rotating ad stacks with automatic format detection.</h1>
            <p className="hero-lead">
              Built on the <strong>1 Paragraph = 1 Ad</strong> model. Ads cycle sequentially
              (<code>1 → 2 → 3 → 1</code>) between every paragraph on all three public pages and
              stream endlessly below via infinite scroll.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={onCycleAll}>
                <RefreshCw size={15} aria-hidden="true" />
                Cycle All Stacks (1 → 2 → 3)
              </button>
              <a
                href="/researches"
                className="btn"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/researches');
                }}
              >
                Read Ad's Research
              </a>
            </div>
          </div>

          <div className="stat-strip" aria-label="Live stack metrics">
            <div className="stat-item">
              <div className="stat-value">{ads.length}</div>
              <div className="stat-label">Active Paragraph Ads</div>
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
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-flow">
            {INTRO_PARAGRAPHS.map((para, idx) => (
              <React.Fragment key={idx}>
                <p className="editorial-paragraph">{para}</p>
                <AdSlot slotNumber={idx + 1} ads={filteredAds} globalPointer={globalPointer} compact />
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="infinite-ad-stream">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Unlimited Feed</div>
            <h2>Live cyclic ad stream</h2>
            <p>
              {ads.length === 0
                ? 'No active ads are published yet. Compact slot placeholders below demonstrate the unlimited repeating layout with zero broken links.'
                : `Cycling ${filteredAds.length} active ad record(s) infinitely across ${visibleCount} live slots.`}
            </p>
          </div>

          <div className="toolbar">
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

            <div className="chip-row" aria-label="Category filter">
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
          </div>

          <div className="chip-row" style={{ marginBottom: '20px' }} aria-label="Format filter">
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

          {viewMode === 'cards' ? (
            <div className="stack-grid">
              {streamItems.map((item) => {
                if (item.empty) {
                  return (
                    <aside
                      key={`empty-${item.slotNumber}`}
                      className="ad-slot ad-slot-empty"
                      style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '18px' }}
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

                const fmt = resolveFormat(item.link);
                const meta = FORMAT_META[fmt.format] || FORMAT_META.smartlink;
                return (
                  <article
                    key={`card-${item.slotNumber}`}
                    className={`ad-slot ad-slot-live ad-slot-format-${fmt.format}`}
                  >
                    <div className="ad-slot-meta">
                      <span className="slot-tag">Slot #{item.slotNumber} · Stack {item.stackIndex}</span>
                      <span className="format-badge">
                        {meta.label}{fmt.size ? ` · ${fmt.size}` : ''}
                      </span>
                    </div>
                    {item.title ? <div className="ad-slot-title">{item.title}</div> : null}
                    <p className="ad-slot-copy">{item.paragraph}</p>
                    <div className="ad-slot-footer">
                      <a
                        className="btn btn-primary btn-sm"
                        href={item.link.url}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                      >
                        {item.link.label}
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                      <span className="slot-hint mono">
                        {item.category} · {item.linkNumber}/{item.totalLinksInAd}
                      </span>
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
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {streamItems.map((item) => {
                    if (item.empty) {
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
                    return (
                      <tr key={`row-${item.slotNumber}`}>
                        <td className="mono">#{item.slotNumber}</td>
                        <td className="mono">{item.stackIndex}/3</td>
                        <td><span className="format-badge">{meta.label}</span></td>
                        <td>
                          <strong>{item.title || 'Ad Item'}</strong>
                          <div className="slot-hint">{item.category}</div>
                        </td>
                        <td>{item.paragraph.slice(0, 120)}{item.paragraph.length > 120 ? '…' : ''}</td>
                        <td>
                          <a href={item.link.url} target="_blank" rel="sponsored noopener noreferrer">
                            {item.link.label}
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
              Showing slots 1–{visibleCount} · Infinite cyclic stream (scroll down or click Load More)
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setVisibleCount((prev) => prev + 9)}
            >
              <PlusCircle size={14} aria-hidden="true" />
              Load 9 More Slots
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
