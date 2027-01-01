import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, RefreshCw } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ABOUT_PARAGRAPHS, BRAND_SYSTEM, REPORT_METADATA } from '../../shared/researchData.js';
import { FORMAT_META, detectAdFormat } from '../../shared/adFormats.js';
import { DEFAULT_SETTINGS, SITE_CONFIG } from '../../shared/siteConfig.js';

const FORMAT_SAMPLES = [
  'https://example.com/banner-728x90-promo',
  'https://example.com/rectangle-300x250',
  'https://example.com/halfpage-300x600-sidebar',
  'https://example.com/video-outstream.mp4',
  'https://example.com/interstitial-fullscreen',
  'https://example.com/native-infeed-sponsor'
];

export function AboutPage({ snapshot, globalPointer, settings: propSettings, onNavigate }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);
  const showAds = cfg.showAboutAds !== false && cfg.showParagraphAds !== false;

  const [demoStep, setDemoStep] = useState(0);
  const [testInput, setTestInput] = useState(FORMAT_SAMPLES[0]);
  const [previewFeed, setPreviewFeed] = useState({ path: null, content: '', loading: false, error: false });
  const [copiedPath, setCopiedPath] = useState('');
  const [copyError, setCopyError] = useState('');

  const feedAbortRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    feedAbortRef.current?.abort();
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const demoDetected = detectAdFormat({ url: testInput, raw: testInput });
  const demoMeta = FORMAT_META[demoDetected.format] || FORMAT_META.smartlink;

  const loadFeed = async (feedPath) => {
    feedAbortRef.current?.abort();
    const controller = new AbortController();
    feedAbortRef.current = controller;

    setPreviewFeed({ path: feedPath, content: 'Loading live feed…', loading: true, error: false });
    try {
      const res = await fetch(feedPath, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const contentType = res.headers.get('content-type') || '';
      const rawText = await res.text();
      let formatted = rawText;
      if (contentType.includes('application/json') || feedPath.endsWith('.json')) {
        try {
          formatted = JSON.stringify(JSON.parse(rawText), null, 2);
        } catch {
          formatted = rawText;
        }
      }
      setPreviewFeed({ path: feedPath, content: formatted, loading: false, error: false });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setPreviewFeed({
        path: feedPath,
        content: `Unable to load feed: ${err.message}`,
        loading: false,
        error: true
      });
    }
  };

  const copyFeedUrl = async (feedPath) => {
    setCopyError('');
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(`${window.location.origin}${feedPath}`);
      setCopiedPath(feedPath);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedPath(''), 1800);
    } catch {
      setCopyError(`Copy manually: ${window.location.origin}${feedPath}`);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            Page 5 of 5 · About “{cfg.siteName || 'ads'}” &amp; Brand System
          </div>
          <h1>About this open advertising stack and cyclic paragraph engine.</h1>
          <p className="hero-lead">
            Learn why this website exists, how unlimited ads rotate evenly between every paragraph
            across all five public pages, and how crawlers and AI agents access{' '}
            {SITE_CONFIG.openFeeds.length} open feeds alongside {REPORT_METADATA.totalSources} verified
            sources.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
              Browse Unlimited Ads
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('/researches')}>
              Open Ad's Research
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('/companies')}>
              Browse Ad's Companies
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('/blog')}>
              Open Blog
            </button>
            <a href="#feeds" className="btn btn-ghost">
              Jump to Open Feeds →
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-flow">
            {ABOUT_PARAGRAPHS.map((para, idx) => (
              <React.Fragment key={para.heading}>
                <h2 className="editorial-subheading">{para.heading}</h2>
                <div className="editorial-pair">
                  <p className="editorial-paragraph">{para.text}</p>
                  {showAds && (idx + 1) % freq === 0 ? (
                    <AdSlot
                      slotNumber={Math.floor(idx / freq) + 1}
                      ads={ads}
                      globalPointer={globalPointer}
                      settings={cfg}
                      compact
                    />
                  ) : null}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="brand-system">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Identity &amp; Logos</div>
            <h2>Visual brand system &amp; downloadable marks</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Crisp vector marks and warm editorial palette tokens used across web icons, loading
                placeholders, social previews, and open feeds.
              </p>
              {showAds ? (
                <AdSlot slotNumber={ABOUT_PARAGRAPHS.length + 1} ads={ads} globalPointer={globalPointer} settings={cfg} compact />
              ) : null}
            </div>
          </div>

          <div className="cards-grid-2" style={{ marginBottom: '18px' }}>
            <div className="card brand-preview-card">
              <img src="/logo-light.svg" alt="ads light logo lockup" className="brand-lockup-img" />
              <div className="brand-download-row">
                <a href="/logo-light.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-light.svg</a>
                <a href="/logo-mark.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-mark.svg</a>
                <a href="/favicon.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">favicon.svg</a>
              </div>
            </div>
            <div className="card brand-preview-card brand-preview-dark">
              <img src="/logo-dark.svg" alt="ads dark logo lockup" className="brand-lockup-img" />
              <div className="brand-download-row">
                <a href="/logo-dark.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-dark.svg</a>
                <a href="/icon-512.png" target="_blank" rel="noopener noreferrer" className="btn btn-sm">icon-512.png</a>
                <a href="/og-image.png" target="_blank" rel="noopener noreferrer" className="btn btn-sm">og-image.png</a>
              </div>
            </div>
          </div>

          <div className="cards-grid-3" style={{ marginBottom: '18px' }}>
            {BRAND_SYSTEM.colors.map((c) => (
              <div key={c.hex} className="card swatch-card">
                <span className="swatch-chip" style={{ background: c.hex }} aria-hidden="true" />
                <div>
                  <div className="swatch-name">{c.name}</div>
                  <div className="slot-hint mono">{c.hex}</div>
                  <div className="slot-hint">{c.role}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="cards-grid-3">
            {BRAND_SYSTEM.typography.map((t) => (
              <div key={t.family} className="card" style={{ padding: '16px' }}>
                <div className="section-kicker">{t.role}</div>
                <div style={{ fontWeight: 700, marginBottom: '4px' }}>{t.family}</div>
                <div style={{ color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>{t.sample}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cards-grid-2">
          <div className="card">
            <div className="section-kicker">Interactive Demo</div>
            <h3>Cyclic stack stepper ({SITE_CONFIG.cyclePattern})</h3>
            <p>
              Each click advances the active slot pointer while repeating the cycle endlessly so
              every ad placement receives balanced rotation.
            </p>
            <div className="demo-slots-row">
              {[1, 2, 3].map((slot, idx) => {
                const isActive = demoStep % 3 === idx;
                return (
                  <div
                    key={slot}
                    className={`stat-item demo-slot-box ${isActive ? 'is-active' : ''}`}
                  >
                    <div className="stat-value">Slot {slot}</div>
                    <div className="stat-label">{isActive ? 'Active Now' : 'Queued'}</div>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setDemoStep((s) => s + 1)}>
              <RefreshCw size={14} />
              Step Demo Stack (Step #{demoStep + 1})
            </button>
          </div>

          <div className="card">
            <div className="section-kicker">Interactive Tool</div>
            <h3>Auto format detector tester</h3>
            <p>
              Paste any ad URL, dimension string (e.g. <code>300x250</code>, <code>160x600</code>),
              or keyword (<code>interstitial</code>, <code>video</code>, <code>popup</code>).
            </p>
            <div className="field" style={{ marginBottom: '10px' }}>
              <label htmlFor="fmt-test-input">Test URL or tag hint</label>
              <input
                id="fmt-test-input"
                type="text"
                className="input"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
              />
            </div>
            <div className="chip-row" style={{ marginBottom: '12px' }}>
              {FORMAT_SAMPLES.map((sample) => {
                const slug = sample.split('/').pop();
                return (
                  <button
                    key={sample}
                    type="button"
                    className={`chip ${testInput === sample ? 'active' : ''}`}
                    onClick={() => setTestInput(sample)}
                  >
                    {slug}
                  </button>
                );
              })}
            </div>
            <div className="detector-output" aria-live="polite">
              <span className="format-badge">Detected: {demoMeta.label}</span>
              <span className="slot-hint mono">Size: {demoDetected.size || demoMeta.shortDim}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="feeds">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Open Access (Bots &amp; AI Agents)</div>
            <h2>Public machine-readable feeds</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                All {SITE_CONFIG.openFeeds.length} endpoints below are permanently open with wildcard
                CORS and zero CAPTCHA gates—so search crawlers, AI agents, and developers can read
                live rotating stacks, research data, and ad company profits directly.
              </p>
              {showAds ? (
                <AdSlot slotNumber={ABOUT_PARAGRAPHS.length + 2} ads={ads} globalPointer={globalPointer} settings={cfg} compact />
              ) : null}
            </div>
          </div>

          {copyError ? (
            <div className="alert alert-warn" role="status">
              {copyError}
            </div>
          ) : null}

          <div className="cards-grid-auto" style={{ marginBottom: '18px' }}>
            {SITE_CONFIG.openFeeds.map((feed) => (
              <div key={feed.path} className="card feed-card">
                <div className="label-row" style={{ marginBottom: '4px' }}>
                  <strong>{feed.label}</strong>
                  <span className="slot-tag slot-tag-neutral">{feed.kind}</span>
                </div>
                <p style={{ fontSize: '0.84rem', marginBottom: '12px' }}>{feed.desc}</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => loadFeed(feed.path)}
                  >
                    Preview Live
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => copyFeedUrl(feed.path)}
                  >
                    {copiedPath === feed.path ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                  </button>
                  <a href={feed.path} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                    Raw <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {previewFeed.path ? (
            <div>
              <div className="toolbar" style={{ marginBottom: '8px' }}>
                <strong className="mono">{previewFeed.path}</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPreviewFeed({ path: null, content: '', loading: false, error: false })}
                >
                  Close Preview
                </button>
              </div>
              <pre className={`preview-box ${previewFeed.error ? 'preview-box-error' : ''}`}>
                {previewFeed.content}
              </pre>
            </div>
          ) : null}

          {showAds ? (
            <div style={{ marginTop: '24px' }}>
              <AdSlot slotNumber={ABOUT_PARAGRAPHS.length + 3} ads={ads} globalPointer={globalPointer} settings={cfg} compact />
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
