import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpDown, ExternalLink, CheckSquare, Square } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  REPORT_METADATA,
  RESEARCH_KEY_HIGHLIGHTS,
  AI_SLOP_PARAGRAPHS,
  SLOP_VS_CLEAN_METRICS,
  GLOBAL_AD_SHARE_2026,
  SUPPLY_CHAIN_FLOW,
  CONSUMER_TRUST_METRICS,
  REGULATION_TIMELINE_2026,
  AI_SLOP_BENCHMARK_ROWS,
  HOW_ADS_WORK_PARAGRAPHS,
  FIGHT_SLOP_PARAGRAPHS,
  COMPLIANCE_CHECKLIST,
  RTB_STEPS,
  AD_GLOSSARY,
  PLATFORMS,
  COUNTRIES,
  NICHES,
  FORMAT_SPECS,
  PLAYBOOK_CARDS,
  SOURCES_LIST
} from '../data/researchData';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

const CALC_NICHES = [
  { name: 'General News / Lifestyle', mult: 1.0 },
  { name: 'Personal Finance & Investing', mult: 2.3 },
  { name: 'Insurance & Legal', mult: 2.7 },
  { name: 'B2B SaaS & Cloud', mult: 2.1 },
  { name: 'Cybersecurity / VPNs', mult: 1.8 },
  { name: 'Home Improvement', mult: 1.6 },
  { name: 'Travel & Airlines', mult: 1.2 },
  { name: 'Food & Recipes', mult: 1.15 },
  { name: 'Gaming & Entertainment', mult: 0.55 }
];

const CALC_PLATFORMS = [
  { name: 'Google AdSense', mult: 0.72 },
  { name: 'Ezoic / Mid-Tier Wrapper', mult: 0.95 },
  { name: 'Mediavine / Raptive', mult: 1.45 },
  { name: 'GAM + Prebid Header Bidding', mult: 1.35 },
  { name: 'Direct Deals + Paragraph Stack', mult: 1.6 }
];

const CALC_FORMATS = [
  { name: 'Balanced Display + Native', mult: 1.0 },
  { name: 'High-Viewability Paragraph Stack', mult: 1.22 },
  { name: 'Display + Outstream Video', mult: 1.5 },
  { name: 'Smartlink / Popunder Heavy', mult: 0.9 }
];

export function ResearchesPage({ snapshot, globalPointer, settings: propSettings }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const showAds = cfg.showResearchAds !== false && cfg.showParagraphAds !== false;
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);

  const [activeStep, setActiveStep] = useState(0);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [platformType, setPlatformType] = useState('All');
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [countrySearch, setCountrySearch] = useState('');
  const [countrySort, setCountrySort] = useState('desc');
  const [checkedItems, setCheckedItems] = useState({});

  const [calcCountry, setCalcCountry] = useState('United States');
  const [calcPageviews, setCalcPageviews] = useState(50000);
  const [calcNiche, setCalcNiche] = useState('Personal Finance & Investing');
  const [calcPlatform, setCalcPlatform] = useState('GAM + Prebid Header Bidding');
  const [calcFormat, setCalcFormat] = useState('High-Viewability Paragraph Stack');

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

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return AD_GLOSSARY;
    return AD_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.def.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const platformTypes = ['All', 'Display / Managed', 'Enterprise / SSP', 'Self-Serve / Global', 'Native', 'Developer / Direct'];
  const filteredPlatforms = useMemo(
    () => (platformType === 'All' ? PLATFORMS : PLATFORMS.filter((p) => p.type === platformType)),
    [platformType]
  );

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return COUNTRIES.filter((c) => (tierFilter === 'All Tiers' ? true : c.tier === tierFilter))
      .filter((c) => (!q ? true : c.country.toLowerCase().includes(q)))
      .sort((a, b) =>
        countrySort === 'desc'
          ? b.displayRpm[1] - a.displayRpm[1]
          : a.displayRpm[1] - b.displayRpm[1]
      );
  }, [tierFilter, countrySearch, countrySort]);

  const maxRpm = 38;

  const estimate = useMemo(() => {
    const countryObj = COUNTRIES.find((c) => c.country === calcCountry) || COUNTRIES[0];
    const nicheMult = CALC_NICHES.find((n) => n.name === calcNiche)?.mult || 1.2;
    const platMult = CALC_PLATFORMS.find((p) => p.name === calcPlatform)?.mult || 1.0;
    const fmtMult = CALC_FORMATS.find((f) => f.name === calcFormat)?.mult || 1.0;
    const rpmLow = countryObj.displayRpm[0] * nicheMult * platMult * fmtMult;
    const rpmHigh = countryObj.displayRpm[1] * nicheMult * platMult * fmtMult;
    const pv = Math.max(0, Number(calcPageviews) || 0) / 1000;
    return { rpmLow, rpmHigh, revLow: pv * rpmLow, revHigh: pv * rpmHigh };
  }, [calcCountry, calcPageviews, calcNiche, calcPlatform, calcFormat]);

  const completedChecks = COMPLIANCE_CHECKLIST.filter((c) => checkedItems[c.id]).length;

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            Page 2 of 3 · {REPORT_METADATA.edition} · {REPORT_METADATA.totalSources} Verified Sources
          </div>
          <h1>Ad's Research: AI Slop, how ad companies work, and global monetization.</h1>
          <p className="hero-lead">
            Verified 2025–2026 studies on AI slop in programmatic media, how advertising agencies,
            DSPs, SSPs, and walled gardens operate, disclosure laws, platform comparisons, and
            country-by-country RPM ranges—with clickable cyclic ad slots placed between paragraphs.
          </p>

          <div className="cards-grid-3" style={{ marginTop: '20px' }}>
            {RESEARCH_KEY_HIGHLIGHTS.map((h) => (
              <div key={h.label} className="card" style={{ padding: '14px 16px' }}>
                <div className="stat-value" style={{ color: 'var(--accent)' }}>{h.value}</div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem', marginTop: '2px' }}>{h.label}</div>
                <div className="slot-hint">{h.source}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="anchor-tabs" aria-label="Research sections">
        <div className="container anchor-tabs-inner">
          <a className="anchor-tab" href="#ai-slop">AI Slop &amp; Facts</a>
          <a className="anchor-tab" href="#how-ads-work">How Ads Work</a>
          <a className="anchor-tab" href="#regulations">2026 Laws</a>
          <a className="anchor-tab" href="#fight-slop">Fight AI Slop</a>
          <a className="anchor-tab" href="#calculator">RPM Calculator</a>
          <a className="anchor-tab" href="#platforms">15 Platforms</a>
          <a className="anchor-tab" href="#countries">26 Countries</a>
          <a className="anchor-tab" href="#niches-formats">Niches &amp; Formats</a>
          <a className="anchor-tab" href="#playbook">Playbook</a>
          <a className="anchor-tab" href="#sources">28 Sources</a>
        </div>
      </nav>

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
              <p className="slot-hint" style={{ marginBottom: '12px' }}>TAG / ANA / Fiducia Q1 2026 Benchmark</p>
              <div className="bar-list">
                {SLOP_VS_CLEAN_METRICS.map((m) => (
                  <div key={m.metric} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600 }}>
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
                      <div className="bar-fill" style={{ width: `${Math.min(100, (g.share / 35) * 100)}%`, background: g.color }} />
                    </div>
                    <span className="mono" style={{ textAlign: 'right' }}>{g.share}%</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                {CONSUMER_TRUST_METRICS.map((ct) => (
                  <div key={ct.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '0.84rem', marginBottom: '6px' }}>
                    <span>{ct.label}</span>
                    <strong className="mono" style={{ color: ct.tone === 'danger' ? 'var(--danger)' : 'var(--ochre)' }}>{ct.pct}%</strong>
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
                    <th>Key Verified Finding</th>
                  </tr>
                </thead>
                <tbody>
                  {AI_SLOP_BENCHMARK_ROWS.map((row, idx) => (
                    <tr key={idx}>
                      <td><strong>{row.source}</strong></td>
                      <td className="mono">{row.date}</td>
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

          <h3>Interactive 6-stage Real-Time Bidding (RTB) pipeline</h3>
          <div className="pipeline-steps">
            {RTB_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                className={`pipeline-btn ${activeStep === idx ? 'active' : ''}`}
                onClick={() => setActiveStep(idx)}
              >
                <span className="pipeline-num">{st.step}</span>
                <span className="pipeline-title">{st.title}</span>
              </button>
            ))}
          </div>
          <div className="card" style={{ marginBottom: '28px' }}>
            <div className="section-kicker">{RTB_STEPS[activeStep].step} · {RTB_STEPS[activeStep].party}</div>
            <h3 style={{ marginBottom: '6px' }}>{RTB_STEPS[activeStep].title}</h3>
            <p style={{ margin: 0 }}>{RTB_STEPS[activeStep].summary}</p>
          </div>

          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Essential ad-tech glossary ({AD_GLOSSARY.length} terms)</h3>
            <input
              type="search"
              className="input"
              style={{ maxWidth: '280px' }}
              placeholder="Filter glossary terms..."
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
            />
          </div>
          <div className="cards-grid-2">
            {filteredGlossary.map((g) => (
              <div key={g.term} className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                  <strong>{g.term}</strong>
                  <span className="slot-hint mono">{g.category}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>{g.def}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regulations */}
      <section className="section" id="regulations">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Disclosure &amp; Compliance</div>
            <h2>2026 Laws &amp; Platform AI Disclosure Timeline</h2>
          </div>
          <div className="cards-grid-2">
            {REGULATION_TIMELINE_2026.map((reg, idx) => (
              <div key={`${reg.date}-${idx}`} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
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

          <div className="card">
            <div className="toolbar" style={{ marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Interactive 6-point compliance checklist</h3>
              <span className="format-badge">{completedChecks}/{COMPLIANCE_CHECKLIST.length} Checked</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {COMPLIANCE_CHECKLIST.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="btn"
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      background: checked ? 'var(--accent-soft)' : 'var(--surface)',
                      borderColor: checked ? 'var(--accent-border)' : 'var(--border)'
                    }}
                    onClick={() => setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  >
                    {checked ? <CheckSquare size={16} color="var(--accent)" /> : <Square size={16} />}
                    <span className="slot-tag slot-tag-neutral">{item.group}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RPM Calculator */}
      <section className="section" id="calculator">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Interactive Model</div>
            <h2>Publisher RPM &amp; monthly revenue estimator</h2>
          </div>
          <div className="calc-grid">
            <div className="card field-grid">
              <div className="field">
                <label htmlFor="c-country">Primary Audience Country</label>
                <select id="c-country" className="select" value={calcCountry} onChange={(e) => setCalcCountry(e.target.value)}>
                  {COUNTRIES.map((c) => <option key={c.country} value={c.country}>{c.country} ({c.tier})</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-pv">Monthly Pageviews</label>
                <input
                  id="c-pv"
                  type="number"
                  min="100"
                  step="1000"
                  className="input"
                  value={calcPageviews}
                  onChange={(e) => setCalcPageviews(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="c-niche">Content Niche</label>
                <select id="c-niche" className="select" value={calcNiche} onChange={(e) => setCalcNiche(e.target.value)}>
                  {CALC_NICHES.map((n) => <option key={n.name} value={n.name}>{n.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-plat">Ad Stack / Network</label>
                <select id="c-plat" className="select" value={calcPlatform} onChange={(e) => setCalcPlatform(e.target.value)}>
                  {CALC_PLATFORMS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="c-fmt">Format Strategy</label>
                <select id="c-fmt" className="select" value={calcFormat} onChange={(e) => setCalcFormat(e.target.value)}>
                  {CALC_FORMATS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
                </select>
              </div>
            </div>

            <div className="calc-result">
              <div>
                <div className="label">Estimated Monthly Earnings</div>
                <div className="big">
                  ${Math.round(estimate.revLow).toLocaleString()}–${Math.round(estimate.revHigh).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="label">Effective Blended RPM</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                  ${estimate.rpmLow.toFixed(2)}–${estimate.rpmHigh.toFixed(2)} / 1,000 PV
                </div>
              </div>
              <p>Illustrative 2026 range. Actual RPM depends on seasonality, viewability, fill rate, and advertiser demand.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="section" id="platforms">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Network Comparison</div>
            <h2>15 major ad platforms &amp; monetization networks</h2>
          </div>
          <div className="chip-row" style={{ marginBottom: '16px' }}>
            {platformTypes.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${platformType === t ? 'active' : ''}`}
                onClick={() => setPlatformType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Type</th>
                  <th>Min Traffic</th>
                  <th>Rev Share</th>
                  <th>Approval</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredPlatforms.map((p) => {
                  const open = expandedPlatform === p.name;
                  return (
                    <React.Fragment key={p.name}>
                      <tr className="clickable" onClick={() => setExpandedPlatform(open ? null : p.name)}>
                        <td><strong>{p.name}</strong></td>
                        <td><span className="slot-tag slot-tag-neutral">{p.type}</span></td>
                        <td>{p.minTraffic}</td>
                        <td className="mono">{p.revShare}</td>
                        <td>{p.approval}</td>
                        <td>{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</td>
                      </tr>
                      {open ? (
                        <tr>
                          <td colSpan="6" style={{ background: 'var(--bg)' }}>
                            <strong>Strengths:</strong> {p.pros} <br />
                            <strong>Trade-offs:</strong> {p.tradeoffs}
                          </td>
                        </tr>
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Countries */}
      <section className="section" id="countries">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Geography Benchmarks</div>
            <h2>26 Tier 1–3 high-earning countries</h2>
          </div>
          <div className="toolbar">
            <div className="chip-row">
              {['All Tiers', 'Tier 1', 'Tier 2', 'Tier 3'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${tierFilter === t ? 'active' : ''}`}
                  onClick={() => setTierFilter(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="search"
                className="input input-sm"
                placeholder="Search country..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setCountrySort((s) => (s === 'desc' ? 'asc' : 'desc'))}
              >
                <ArrowUpDown size={13} />
                RPM {countrySort === 'desc' ? 'High→Low' : 'Low→High'}
              </button>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="bar-list">
              {filteredCountries.slice(0, 12).map((c) => (
                <div key={c.country} className="bar-row">
                  <span><strong>{c.country}</strong></span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${c.tier === 'Tier 2' ? 'bar-fill-tier2' : c.tier === 'Tier 3' ? 'bar-fill-tier3' : ''}`}
                      style={{ width: `${Math.min(100, (c.displayRpm[1] / maxRpm) * 100)}%` }}
                    />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>
                    ${c.displayRpm[0]}–${c.displayRpm[1]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Country</th>
                  <th>Tier</th>
                  <th>Display RPM Range</th>
                  <th>Indicative CPC</th>
                  <th>Market Note</th>
                </tr>
              </thead>
              <tbody>
                {filteredCountries.map((c) => (
                  <tr key={c.country}>
                    <td><strong>{c.country}</strong></td>
                    <td><span className="slot-tag slot-tag-neutral">{c.tier}</span></td>
                    <td className="mono">${c.displayRpm[0]}–${c.displayRpm[1]}</td>
                    <td className="mono">{c.cpc}</td>
                    <td>{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Niches & Formats */}
      <section className="section" id="niches-formats">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Verticals &amp; Units</div>
            <h2>Highest-paying niches &amp; all 9 auto-detected ad formats</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Topic intent works alongside geography as a primary multiplier of ad value. Pages
                reaching buyers comparing insurance, software, finance, or home projects earn far
                more per thousand impressions than general viral entertainment pages—and pairing the
                right ad format to each paragraph break lifts viewability without destroying reading flow.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="cards-grid-2">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Niche</th><th>Tier 1 RPM</th><th>Intent</th></tr>
                </thead>
                <tbody>
                  {NICHES.map((n) => (
                    <tr key={n.name}>
                      <td><strong>{n.name}</strong></td>
                      <td className="mono">{n.tier1Rpm}</td>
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

          <div className="card" id="sources" style={{ marginTop: '28px' }}>
            <h3>Verified Sources &amp; References ({SOURCES_LIST.length})</h3>
            <p className="slot-hint">
              Benchmark RPM/CPC ranges for countries, platforms, and formats are illustrative 2026
              industry ranges. All AI slop, market-share, transparency, survey, and regulatory
              figures come from the primary/published sources below:
            </p>
            <ol className="sources-list">
              {SOURCES_LIST.map((src) => (
                <li key={src.url}>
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
