import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  AlertTriangle,
  Building2,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  AD_COMPANIES,
  COMPANIES_METADATA,
  COMPANIES_PROGRESSION_STEPS,
  COMPANIES_SOURCES,
  COMPANY_PROFIT_LEADERBOARD,
  DIFFICULTY_TIERS,
  EARNINGS_PROFIT_LADDER,
  EASY_TO_HIGH_PROFIT_PARAGRAPHS
} from '../../shared/companiesData.js';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

const ROLE_GROUPS = [
  { id: 'all', label: 'All types' },
  { id: 'publisher', label: 'Publisher Networks & Managers' },
  { id: 'native', label: 'Native & Contextual' },
  { id: 'walled', label: 'Walled Gardens (Google/Meta/Amazon)' },
  { id: 'adtech', label: 'Enterprise SSP / DSP / Mobile' }
];

function matchesRoleGroup(company, group) {
  if (group === 'all') return true;
  const r = company.role.toLowerCase();
  if (group === 'walled') return r.includes('walled garden') || company.id === 'google-adsense';
  if (group === 'native') return r.includes('native') || r.includes('contextual');
  if (group === 'adtech') return r.includes('ssp') || r.includes('dsp') || r.includes('mobile');
  if (group === 'publisher') {
    return (
      r.includes('publisher') ||
      r.includes('ad management') ||
      r.includes('mediation') ||
      r.includes('optimization')
    );
  }
  return true;
}

const PUBLIC_REVENUE_BARS = [
  { name: 'Meta Ads (2026E net)', amount: 243.46, label: '$243.5B est.' },
  { name: 'Google Ads (9M 2026)', amount: 240.89, label: '$240.9B (9M)' },
  { name: 'Amazon Ads (TTM Q2 26)', amount: 76.0, label: '$76.0B TTM' },
  { name: 'AppLovin (LTM Sep 26)', amount: 7.61, label: '$7.61B LTM' },
  { name: 'The Trade Desk (TTM)', amount: 2.99, label: '$2.99B TTM' },
  { name: 'Taboola (Q3 ann. run rate)', amount: 1.85, label: '~$1.85B ann.' },
  { name: 'Teads / Outbrain (FY25)', amount: 1.3, label: '$1.30B FY25' },
  { name: 'Magnite (FY25)', amount: 0.714, label: '$714.0M FY25' },
  { name: 'PubMatic (FY25)', amount: 0.283, label: '$282.9M FY25' }
];

const MAX_PUBLIC_REV = Math.max(...PUBLIC_REVENUE_BARS.map((r) => r.amount));

export function CompaniesPage({ snapshot, globalPointer, settings: propSettings, onNavigate }) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const showAds = cfg.showCompaniesAds !== false && cfg.showParagraphAds !== false;
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);
  const scrollTimerRef = useRef(null);

  useEffect(() => () => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
  }, []);

  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortBy, setSortBy] = useState('easy-to-high');
  const [viewMode, setViewMode] = useState('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set(['adsterra', 'google-adsense']));

  const tierCounts = useMemo(() => {
    const counts = { easy: 0, medium: 0, strict: 0, enterprise: 0 };
    AD_COMPANIES.forEach((c) => {
      if (counts[c.difficulty] !== undefined) counts[c.difficulty] += 1;
    });
    return counts;
  }, []);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = AD_COMPANIES.filter((c) => {
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
      if (!matchesRoleGroup(c, roleFilter)) return false;
      if (!q) return true;
      const hay = [
        c.name,
        c.aka,
        c.role,
        c.difficultyLabel,
        c.trafficReq,
        c.minPayout,
        c.revShare,
        c.companyWorth,
        c.profitWorth || '',
        c.earningsWorth,
        c.bestFor,
        ...(c.formats || []),
        ...(c.pricingModels || [])
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'high-to-easy') {
      sorted.sort((a, b) => b.difficultyRank - a.difficultyRank || b.companyRevenueSort - a.companyRevenueSort || a.name.localeCompare(b.name));
    } else if (sortBy === 'revenue') {
      sorted.sort((a, b) => b.companyRevenueSort - a.companyRevenueSort || a.difficultyRank - b.difficultyRank || a.name.localeCompare(b.name));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => a.difficultyRank - b.difficultyRank || a.companyRevenueSort - b.companyRevenueSort || a.name.localeCompare(b.name));
    }
    return sorted;
  }, [difficultyFilter, roleFilter, searchQuery, sortBy]);

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAllVisible = () => {
    setExpandedIds(new Set(filteredCompanies.map((c) => c.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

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

  const renderCompanyCard = (c) => {
    const isOpen = expandedIds.has(c.id);
    return (
      <article key={c.id} id={`company-${c.id}`} className="card company-card anchor-target">
        <div className="company-card-top">
          <div className="company-badges">
            <span className={`difficulty-pill difficulty-pill-${c.difficulty}`}>
              {c.difficultyLabel}
            </span>
            <span className="format-badge">{c.role}</span>
          </div>
          <a
            href={c.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
          >
            Site
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>

        <div className="company-title-block">
          <h3>{c.name}</h3>
          {c.aka ? <div className="company-aka">{c.aka}</div> : null}
        </div>

        <div className="company-metrics-grid">
          <div className="company-metric-box">
            <div className="company-metric-label">Traffic / Entry Req</div>
            <div className="company-metric-val">{c.trafficReq}</div>
          </div>
          <div className="company-metric-box">
            <div className="company-metric-label">Min Payout &amp; Terms</div>
            <div className="company-metric-val">{c.minPayout}</div>
            <div className="slot-hint">{c.payoutTerms}</div>
          </div>
          <div className="company-metric-box">
            <div className="company-metric-label">Revenue Share / Fee</div>
            <div className="company-metric-val">{c.revShare}</div>
          </div>
          <div className="company-metric-box">
            <div className="company-metric-label">Approval Speed</div>
            <div className="company-metric-val">{c.approvalSpeed}</div>
          </div>
        </div>

        <div className="company-worth-strip">
          <div className="company-worth-item">
            <div className="company-worth-label">
              <Building2 size={13} aria-hidden="true" />
              Company Revenue / Scale
            </div>
            <div className="company-worth-val">{c.companyWorth}</div>
          </div>
          <div className="company-worth-item">
            <div className="company-worth-label">
              <TrendingUp size={13} aria-hidden="true" />
              Publisher / Ad Earnings Worth
            </div>
            <div className="company-worth-val">{c.earningsWorth}</div>
          </div>
          {c.profitWorth ? (
            <div className="company-worth-item company-worth-full">
              <div className="company-worth-label">
                <DollarSign size={13} aria-hidden="true" />
                Latest Actual Profit &amp; Margin (SEC)
              </div>
              <div className="company-worth-val"><strong>{c.profitWorth}</strong></div>
            </div>
          ) : null}
        </div>

        <div className="company-tags-row">
          {c.pricingModels.map((m) => (
            <span key={m} className="slot-tag">{m}</span>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-sm company-expand-btn"
          aria-expanded={isOpen}
          aria-controls={`details-${c.id}`}
          onClick={() => toggleExpanded(c.id)}
        >
          {isOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
          {isOpen ? 'Hide how it works & details' : 'Show how it works, pros & trade-offs'}
        </button>

        {isOpen ? (
          <div id={`details-${c.id}`} className="company-details">
            <div>
              <h4>How it works (step-by-step)</h4>
              <ol className="company-steps-list">
                {c.howItWorks.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="company-pros-cons">
              <div>
                <h4 style={{ color: 'var(--accent)' }}>
                  <CheckCircle2 size={14} aria-hidden="true" /> Strengths
                </h4>
                <ul>
                  {c.pros.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 style={{ color: 'var(--ochre)' }}>
                  <AlertTriangle size={14} aria-hidden="true" /> Trade-offs
                </h4>
                <ul>
                  {c.tradeoffs.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="company-extra-meta">
              <div><strong>Ad Formats:</strong> {c.formats.join(' · ')}</div>
              <div><strong>Payment Methods:</strong> {c.payoutMethods}</div>
              <div><strong>Best For:</strong> {c.bestFor}</div>
              <div className="slot-hint">Source: {c.sourceNote}</div>
            </div>
          </div>
        ) : null}
      </article>
    );
  };

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            Page 3 of 4 · {COMPANIES_METADATA.edition} · {COMPANIES_METADATA.totalCompanies} Companies · {COMPANIES_METADATA.totalSources} Verified Sources
          </div>
          <h1>Ad's Companies: Easy-to-High Earnings, Real Profits &amp; Requirements.</h1>
          <div className="editorial-flow" style={{ marginTop: '12px' }}>
            <div className="editorial-pair">
              <p className="hero-lead" style={{ margin: 0 }}>
                Compare {AD_COMPANIES.length} major advertising companies from zero-traffic starter
                networks (Adsterra, Monetag, HilltopAds) through Google AdSense, Raptive, and
                Mediavine up to billion-dollar walled gardens and exchanges (Google, Meta, Amazon,
                AppLovin, The Trade Desk, Magnite, PubMatic)—with verified Q3 2026 profits, India
                INR conversions (<strong>1 USD ≈ ₹{COMPANIES_METADATA.usdToInrRate}</strong>), and
                cyclic ads between every paragraph.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="alert alert-info company-terra-note" role="note">
            <span>
              <strong>Clarification on “TerraAds”:</strong> There is no major ad network officially
              named “TerraAds.” Most publishers searching for that name mean{' '}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => {
                  setDifficultyFilter('all');
                  setRoleFilter('all');
                  setSearchQuery('Adsterra');
                  setExpandedIds(new Set(['adsterra']));
                  document.getElementById('companies-directory')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Adsterra
              </button>{' '}
              (listed first in the Easy tier below). A separate creative branding agency named Terra
              exists, not an ad network.
            </span>
          </div>

          <div className="cards-grid-4" style={{ marginTop: '20px' }}>
            {DIFFICULTY_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                className={`card tier-kpi-card ${difficultyFilter === tier.id ? 'is-selected' : ''}`}
                onClick={() => {
                  setDifficultyFilter((prev) => (prev === tier.id ? 'all' : tier.id));
                  document.getElementById('companies-directory')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="tier-kpi-head">
                  <span className={`difficulty-pill difficulty-pill-${tier.id}`}>{tier.label}</span>
                  <span className="stat-value" style={{ fontSize: '1.5rem' }}>{tierCounts[tier.id]}</span>
                </div>
                <div className="highlight-label" style={{ marginTop: '8px' }}>{tier.rangeLabel}</div>
                <div className="slot-hint" style={{ marginTop: '4px' }}>Click to filter tier</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Easy -> High Progression Ladder */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Easy → High Roadmap</div>
            <h2>Which ad company should you use as your site or budget grows?</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Most beginners jump straight into networks that reject them—or stay on low-paying
                popunders long after they qualify for higher RPMs. Follow this four-stage ladder to
                move safely from zero traffic to premium header bidding.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="company-ladder">
            {COMPANIES_PROGRESSION_STEPS.map((step, idx) => (
              <div key={step.stage} className="card company-ladder-card">
                <div className="tier-kpi-head">
                  <span className="slot-tag">{step.stage}</span>
                  <span className={`difficulty-pill difficulty-pill-${['easy', 'medium', 'strict', 'enterprise'][idx]}`}>
                    {step.tier}
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p style={{ fontSize: '0.9rem', marginBottom: '10px' }}>{step.detail}</p>
                <div className="slot-hint mono">Examples: {step.examples}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW: Easy to High Earnings & Real Profit Guide */}
      <section className="section anchor-target" id="earnings-profits">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Easy → High Earnings &amp; Net Profits · USD &amp; INR (₹)</div>
            <h2>How much can you realistically earn—and keep as profit?</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '22px' }}>
            {EASY_TO_HIGH_PROFIT_PARAGRAPHS.map((item) => (
              <React.Fragment key={item.heading}>
                <h3 className="editorial-subheading">{item.heading}</h3>
                <div className="editorial-pair">
                  <p className="editorial-paragraph">{item.text}</p>
                  {maybeRenderSlot()}
                </div>
              </React.Fragment>
            ))}
          </div>

          <div className="table-wrap">
            <table className="earnings-profit-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Monthly Rev (USD / INR)</th>
                  <th>Typical Costs</th>
                  <th>Net Profit &amp; Margin</th>
                  <th>Traffic / Scale Req</th>
                  <th>Best Networks &amp; How It Works</th>
                </tr>
              </thead>
              <tbody>
                {EARNINGS_PROFIT_LADDER.map((row) => (
                  <tr key={row.level}>
                    <td>
                      <span className={`difficulty-pill difficulty-pill-${row.tierKey}`}>
                        {row.level}
                      </span>
                    </td>
                    <td className="mono">
                      <strong>{row.monthlyRevUsd}</strong>
                      <div className="slot-hint">{row.monthlyRevInr}</div>
                    </td>
                    <td>{row.typicalCosts}</td>
                    <td className="mono">
                      <strong style={{ color: 'var(--accent)' }}>{row.netProfitUsd}</strong>
                      <div className="slot-hint">Margin: {row.netMargin}</div>
                    </td>
                    <td>{row.trafficNeeded}</td>
                    <td>
                      <div><strong>{row.networks}</strong></div>
                      <div className="slot-hint">{row.howItWorks}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="slot-hint" style={{ marginTop: '8px' }}>
            INR conversions use {COMPANIES_METADATA.fxNote}. Earnings and profit margins are
            realistic ranges—not guaranteed income—and depend on audience country, niche, content
            quality, and taxes.
          </div>
        </div>
      </section>

      {/* Directory Controls & Listings */}
      <section className="section anchor-target" id="companies-directory">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Interactive Directory · {filteredCompanies.length} of {AD_COMPANIES.length} Shown</div>
            <h2>Explore requirements, how each company works, and what it is worth</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Filter by entry difficulty, role, or keyword (try searching <strong>TerraAds</strong>,{' '}
                <strong>Adsterra</strong>, <strong>profit</strong>, or <strong>$5</strong>). Cyclic
                ad slots appear naturally between rows so every section follows the{' '}
                <code>1 → 2 → 3 → 1</code> model.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="card company-controls-card">
            <div className="toolbar" style={{ marginBottom: '12px' }}>
              <div className="chip-row" role="group" aria-label="Filter by entry difficulty">
                <button
                  type="button"
                  className={`chip ${difficultyFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setDifficultyFilter('all')}
                >
                  All ({AD_COMPANIES.length})
                </button>
                {DIFFICULTY_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={`chip ${difficultyFilter === tier.id ? 'active' : ''}`}
                    onClick={() => setDifficultyFilter(tier.id)}
                  >
                    {tier.label} ({tierCounts[tier.id]})
                  </button>
                ))}
              </div>

              <div className="tablist" role="tablist" aria-label="Display mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'cards'}
                  className={`tab-btn ${viewMode === 'cards' ? 'active' : ''}`}
                  onClick={() => setViewMode('cards')}
                >
                  Detailed Cards
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'table'}
                  className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')}
                >
                  Comparison Table
                </button>
              </div>
            </div>

            <div className="company-filter-bar">
              <div className="search-input-wrap" style={{ flex: '1 1 240px' }}>
                <Search size={14} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="input input-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Google, Adsterra, TerraAds, Raptive, payout, profit..."
                  aria-label="Search ad companies"
                />
              </div>

              <select
                className="select select-sm"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by company type"
              >
                {ROLE_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>

              <select
                className="select select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort companies"
              >
                <option value="easy-to-high">Sort: Easy → High</option>
                <option value="high-to-easy">Sort: High → Easy</option>
                <option value="revenue">Sort: Public Revenue (High First)</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>

              {viewMode === 'cards' ? (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" className="btn btn-sm" onClick={expandAllVisible}>
                    Expand all
                  </button>
                  <button type="button" className="btn btn-sm" onClick={collapseAll}>
                    Collapse
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {filteredCompanies.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', marginTop: '16px', padding: '32px' }}>
              <p style={{ marginBottom: '12px' }}>No ad companies matched your current filters.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setDifficultyFilter('all');
                  setRoleFilter('all');
                  setSearchQuery('');
                }}
              >
                Reset filters
              </button>
            </div>
          ) : viewMode === 'table' ? (
            <div className="table-wrap" style={{ marginTop: '16px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Tier</th>
                    <th>Requirements</th>
                    <th>Min Payout</th>
                    <th>Rev Share / Fee</th>
                    <th>Company Revenue &amp; Profit</th>
                    <th>Best For</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanies.map((c) => (
                    <tr
                      key={c.id}
                      className="clickable"
                      onClick={() => {
                        setViewMode('cards');
                        setExpandedIds((prev) => new Set([...prev, c.id]));
                        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
                        scrollTimerRef.current = setTimeout(() => {
                          document.getElementById(`company-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 60);
                      }}
                    >
                      <td>
                        <strong>{c.name}</strong>
                        <div className="slot-hint">{c.aka}</div>
                      </td>
                      <td>
                        <span className={`difficulty-pill difficulty-pill-${c.difficulty}`}>
                          {c.difficultyLabel}
                        </span>
                      </td>
                      <td>{c.trafficReq}</td>
                      <td className="mono" style={{ fontSize: '0.8rem' }}>{c.minPayout}</td>
                      <td>{c.revShare}</td>
                      <td>
                        <div>{c.companyWorth}</div>
                        {c.profitWorth ? <div className="slot-hint" style={{ color: 'var(--accent)' }}>{c.profitWorth}</div> : null}
                      </td>
                      <td>{c.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="company-cards-grid" style={{ marginTop: '16px' }}>
              {filteredCompanies.map((c, idx) => (
                <React.Fragment key={c.id}>
                  {renderCompanyCard(c)}
                  {showAds && (idx + 1) % 2 === 0 ? (
                    <div className="company-inline-ad-row">
                      {maybeRenderSlot()}
                    </div>
                  ) : null}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NEW: Actual Public Company Profits Leaderboard (Q3 2026) */}
      <section className="section anchor-target" id="profit-leaderboard">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Verified SEC Filings · Q3 2026</div>
            <h2>Actual profit &amp; margin leaderboard: which ad companies make money?</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '20px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Revenue only tells half the story. Below are the latest verified net income, profit
                margins, and losses straight from Q3 2026 and FY 2025 public SEC filings—showing why
                AI mobile mediation (AppLovin) hits a <strong>66% net margin</strong> while open-web
                firms keep <strong>4%–17%</strong> (and Teads reported a sharp loss).
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Period</th>
                  <th>Revenue</th>
                  <th>Actual Net Income</th>
                  <th>Margins</th>
                  <th>Key Fact</th>
                </tr>
              </thead>
              <tbody>
                {COMPANY_PROFIT_LEADERBOARD.map((row) => (
                  <tr key={row.company}>
                    <td><strong>{row.company}</strong></td>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>{row.period}</td>
                    <td className="mono">{row.revenue}</td>
                    <td
                      className="mono"
                      style={{
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        color: row.status === 'loss' ? 'var(--danger)' : 'var(--accent)'
                      }}
                    >
                      {row.netIncome}
                    </td>
                    <td className="mono">{row.margin}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Public Ad Revenue Comparison Visual */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Verified Public Financials</div>
            <h2>How much are public ad companies worth in annual ad revenue?</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '18px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Only publicly traded ad companies publish audited revenue in SEC filings. Private
                networks (Adsterra, Monetag, HilltopAds, PropellerAds, RevContent, Media.net,
                Journey by Mediavine, MGID, Carbon Ads &amp; EthicalAds, Raptive, Mediavine, and
                Ezoic) are honestly labeled as undisclosed above rather than guessed.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="card">
            <div className="bar-chart company-rev-chart">
              {PUBLIC_REVENUE_BARS.map((row) => (
                <div key={row.name} className="bar-row">
                  <span className="bar-label">{row.name}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${Math.max(1.5, (row.amount / MAX_PUBLIC_REV) * 100)}%`,
                        background: row.amount >= 50 ? 'var(--accent)' : 'var(--ochre)'
                      }}
                    />
                  </div>
                  <span className="bar-val mono">{row.label}</span>
                </div>
              ))}
            </div>
            <div className="slot-hint" style={{ marginTop: '12px' }}>
              Note: Meta’s 2026 figure is eMarketer’s April 2026 full-year net digital ad forecast ($243.46B);
              Google’s $240.89B is reported 9-month 2026 gross ad revenue (Q1–Q3 2026); Amazon is TTM through Q2 2026;
              all independent ad-tech rows reflect SEC filings / earnings releases listed below.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('/researches#calculator')}>
              Estimate Earnings with RPM Calculator →
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('/')}>
              Browse Live Rotating Ad Stack
            </button>
          </div>
        </div>
      </section>

      {/* Sources */}
      <section className="section anchor-target" id="companies-sources">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Transparency &amp; Verification</div>
            <h2>{COMPANIES_SOURCES.length} verified sources for requirements, revenues &amp; profits</h2>
          </div>

          <div className="editorial-flow" style={{ marginBottom: '16px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Every public revenue, operating margin, net income figure, India RPM range, exchange
                rate, and publisher payout threshold on this page links directly to its primary SEC
                filing, earnings release, or official documentation below.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>

          <div className="card">
            <ol className="sources-list">
              {COMPANIES_SOURCES.map((src) => (
                <li key={src.id}>
                  <span className="slot-tag" style={{ marginRight: '8px' }}>{src.category}</span>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.label}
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
