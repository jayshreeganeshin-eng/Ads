import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  AD_COST_BENCHMARKS_2026,
  BEGINNER_FAQ,
  BEGINNER_GUIDE_CARDS,
  BOT_TRAFFIC_TREND,
  GLOBAL_CHANNELS_2026_2027,
  INDIA_AD_SNAPSHOT,
  PRICING_MODELS_EXPLAINED,
  PRIVACY_ADBLOCK_BOTS_2026,
  WORKED_EXAMPLES
} from '../../../shared/researchData.js';

export function BeginnerStartHere({ maybeRenderSlot }) {
  return (
    <section className="section" id="start-here">
      <div className="container">
        <div className="section-header">
          <div className="section-kicker">Plain-English Guide · 2-Minute Read</div>
          <h2>Start here: how online advertising works, explained simply</h2>
        </div>

        <div className="editorial-flow" style={{ marginBottom: '22px' }}>
          <div className="editorial-pair">
            <p className="editorial-paragraph">
              No jargon required. Read these four cards, the pricing cheat sheet, and two real math
              examples to understand how every dollar flows across the internet—from a reader opening
              a page to the advertiser paying and the publisher earning net profit.
            </p>
            {maybeRenderSlot ? maybeRenderSlot() : null}
          </div>
        </div>

        <div className="cards-grid-2" style={{ marginBottom: '22px' }}>
          {BEGINNER_GUIDE_CARDS.map((card) => (
            <article key={card.step} className="card">
              <div className="section-kicker">Step {card.step}</div>
              <h3>{card.title}</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>{card.body}</p>
            </article>
          ))}
        </div>

        {maybeRenderSlot ? (
          <div className="editorial-flow" style={{ marginBottom: '22px' }}>
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                Every online ad uses one of four core pricing rules. Knowing whether a campaign pays
                per <strong>1,000 views (CPM)</strong>, per <strong>click (CPC)</strong>, per{' '}
                <strong>sale/lead (CPA)</strong>, or per <strong>1,000 pageviews (RPM)</strong> helps
                you compare platforms honestly without falling for inflated vanity numbers.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
        ) : null}

        <div className="table-wrap" style={{ marginBottom: '22px' }}>
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Plain Meaning</th>
                <th>Simple Formula</th>
                <th>Real Example</th>
                <th>Watch Out For</th>
              </tr>
            </thead>
            <tbody>
              {PRICING_MODELS_EXPLAINED.map((m) => (
                <tr key={m.model}>
                  <td><span className="format-badge">{m.model}</span></td>
                  <td><strong>{m.meaning}</strong><div className="slot-hint">{m.bestFor}</div></td>
                  <td className="mono" style={{ whiteSpace: 'nowrap' }}>{m.formula}</td>
                  <td>{m.simpleExample}</td>
                  <td className="slot-hint">{m.watchOut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="cards-grid-2">
          {WORKED_EXAMPLES.map((ex) => (
            <div key={ex.title} className="card">
              <h3 style={{ marginBottom: '4px' }}>{ex.title}</h3>
              <p className="slot-hint" style={{ marginBottom: '14px' }}>{ex.subtitle}</p>
              <div className="bar-list">
                {ex.rows.map((r) => (
                  <div key={r.label} style={{ marginBottom: '6px' }}>
                    <div className="label-row" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      <span>{r.label}</span>
                      <span className="mono" style={{ color: 'var(--accent)', whiteSpace: 'nowrap' }}>{r.value}</span>
                    </div>
                    <div className="bar-track" style={{ marginBottom: '3px' }}>
                      <div className="bar-fill" style={{ width: `${Math.max(3, r.pct)}%` }} />
                    </div>
                    <div className="slot-hint">{r.note}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MarketAndIndiaSnapshot({ maybeRenderSlot }) {
  return (
    <section className="section" id="market-2027">
      <div className="container">
        <div className="section-header">
          <div className="section-kicker">Verified 2026–2027 Data</div>
          <h2>Where the money is going: Global ad market, AI search &amp; India</h2>
        </div>

        <div className="editorial-flow" style={{ marginBottom: '22px' }}>
          <div className="editorial-pair">
            <p className="editorial-paragraph">
              Updated with late-2026 forecasts from Dentsu, WPP Media, eMarketer, IAB, and the
              dentsu-e4m India Digital Advertising Report—plus the January 1, 2027 exchange rate
              (<strong>1 USD ≈ ₹93.53 INR</strong>, XE close) so Indian publishers can compare
              earnings accurately.
            </p>
            {maybeRenderSlot ? maybeRenderSlot() : null}
          </div>
        </div>

        <div className="cards-grid-2" style={{ marginBottom: '22px' }}>
          <div className="card">
            <h3>Global &amp; U.S. Channel Scale (2026–2027)</h3>
            <p className="slot-hint" style={{ marginBottom: '12px' }}>
              Verified primary industry releases — bar length shows relative scale for quick scanning.
            </p>
            <div className="bar-list">
              {GLOBAL_CHANNELS_2026_2027.map((item) => (
                <div key={item.channel} style={{ marginBottom: '8px' }}>
                  <div className="label-row" style={{ fontSize: '0.85rem' }}>
                    <strong>{item.channel}</strong>
                    <span className="mono" style={{ color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                      {item.value}
                    </span>
                  </div>
                  <div className="bar-track" style={{ marginBottom: '3px' }}>
                    <div className="bar-fill" style={{ width: `${item.sharePct}%` }} />
                  </div>
                  <div className="slot-hint">
                    <span className="slot-tag slot-tag-neutral" style={{ marginRight: '6px' }}>{item.growth}</span>
                    {item.note} <em>({item.source})</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="section-kicker">Regional Spotlight · India</div>
            <h3>{INDIA_AD_SNAPSHOT.headline}</h3>
            <p style={{ fontSize: '0.89rem', marginBottom: '14px' }}>{INDIA_AD_SNAPSHOT.summary}</p>

            <div className="stat-strip" style={{ marginBottom: '14px' }}>
              {INDIA_AD_SNAPSHOT.highlights.map((h) => (
                <div key={h.label} className="stat-item">
                  <div className="stat-value" style={{ fontSize: '1.08rem', color: 'var(--accent)' }}>{h.value}</div>
                  <div className="stat-label"><strong>{h.label}</strong> · {h.sub}</div>
                </div>
              ))}
            </div>

            <div style={{ fontWeight: 600, fontSize: '0.86rem', marginBottom: '8px' }}>
              India 2025 Digital Ad Channel Split (dentsu-e4m)
            </div>
            <div className="bar-list" style={{ marginBottom: '12px' }}>
              {INDIA_AD_SNAPSHOT.channelSplit.map((c) => (
                <div key={c.label} className="bar-row">
                  <span><strong>{c.label}</strong></span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(c.share / 35) * 100}%`, background: c.color }} />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>{c.share}%</span>
                </div>
              ))}
            </div>
            <p className="slot-hint" style={{ margin: 0 }}>{INDIA_AD_SNAPSHOT.complianceNote}</p>
          </div>
        </div>

        {maybeRenderSlot ? (
          <div className="editorial-flow">
            <div className="editorial-pair">
              <p className="editorial-paragraph">
                The biggest shift heading into 2027 is <strong>AI Answer Search Ads</strong>: WPP
                Media forecasts ad spending inside Google AI Overviews, AI Mode, and ChatGPT to more
                than double from <strong>$9.8B in 2026 to $22.9B in 2027</strong>—and surpass{' '}
                <strong>$120B by 2030</strong>. Meanwhile, retail media and creator-led video continue
                growing faster than traditional TV and banner display.
              </p>
              {maybeRenderSlot()}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function AdCostsBenchmarksSection({ maybeRenderSlot }) {
  return (
    <section className="section" id="ad-costs">
      <div className="container">
        <div className="section-header">
          <div className="section-kicker">Advertiser Cost Reality · 2026</div>
          <h2>What it actually costs to buy ads on major platforms</h2>
        </div>

        <div className="editorial-flow" style={{ marginBottom: '20px' }}>
          <div className="editorial-pair">
            <p className="editorial-paragraph">
              Verified median costs from WordStream/LocaliQ, Triple Whale, Kiin, Sellrbox, and Buzzlab.
              Use these as sanity checks—not guarantees—because industry, competition, and viewer
              country shift prices dramatically (U.S. traffic often costs 5×–20× more than Indian traffic).
            </p>
            {maybeRenderSlot ? maybeRenderSlot() : null}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Typical CPM</th>
                <th>Typical CPC</th>
                <th>CTR</th>
                <th>Result / Lead Benchmark</th>
                <th>Plain-English Takeaway</th>
              </tr>
            </thead>
            <tbody>
              {AD_COST_BENCHMARKS_2026.map((row) => (
                <tr key={row.platform}>
                  <td>
                    <strong>{row.platform}</strong>
                    <div className="slot-hint">{row.source}</div>
                  </td>
                  <td className="mono">{row.cpm}</td>
                  <td className="mono">{row.cpc}</td>
                  <td className="mono">{row.ctr}</td>
                  <td className="mono">{row.resultMetric}</td>
                  <td>{row.takeaway}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function PrivacyBotsAdblockSection({ maybeRenderSlot }) {
  return (
    <section className="section" id="privacy-bots">
      <div className="container">
        <div className="section-header">
          <div className="section-kicker">Cookies, Blockers, Payouts &amp; Bots</div>
          <h2>Four real facts people get wrong about online ads</h2>
        </div>

        <div className="editorial-flow" style={{ marginBottom: '20px' }}>
          <div className="editorial-pair">
            <p className="editorial-paragraph">
              Many beginners still plan around outdated 2022 myths—like assuming third-party cookies
              are gone, forgetting ad-blockers, or ignoring invalid bot traffic. These four verified
              2026 facts separate real profitable operations from wasted effort.
            </p>
            {maybeRenderSlot ? maybeRenderSlot() : null}
          </div>
        </div>

        <div className="cards-grid-2" style={{ marginBottom: '22px' }}>
          {PRIVACY_ADBLOCK_BOTS_2026.map((card) => (
            <article key={card.title} className="card">
              <div className="label-row" style={{ marginBottom: '6px' }}>
                <span className="slot-tag">{card.kicker}</span>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{card.stat}</span>
              </div>
              <h3>{card.title}</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>{card.body}</p>
              <div className="slot-hint">Source: {card.source}</div>
            </article>
          ))}
        </div>

        <div className="card">
          <h3>Imperva 2026 Bad Bot Report: Human vs. Automated Web Traffic (2023–2025)</h3>
          <p className="slot-hint" style={{ marginBottom: '14px' }}>
            <span style={{ color: 'var(--accent)' }}>■ Human</span> ·{' '}
            <span style={{ color: '#2b6cb0' }}>■ Good Bots (search/AI indexing)</span> ·{' '}
            <span style={{ color: 'var(--danger)' }}>■ Bad Bots (scraping, fraud, IVT)</span>
          </p>
          <div className="bar-list">
            {BOT_TRAFFIC_TREND.map((row) => (
              <div key={row.year} style={{ marginBottom: '8px' }}>
                <div className="label-row" style={{ fontSize: '0.85rem' }}>
                  <strong>{row.year}</strong>
                  <span className="mono">
                    Human {row.humanPct}% · Good {row.goodBotPct}% · Bad {row.badBotPct}%
                  </span>
                </div>
                <div className="stacked-bar-track" role="img" aria-label={`${row.year}: ${row.humanPct}% human, ${row.goodBotPct}% good bots, ${row.badBotPct}% bad bots`}>
                  <div style={{ width: `${row.humanPct}%`, background: 'var(--accent)' }} />
                  <div style={{ width: `${row.goodBotPct}%`, background: '#2b6cb0' }} />
                  <div style={{ width: `${row.badBotPct}%`, background: 'var(--danger)' }} />
                </div>
                <div className="slot-hint">{row.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ResearchFaqSection({ maybeRenderSlot }) {
  const [query, setQuery] = useState('');
  const [openQuestion, setOpenQuestion] = useState(BEGINNER_FAQ[0]?.q || '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BEGINNER_FAQ;
    return BEGINNER_FAQ.filter(
      (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="toolbar">
          <div>
            <div className="section-kicker">Quick Answers</div>
            <h2 style={{ marginBottom: 0 }}>Frequently asked questions (plain English)</h2>
          </div>
          <input
            type="search"
            className="input input-sm"
            style={{ maxWidth: '250px' }}
            placeholder="Search FAQ..."
            aria-label="Search frequently asked questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="editorial-flow" style={{ marginBottom: '18px' }}>
          <div className="editorial-pair">
            <p className="editorial-paragraph">
              Short, honest answers covering how ad networks pay, why Indian RPMs differ from U.S.
              RPMs, how AI search affects publishers, and how to stay compliant without fake clicks.
            </p>
            {maybeRenderSlot ? maybeRenderSlot() : null}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">No questions match “{query}”.</div>
        ) : (
          <div className="faq-list">
            {filtered.map((item) => {
              const isOpen = openQuestion === item.q;
              return (
                <div key={item.q} className="card faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenQuestion(isOpen ? '' : item.q)}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                  </button>
                  {isOpen ? <p className="faq-answer">{item.a}</p> : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
