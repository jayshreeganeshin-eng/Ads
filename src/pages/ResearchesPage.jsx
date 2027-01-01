import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  ComplianceChecklist,
  CountriesBenchmark,
  GlossaryExplorer,
  PlatformsComparison,
  RpmCalculator,
  RtbPipeline
} from '../components/research/ResearchTools';
import {
  AdCostsBenchmarksSection,
  BeginnerStartHere,
  MarketAndIndiaSnapshot,
  PrivacyBotsAdblockSection,
  ResearchFaqSection
} from '../components/research/ResearchEasyGuides';
import {
  AI_SLOP_BENCHMARK_ROWS,
  AI_SLOP_PARAGRAPHS,
  CONSUMER_TRUST_METRICS,
  COUNTRIES,
  FIGHT_SLOP_PARAGRAPHS,
  FORMAT_SPECS,
  GLOBAL_AD_SHARE_2026,
  HOW_ADS_WORK_PARAGRAPHS,
  NICHES,
  PLATFORMS,
  PLAYBOOK_CARDS,
  REGULATION_TIMELINE_2026,
  REPORT_METADATA,
  RESEARCH_KEY_HIGHLIGHTS,
  SLOP_VS_CLEAN_METRICS,
  SOURCES_LIST,
  SUPPLY_CHAIN_FLOW
} from '../../shared/researchData.js';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

const SECTION_TABS = [
  { id: 'start-here', label: 'Start Here' },
  { id: 'market-2027', label: '2027 Market & India' },
  { id: 'ad-costs', label: 'Ad Costs' },
  { id: 'privacy-bots', label: 'Cookies & Bots' },
  { id: 'ai-slop', label: 'AI Slop & Facts' },
  { id: 'how-ads-work', label: 'How Ads Work' },
  { id: 'regulations', label: '2026 Laws' },
  { id: 'fight-slop', label: 'Fight AI Slop' },
  { id: 'calculator', label: 'RPM Calculator' },
  { id: 'platforms', label: `${PLATFORMS.length} Platforms` },
  { id: 'countries', label: `${COUNTRIES.length} Countries` },
  { id: 'niches-formats', label: 'Niches & Formats' },
  { id: 'playbook', label: 'Playbook' },
  { id: 'faq', label: 'FAQ' },
  { id: 'sources', label: `${SOURCES_LIST.length} Sources` }
];

const CHECKLIST_STORAGE_KEY = 'ads-research-compliance-checklist-v1';

function readSavedChecklist() {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function ResearchesPage({ snapshot, globalPointer, settings: propSettings }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const showAds = cfg.showResearchAds !== false && cfg.showParagraphAds !== false;
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);

  const [activeSection, setActiveSection] = useState('start-here');
  const [sourceCategory, setSourceCategory] = useState('All');
  const [checkedItems, setCheckedItems] = useState(readSavedChecklist);

  const [calcCountry, setCalcCountry] = useState('United States');
  const [calcPageviews, setCalcPageviews] = useState('50000');
  const [calcNiche, setCalcNiche] = useState('Personal Finance & Investing');
  const [calcPlatform, setCalcPlatform] = useState('GAM + Prebid Header Bidding');
  const [calcFormat, setCalcFormat] = useState('High-Viewability Paragraph Stack');

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [checkedItems]);

  // Track visible section to highlight sticky anchor tab
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const elements = SECTION_TABS.map((t) => document.getElementById(t.id)).filter(Boolean);
    if (!elements.length) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -60% 0px', threshold: 0.01 }
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const slotCounter = { n: 0, p: 0 };
  const maybeRenderSlot = () => {
    if (!showAds) return null;
    slotCounter.p += 1;
    if (slotCounter.p % freq !== 0) return null;
    slotCounter.n += 1;
    return (
      <AdSlot
        slotNumber={slotCounter.n}
        ads={ads}
        globalPointer={globalPointer}
        settings={cfg}
        compact
      />
    );
  };

  const sourceCategories = useMemo(
    () => ['All', ...Array.from(new Set(SOURCES_LIST.map((s) => s.category))).sort()],
    []
  );
  const filteredSources = useMemo(
    () => (sourceCategory === 'All' ? SOURCES_LIST : SOURCES_LIST.filter((s) => s.category === sourceCategory)),
    [sourceCategory]
  );

  const applyNicheToCalc = (nicheName) => {
    setCalcNiche(nicheName);
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            Page 2 of 5 · {REPORT_METADATA.edition} · {REPORT_METADATA.totalSources} Verified Sources
          </div>
          <h1>Ad's Research: AI Slop, how ad companies work, and global monetization.</h1>
          <p className="hero-lead">
            Verified 2026–2027 studies on AI slop in programmatic media, how advertising agencies,
            DSPs, SSPs, and walled gardens operate, disclosure laws, platform comparisons, and
            country-by-country RPM ranges—with clean cyclic ad slots placed between paragraphs.
          </p>

          <div className="cards-grid-3" style={{ marginTop: '20px' }}>
            {RESEARCH_KEY_HIGHLIGHTS.map((h) => (
              <div key={h.label} className="card highlight-card">
                <div className="stat-value" style={{ color: 'var(--accent)' }}>{h.value}</div>
                <div className="highlight-label">{h.label}</div>
                <div className="slot-hint">{h.source}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="anchor-tabs" aria-label="Research sections">
        <div className="container anchor-tabs-inner">
          {SECTION_TABS.map((t) => (
            <a
              key={t.id}
              className={`anchor-tab ${activeSection === t.id ? 'is-active' : ''}`}
              href={`#${t.id}`}
              aria-current={activeSection === t.id ? 'location' : undefined}
              onClick={() => setActiveSection(t.id)}
            >
              {t.label}
            </a>
          ))}
        </div>
      </nav>

      <BeginnerStartHere maybeRenderSlot={maybeRenderSlot} />
      <MarketAndIndiaSnapshot maybeRenderSlot={maybeRenderSlot} />
      <AdCostsBenchmarksSection maybeRenderSlot={maybeRenderSlot} />
      <PrivacyBotsAdblockSection maybeRenderSlot={maybeRenderSlot} />

      {/* AI Slop & Verified Facts */}
      <section className="section" id="ai-slop">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">2026 Special Report · AI Slop &amp; Ad Quality</div>
            <h2>AI slop in advertising: verified facts, investigations, and rules</h2>
          </div>

          <div className="editorial-flow">
            {AI_SLOP_PARAGRAPHS.map((item, idx) => (
              <React.Fragment key={item.id || idx}>
                {item.heading ? <h3 className="editorial-subheading">{item.heading}</h3> : null}
                <div className="editorial-pair">
                  <p className="editorial-paragraph">{item.text}</p>
                  {maybeRenderSlot()}
                </div>
              </React.Fragment>
            ))}
          </div>

          <div className="cards-grid-2" style={{ marginTop: '28px' }}>
            <div className="card">
              <h3>AI Slop vs. Clean Open Web</h3>
              <p className="slot-hint" style={{ marginBottom: '12px' }}>
                TAG / ANA / Fiducia Q1 2026 Benchmark · <span style={{ color: 'var(--ochre)' }}>■ Slop</span> ·{' '}
                <span style={{ color: 'var(--accent)' }}>■ Clean</span>
              </p>
              <div className="bar-list">
                {SLOP_VS_CLEAN_METRICS.map((m) => (
                  <div key={m.metric} style={{ marginBottom: '8px' }}>
                    <div className="label-row" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      <span>{m.metric}</span>
                      <span className="mono">{m.slopVal}{m.unit} vs {m.cleanVal}{m.unit}</span>
                    </div>
                    <div className="bar-track" style={{ marginTop: '4px', marginBottom: '3px' }}>
                      <div className="bar-fill bar-fill-tier2" style={{ width: `${Math.min(100, (m.slopVal / m.maxScale) * 100)}%` }} />
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.min(100, (m.cleanVal / m.maxScale) * 100)}%` }} />
                    </div>
                    <div className="slot-hint" style={{ marginTop: '2px' }}>{m.takeaway}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3>Global Digital Ad Share &amp; Consumer Trust</h3>
              <div className="bar-list" style={{ marginBottom: '16px' }}>
                {GLOBAL_AD_SHARE_2026.map((g) => (
                  <div key={g.name} className="bar-row">
                    <strong>{g.name}</strong>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.min(100, (g.share / 40) * 100)}%`, background: g.color }} />
                    </div>
                    <span className="mono" style={{ textAlign: 'right' }}>{g.share}%</span>
                  </div>
                ))}
              </div>
              <div className="trust-metrics-list">
                {CONSUMER_TRUST_METRICS.map((ct) => (
                  <div key={ct.label} className="trust-metric-row">
                    <span>{ct.label}</span>
                    <strong
                      className="mono"
                      style={{
                        color:
                          ct.tone === 'danger'
                            ? 'var(--danger)'
                            : ct.tone === 'emerald'
                              ? 'var(--accent)'
                              : ct.tone === 'slate'
                                ? '#2b6cb0'
                                : 'var(--ochre)'
                      }}
                    >
                      {ct.pct}%
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <h3>Summary of verified benchmark numbers</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Study / Source</th>
                    <th>Date</th>
                    <th>Tag</th>
                    <th>Key Verified Finding</th>
                  </tr>
                </thead>
                <tbody>
                  {AI_SLOP_BENCHMARK_ROWS.map((row, idx) => (
                    <tr key={idx}>
                      <td><strong>{row.source}</strong></td>
                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>{row.date}</td>
                      <td><span className="slot-tag slot-tag-neutral">{row.tag}</span></td>
                      <td>{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* How Ads Work */}
      <section className="section" id="how-ads-work">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Ecosystem Mechanics</div>
            <h2>How advertising companies and programmatic auctions work</h2>
          </div>

          <div className="cards-grid-2" style={{ marginBottom: '22px' }}>
            {SUPPLY_CHAIN_FLOW.map((sf) => (
              <div key={sf.label} className="card">
                <div style={{ fontWeight: 600, marginBottom: '6px' }}>{sf.label}</div>
                <div className="bar-track" style={{ height: '14px', marginBottom: '8px' }}>
                  <div className="bar-fill" style={{ width: `${sf.publisherPct}%` }} />
                </div>
                <div className="slot-hint mono" style={{ marginBottom: '4px' }}>
                  Publisher {sf.publisherPct}% · Supply Fees {sf.feesPct}%
                </div>
                <p style={{ margin: 0, fontSize: '0.86rem' }}>{sf.note}</p>
              </div>
            ))}
          </div>

          <div className="editorial-flow" style={{ marginBottom: '28px' }}>
            {HOW_ADS_WORK_PARAGRAPHS.map((text, idx) => (
              <div key={idx} className="editorial-pair">
                <p className="editorial-paragraph">{text}</p>
                {maybeRenderSlot()}
              </div>
            ))}
          </div>

          <RtbPipeline />
          <GlossaryExplorer />
        </div>
      </section>

      {/* Regulations */}
      <section className="section" id="regulations">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Disclosure &amp; Compliance</div>
            <h2>2026 Laws &amp; Platform AI Disclosure Timeline</h2>
          </div>
          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Governments and major platforms tightened AI-generated ad labeling, consent rules, and
                brand-safety verification throughout 2026. Following these rules protects your domain
                and payout accounts from sudden policy suspensions.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
          <div className="cards-grid-2">
            {REGULATION_TIMELINE_2026.map((reg, idx) => (
              <div key={`${reg.date}-${idx}`} className="card">
                <div className="label-row" style={{ marginBottom: '6px' }}>
                  <span className="slot-tag">{reg.region}</span>
                  <span className="slot-hint mono">{reg.date}</span>
                </div>
                <h3>{reg.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>{reg.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fight AI Slop */}
      <section className="section" id="fight-slop">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Actionable Defense</div>
            <h2>How advertisers, agencies, and publishers fight AI slop</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '24px' }}>
            {FIGHT_SLOP_PARAGRAPHS.map((fp, idx) => (
              <div key={idx} className="editorial-pair">
                <article className="card">
                  <div className="section-kicker">{fp.role}</div>
                  <p style={{ margin: 0 }}>{fp.text}</p>
                </article>
                {maybeRenderSlot()}
              </div>
            ))}
          </div>

          <ComplianceChecklist checkedItems={checkedItems} setCheckedItems={setCheckedItems} />
        </div>
      </section>

      {/* RPM Calculator */}
      <section className="section" id="calculator">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Interactive Model</div>
            <h2>Publisher RPM &amp; monthly revenue estimator</h2>
          </div>
          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Plug in your monthly pageviews, audience country, niche, platform, and format to
                preview realistic revenue ranges—then subtract hosting, tools, and taxes to get real
                net profit (remember: at Jan 1, 2027 close, <strong>$1 ≈ ₹93.53 INR</strong>).
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
          <RpmCalculator
            calcCountry={calcCountry}
            setCalcCountry={setCalcCountry}
            calcPageviews={calcPageviews}
            setCalcPageviews={setCalcPageviews}
            calcNiche={calcNiche}
            setCalcNiche={setCalcNiche}
            calcPlatform={calcPlatform}
            setCalcPlatform={setCalcPlatform}
            calcFormat={calcFormat}
            setCalcFormat={setCalcFormat}
          />
        </div>
      </section>

      {/* Platforms */}
      <section className="section" id="platforms">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Network Comparison</div>
            <h2>{PLATFORMS.length} major ad platforms &amp; monetization networks</h2>
          </div>
          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Compare typical publisher RPMs, entry bars, and payout schedules side by side. For
                full step-by-step requirements, company profits, and Easy → High comparisons across
                22 ad companies, open the dedicated <strong>Ad’s Companies</strong> page too.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
          <PlatformsComparison />
        </div>
      </section>

      {/* Countries */}
      <section className="section" id="countries">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Geography Benchmarks</div>
            <h2>{COUNTRIES.length} Tier 1–3 high-earning countries</h2>
          </div>
          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Viewer geography drives up to a 10×–30× gap in publisher RPM for the exact same
                article. Tier 1 English markets (US, UK, Canada, Australia) pay the highest CPMs,
                while India and Tier-3 regions compensate through huge mobile scale.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
          <CountriesBenchmark />
        </div>
      </section>

      {/* Niches & Formats */}
      <section className="section" id="niches-formats">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Verticals &amp; Units</div>
            <h2>Highest-paying niches &amp; all {FORMAT_SPECS.length} auto-detected ad formats</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Topic intent works alongside geography as a primary multiplier of ad value. Pages
                reaching buyers comparing insurance, software, finance, or home projects earn far
                more per thousand impressions than general viral entertainment pages—click any
                niche row below to load its multiplier straight into the RPM calculator.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="cards-grid-2">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Niche</th><th>Tier 1 RPM</th><th>Mult</th><th>Intent</th></tr>
                </thead>
                <tbody>
                  {NICHES.map((n) => (
                    <tr
                      key={n.name}
                      className="clickable"
                      tabIndex={0}
                      onClick={() => applyNicheToCalc(n.name)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          applyNicheToCalc(n.name);
                        }
                      }}
                      title="Click to test in RPM Calculator"
                    >
                      <td><strong>{n.name}</strong></td>
                      <td className="mono">{n.tier1Rpm}</td>
                      <td className="mono">{n.mult}×</td>
                      <td>{n.intent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Format</th><th>Dimensions</th><th>CPM Band</th><th>Note</th></tr>
                </thead>
                <tbody>
                  {FORMAT_SPECS.map((f) => (
                    <tr key={f.key}>
                      <td><span className="format-badge">{f.key}</span></td>
                      <td className="mono">{f.dims}</td>
                      <td className="mono">{f.cpm}</td>
                      <td>{f.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Playbook & Sources */}
      <section className="section" id="playbook">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Sustainable Playbook</div>
            <h2>All major factors for higher earnings—without becoming AI slop</h2>
          </div>

          <div className="editorial-flow">
            {PLAYBOOK_CARDS.map((card) => (
              <div key={card.num} className="editorial-pair">
                <article className="card">
                  <div className="section-kicker">Factor {card.num}</div>
                  <h3>{card.title}</h3>
                  <p style={{ margin: 0 }}>{card.body}</p>
                </article>
                {maybeRenderSlot()}
              </div>
            ))}
          </div>
        </div>
      </section>

      <ResearchFaqSection maybeRenderSlot={maybeRenderSlot} />

      <section className="section anchor-target" id="sources">
        <div className="container">
          <div className="card">
            <div className="toolbar" style={{ marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>
                Verified Sources &amp; References ({filteredSources.length}/{SOURCES_LIST.length})
              </h3>
            </div>
            <div className="chip-row" style={{ marginBottom: '14px' }}>
              {sourceCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${sourceCategory === cat ? 'active' : ''}`}
                  onClick={() => setSourceCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="editorial-flow" style={{ marginBottom: '14px' }}>
              <div className="editorial-pair">
                <p className="slot-hint" style={{ margin: 0 }}>
                  Benchmark RPM/CPC ranges for countries, platforms, and formats are illustrative
                  2026–2027 industry ranges. All AI slop, market-share, transparency, survey, and
                  regulatory figures come from the primary/published sources below:
                </p>
                {maybeRenderSlot()}
              </div>
            </div>
            <ol className="sources-list">
              {filteredSources.map((src) => (
                <li key={src.url} value={src.id}>
                  <span className="slot-tag slot-tag-neutral" style={{ marginRight: '6px' }}>{src.category}</span>
                  <span className="slot-hint mono" style={{ marginRight: '6px' }}>{src.date}</span>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.label} <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
