import React, { useState } from 'react';
import { RefreshCw, ExternalLink, Copy, Check } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ABOUT_PARAGRAPHS, BRAND_SYSTEM } from '../data/researchData';
import { FORMAT_META, detectAdFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS, SITE_CONFIG } from '../../shared/siteConfig.js';

export function AboutPage({ snapshot, globalPointer, settings: propSettings, onNavigate }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);
  const showAds = cfg.showAboutAds !== false && cfg.showParagraphAds !== false;

  const [demoStep, setDemoStep] = useState(0);
  const [testInput, setTestInput] = useState('https://example.com/banner-728x90-promo');
  const [previewFeed, setPreviewFeed] = useState({ path: null, content: '', loading: false });
  const [copiedPath, setCopiedPath] = useState('');

  const demoDetected = detectAdFormat({ url: testInput, raw: testInput });
  const demoMeta = FORMAT_META[demoDetected.format] || FORMAT_META.smartlink;

  const loadFeed = async (feedPath) => {
    setPreviewFeed({ path: feedPath, content: 'Loading live feed…', loading: true });
    try {
      const res = await fetch(feedPath);
      const text = await res.text();
      setPreviewFeed({ path: feedPath, content: text, loading: false });
    } catch (err) {
      setPreviewFeed({ path: feedPath, content: `Unable to load feed: ${err.message}`, loading: false });
    }
  };

  const copyFeedUrl = async (feedPath) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${feedPath}`);
      setCopiedPath(feedPath);
      setTimeout(() => setCopiedPath(''), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">Page 3 of 3 · About “ads” &amp; Brand System</div>
          <h1>About this open advertising stack and cyclic paragraph engine.</h1>
          <p className="hero-lead">
            Learn why this website exists, how unlimited ads rotate evenly between every paragraph
            across all three public pages, and how crawlers and AI agents access live feeds openly.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
              Browse Unlimited Ads
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('/researches')}>
              Open Ad's Research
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
              <React.Fragment key={idx}>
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
            <p>Crisp vector marks and palette tokens used across web icons, social previews, and feeds.</p>
          </div>

          <div className="cards-grid-2" style={{ marginBottom: '18px' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <img src="/logo-light.svg" alt="ads light logo lockup" style={{ height: '54px', width: 'auto', alignSelf: 'flex-start' }} />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a href="/logo-light.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-light.svg</a>
                <a href="/logo-mark.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-mark.svg</a>
                <a href="/favicon.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">favicon.svg</a>
              </div>
            </div>
            <div className="card" style={{ background: '#141413', color: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <img src="/logo-dark.svg" alt="ads dark logo lockup" style={{ height: '54px', width: 'auto', alignSelf: 'flex-start' }} />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a href="/logo-dark.svg" target="_blank" rel="noopener noreferrer" className="btn btn-sm">logo-dark.svg</a>
                <a href="/icon-512.png" target="_blank" rel="noopener noreferrer" className="btn btn-sm">icon-512.png</a>
                <a href="/og-image.png" target="_blank" rel="noopener noreferrer" className="btn btn-sm">og-image.png</a>
              </div>
            </div>
          </div>

          <div className="cards-grid-3" style={{ marginBottom: '18px' }}>
            {BRAND_SYSTEM.colors.map((c) => (
              <div key={c.hex} className="card" style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: c.hex,
                    border: '1px solid var(--border-strong)',
                    flexShrink: 0
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.name}</div>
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
            <h3>Cyclic stack stepper (1 → 2 → 3 → 1)</h3>
            <p>
              Each click advances the active slot pointer while repeating the cycle endlessly so
              every ad placement receives balanced rotation.
            </p>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              {[1, 2, 3].map((slot, idx) => (
                <div
                  key={slot}
                  className="stat-item"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    border: demoStep % 3 === idx ? '2px solid var(--accent)' : '1px solid var(--border)',
                    background: demoStep % 3 === idx ? 'var(--accent-soft)' : 'var(--bg)'
                  }}
                >
                  <div className="stat-value">Slot {slot}</div>
                  <div className="stat-label">{demoStep % 3 === idx ? 'Active Now' : 'Queued'}</div>
                </div>
              ))}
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
            <div className="field" style={{ marginBottom: '12px' }}>
              <label htmlFor="fmt-test-input">Test URL or tag hint</label>
              <input
                id="fmt-test-input"
                type="text"
                className="input"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
            <p>
              All 8 endpoints below are permanently open with wildcard CORS and zero CAPTCHA gates.
            </p>
          </div>

          <div className="cards-grid-3" style={{ marginBottom: '18px' }}>
            {SITE_CONFIG.openFeeds.map((feed) => (
              <div key={feed.path} className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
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
                  onClick={() => setPreviewFeed({ path: null, content: '', loading: false })}
                >
                  Close Preview
                </button>
              </div>
              <pre className="preview-box">{previewFeed.content}</pre>
            </div>
          ) : null}

          {showAds ? (
            <div style={{ marginTop: '24px' }}>
              <AdSlot slotNumber={ABOUT_PARAGRAPHS.length + 1} ads={ads} globalPointer={globalPointer} settings={cfg} compact />
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
