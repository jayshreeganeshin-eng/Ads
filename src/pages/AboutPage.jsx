import React, { useState } from 'react';
import { RefreshCw, ExternalLink } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ABOUT_PARAGRAPHS } from '../data/researchData';
import { FORMAT_META, detectAdFormat } from '../utils/adFormats';

const PUBLIC_FEEDS = [
  { label: 'robots.txt', path: '/robots.txt', desc: 'Permanent Allow: / policy for all crawlers & AI agents.' },
  { label: 'sitemap.xml', path: '/sitemap.xml', desc: 'XML sitemap listing the 3 public pages and feeds.' },
  { label: 'llms.txt', path: '/llms.txt', desc: 'Concise AI-agent overview and active ads summary.' },
  { label: 'llms-full.txt', path: '/llms-full.txt', desc: 'Extended research facts and live JSON ad queue.' },
  { label: 'ads.json API', path: '/api/public/ads.json', desc: 'Open-CORS live cyclic stack queue JSON.' },
  { label: 'meta.json API', path: '/api/public/meta.json', desc: 'Site metadata and stack rules JSON.' }
];

export function AboutPage({ snapshot, globalPointer, onNavigate }) {
  const ads = snapshot?.ads || [];
  const [demoStep, setDemoStep] = useState(0);
  const [testInput, setTestInput] = useState('https://example.com/banner-728x90-promo');
  const [previewFeed, setPreviewFeed] = useState({ path: null, content: '', loading: false });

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

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">Page 3 of 3 · About “ads” &amp; Open Bot Policy</div>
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
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-flow">
            {ABOUT_PARAGRAPHS.map((para, idx) => (
              <React.Fragment key={idx}>
                <h2 className="editorial-subheading">{para.heading}</h2>
                <p className="editorial-paragraph">{para.text}</p>
                <AdSlot slotNumber={idx + 1} ads={ads} globalPointer={globalPointer} compact />
              </React.Fragment>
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
              <span className="slot-hint mono">Size: {demoDetected.size || demoMeta.dims}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Open Access (Bots &amp; AI Agents)</div>
            <h2>Public machine-readable feeds</h2>
            <p>
              All endpoints below are permanently open with wildcard CORS and zero CAPTCHA gates.
            </p>
          </div>

          <div className="cards-grid-3" style={{ marginBottom: '18px' }}>
            {PUBLIC_FEEDS.map((feed) => (
              <div key={feed.path} className="card" style={{ padding: '16px' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{feed.label}</div>
                <p style={{ fontSize: '0.84rem', marginBottom: '12px' }}>{feed.desc}</p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => loadFeed(feed.path)}
                  >
                    Preview Live
                  </button>
                  <a href={feed.path} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                    Open Raw <ExternalLink size={12} />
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

          <div style={{ marginTop: '24px' }}>
            <AdSlot slotNumber={ABOUT_PARAGRAPHS.length + 1} ads={ads} globalPointer={globalPointer} compact />
          </div>
        </div>
      </section>
    </>
  );
}
