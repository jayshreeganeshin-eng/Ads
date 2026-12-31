import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpDown, ExternalLink } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  AI_SLOP_PARAGRAPHS,
  AI_SLOP_BENCHMARK_ROWS,
  HOW_ADS_WORK_PARAGRAPHS,
  RTB_STEPS,
  AD_GLOSSARY,
  PLATFORMS,
  COUNTRIES,
  NICHES,
  FORMAT_SPECS,
  PLAYBOOK_CARDS,
  SOURCES_LIST
} from '../data/researchData';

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

export function ResearchesPage({ snapshot, globalPointer }) {
  const ads = snapshot?.ads || [];
  const [activeStep, setActiveStep] = useState(0);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [platformType, setPlatformType] = useState('All');
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [countrySearch, setCountrySearch] = useState('');
  const [countrySort, setCountrySort] = useState('desc');

  // Calculator
  const [calcCountry, setCalcCountry] = useState('United States');
  const [calcPageviews, setCalcPageviews] = useState(50000);
  const [calcNiche, setCalcNiche] = useState('Digital Marketing & Ad Tech');
  const [calcPlatform, setCalcPlatform] = useState('GAM + Prebid Header Bidding');
  const [calcFormat, setCalcFormat] = useState('High-Viewability Paragraph Stack');

  const slotCounterRef = { n: 0 };
  const nextSlot = () => {
    slotCounterRef.n += 1;
    return slotCounterRef.n;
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
    const baseLow = countryObj.displayRpm[0];
    const baseHigh = countryObj.displayRpm[1];
    const nicheMult = CALC_NICHES.find((n) => n.name === calcNiche)?.mult || 1.2;
    const platMult = CALC_PLATFORMS.find((p) => p.name === calcPlatform)?.mult || 1.0;
    const fmtMult = CALC_FORMATS.find((f) => f.name === calcFormat)?.mult || 1.0;
    const rpmLow = baseLow * nicheMult * platMult * fmtMult;
    const rpmHigh = baseHigh * nicheMult * platMult * fmtMult;
    const pv = Math.max(0, Number(calcPageviews) || 0) / 1000;
    return {
      rpmLow,
      rpmHigh,
      revLow: pv * rpmLow,
      revHigh: pv * rpmHigh
    };
  }, [calcCountry, calcPageviews, calcNiche, calcPlatform, calcFormat]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">Page 2 of 3 · 2026 Industry Research &amp; Verified Benchmarks</div>
          <h1>Ad's Research: AI Slop, how ad companies work, and global monetization.</h1>
          <p className="hero-lead">
            Verified 2025–2026 studies on AI slop in programmatic media, how advertising agencies,
            DSPs, SSPs, and walled gardens operate, disclosure laws, platform comparisons, and
            country-by-country RPM ranges—with live cyclic ad slots placed between every paragraph.
          </p>
        </div>
      </section>

      <nav className="anchor-tabs" aria-label="Research sections">
        <div className="container anchor-tabs-inner">
          <a className="anchor-tab" href="#ai-slop">AI Slop &amp; Facts</a>
          <a className="anchor-tab" href="#how-ads-work">How Ads Work</a>
          <a className="anchor-tab" href="#calculator">Earnings Calculator</a>
          <a className="anchor-tab" href="#platforms">Ad Platforms</a>
          <a className="anchor-tab" href="#countries">High-Earning Countries</a>
          <a className="anchor-tab" href="#niches-formats">Niches &amp; Formats</a>
          <a className="anchor-tab" href="#playbook">Higher Earnings Guide</a>
        </div>
      </nav>

      {/* Section 1: AI Slop & Verified Facts */}
      <section className="section" id="ai-slop">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">2026 Special Report · AI Slop &amp; Ad Quality</div>
            <h2>AI slop in advertising: verified facts, investigations, and rules</h2>
          </div>

          <div className="editorial-flow">
            {AI_SLOP_PARAGRAPHS.map((item, idx) => (
              <React.Fragment key={idx}>
                {item.heading ? <h3 className="editorial-subheading">{item.heading}</h3> : null}
                <p className="editorial-paragraph">{item.text}</p>
                <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
              </React.Fragment>
            ))}
          </div>

          <div style={{ marginTop: '28px' }}>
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

      {/* Section 2: How Ads Work */}
      <section className="section" id="how-ads-work">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Ecosystem Mechanics</div>
            <h2>How advertising companies and programmatic auctions work</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '28px' }}>
            {HOW_ADS_WORK_PARAGRAPHS.map((text, idx) => (
              <React.Fragment key={idx}>
                <p className="editorial-paragraph">{text}</p>
                <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
              </React.Fragment>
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
            <div className="section-kicker">{RTB_STEPS[activeStep].step}</div>
            <h3 style={{ marginBottom: '6px' }}>{RTB_STEPS[activeStep].title}</h3>
            <p style={{ margin: 0 }}>{RTB_STEPS[activeStep].summary}</p>
          </div>

          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Essential ad-tech glossary (16 terms)</h3>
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

      {/* Section 3: Earnings Calculator */}
      <section className="section" id="calculator">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Interactive Estimator</div>
            <h2>Publisher earnings &amp; RPM estimator</h2>
            <p>
              Illustrative 2026 modeling range based on audience geography, content niche, monetization
              platform, and ad-format mix. Real RPMs fluctuate with seasonality, viewability, and
              advertiser demand.
            </p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
          </div>

          <div className="calc-grid">
            <div className="card field-grid">
              <div className="field">
                <label htmlFor="calc-country">Primary Audience Country</label>
                <select
                  id="calc-country"
                  className="select"
                  value={calcCountry}
                  onChange={(e) => setCalcCountry(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.country} value={c.country}>
                      {c.country} ({c.tier})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="calc-pv">Monthly Pageviews</label>
                <input
                  id="calc-pv"
                  type="number"
                  min="0"
                  step="1000"
                  className="input"
                  value={calcPageviews}
                  onChange={(e) => setCalcPageviews(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="calc-niche">Content Niche</label>
                <select
                  id="calc-niche"
                  className="select"
                  value={calcNiche}
                  onChange={(e) => setCalcNiche(e.target.value)}
                >
                  <option value="Digital Marketing & Ad Tech">Digital Marketing &amp; Ad Tech</option>
                  {CALC_NICHES.map((n) => (
                    <option key={n.name} value={n.name}>{n.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="calc-platform">Ad Platform / Stack</label>
                <select
                  id="calc-platform"
                  className="select"
                  value={calcPlatform}
                  onChange={(e) => setCalcPlatform(e.target.value)}
                >
                  {CALC_PLATFORMS.map((p) => (
                    <option key={p.name} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="calc-format">Ad Format Mix</label>
                <select
                  id="calc-format"
                  className="select"
                  value={calcFormat}
                  onChange={(e) => setCalcFormat(e.target.value)}
                >
                  {CALC_FORMATS.map((f) => (
                    <option key={f.name} value={f.name}>{f.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="calc-result">
              <div>
                <div className="label">Estimated Monthly Revenue</div>
                <div className="big">
                  ${Math.round(estimate.revLow).toLocaleString()} – ${Math.round(estimate.revHigh).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="label">Blended Page RPM Range</div>
                <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                  ${estimate.rpmLow.toFixed(2)} – ${estimate.rpmHigh.toFixed(2)} / 1,000 PVs
                </div>
              </div>
              <p>
                Illustrative benchmark estimate only. Actual payouts depend on active demand,
                invalid traffic filtering, ad-blocker rate, and Q1–Q4 seasonality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Ad Platforms */}
      <section className="section" id="platforms">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Monetization Networks</div>
            <h2>15 major ad networks &amp; monetization platforms</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <p className="editorial-paragraph">
              Publishers choose between managed display partners (which handle header bidding,
              floor pricing, and ad ops in exchange for a revenue share), enterprise SSPs, fast
              self-serve global networks, native widgets, and direct sponsorships that eliminate
              intermediary ad-tech taxes altogether.
            </p>
            <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
          </div>

          <div className="chip-row" style={{ marginBottom: '14px' }}>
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
                  <th>Revenue Share</th>
                  <th>Approval</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredPlatforms.map((p) => {
                  const isOpen = expandedPlatform === p.name;
                  return (
                    <React.Fragment key={p.name}>
                      <tr
                        className="clickable"
                        onClick={() => setExpandedPlatform(isOpen ? null : p.name)}
                      >
                        <td><strong>{p.name}</strong></td>
                        <td>{p.type}</td>
                        <td>{p.minTraffic}</td>
                        <td className="mono">{p.revShare}</td>
                        <td>{p.approval}</td>
                        <td>{isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</td>
                      </tr>
                      {isOpen ? (
                        <tr>
                          <td colSpan={6} style={{ background: 'var(--bg)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                              <div>
                                <strong>Strengths:</strong> {p.pros}
                              </div>
                              <div>
                                <strong>Trade-offs:</strong> {p.tradeoffs}
                              </div>
                            </div>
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

      {/* Section 5: High-Earning Countries */}
      <section className="section" id="countries">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Geography Benchmarks</div>
            <h2>High-earning countries: Tier 1, Tier 2 &amp; Tier 3</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <p className="editorial-paragraph">
              Advertiser bidding density varies dramatically by country because consumer purchasing
              power, banking/SaaS competition, and e-commerce maturity dictate how much brands can
              bid per click or impression. Tier 1 English-speaking markets regularly generate
              10×–25× higher open-web display RPMs than Tier 3 markets for identical content topics.
            </p>
            <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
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
                className="input"
                style={{ maxWidth: '210px' }}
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
                RPM {countrySort === 'desc' ? 'High → Low' : 'Low → High'}
              </button>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '18px' }}>
            <h3 style={{ marginBottom: '12px' }}>Display RPM ceiling comparison (illustrative 2026 USD)</h3>
            <div className="bar-list">
              {filteredCountries.slice(0, 12).map((c) => (
                <div key={c.country} className="bar-row">
                  <span>{c.country}</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${
                        c.tier === 'Tier 2'
                          ? 'bar-fill-tier2'
                          : c.tier === 'Tier 3'
                          ? 'bar-fill-tier3'
                          : ''
                      }`}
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

      {/* Section 6: Niches & Formats */}
      <section className="section" id="niches-formats">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Verticals &amp; Units</div>
            <h2>Highest-paying niches &amp; all 9 auto-detected ad formats</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <p className="editorial-paragraph">
              Topic intent works alongside geography as a primary multiplier of ad value. Pages
              reaching buyers comparing insurance, software, finance, or home projects earn far
              more per thousand impressions than general viral entertainment pages—and pairing the
              right ad format to each paragraph break lifts viewability without destroying reading flow.
            </p>
            <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
          </div>

          <div className="cards-grid-2">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Niche</th>
                    <th>Tier 1 RPM</th>
                    <th>Intent</th>
                  </tr>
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
                  <tr>
                    <th>Format</th>
                    <th>Typical Dimensions</th>
                    <th>CPM Band</th>
                    <th>Note</th>
                  </tr>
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

      {/* Section 7: Higher Earnings Playbook & Sources */}
      <section className="section" id="playbook">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Sustainable Playbook</div>
            <h2>All major factors for higher earnings—without becoming AI slop</h2>
          </div>

          <div className="editorial-flow">
            {PLAYBOOK_CARDS.map((card) => (
              <React.Fragment key={card.num}>
                <article className="card">
                  <div className="section-kicker">Factor {card.num}</div>
                  <h3>{card.title}</h3>
                  <p style={{ margin: 0 }}>{card.body}</p>
                </article>
                <AdSlot slotNumber={nextSlot()} ads={ads} globalPointer={globalPointer} compact />
              </React.Fragment>
            ))}
          </div>

          <div className="card" style={{ marginTop: '28px' }}>
            <h3>Verified Sources &amp; References</h3>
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
