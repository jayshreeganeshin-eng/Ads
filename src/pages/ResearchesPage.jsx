import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  Square
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  AD_GLOSSARY,
  AI_SLOP_BENCHMARK_ROWS,
  AI_SLOP_PARAGRAPHS,
  COMPLIANCE_CHECKLIST,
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
  RTB_STEPS,
  SLOP_VS_CLEAN_METRICS,
  SOURCES_LIST,
  SUPPLY_CHAIN_FLOW
} from '../data/researchData';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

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

const SECTION_TABS = [
  { id: 'ai-slop', label: 'AI Slop & Facts' },
  { id: 'how-ads-work', label: 'How Ads Work' },
  { id: 'regulations', label: '2026 Laws' },
  { id: 'fight-slop', label: 'Fight AI Slop' },
  { id: 'calculator', label: 'RPM Calculator' },
  { id: 'platforms', label: `${PLATFORMS.length} Platforms` },
  { id: 'countries', label: `${COUNTRIES.length} Countries` },
  { id: 'niches-formats', label: 'Niches & Formats' },
  { id: 'playbook', label: 'Playbook' },
  { id: 'sources', label: `${SOURCES_LIST.length} Sources` }
];

const CHECKLIST_STORAGE_KEY = 'ads-research-compliance-checklist-v1';

function readSavedChecklist() {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function ResearchesPage({ snapshot, globalPointer, settings: propSettings }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const showAds = cfg.showResearchAds !== false && cfg.showParagraphAds !== false;
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);

  const [activeSection, setActiveSection] = useState('ai-slop');
  const [activeStep, setActiveStep] = useState(0);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState('All');
  const [platformType, setPlatformType] = useState('All');
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [countrySearch, setCountrySearch] = useState('');
  const [countrySort, setCountrySort] = useState('desc');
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

  const glossaryCategories = useMemo(
    () => ['All', ...Array.from(new Set(AD_GLOSSARY.map((g) => g.category))).sort()],
    []
  );

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return AD_GLOSSARY.filter((g) => glossaryCategory === 'All' || g.category === glossaryCategory).filter((g) => {
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.def.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryCategory]);

  const platformTypes = useMemo(
    () => ['All', ...Array.from(new Set(PLATFORMS.map((p) => p.type)))],
    []
  );
  const filteredPlatforms = useMemo(
    () => (platformType === 'All' ? PLATFORMS : PLATFORMS.filter((p) => p.type === platformType)),
    [platformType]
  );

  const maxRpm = useMemo(() => Math.max(1, ...COUNTRIES.map((c) => c.displayRpm[1])), []);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return COUNTRIES.filter((c) => (tierFilter === 'All Tiers' ? true : c.tier === tierFilter))
      .filter((c) => (!q ? true : c.country.toLowerCase().includes(q) || c.note.toLowerCase().includes(q)))
      .sort((a, b) =>
        countrySort === 'desc'
          ? b.displayRpm[1] - a.displayRpm[1] || b.displayRpm[0] - a.displayRpm[0]
          : a.displayRpm[1] - b.displayRpm[1] || a.displayRpm[0] - b.displayRpm[0]
      );
  }, [tierFilter, countrySearch, countrySort]);

  const sourceCategories = useMemo(
    () => ['All', ...Array.from(new Set(SOURCES_LIST.map((s) => s.category))).sort()],
    []
  );
  const filteredSources = useMemo(
    () => (sourceCategory === 'All' ? SOURCES_LIST : SOURCES_LIST.filter((s) => s.category === sourceCategory)),
    [sourceCategory]
  );

  const estimate = useMemo(() => {
    const countryObj = COUNTRIES.find((c) => c.country === calcCountry) || COUNTRIES[0];
    const nicheObj = NICHES.find((n) => n.name === calcNiche) || NICHES[0];
    const platMult = CALC_PLATFORMS.find((p) => p.name === calcPlatform)?.mult || 1.0;
    const fmtMult = CALC_FORMATS.find((f) => f.name === calcFormat)?.mult || 1.0;
    const rpmLow = countryObj.displayRpm[0] * nicheObj.mult * platMult * fmtMult;
    const rpmHigh = countryObj.displayRpm[1] * nicheObj.mult * platMult * fmtMult;
    const parsedPv = Math.max(0, Number.parseFloat(String(calcPageviews)) || 0);
    const pv = parsedPv / 1000;
    return {
      rpmLow,
      rpmHigh,
      revLow: pv * rpmLow,
      revHigh: pv * rpmHigh,
      annualLow: pv * rpmLow * 12,
      annualHigh: pv * rpmHigh * 12,
      nicheMult: nicheObj.mult
    };
  }, [calcCountry, calcPageviews, calcNiche, calcPlatform, calcFormat]);

  const completedChecks = COMPLIANCE_CHECKLIST.filter((c) => checkedItems[c.id]).length;
  const checklistPct = Math.round((completedChecks / COMPLIANCE_CHECKLIST.length) * 100);

  const applyNicheToCalc = (nicheName) => {
    setCalcNiche(nicheName);
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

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

          <h3>Interactive 6-stage Real-Time Bidding (RTB) pipeline</h3>
          <div className="pipeline-steps" role="tablist" aria-label="RTB auction stages">
            {RTB_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStep === idx}
                className={`pipeline-btn ${activeStep === idx ? 'active' : ''}`}
                onClick={() => setActiveStep(idx)}
              >
                <span className="pipeline-num">{st.step} · {st.timing}</span>
                <span className="pipeline-title">{st.title}</span>
              </button>
            ))}
          </div>
          <div className="card" role="tabpanel" style={{ marginBottom: '28px' }}>
            <div className="section-kicker">
              {RTB_STEPS[activeStep].step} · {RTB_STEPS[activeStep].party} · {RTB_STEPS[activeStep].timing}
            </div>
            <h3 style={{ marginBottom: '6px' }}>{RTB_STEPS[activeStep].title}</h3>
            <p style={{ margin: 0 }}>{RTB_STEPS[activeStep].summary}</p>
          </div>

          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Essential ad-tech glossary ({filteredGlossary.length}/{AD_GLOSSARY.length})</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="search"
                className="input input-sm"
                style={{ maxWidth: '240px' }}
                placeholder="Filter glossary terms..."
                aria-label="Filter glossary terms"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="chip-row" style={{ marginBottom: '14px' }}>
            {glossaryCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${glossaryCategory === cat ? 'active' : ''}`}
                onClick={() => setGlossaryCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          {filteredGlossary.length === 0 ? (
            <div className="empty-state">
              No glossary terms match “{glossaryQuery}”.
            </div>
          ) : (
            <div className="cards-grid-2">
              {filteredGlossary.map((g) => (
                <div key={g.term} className="card" style={{ padding: '14px 16px' }}>
                  <div className="label-row" style={{ marginBottom: '4px' }}>
                    <strong>{g.term}</strong>
                    <span className="slot-hint mono">{g.category}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem' }}>{g.def}</p>
                </div>
              ))}
            </div>
          )}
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

          <div className="card">
            <div className="toolbar" style={{ marginBottom: '10px' }}>
              <div>
                <h3 style={{ margin: 0 }}>Interactive 6-point compliance checklist</h3>
                <span className="slot-hint">Progress saves automatically on this device</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span className="format-badge">{completedChecks}/{COMPLIANCE_CHECKLIST.length} ({checklistPct}%)</span>
                {completedChecks > 0 ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setCheckedItems({})}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                ) : null}
              </div>
            </div>
            <div className="bar-track" style={{ height: '8px', marginBottom: '14px' }}>
              <div className="bar-fill" style={{ width: `${checklistPct}%` }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {COMPLIANCE_CHECKLIST.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={checked}
                    className={`btn checklist-item ${checked ? 'is-checked' : ''}`}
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
                  min="0"
                  step="1000"
                  className="input"
                  value={calcPageviews}
                  onChange={(e) => setCalcPageviews(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="c-niche">Content Niche ({NICHES.length} synced verticals)</label>
                <select id="c-niche" className="select" value={calcNiche} onChange={(e) => setCalcNiche(e.target.value)}>
                  {NICHES.map((n) => (
                    <option key={n.name} value={n.name}>{n.name} ({n.mult}×)</option>
                  ))}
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

            <div className="calc-result" aria-live="polite">
              <div>
                <div className="label">Estimated Monthly Earnings</div>
                <div className="big">
                  ${Math.round(estimate.revLow).toLocaleString()}–${Math.round(estimate.revHigh).toLocaleString()}
                </div>
              </div>
              <div className="calc-substats">
                <div>
                  <div className="label">Effective Blended RPM</div>
                  <div className="calc-subval">
                    ${estimate.rpmLow.toFixed(2)}–${estimate.rpmHigh.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="label">Annualized Run-Rate</div>
                  <div className="calc-subval">
                    ${Math.round(estimate.annualLow).toLocaleString()}–${Math.round(estimate.annualHigh).toLocaleString()}
                  </div>
                </div>
              </div>
              <p>
                Illustrative 2026 range (niche multiplier: {estimate.nicheMult}×). Actual RPM depends
                on seasonality, viewability, fill rate, and advertiser demand.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="section" id="platforms">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Network Comparison</div>
            <h2>{PLATFORMS.length} major ad platforms &amp; monetization networks</h2>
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
                  <th><span className="sr-only">Expand details</span></th>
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
                        <td>
                          <button
                            type="button"
                            className="inline-icon-btn"
                            aria-expanded={open}
                            aria-label={open ? `Collapse ${p.name} details` : `Expand ${p.name} details`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedPlatform(open ? null : p.name);
                            }}
                          >
                            {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        </td>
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
            <h2>{COUNTRIES.length} Tier 1–3 high-earning countries</h2>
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
                aria-label="Search country"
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

          {filteredCountries.length === 0 ? (
            <div className="empty-state">
              No countries match “{countrySearch}”.
            </div>
          ) : (
            <>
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
            </>
          )}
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
                      onClick={() => applyNicheToCalc(n.name)}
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

          <div className="card" id="sources" style={{ marginTop: '28px' }}>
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
            <p className="slot-hint">
              Benchmark RPM/CPC ranges for countries, platforms, and formats are illustrative 2026
              industry ranges. All AI slop, market-share, transparency, survey, and regulatory
              figures come from the primary/published sources below:
            </p>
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
