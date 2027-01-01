import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Square
} from 'lucide-react';
import {
  AD_GLOSSARY,
  COMPLIANCE_CHECKLIST,
  COUNTRIES,
  NICHES,
  PLATFORMS,
  RTB_STEPS
} from '../../../shared/researchData.js';

export const CALC_PLATFORMS = [
  { name: 'Google AdSense', mult: 0.72 },
  { name: 'Ezoic / Mid-Tier Wrapper', mult: 0.95 },
  { name: 'Mediavine / Raptive', mult: 1.45 },
  { name: 'GAM + Prebid Header Bidding', mult: 1.35 },
  { name: 'Direct Deals + Paragraph Stack', mult: 1.6 }
];

export const CALC_FORMATS = [
  { name: 'Balanced Display + Native', mult: 1.0 },
  { name: 'High-Viewability Paragraph Stack', mult: 1.22 },
  { name: 'Display + Outstream Video', mult: 1.5 },
  { name: 'Smartlink / Popunder Heavy', mult: 0.9 }
];

const PV_PRESETS = [10000, 50000, 250000, 1000000];

export function RtbPipeline() {
  const [activeStep, setActiveStep] = useState(0);
  const current = RTB_STEPS[activeStep] || RTB_STEPS[0];

  return (
    <>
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
          {current.step} · {current.party} · {current.timing}
        </div>
        <h3 style={{ marginBottom: '6px' }}>{current.title}</h3>
        <p style={{ margin: 0 }}>{current.summary}</p>
      </div>
    </>
  );
}

export function GlossaryExplorer() {
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState('All');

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

  return (
    <>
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
    </>
  );
}

export function ComplianceChecklist({ checkedItems, setCheckedItems }) {
  const completedChecks = COMPLIANCE_CHECKLIST.filter((c) => checkedItems[c.id]).length;
  const checklistPct = Math.round((completedChecks / COMPLIANCE_CHECKLIST.length) * 100);

  return (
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
  );
}

export function RpmCalculator({
  calcCountry,
  setCalcCountry,
  calcPageviews,
  setCalcPageviews,
  calcNiche,
  setCalcNiche,
  calcPlatform,
  setCalcPlatform,
  calcFormat,
  setCalcFormat
}) {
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

  return (
    <div className="calc-grid">
      <div className="card field-grid">
        <div className="field">
          <label htmlFor="c-country">Primary Audience Country</label>
          <select id="c-country" className="select" value={calcCountry} onChange={(e) => setCalcCountry(e.target.value)}>
            {COUNTRIES.map((c) => <option key={c.country} value={c.country}>{c.country} ({c.tier})</option>)}
          </select>
        </div>
        <div className="field">
          <div className="label-row">
            <label htmlFor="c-pv">Monthly Pageviews</label>
            <div style={{ display: 'flex', gap: '4px' }}>
              {PV_PRESETS.map((pv) => (
                <button
                  key={pv}
                  type="button"
                  className="inline-link-btn mono"
                  onClick={() => setCalcPageviews(String(pv))}
                >
                  {pv >= 1000000 ? `${pv / 1000000}M` : `${pv / 1000}k`}
                </button>
              ))}
            </div>
          </div>
          <input
            id="c-pv"
            type="number"
            min="0"
            step="1000"
            className="input"
            value={calcPageviews}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '' || Number(raw) >= 0) setCalcPageviews(raw);
            }}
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
          Illustrative 2026–2027 range (niche multiplier: {estimate.nicheMult}×). Actual RPM depends
          on seasonality, viewability, fill rate, and advertiser demand.
        </p>
      </div>
    </div>
  );
}

export function PlatformsComparison() {
  const [platformType, setPlatformType] = useState('All');
  const [platformSearch, setPlatformSearch] = useState('');
  const [expandedPlatform, setExpandedPlatform] = useState(null);

  const platformTypes = useMemo(
    () => ['All', ...Array.from(new Set(PLATFORMS.map((p) => p.type)))],
    []
  );

  const filteredPlatforms = useMemo(() => {
    const q = platformSearch.trim().toLowerCase();
    return PLATFORMS.filter((p) => platformType === 'All' || p.type === platformType).filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.pros.toLowerCase().includes(q) ||
        p.tradeoffs.toLowerCase().includes(q)
      );
    });
  }, [platformType, platformSearch]);

  return (
    <>
      <div className="toolbar" style={{ marginBottom: '14px' }}>
        <div className="chip-row">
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
        <input
          type="search"
          className="input input-sm"
          style={{ maxWidth: '220px' }}
          placeholder="Search platform..."
          aria-label="Search ad platforms"
          value={platformSearch}
          onChange={(e) => setPlatformSearch(e.target.value)}
        />
      </div>

      {filteredPlatforms.length === 0 ? (
        <div className="empty-state">No platforms match “{platformSearch}”.</div>
      ) : (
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
                    <tr
                      className="clickable"
                      tabIndex={0}
                      onClick={() => setExpandedPlatform(open ? null : p.name)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setExpandedPlatform(open ? null : p.name);
                        }
                      }}
                    >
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
      )}
    </>
  );
}

export function CountriesBenchmark() {
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [countrySearch, setCountrySearch] = useState('');
  const [countrySort, setCountrySort] = useState('desc');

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

  return (
    <>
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
        <div className="empty-state">No countries match “{countrySearch}”.</div>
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
    </>
  );
}
