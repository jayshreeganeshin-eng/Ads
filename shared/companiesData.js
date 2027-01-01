// Verified ad companies directory — Easy to High / Enterprise (January 2027 Edition).
// All company revenues cite public SEC filings, earnings releases, or cited industry forecasts.
// Private companies whose audited revenue is not publicly disclosed are clearly labeled "Private".

export const COMPANIES_METADATA = {
  edition: 'January 2027 Edition',
  lastUpdated: '2027-01-01',
  totalCompanies: 22,
  totalSources: 27,
  usdToInrRate: 93.53,
  fxNote: 'XE close Jan 1, 2027 (1 USD ≈ ₹93.53 INR)',
  terraAdsNote:
    'Note on "TerraAds": There is no major ad network officially named "TerraAds." Most publishers searching that name mean Adsterra (listed first below), a popular zero-minimum ad network. A separate branding agency named Terra exists on Clutch, not an ad network.'
};

export const EARNINGS_PROFIT_LADDER = [
  {
    level: 'Tier 1 · Easy Starter',
    tierKey: 'easy',
    monthlyRevUsd: '$5–$50 / mo',
    monthlyRevInr: '₹470–₹4,680 / mo',
    typicalCosts: '$3–$15 / mo (domain + basic hosting / free tier)',
    netProfitUsd: '$0–$40 / mo',
    netMargin: '0%–80%',
    trafficNeeded: '1,000–15,000 views/mo (India/global) or ~2,000 US views',
    networks: 'Adsterra, Monetag, HilltopAds, early Google AdSense',
    howItWorks: 'Learn ad placement, policy compliance, and SEO basics with near-zero cash risk. Most beginners barely break even for the first 3–6 months while content builds.'
  },
  {
    level: 'Tier 2 · Side Income',
    tierKey: 'medium',
    monthlyRevUsd: '$50–$500 / mo',
    monthlyRevInr: '₹4,680–₹46,765 / mo',
    typicalCosts: '$15–$80 / mo (cloud hosting, CDN, light tools)',
    netProfitUsd: '$35–$420 / mo',
    netMargin: '65%–85%',
    trafficNeeded: '20k–150k views/mo (India ₹50–₹250 RPM) or 10k–30k Tier-1 views',
    networks: 'Google AdSense, Journey by Mediavine (5k sessions), RevContent, Media.net',
    howItWorks: 'Add original search-friendly articles or free web tools (calculators, converters). Strong margins if you write/build yourself; lower if paying freelance writers.'
  },
  {
    level: 'Tier 3 · Growing Asset',
    tierKey: 'medium',
    monthlyRevUsd: '$500–$3,000 / mo',
    monthlyRevInr: '₹46,765–₹2.81L / mo',
    typicalCosts: '$80–$600 / mo (hosting, SEO tools, part-time editing)',
    netProfitUsd: '$420–$2,400 / mo',
    netMargin: '60%–80%',
    trafficNeeded: '25k–150k Tier-1 pageviews or 300k–1M+ India pageviews',
    networks: 'Raptive (25k pageviews), Mediavine ($5k/yr rev), MGID (90k uniques)',
    howItWorks: 'Switch from basic AdSense to header-bidding managers (Raptive/Mediavine) to lift RPM 2×–4× with cleaner ads, higher viewability, and brand sponsorships.'
  },
  {
    level: 'Tier 4 · Full-Time Studio',
    tierKey: 'strict',
    monthlyRevUsd: '$3,000–$15,000 / mo',
    monthlyRevInr: '₹2.81L–₹14.0L / mo',
    typicalCosts: '$600–$4,500 / mo (writers, dev ops, analytics, tax reserve)',
    netProfitUsd: '$2,400–$10,500 / mo',
    netMargin: '55%–72%',
    trafficNeeded: '150k–600k Tier-1 pageviews/mo (high-intent finance/SaaS/tech)',
    networks: 'Mediavine Main (75%–90%), Raptive (75%), Ezoic (250k+ users), Carbon/EthicalAds',
    howItWorks: 'Combine display RPMs with newsletter sponsors, affiliate offers, and high-CPC topics. Profit margins stay strong when content stays evergreen and human-edited.'
  },
  {
    level: 'Tier 5 · Media Business',
    tierKey: 'enterprise',
    monthlyRevUsd: '$15,000–$100,000+ / mo',
    monthlyRevInr: '₹14.0L–₹93.5L+ / mo',
    typicalCosts: '$6,000–$55,000 / mo (full team, ad-ops, video, legal/tax)',
    netProfitUsd: '$9,000–$45,000+ / mo',
    netMargin: '30%–50%',
    trafficNeeded: '1M–10M+ monthly pageviews, mobile apps, or CTV inventory',
    networks: 'Amazon APS (0% fee), Magnite, PubMatic, Taboola, Teads, AppLovin MAX',
    howItWorks: 'Direct programmatic header bidding, private marketplace (PMP) deals, and mobile app rewarded video generate enterprise scale—but payroll and compliance compress net margins.'
  },
  {
    level: 'Tier 6 · Public Ad Giants',
    tierKey: 'enterprise',
    monthlyRevUsd: '$80M–$127.6B / qtr',
    monthlyRevInr: '₹750 Cr–₹11.9L Cr / qtr',
    typicalCosts: 'AI data centers, R&D, legal, TAC (traffic acquisition cost)',
    netProfitUsd: '$5.5M–$26.2B / qtr',
    netMargin: '4%–66% (AppLovin 66% vs Taboola 4%)',
    trafficNeeded: 'Billions of daily searches, scrolls, app opens, or CTV streams',
    networks: 'Alphabet/Google, Meta, Amazon, AppLovin, The Trade Desk, Magnite, PubMatic',
    howItWorks: 'Owning the platform (Search, Instagram, Amazon shopping, AI mediation) creates 20%–66% margins, while open-web intermediaries paying publishers high TAC keep 4%–17%.'
  }
];

export const EASY_TO_HIGH_PROFIT_PARAGRAPHS = [
  {
    heading: 'Revenue vs. Real Profit: Never Confuse the Two',
    text: 'Advertisers spend money (gross spend), networks take a fee (revenue), and only what remains after hosting, writers, AI servers, legal bills, and taxes is actual profit. For example, Taboola generated $462.3M in Q3 2026 revenue yet kept $18.4M net income (4.0% net margin) because it shares most ad dollars back with news publishers.'
  },
  {
    heading: 'How Beginners Earn Their First $100 (₹9,353 INR)',
    text: 'At the January 1, 2027 close of ₹93.53 per USD, hitting Google AdSense’s $100 payout minimum means roughly ₹9,353. In India, where general website RPM averages ₹50–₹250 per 1,000 views, you need about 37,000 to 187,000 views to reach that first payout—whereas an easy network like Adsterra or Monetag lets you withdraw starting at $5 (≈₹468).'
  },
  {
    heading: 'Why Country & Niche Create a 10×–30× Profit Gap',
    text: 'The exact same 100,000 pageviews can earn ₹8,000 ($85) on an Indian entertainment blog or ₹2,50,000+ ($2,670+) on a U.S. personal finance, insurance, or developer software guide. Before buying domains or scaling traffic, decide whether your audience is high-volume local or high-intent Tier-1 English.'
  },
  {
    heading: 'Real Costs & Net Profit Margins for Website Publishers',
    text: 'Solo publishers enjoy unusually high margins (60%–85% net profit) because basic cloud hosting, a domain, and free analytics cost just $5–$50/month. Once you hire writers, buy SEO software, or run paid traffic arbitrage, margins drop sharply toward 20%–50%—and paid arbitrage can lose money fast if CPC beats RPM.'
  },
  {
    heading: 'Why AppLovin Keeps 66% Profit While Teads Posted a Loss',
    text: 'In Q3 2026 SEC filings, AppLovin earned $1.44B net income on $2.18B revenue (66% net margin, 84% Adj. EBITDA margin) with just ~900 employees thanks to automated AI mobile-app bidding. By contrast, Teads Holding Co. (merged with Outbrain) posted a $325.5M net loss in Q3 2026 as revenue fell 26.3%—proving that even billion-dollar ad firms lose money without moat or cost discipline.'
  },
  {
    heading: 'Safe Step-by-Step Path From Easy to High Profit',
    text: 'Start lean with original, helpful content or genuinely useful tools—never fake clicks, bots, or deceptive dark-pattern traps (which trigger permanent bans and forfeited balances). Track human engagement in GA4, graduate from zero-minimum starter networks to AdSense → Journey/Raptive/Mediavine, and reinvest early profits into better content rather than gimmicks.'
  }
];

export const COMPANY_PROFIT_LEADERBOARD = [
  {
    company: 'Alphabet / Google',
    period: 'Q3 2026',
    revenue: '$127.6B total ($82.0B ads)',
    netIncome: '$26.2B',
    margin: '31.8% op. · 20.5% net',
    status: 'profit',
    note: 'Includes $8.7B pre-tax equity-security loss hit ($6.7B net); cloud surged +103%.'
  },
  {
    company: 'Amazon',
    period: 'Q3 2026',
    revenue: '$201.9B total ($19.64B ads)',
    netIncome: '$20.7B',
    margin: '13.9% op. (record) · 10.2% net',
    status: 'profit',
    note: 'Ads + AWS drive most profit; retail margin remains thinner.'
  },
  {
    company: 'Meta Platforms',
    period: 'Q3 2026',
    revenue: '$64.6B ($63.06B gross ads)',
    netIncome: '$9.86B',
    margin: '20.0% op. · 15.3% net',
    status: 'profit',
    note: 'Heavy Q3 AI capex ($34.9B) pushed quarterly free cash flow to -$2.1B.'
  },
  {
    company: 'AppLovin',
    period: 'Q3 2026',
    revenue: '$2.18B (+55% YoY)',
    netIncome: '$1.44B',
    margin: '84.0% Adj. EBITDA · 66.1% net',
    status: 'profit',
    note: '$1.42B Q3 FCF; highest net profit margin of any major public ad-tech firm.'
  },
  {
    company: 'The Trade Desk',
    period: 'Q3 2026',
    revenue: '$735.97M (-0.5% YoY)',
    netIncome: '$38.05M',
    margin: '36.1% Adj. EBITDA · 5.2% net',
    status: 'profit',
    note: 'FY 2025 GAAP net income was $443M; Q3 2026 included restructuring costs.'
  },
  {
    company: 'Magnite',
    period: 'Q3 2026',
    revenue: '$204.2M (+14% YoY)',
    netIncome: '$34.0M',
    margin: '42.0% Adj. EBITDA · 16.7% net',
    status: 'profit',
    note: 'Net income jumped +70% YoY; CTV made up 53% of Contribution ex-TAC.'
  },
  {
    company: 'Taboola',
    period: 'Q3 2026',
    revenue: '$462.3M (-6.9% YoY)',
    netIncome: '$18.4M',
    margin: '33.0% gross · 4.0% net',
    status: 'profit',
    note: '$20.4M Q3 free cash flow; up sharply from $5.2M net income YoY.'
  },
  {
    company: 'PubMatic',
    period: 'Q3 2026',
    revenue: '$79.6M (+17% YoY)',
    netIncome: '$5.5M',
    margin: '32.6% Adj. EBITDA · 6.9% net',
    status: 'profit',
    note: 'Swung back to GAAP profit; $25.96M Adj. EBITDA, mobile app +40% YoY.'
  },
  {
    company: 'Criteo',
    period: 'FY25 / 9M 2026',
    revenue: '$1.94B FY25 ($416.5M Q3 26)',
    netIncome: '$149M FY25 ($26M 9M 26)',
    margin: '20.9% FY25 Adj. EBITDA · 7.7% net',
    status: 'profit',
    note: 'Activated >$4.3B media spend in 2025; retail media softened in 2026.'
  },
  {
    company: 'Teads Holding Co. (ex-Outbrain)',
    period: 'Q3 2026',
    revenue: '$235.1M (-26.3% YoY)',
    netIncome: '-$325.5M (Loss)',
    margin: 'Negative (loss position)',
    status: 'loss',
    note: 'Suspended FY 2026 Adj. EBITDA guidance following post-merger headwinds.'
  }
];

export const DIFFICULTY_TIERS = [
  {
    id: 'easy',
    order: 1,
    label: 'Easy',
    shortLabel: 'Easy (0 Traffic)',
    rangeLabel: '0 minimum traffic · hours–1 day',
    summary:
      'Self-serve networks that approve new or small sites quickly, with low $5–$20 minimum payouts. Best for learning or non-Tier-1 traffic, though ad formats can feel aggressive if poorly tuned.'
  },
  {
    id: 'medium',
    order: 2,
    label: 'Medium',
    shortLabel: 'Medium (Starter)',
    rangeLabel: 'Quality review or 3k/day–5k/mo',
    summary:
      'Balanced networks including Google AdSense, native widgets, and Journey by Mediavine. Expect human policy checks, original content rules, and $50–$100 payout thresholds.'
  },
  {
    id: 'strict',
    order: 3,
    label: 'Strict',
    shortLabel: 'Strict (Premium)',
    rangeLabel: '25k pageviews to $5k/yr revenue or niche',
    summary:
      'Curated display managers and developer-niche networks with higher RPMs, cleaner ads, and strict editorial/traffic quality vetting (heavily favoring original content and Tier-1 audiences).'
  },
  {
    id: 'enterprise',
    order: 4,
    label: 'High / Enterprise',
    shortLabel: 'High / Enterprise',
    rangeLabel: 'Global DSPs, SSPs & Walled Gardens',
    summary:
      'Billion-dollar ad exchanges, buy-side DSPs, and walled gardens powering most global ad spend. Publisher access requires high scale or SDK/header-bidding setup, while advertisers often run self-serve.'
  }
];

export const COMPANIES_PROGRESSION_STEPS = [
  {
    stage: 'Stage 1 · 0–5,000 visits/mo',
    tier: 'Easy',
    title: 'Launch & learn without traffic walls',
    detail:
      'Start with clean ad policies on Google AdSense (if approved) or test low-minimum networks like Adsterra, Monetag, or HilltopAds. Keep ad density respectful so readers stay.',
    examples: 'Adsterra, Monetag, HilltopAds, Google AdSense'
  },
  {
    stage: 'Stage 2 · 5,000–25,000 visits/mo',
    tier: 'Medium',
    title: 'Upgrade to native & starter display managers',
    detail:
      'Once Google Analytics tracks consistent human sessions, apply to Journey by Mediavine (5k sessions/mo) or test native platforms like RevContent, Media.net, or MGID (3k unique/day).',
    examples: 'Journey by Mediavine, RevContent, Media.net, MGID'
  },
  {
    stage: 'Stage 3 · 25k+ pageviews or $5k/yr rev',
    tier: 'Strict',
    title: 'Lock in premium RPMs & cleaner UX',
    detail:
      'Apply to Raptive (25k pageviews/mo, Tier-1 focus), Mediavine Main ($5,000 annual ad revenue rule), Ezoic (250k users direct or Incubator), or curated Carbon/EthicalAds for dev sites.',
    examples: 'Raptive, Mediavine, Ezoic, Carbon / EthicalAds'
  },
  {
    stage: 'Stage 4 · 100k+ uniques, apps, or ad buyers',
    tier: 'High / Enterprise',
    title: 'Plug into direct SSPs, DSPs & walled gardens',
    detail:
      'Large media groups connect header bidding to Magnite, PubMatic, Amazon APS, Taboola, and Teads. Brands buy scale through Google Ads, Meta Ads, Amazon Ads, AppLovin, and The Trade Desk.',
    examples: 'Google Ads, Meta, Amazon APS, The Trade Desk, AppLovin, Magnite, PubMatic'
  }
];

export const AD_COMPANIES = [
  // ===================== EASY (4) =====================
  {
    id: 'adsterra',
    name: 'Adsterra',
    aka: 'Often searched as "TerraAds"',
    role: 'Publisher & Advertiser Network',
    difficulty: 'easy',
    difficultyRank: 1,
    difficultyLabel: 'Easy',
    trafficReq: 'No minimum traffic',
    approvalSpeed: 'Minutes to a few hours (automated + quick check)',
    minPayout: '$5 (Paxum) · higher on PayPal / wire',
    payoutTerms: 'Net 15 (twice monthly)',
    payoutMethods: 'Paxum, PayPal, WebMoney, Payoneer, Skrill, ePayments, Wire Transfer',
    revShare: 'Varies by offer (CPM / CPA / CPC dynamic auction)',
    pricingModels: ['CPM', 'CPC', 'CPA', 'CPI'],
    formats: ['Popunder', 'Social Bar', 'Native Banners', 'Display Banners', 'Direct Link / Smartlink', 'VAST Video'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Low–Mid ($0.20–$3+ CPM typical; higher on Tier-1 geos & Popunder/Social Bar)',
    howItWorks: [
      'Sign up as a publisher, add your website domain (or use Direct Link for social/bio traffic), and pass a fast automated check.',
      'Paste a single ad tag or smartlink URL into your site; Adsterra matches each visitor using geo, device, and OS targeting.',
      'Real-time advertisers bid on CPM, CPC, or CPA offers including software, VPNs, utilities, and e-commerce.',
      'Earnings accumulate automatically and pay out twice a month once you hit your payment method threshold (starting at $5 on Paxum).'
    ],
    pros: [
      'Zero minimum traffic requirement — accepts brand-new blogs and global Tier-2/Tier-3 audiences.',
      'Low $5 minimum entry payout via Paxum and broad international payment rails.',
      'Direct Link / Smartlink works even if you do not have a traditional website layout.'
    ],
    tradeoffs: [
      'Popunder and aggressive Social Bar formats can frustrate readers or hurt SEO if overused.',
      'Do not run aggressive popunders alongside strict brand-safe networks like Mediavine or Raptive.',
      'Lower average brand-safety quality compared to curated Tier-1 networks.'
    ],
    bestFor: 'New site owners, Tier-2/Tier-3 global traffic, download/utility sites, and small experiments.',
    officialUrl: 'https://adsterra.com/',
    sourceNote: 'Adsterra Publisher Docs & Blog (2026)'
  },
  {
    id: 'monetag',
    name: 'Monetag',
    aka: 'Publisher arm spun out of PropellerAds',
    role: 'Publisher Network',
    difficulty: 'easy',
    difficultyRank: 1,
    difficultyLabel: 'Easy',
    trafficReq: 'No minimum traffic',
    approvalSpeed: '8–24 hours (often faster)',
    minPayout: '$5',
    payoutTerms: 'Biweekly (twice per month)',
    payoutMethods: 'PayPal, Skrill, Payoneer, WebMoney, Wire Transfer',
    revShare: 'Claimed 90%+ (per Monetag blog)',
    pricingModels: ['CPM', 'CPA', 'Smartlink'],
    formats: ['MultiTag', 'Popunder (OnClick)', 'In-Page Push', 'Vignette Banner', 'Interstitial', 'Smartlink'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Low–Mid ($0.30–$3+ CPM depending on geo, device, and format mix)',
    howItWorks: [
      'Register a site or mobile web app and verify domain ownership with a quick meta tag or DNS file.',
      'Drop in the all-in-one MultiTag script or select individual formats like In-Page Push, Vignette, or Smartlink.',
      'Monetag’s AI rotation picks whichever ad format and advertiser bid returns the highest eCPM per visitor.',
      'Balances settle biweekly once you cross $5 on supported wallets.'
    ],
    pros: [
      'Very low $5 payout threshold with fast biweekly payout cadence.',
      'MultiTag simplifies testing multiple formats without manually managing six scripts.',
      'Strong worldwide fill rate including Asia, Latin America, and Africa.'
    ],
    tradeoffs: [
      'Claimed revenue share is self-reported and formats lean toward performance/direct-response ads.',
      'High-frequency popunders or interstitials can harm user retention and Core Web Vitals.'
    ],
    bestFor: 'Beginners, small global publishers, and sites wanting fast $5 biweekly withdrawals.',
    officialUrl: 'https://monetag.com/',
    sourceNote: 'Monetag Blog & Alternative Comparisons (2026)'
  },
  {
    id: 'hilltopads',
    name: 'HilltopAds',
    aka: 'Known for fast weekly Net-7 payouts',
    role: 'Publisher & Advertiser Network',
    difficulty: 'easy',
    difficultyRank: 1,
    difficultyLabel: 'Easy',
    trafficReq: 'No minimum traffic',
    approvalSpeed: 'Same day (manual anti-fraud review)',
    minPayout: '$20',
    payoutTerms: 'Net 7 (weekly payouts)',
    payoutMethods: 'Paxum, Bitcoin/Crypto, Wire, ePayments, Capitalist, WebMoney',
    revShare: 'Direct advertiser & RTB auction (dynamic share)',
    pricingModels: ['CPM', 'CPC', 'CPA'],
    formats: ['MultiTag', 'Popunder', 'VAST Video', 'Video Slider', 'In-Page Push', 'Direct Link'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Low–Mid (varies strongly by geo; video slider & popunder highest)',
    howItWorks: [
      'Submit your website or traffic source; HilltopAds checks that traffic is real human traffic (no bot farms).',
      'Install a MultiTag or specific VAST/banner/direct link placement inside your pages.',
      'Ads route through HilltopAds’ internal ad server plus RTB partners to maintain high fill across geos.',
      'Every Tuesday (Net 7), qualified balances of $20+ are released automatically.'
    ],
    pros: [
      'Weekly Net-7 payments beat the typical Net-30 or Net-45 wait of larger networks.',
      'No traffic floor and includes VAST video slider options.',
      'Built-in ad-block bypass tooling and responsive account managers.'
    ],
    tradeoffs: [
      'Less suited for premium lifestyle/finance editorial brands aiming for brand-only ads.',
      'Wire transfer fees and crypto thresholds can eat into small withdrawals.'
    ],
    bestFor: 'Small-to-mid publishers prioritizing quick weekly cash flow and video/popunder demand.',
    officialUrl: 'https://hilltopads.com/',
    sourceNote: 'HilltopAds Publisher Guide (2026)'
  },
  {
    id: 'propellerads',
    name: 'PropellerAds',
    aka: 'Focused on advertisers; publisher side is Monetag',
    role: 'Self-Serve Ad Network (Advertiser Focus)',
    difficulty: 'easy',
    difficultyRank: 1,
    difficultyLabel: 'Easy',
    trafficReq: 'Self-serve for buyers (small minimum deposit)',
    approvalSpeed: 'Minutes to hours (automated campaign review)',
    minPayout: 'N/A for buyers (publishers use Monetag — $5 min)',
    payoutTerms: 'Prepaid advertiser balance',
    payoutMethods: 'Card, PayPal, Wire, Skrill, UnionPay (deposits)',
    revShare: 'Auction media buying (CPC / CPM / CPA Goal)',
    pricingModels: ['CPM', 'CPC', 'CPA Goal'],
    formats: ['Push Notifications', 'In-Page Push', 'Popunder (OnClick)', 'Interstitial', 'Telegram Mini App Ads'],
    companyWorth: 'Private — reaches 2B+ users globally (claimed)',
    companyRevenueSort: 0,
    earningsWorth: 'Buy-side traffic source (low entry CPCs; publishers monetize via Monetag)',
    howItWorks: [
      'Advertisers deposit funds, upload headlines/creatives, and pick target countries, devices, and OS versions.',
      'PropellerAds’ automated bidder ("CPA Goal") tests ad zones across its 2B+ user reach and pauses unprofitable placements.',
      'Traffic is delivered across web push, interstitials, popunders, and Telegram mini-apps.',
      'Site owners wanting to sell inventory through this ecosystem apply on Monetag.'
    ],
    pros: [
      'Massive global reach (2B+ claimed users) including emerging mobile-first markets.',
      'Beginner-friendly campaign setup with Telegram Mini App ad support.',
      'Low entry CPCs compared to Google Search or Meta Ads.'
    ],
    tradeoffs: [
      'Cold interruption traffic converts far lower than high-intent Search traffic.',
      'Requires strict bot/zone blacklisting to protect ROI.'
    ],
    bestFor: 'Affiliate marketers, app promoters, and media buyers testing low-cost global reach.',
    officialUrl: 'https://propellerads.com/',
    sourceNote: 'PropellerAds Official Site (2026)'
  },

  // ===================== MEDIUM (5) =====================
  {
    id: 'google-adsense',
    name: 'Google AdSense',
    aka: 'Entry publisher program of Google / Alphabet',
    role: 'Display & Search Publisher Network',
    difficulty: 'medium',
    difficultyRank: 2,
    difficultyLabel: 'Medium',
    trafficReq: 'No published minimum (strict original-content review)',
    approvalSpeed: 'Days to 2–4 weeks',
    minPayout: '$100',
    payoutTerms: 'Net 21 (paid around 21st of following month)',
    payoutMethods: 'Direct Bank Transfer (EFT / ACH / Wire), Check (select countries)',
    revShare: '80% of net (~68% effective via Google Ads · 51% Search)',
    pricingModels: ['CPM', 'CPC', 'eCPM Auction'],
    formats: ['Responsive Display', 'In-Article Native', 'Anchor / Vignette', 'Matched Content', 'Search Ads'],
    companyWorth: 'Alphabet Google Network: $29.8B (FY 2025) · Total Google Ads $82.0B (Q3 2026)',
    profitWorth: 'Parent Alphabet Q3 2026 Net Income: $26.2B (31.8% op. margin · 20.5% net)',
    companyRevenueSort: 29800,
    earningsWorth: 'Mid ($1–$3 RPM India/Tier-3 · $4–$18+ RPM US/UK/finance niches)',
    howItWorks: [
      'Verify ownership of a clean, policy-compliant site with original articles, About/Privacy/Contact pages, and real navigation.',
      'Add the Auto Ads script (or manual responsive units) and wait for Google’s policy & crawler review.',
      'Google transitioned AdSense display primarily to eCPM (per-impression) auctions funded by millions of Google Ads buyers.',
      'Once verified (address PIN + tax info) and your balance hits $100, Google pays monthly via bank transfer.'
    ],
    pros: [
      'Unmatched global advertiser demand and clean, brand-safe ads in almost every language.',
      'Official published split: 80% of net revenue after buyer platform fee (~68% effective).',
      'No lock-in contract — ideal stepping stone to Mediavine or Raptive.'
    ],
    tradeoffs: [
      'Strict approval & "low-value content" rejections for thin, new, or AI-generated sites.',
      'High $100 payout threshold and strict invalid-traffic suspension rules.',
      'Lower RPMs than header-bidding managers like Raptive or Mediavine once traffic scales.'
    ],
    bestFor: 'Blogs, tools, educational sites, and growing publishers worldwide seeking safe brand ads.',
    officialUrl: 'https://adsense.google.com/',
    sourceNote: 'Google AdSense Help (rev share) & Alphabet SEC Q3 2026 filing'
  },
  {
    id: 'revcontent',
    name: 'RevContent',
    aka: 'Quality-focused native recommendation widget',
    role: 'Native Ad Network',
    difficulty: 'medium',
    difficultyRank: 2,
    difficultyLabel: 'Medium',
    trafficReq: 'No published minimum (manual domain quality review)',
    approvalSpeed: '1–5 business days',
    minPayout: '$100 (ACH/PayPal) · $1,000 (Wire)',
    payoutTerms: 'Net 30 (monthly)',
    payoutMethods: 'ACH, PayPal (up to $2,500/transfer), Wire Transfer (W-9 or W-8BEN)',
    revShare: 'Dynamic CPC & vCPM auction (custom for large sites)',
    pricingModels: ['CPC', 'vCPM'],
    formats: ['Native Content Grid', 'In-Feed Native', 'Exit-Intent / Below-Article Widgets', 'Video Native'],
    companyWorth: 'Private — 1,000+ direct publishers & 1,500+ advertisers',
    companyRevenueSort: 0,
    earningsWorth: 'Mid ($1–$8+ RPM depending on Tier-1 mix & widget placement)',
    howItWorks: [
      'Apply with your domain and tax paperwork (W-9 for US, W-8BEN for international publishers).',
      'Human reviewers verify content quality, engagement, and policy compliance before approving widgets.',
      'Embed lightweight native recommendation cards beneath articles or inside feeds.',
      'Advertisers pay on CPC or viewable CPM (vCPM); earnings pay out monthly at $100+ (ACH/PayPal).'
    ],
    pros: [
      'No rigid traffic wall compared to Taboola or Raptive, yet keeps manual editorial review.',
      'Supports both viewable CPM (vCPM) and CPC pricing.',
      'Flexible widget customization so native cards match editorial layouts.'
    ],
    tradeoffs: [
      'Some native creatives can still feel "clickbaity" unless you actively block low-quality categories.',
      '$1,000 minimum threshold for international wire transfers.'
    ],
    bestFor: 'News, lifestyle, entertainment, and blog publishers adding a below-article native unit alongside display ads.',
    officialUrl: 'https://www.revcontent.com/',
    sourceNote: 'RevContent Publisher Application & Docs (2026)'
  },
  {
    id: 'media-net',
    name: 'Media.net',
    aka: 'Contextual network powered by Yahoo/Bing demand',
    role: 'Contextual & Native Network',
    difficulty: 'medium',
    difficultyRank: 2,
    difficultyLabel: 'Medium',
    trafficReq: 'No published minimum (mostly US/UK/CA English traffic)',
    approvalSpeed: '2–5 business days',
    minPayout: '$100',
    payoutTerms: 'Net 30 (monthly)',
    payoutMethods: 'PayPal, Wire Transfer, Payoneer',
    revShare: 'Undisclosed split (managed per publisher account)',
    pricingModels: ['CPC', 'CPM', 'Contextual Header Bidding'],
    formats: ['Contextual Keyword Ads', 'Display Banners', 'Native In-Feed', 'Mobile Docked'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Mid ($2–$12+ RPM on high-intent US/UK/CA search traffic)',
    howItWorks: [
      'Submit an English-language website with original content and meaningful US, UK, or Canadian readership.',
      'Media.net assigns an account rep who optimizes contextual keyword blocks matched to each article’s text.',
      'Advertisers from the Yahoo! Bing search pool bid when readers click contextual intent topics.',
      'Monthly earnings transfer at $100 minimum on Net-30 terms.'
    ],
    pros: [
      'Works without third-party user tracking cookies because ads match page text (contextual).',
      'Strong alternative or companion to Google AdSense for finance, tech, and SaaS articles.',
      'Dedicated human account optimization.'
    ],
    tradeoffs: [
      'Heavily favors US, UK, and Canada — Indian or non-English traffic often gets rejected or earns low RPM.',
      'No publicly standardized revenue-share percentage.'
    ],
    bestFor: 'English-language informational sites with majority Tier-1 (US/UK/CA) search traffic.',
    officialUrl: 'https://www.media.net/',
    sourceNote: 'Publift & AppAdRevenue 2026 network guides'
  },
  {
    id: 'journey-by-mediavine',
    name: 'Journey by Mediavine',
    aka: 'Official starter program before full Mediavine',
    role: 'Managed Display Network (Starter Tier)',
    difficulty: 'medium',
    difficultyRank: 2,
    difficultyLabel: 'Medium',
    trafficReq: '5,000 sessions/month (updated 2026 entry; Grow plugin required)',
    approvalSpeed: '1–4 weeks after installing Grow & collecting GA4 data',
    minPayout: '$25 (PayPal/ACH) · $100 (International Wire)',
    payoutTerms: 'Net 65 (standard Mediavine payment cycle)',
    payoutMethods: 'ACH, PayPal, International Wire (via Tipalti)',
    revShare: 'Competitive managed split (lower than full Mediavine; ramps up on graduation)',
    pricingModels: ['CPM', 'Header Bidding'],
    formats: ['In-Content Display', 'Sidebar Sticky', 'Universal Player Video', 'Anchor Ads'],
    companyWorth: 'Private — operated by Mediavine, Inc.',
    companyRevenueSort: 0,
    earningsWorth: 'Mid–High ($5–$20+ RPM typical for Tier-1 content blogs)',
    howItWorks: [
      'Install Mediavine’s free Grow plugin and link Google Analytics 4 so the platform can verify human sessions and reader engagement.',
      'Once your site meets Journey’s session bar (5,000 sessions/mo updated 2026 guideline) and content standards, receive an invite inside Grow.',
      'Journey deploys automated header-bidding display and lightweight video placements without manual ad ops.',
      'When your annual ad earnings cross $5,000, you can graduate into the full Mediavine network.'
    ],
    pros: [
      'Brings header bidding and clean brand advertisers to smaller growing sites well below Raptive’s 25k bar.',
      'Smooth upgrade path directly into full Mediavine.',
      'Much cleaner ad experience than popunder or clickbait native networks.'
    ],
    tradeoffs: [
      'Requires running the Grow script and passing strict brand-safety review.',
      'Longer Net-65 payout wait compared to AdSense (Net 21) or HilltopAds (Net 7).'
    ],
    bestFor: 'Growing original blogs (5k–25k sessions/mo) building toward full Mediavine or Raptive.',
    officialUrl: 'https://www.mediavine.com/journey/',
    sourceNote: 'Mediavine Journey 2026 updates & PubSignal (2026)'
  },
  {
    id: 'mgid',
    name: 'MGID',
    aka: 'Global native advertising & discovery platform',
    role: 'Native Ad Network',
    difficulty: 'medium',
    difficultyRank: 2,
    difficultyLabel: 'Medium',
    trafficReq: '3,000 unique daily visitors (~90,000/month)',
    approvalSpeed: '24 hours–3 days',
    minPayout: '$50 (Tipalti bank) · $100 (PayPal / Payoneer)',
    payoutTerms: 'Net 30 (monthly)',
    payoutMethods: 'Tipalti Bank Transfer, PayPal, Payoneer, Wire',
    revShare: 'Dynamic adjusted-revenue share (exact % set per contract)',
    pricingModels: ['CPC', 'CPM', 'Native Video'],
    formats: ['Below-Article Native Grid', 'In-Article Native', 'Smart Widget', 'Mobile Interstitial'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Low–Mid ($1–$3 average RPM globally; higher on Tier-1 desktop)',
    howItWorks: [
      'Apply once your site hits roughly 3,000 unique visitors per day with original content (no adult/piracy/bot traffic).',
      'Customize native widget styling inside the MGID dashboard and paste the script below articles or mid-feed.',
      'MGID runs native CPC/CPM auctions worldwide and lets publishers recirculate internal articles alongside paid ads.',
      'Earnings settle on Net-30 terms once you cross $50 (Tipalti) or $100 (PayPal/Payoneer).'
    ],
    pros: [
      'Strong worldwide fill rate across Europe, APAC, India, and LATAM.',
      'Traffic-recirculation option mixes your own popular articles with sponsored stories.',
      'Prohibits "more ads than content" layouts and provides personal account managers.'
    ],
    tradeoffs: [
      '90,000 monthly unique visitor minimum shuts out brand-new sites.',
      'Requires category moderation to keep widget thumbnails aligned with editorial tone.'
    ],
    bestFor: 'News portals, entertainment, and regional-language sites with 90k+ monthly visitors globally.',
    officialUrl: 'https://www.mgid.com/',
    sourceNote: 'MGID Help Center, Referral Terms & 2026 Publisher Guides'
  },

  // ===================== STRICT (4) =====================
  {
    id: 'carbon-ethicalads',
    name: 'Carbon Ads & EthicalAds',
    aka: 'Developer & designer privacy-first niche networks',
    role: 'Curated Contextual Ad Networks',
    difficulty: 'strict',
    difficultyRank: 3,
    difficultyLabel: 'Strict (Niche)',
    trafficReq: 'Curated — focused on dev/design/docs sites (no tracking cookies)',
    approvalSpeed: '1–2 weeks (editorial selection)',
    minPayout: 'Varies ($50–$100 typical; EthicalAds advertiser min $1,000)',
    payoutTerms: 'Monthly (Net 30–60)',
    payoutMethods: 'Direct Deposit / Wire / PayPal (varies by contract)',
    revShare: '70% publisher share (EthicalAds published); Carbon custom/negotiated',
    pricingModels: ['CPM', 'Flat Sponsorship'],
    formats: ['Single Subtle Card (130×100 / Text + Logo)', 'Sidebar Sponsor Box', 'In-Docs Banner'],
    companyWorth: 'Private — boutique networks (Carbon by BuySellAds; EthicalAds by Read the Docs)',
    companyRevenueSort: 0,
    earningsWorth: 'Mid–High ($2–$8+ CPM on dev docs with zero clutter; high reader trust)',
    howItWorks: [
      'Submit a software tool, documentation site, developer blog, or design resource with authentic technical readership.',
      'Both networks reject generic lifestyle/news sites and only run one understated, non-animated ad card per page.',
      'Ads are strictly contextual (matched to Python, Cloud, CSS, DevOps topics) — zero third-party cookies or profiling.',
      'Revenue pays out monthly directly from B2B SaaS and developer-tool sponsors.'
    ],
    pros: [
      'Best reader UX in the industry — ad-blocker users often allow EthicalAds/Carbon.',
      'Zero cookie consent banners or intrusive popups required for the ad unit itself.',
      'High-value B2B sponsors relevant to engineers.'
    ],
    tradeoffs: [
      'Very selective: only accepts authentic software, design, and open-source properties.',
      'Total page RPM is lower than heavy 6-unit display stacks if you optimize strictly for max dollars.'
    ],
    bestFor: 'Developer docs, open-source tools, coding blogs, and design websites.',
    officialUrl: 'https://www.carbonads.net/',
    sourceNote: 'Carbon Ads Join Page & Carbon vs EthicalAds Comparison (2026)'
  },
  {
    id: 'raptive',
    name: 'Raptive (formerly AdThrive)',
    aka: 'Gold-standard display manager — lowered bar Oct 2025',
    role: 'Full-Service Ad Management',
    difficulty: 'strict',
    difficultyRank: 3,
    difficultyLabel: 'Strict',
    trafficReq: '25,000 monthly pageviews (50% Tier-1 at 25k–99k · 40% at 100k+)',
    approvalSpeed: '1–3 weeks (strict human editorial review)',
    minPayout: '$25 (ACH/PayPal) · $100 (Wire)',
    payoutTerms: 'Net 45 (paid on the 15th via Tipalti)',
    payoutMethods: 'ACH, PayPal, Check, International Wire (Tipalti)',
    revShare: '75% flat publisher revenue share (exclusive)',
    pricingModels: ['CPM', 'Header Bidding', 'Direct Brand Deals', 'Video'],
    formats: ['In-Content Display', 'Sticky Footer/Sidebar', 'Adhesion', 'Auto-Play Video Player', 'Direct Sponsorships'],
    companyWorth: 'Private — audited annual revenue undisclosed (backed by private equity)',
    companyRevenueSort: 0,
    earningsWorth: 'High ($18–$45+ RPM typical for qualifying Tier-1 lifestyle/finance/food sites)',
    howItWorks: [
      'Apply once your domain is 6+ months old, has GA4 installed, original human-written content, and 25,000+ monthly pageviews.',
      'Verify Tier-1 share (US/UK/CA/AU/NZ): 50%+ for 25k–99k pageviews, or 40%+ above 100k pageviews.',
      'Raptive connects premium programmatic exchanges plus its own direct-sales team via custom header bidding (exclusive for display/video).',
      'Sites migrating at 100k+ pageviews & $20k+ annual ad revenue can qualify for a 15% minimum RPM-lift guarantee.'
    ],
    pros: [
      'Lowered threshold from 100k down to 25k monthly pageviews in October 2025.',
      'Among the highest display RPMs and strongest direct brand sponsorships online.',
      'Low $25 minimum payout via Tipalti with only 30 days’ notice to leave.'
    ],
    tradeoffs: [
      'Strict Tier-1 audience requirement rejects India/Tier-3-majority sites.',
      'Exclusive agreement for display and video ads; strict anti-AI-slop editorial checks.'
    ],
    bestFor: 'Established, original English websites with 25k+ monthly pageviews mostly from US/UK/CA/AU/NZ.',
    officialUrl: 'https://raptive.com/',
    sourceNote: 'Raptive Help Center FAQ (Nov 2026) & ShoutMeLoud (Dec 2026)'
  },
  {
    id: 'mediavine',
    name: 'Mediavine (Main Network)',
    aka: 'Updated 2026 rule: revenue-based instead of 50k sessions',
    role: 'Full-Service Ad Management',
    difficulty: 'strict',
    difficultyRank: 3,
    difficultyLabel: 'Strict',
    trafficReq: '$5,000+ annual ad revenue (replaced fixed 50k session rule in 2026)',
    approvalSpeed: '2–4 weeks (brand-safety & ad-tech audit)',
    minPayout: '$25 (ACH/PayPal) · $100 (International Wire)',
    payoutTerms: 'Net 65',
    payoutMethods: 'ACH, PayPal, Check, International Wire (Tipalti)',
    revShare: '75%–90% (loyalty & revenue-tier bonuses)',
    pricingModels: ['CPM', 'Header Bidding', 'Private Marketplace (PMP)', 'Video'],
    formats: ['In-Content Display', 'Sticky Sidebar', 'Universal Player Video', 'Adhesion', 'Interstitial'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'High ($15–$40+ RPM typical on original Tier-1 content)',
    howItWorks: [
      'Prove at least $5,000/year in existing ad revenue (e.g., via AdSense/Journey/AdX), good standing, and original human-first content.',
      'Mediavine reviews traffic authenticity, niche brand safety, and Google MCM standing before issuing an invite.',
      'Their lightweight script runs client-side header bidding across top SSPs, optimizes viewability, and protects page speed.',
      'Publishers start at 75% revenue share and scale up toward 90% as annual revenue & tenure grow.'
    ],
    pros: [
      'Revenue-based 2026 entry rule rewards high-value niches even without huge raw pageviews.',
      'Industry-leading publisher revenue share scaling up to 90%.',
      'Strong Core Web Vitals optimization and built-in privacy/CMP compliance.'
    ],
    tradeoffs: [
      'Exclusive display/video contract (with standard exit notice).',
      'Net-65 payment schedule is slower than AdSense or Raptive.',
      'Rejects thin affiliate sites, copied content, or suspicious traffic.'
    ],
    bestFor: 'Profitable independent publishers earning $5k+/yr in ads with loyal, clean audiences.',
    officialUrl: 'https://www.mediavine.com/',
    sourceNote: 'Mediavine Application Requirements & Outrank (Oct 2026)'
  },
  {
    id: 'ezoic',
    name: 'Ezoic',
    aka: 'AI ad-testing & header-bidding wrapper',
    role: 'AI Ad Optimization & Mediation Platform',
    difficulty: 'strict',
    difficultyRank: 3,
    difficultyLabel: 'Strict (Feb 2026 update)',
    trafficReq: '250,000 monthly users (Feb 2026 direct standard; Incubator for smaller sites)',
    approvalSpeed: '1–2 weeks (AdSense/MCM & integration review)',
    minPayout: '$20',
    payoutTerms: 'Net 30 (Net 60 +1.5% bonus · Net 90 +2.25% bonus)',
    payoutMethods: 'PayPal, Direct Deposit, Check, International Wire',
    revShare: '90% (10% fee option) or ad-funded placement',
    pricingModels: ['CPM', 'Header Bidding', 'Mediation (AdSense + SSPs)'],
    formats: ['AI-Tested Display', 'Anchor', 'Side Rail', 'Vignette', 'Humix Video'],
    companyWorth: 'Private — audited annual revenue undisclosed',
    companyRevenueSort: 0,
    earningsWorth: 'Mid–High ($8–$30+ EPMV depending on niche, geo & layout)',
    howItWorks: [
      'Since February 2026, direct Ezoic standard onboarding targets sites with 250,000 monthly users (smaller sites should check Incubator/partner pathways or older legacy rules may vary).',
      'Integrate via JS snippet, WordPress plugin, or Cloudflare/cloud proxy and link Google Ad Manager (MCM).',
      'Ezoic runs multivariate AI tests on ad positions, sizes, and density per visitor segment to maximize EPMV (earnings per 1,000 visits).',
      'Finalized earnings pay at $20 minimum on Net 30, with optional delayed-payout percentage bonuses.'
    ],
    pros: [
      'High 90% revenue share option and low $20 minimum payout.',
      'Powerful EPMV analytics and Humix video monetization tools.',
      'Optional Net-60 (+1.5%) and Net-90 (+2.25%) payout bonuses.'
    ],
    tradeoffs: [
      'Major February 2026 traffic-bar jump (250k monthly users) makes it much harder than older guides claim.',
      'More complex technical setup (DNS/proxy or placeholder tuning) than Mediavine or Raptive.',
      'Aggressive default placeholders can slow sites if left untuned.'
    ],
    bestFor: 'Larger mid-market publishers (250k+ users) wanting hands-on testing & analytics.',
    officialUrl: 'https://www.ezoic.com/',
    sourceNote: 'Outrank Ezoic Review (Oct 2026) & Affground (Nov 2026)'
  },

  // ===================== HIGH / ENTERPRISE (9) =====================
  {
    id: 'pubmatic',
    name: 'PubMatic',
    aka: 'Independent sell-side platform (NASDAQ: PUBM)',
    role: 'Enterprise SSP / Ad Exchange',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Enterprise publishers, CTV streamers & major apps (not small blogs)',
    approvalSpeed: 'Enterprise sales & technical onboarding',
    minPayout: 'Contract-based (Net 60–90 typical for SSPs)',
    payoutTerms: 'Net 60–90 standard enterprise invoicing',
    payoutMethods: 'ACH / Corporate Wire Transfer',
    revShare: 'Negotiated SSP take rate (typically ~10%–20% of auction clearing price)',
    pricingModels: ['RTB Auction', 'PMP', 'Programmatic Guaranteed', 'CTV'],
    formats: ['Prebid Header Bidding', 'OpenWrap', 'Connected TV (CTV)', 'Mobile In-App', 'Video'],
    companyWorth: '$282.9M FY 2025 · $79.6M Q3 2026 (+17% YoY)',
    profitWorth: 'Q3 2026 GAAP Net Income: $5.5M (6.9% net margin) · $25.96M Adj. EBITDA (32.6% margin)',
    companyRevenueSort: 282.9,
    earningsWorth: 'Wholesale clearing layer — lifts RPM when stacked inside header bidding (via Prebid/managers)',
    howItWorks: [
      'PubMatic owns its own global cloud infrastructure (rather than renting hyperscale servers) to process trillions of ad auctions at low latency.',
      'Large publishers connect via OpenWrap (Prebid wrapper), OpenRTB, or ad-management intermediaries like Mediavine/Raptive.',
      'DSPs (like The Trade Desk) send real-time bids in under 100ms; PubMatic returns the winning bid and verifies ads.txt.',
      'Small websites indirectly receive PubMatic demand whenever they use a header-bidding manager.'
    ],
    pros: [
      'Transparent public-company financials and strong CTV / omnichannel video growth.',
      'Supply-path optimization (SPO) connects directly to major agency buyers.',
      'Owns hardware/data centers, reducing latency and intermediary waste.'
    ],
    tradeoffs: [
      'Not accessible directly to solo bloggers or starter websites.',
      'Requires dedicated ad-ops engineering to tune floors and OpenWrap timeouts.'
    ],
    bestFor: 'Major media networks, streaming apps (CTV), and ad-tech wrappers.',
    officialUrl: 'https://pubmatic.com/',
    sourceNote: 'PubMatic FY 2025 Earnings Release (Feb 26, 2026)'
  },
  {
    id: 'magnite',
    name: 'Magnite',
    aka: 'Largest independent SSP (NASDAQ: MGNI · ex-Rubicon Project)',
    role: 'Enterprise SSP / CTV Ad Server',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Major publishers, broadcasters & CTV apps (Zee5, Disney, etc.)',
    approvalSpeed: 'Enterprise contracting',
    minPayout: 'Contract-based (Net 60–90)',
    payoutTerms: 'Corporate Net 60–90',
    payoutMethods: 'Corporate Wire / ACH',
    revShare: 'Negotiated SSP fee (varies across CTV vs DV+ display)',
    pricingModels: ['RTB', 'Programmatic Guaranteed', 'PMP', 'SSAI CTV'],
    formats: ['Connected TV (SpringServe)', 'Online Video', 'Display (DV+)', 'Audio', 'Mobile In-App'],
    companyWorth: '$714.0M FY 2025 ($669.6M ex-TAC) · $204.2M Q3 2026 (+14% YoY)',
    profitWorth: 'Q3 2026 Net Income: $34.0M (16.7% net margin, +70% YoY) · 42% Adj. EBITDA margin',
    companyRevenueSort: 714,
    earningsWorth: 'High-value CTV & display clearinghouse (53% of Q3 2026 ex-TAC is CTV)',
    howItWorks: [
      'Publishers and streaming TV platforms plug into Magnite’s DV+ (display/mobile) or SpringServe (CTV ad server).',
      'Magnite packages live sports, streaming shows, and publisher sites into curated private marketplace (PMP) deals.',
      'In December 2026, Magnite agreed to acquire Yospace for dynamic ad insertion; Indian streamer Zee5 selected SpringServe.',
      'Earnings pass from agency DSPs through Magnite to media owners on corporate billing cycles.'
    ],
    pros: [
      'Dominant independent CTV footprint with transparent quarterly SEC reporting.',
      'Combined ad-serving + SSP reduces extra "ad-tech tax" hops.',
      'Expanding rapidly in international streaming (including India).'
    ],
    tradeoffs: [
      'Strictly enterprise — solo sites access Magnite only indirectly through Raptive/Mediavine/Ezoic.',
      'Complex direct-deal management.'
    ],
    bestFor: 'CTV broadcasters, OTT apps, global news organizations, and large ad networks.',
    officialUrl: 'https://www.magnite.com/',
    sourceNote: 'Magnite FY 2025 & Q3 2026 Releases (Nov/Dec 2026)'
  },
  {
    id: 'teads-outbrain',
    name: 'Teads Holding Co. (formerly Outbrain)',
    aka: 'Outbrain merged with Teads ($900M deal, renamed June 2025)',
    role: 'Omnichannel Open-Web & Native Platform',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Mid-to-large editorial publishers (selective approval)',
    approvalSpeed: 'Enterprise sales & account onboarding',
    minPayout: 'Contract-based ($50–$100+ Net 60 typical)',
    payoutTerms: 'Net 45–60 corporate terms',
    payoutMethods: 'Wire / ACH / Corporate Payables',
    revShare: 'Negotiated net revenue share (varies by outstream video vs native feed)',
    pricingModels: ['CPM', 'vCPM', 'CPV', 'CPC'],
    formats: ['Outstream In-Read Video', 'Native Recommendation Feeds', 'CTV', 'Interactive Branding'],
    companyWorth: '$1,300.5M FY 2025 · $235.1M Q3 2026 (-26.3% YoY)',
    profitWorth: 'Q3 2026 Net Loss: -$325.5M (suspended FY26 Adj. EBITDA guidance)',
    companyRevenueSort: 1300.5,
    earningsWorth: 'Mid–High on tier-one news & video slots ($2–$15+ RPM incremental)',
    howItWorks: [
      'Following Outbrain’s Feb 2025 acquisition of Legacy Teads, the combined company runs both brand video/CTV (Teads) and performance native feeds (Outbrain).',
      'Publishers install in-article video players (play only when visible) and/or end-of-article recommendation feeds.',
      'Major global brands buy guaranteed video attention, while direct-response buyers bid on native feed clicks.',
      'Revenue settles monthly under signed publisher agreements.'
    ],
    pros: [
      'Combines premium brand-video budgets with open-web native discovery under one roof.',
      'Direct partnerships with major global newspapers and magazines.',
      'Strong outstream video CPMs on editorial articles.'
    ],
    tradeoffs: [
      'Selective entry — small starter blogs are typically turned away.',
      'End-of-article native feeds can feel cluttered if uncurated; post-merger integration impacted 2026 direct-response guidance.'
    ],
    bestFor: 'Established newsrooms, magazine publishers, and mid-to-large editorial brands.',
    officialUrl: 'https://www.teads.com/',
    sourceNote: 'Teads Holding Co. FY 2025 SEC Filing (Mar 2026)'
  },
  {
    id: 'taboola',
    name: 'Taboola',
    aka: 'Open-web native & performance leader (NASDAQ: TBL)',
    role: 'Native Recommendation & Performance Platform',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Typically 500k+ monthly pageviews (selective contracts)',
    approvalSpeed: '1–4 weeks (multi-year contracts often negotiated)',
    minPayout: '$100 typical (corporate contracts vary)',
    payoutTerms: 'Net 45 (monthly)',
    payoutMethods: 'Direct Deposit / ACH / Wire Transfer (Payoneer select regions)',
    revShare: 'Negotiated (reported ~50%–65%+ depending on exclusivity & size)',
    pricingModels: ['CPC', 'CPM', 'vCPA'],
    formats: ['Taboola Feed', 'Mid-Article Native', 'Explore More', 'Taboola News', 'High-Impact Display'],
    companyWorth: '$462.3M Q3 2026 ($152.3M gross profit · ~$1.85B+ ann.)',
    profitWorth: 'Q3 2026 Net Income: $18.4M (4.0% net margin) · $20.4M Free Cash Flow',
    companyRevenueSort: 1850,
    earningsWorth: 'Mid–High incremental lift on high-volume news/lifestyle sites ($1–$8+ RPM on feed)',
    howItWorks: [
      'Major publishers (news, finance, sports) sign multi-year or annual agreements to embed Taboola Feed below articles.',
      'Taboola blends internal content links (to keep readers clicking inside your site) with sponsored articles and e-commerce offers.',
      'Its AI models rank recommendations per reader using real-time publisher engagement across the open web.',
      'Advertisers buy clicks/conversions directly in Taboola Ads; Taboola shares net revenue back to publishers on Net 45.'
    ],
    pros: [
      'One of the deepest native advertiser pools globally with high fill rates.',
      'Guaranteed minimum deals available for massive enterprise publishers.',
      'Strong built-in recirculation helps grow pages-per-session.'
    ],
    tradeoffs: [
      'Usually requires high traffic volume and multi-year exclusivity for the feed slot.',
      'Lower-quality "chumbox" thumbnails can clash with minimalist editorial brands unless aggressively filtered.'
    ],
    bestFor: 'High-traffic media brands, digital newspapers, and large content networks.',
    officialUrl: 'https://www.taboola.com/',
    sourceNote: 'Taboola Q3 2026 Financial Results (Investor Relations)'
  },
  {
    id: 'the-trade-desk',
    name: 'The Trade Desk',
    aka: 'Leading independent buy-side DSP (NASDAQ: TTD)',
    role: 'Enterprise DSP (Buyer Side)',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Not a publisher network — agency & enterprise brand buyers',
    approvalSpeed: 'Enterprise sales & master services agreement',
    minPayout: 'N/A (buyers pay % of media spend, typically big budgets)',
    payoutTerms: 'Corporate invoicing',
    payoutMethods: 'Enterprise Billing / MSA',
    revShare: 'Platform tech fee (~15%–20% range of gross media spend; ~$2.9B rev on $13.4B spend)',
    pricingModels: ['CPM', 'Programmatic Guaranteed', 'UID2 Identity'],
    formats: ['Connected TV (CTV)', 'Open-Web Display', 'Digital Audio', 'Digital Out-of-Home (DOOH)', 'Retail Media'],
    companyWorth: '$2.90B FY 2025 ($13.39B spend) · $735.97M Q3 2026 · $2.99B TTM',
    profitWorth: 'Q3 2026 GAAP Net Income: $38.05M (5.2% net · 36% Adj. EBITDA) · FY25 $443M',
    companyRevenueSort: 2990,
    earningsWorth: 'Top-tier demand buyer paying premium CPMs to publishers via SSPs (Magnite, PubMatic, OpenPath)',
    howItWorks: [
      'Ad agencies and Fortune 500 brands log into Kokai (The Trade Desk’s AI buying platform) instead of Meta or Google.',
      'For every ad slot offered across the open internet (and CTV), The Trade Desk evaluates price, audience match (e.g. UID2), and fraud filters in milliseconds.',
      'It sends bids through SSPs or directly to publishers via OpenPath, paying high CPMs for verified human attention.',
      'Publishers never apply to "join TTD" directly like AdSense — they receive TTD budgets through SSPs or OpenPath (at high scale).'
    ],
    pros: [
      'Objective, independent buyer platform — does not own competing media like Google or Meta.',
      'Champion of open-internet CTV, audio, and Unified ID 2.0 (UID2) privacy identity.',
      'Clear SEC-audited financials and strong open-web CPM demand.'
    ],
    tradeoffs: [
      'Not accessible to small businesses or solo advertisers (unlike Google/Meta self-serve).',
      'No direct publisher sign-up widget for small blogs.'
    ],
    bestFor: 'Major advertising agencies, global brands, and enterprise CTV media buyers.',
    officialUrl: 'https://www.thetradedesk.com/',
    sourceNote: 'The Trade Desk FY 2025 & Q3 2026 Revenue Reports (Sep 2026)'
  },
  {
    id: 'applovin',
    name: 'AppLovin',
    aka: 'Dominant AI mobile-app & gaming ad engine (NASDAQ: APP)',
    role: 'Mobile Ad Network & Mediation (MAX)',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'Mobile app/game developers (SDK integration) & performance advertisers',
    approvalSpeed: 'Fast developer SDK setup; stricter advertiser ROAS onboarding',
    minPayout: 'Net 15–30 (app developer payouts vary by method)',
    payoutTerms: 'Monthly (typically Net 15–30 after month-end)',
    payoutMethods: 'ACH, Wire Transfer, PayPal',
    revShare: 'High margin mediation/network auction (keeps ~half of advertiser dollar roughly per FY25 public ratio)',
    pricingModels: ['CPM', 'CPI', 'CPA / ROAS'],
    formats: ['Rewarded Video', 'Playable Ads', 'Interstitial', 'App Open', 'Banners'],
    companyWorth: '$5.48B FY 2025 (+70% YoY) · $2.18B Q3 2026 · $7.61B LTM',
    profitWorth: 'Q3 2026 Net Income: $1.44B (66.1% net · 84% Adj. EBITDA) · FY25 $3.43B',
    companyRevenueSort: 7610,
    earningsWorth: 'Highest mobile gaming eCPMs ($10–$40+ rewarded video US; lower in Tier-3)',
    howItWorks: [
      'Mobile app & game developers embed AppLovin’s MAX mediation SDK, making multiple ad networks bid in real time for each impression.',
      'AppLovin’s AXON AI engine predicts which exact user is likely to install another app or buy an e-commerce product.',
      'Advertisers spend over $11B/year targeting ROAS (return on ad spend), funding huge net profits ($3.43B in FY 2025).',
      'Developers earn revenue automatically from winning rewarded-video, playable, and interstitial bids.'
    ],
    pros: [
      'Explosive growth and industry-leading profit margins (84% Adj. EBITDA margin in Q3 2026).',
      'MAX mediation forces AppLovin, Google AdMob, Meta, and Unity to compete fairly for each impression.',
      'Expanding aggressively beyond gaming into direct-to-consumer e-commerce ads.'
    ],
    tradeoffs: [
      'Built for mobile apps (iOS/Android SDKs), not standard HTML websites or blogs.',
      'Fast-moving AI targeting can feel like a black box for advertisers.'
    ],
    bestFor: 'Mobile game studios, utility app publishers, and performance/e-commerce advertisers.',
    officialUrl: 'https://www.applovin.com/',
    sourceNote: 'AppLovin SEC Q3 2026 Filing & PPC Land FY25/26 Analysis (Dec 2026)'
  },
  {
    id: 'amazon-ads',
    name: 'Amazon Ads & APS',
    aka: 'Retail media giant + 0%-fee header bidder (NASDAQ: AMZN)',
    role: 'Walled Garden Retail Media & Publisher Header Bidder',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High / Enterprise',
    trafficReq: 'APS typically 100k+ uniques/mo · Sellers/brands self-serve on Amazon Ads',
    approvalSpeed: 'Self-serve for brands/sellers · Curated approval for APS publishers',
    minPayout: 'Contract/self-serve (APS routes payment directly through winning SSPs)',
    payoutTerms: 'Varies by connected SSP (Net 30–60)',
    payoutMethods: 'Direct billing via connected SSPs / Amazon Vendor/Seller accounts',
    revShare: 'APS charges 0% fee to publishers (Amazon earns from buyer-side retail demand)',
    pricingModels: ['CPC', 'CPM', 'Programmatic Retail Audience'],
    formats: ['Sponsored Products', 'Sponsored Brands', 'Prime Video Ads', 'TAM / UAM Header Bidding'],
    companyWorth: '$68.63B FY 2025 ads (+22%) · $76B TTM · $19.64B Q3 2026 ads',
    profitWorth: 'Parent Amazon Q3 2026 Net Income: $20.7B (13.9% record op. margin)',
    companyRevenueSort: 76000,
    earningsWorth: 'High-intent shopping CPCs & major open-web RPM boost when APS bids inside header bidding',
    howItWorks: [
      'On Amazon.com & Prime Video, brands bid on search keywords ("running shoes") backed by actual shopper purchase history.',
      'For external websites/apps, Amazon Publisher Services (APS) plugs into header bidding (UAM/TAM) via cloud server-side auctions.',
      'Unlike normal SSPs, APS charges publishers 0% revenue share — paying 100% of winning bids while earning its margin on the advertiser/DSP side.',
      'E-commerce sellers run self-serve Sponsored Products with no massive enterprise minimum.'
    ],
    pros: [
      'First-party purchase intent makes Amazon one of the fastest-growing ad giants worldwide ($76B TTM).',
      'APS charges 0% publisher fee, giving pure net RPM lift for eligible sites.',
      'Self-serve retail ads are accessible to small Amazon sellers.'
    ],
    tradeoffs: [
      'Direct APS accounts typically require substantial traffic (~100k+ uniques) or access via Mediavine/Raptive.',
      'Ad costs inside competitive Amazon product categories have risen sharply.'
    ],
    bestFor: 'Amazon/e-commerce brands, Prime Video advertisers, and large content sites using header bidding.',
    officialUrl: 'https://advertising.amazon.com/',
    sourceNote: 'Amazon FY 2025 / Q3 2026 Earnings, Marketplace Pulse & Adweek'
  },
  {
    id: 'meta-ads',
    name: 'Meta Ads (Audience Network)',
    aka: 'Projected #1 global digital ad seller in 2026 (NASDAQ: META)',
    role: 'Walled Garden & Mobile App Network',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High Scale (Self-Serve Buy)',
    trafficReq: 'Buyers: any budget ($1+/day) · Audience Network: mobile apps only (web sunset)',
    approvalSpeed: 'Minutes–hours (automated policy checks; strict ad-account bans)',
    minPayout: '$100 (Audience Network mobile app publishers)',
    payoutTerms: 'Net 21 monthly',
    payoutMethods: 'Direct Bank Transfer / PayPal (app developers)',
    revShare: 'App Audience Network auction (undisclosed share)',
    pricingModels: ['CPM', 'CPC', 'CPA / Advantage+ AI'],
    formats: ['Reels Video', 'Stories', 'Feed Carousel', 'Click-to-WhatsApp', 'In-App Rewarded Video'],
    companyWorth: '$64.6B Q3 2026 total ($63.06B gross ads) · $243.46B FY26E net',
    profitWorth: 'Q3 2026 Net Income: $9.86B (20% op. · 15.3% net; -$2.1B FCF on AI capex)',
    companyRevenueSort: 243460,
    earningsWorth: 'Huge scale for advertisers ($6–$16+ US CPM · much lower in India); mobile app mediation income',
    howItWorks: [
      'Advertisers of any size upload creatives into Meta Ads Manager (or Advantage+ AI, now >$75B annual run rate) and pick a conversion goal.',
      'Meta’s algorithm targets users inside Facebook, Instagram, Threads, and WhatsApp using real-time engagement signals.',
      'For publishers, Meta retired standard web Audience Network placements years ago — today it serves third-party mobile apps via bidding mediation.',
      'In April 2026, eMarketer projected Meta ($243.46B) to overtake Google globally in net digital ad revenue for the first time.'
    ],
    pros: [
      'Unmatched social discovery scale across 3B+ users including dominant reach in India (Reels/WhatsApp).',
      'Tiny $1+/day self-serve entry for local businesses and creators.',
      'Advantage+ AI automates targeting and creative testing.'
    ],
    tradeoffs: [
      'Web publishers cannot place Meta display ads on regular websites (app-only Audience Network).',
      'Strict automated account-ban appeals and high creative fatigue requiring constant fresh videos.'
    ],
    bestFor: 'D2C brands, creators, local businesses, app marketers, and mobile app developers.',
    officialUrl: 'https://www.meta.com/business/ads',
    sourceNote: 'Meta Q3 2026 Earnings & eMarketer Apr 2026 Forecast'
  },
  {
    id: 'google-ads',
    name: 'Google Ads (Alphabet Ecosystem)',
    aka: 'Global search, YouTube & display giant (NASDAQ: GOOGL)',
    role: 'Walled Garden + Open-Web Ad Tech Stack',
    difficulty: 'enterprise',
    difficultyRank: 4,
    difficultyLabel: 'High Scale (Self-Serve Buy)',
    trafficReq: 'Advertisers: any budget · Publishers use AdSense / AdMob / GAM',
    approvalSpeed: 'Minutes–hours (strict safety & advertiser verification)',
    minPayout: 'N/A for buyers (AdSense/AdMob pays $100 min)',
    payoutTerms: 'Card/invoice for buyers · Net 21 for publishers',
    payoutMethods: 'Credit/Debit, UPI/Local Rails, Monthly Invoicing',
    revShare: '100% kept on Search/YouTube owned properties · ~68% to AdSense web pubs',
    pricingModels: ['CPC', 'CPM', 'CPV', 'Performance Max (ROAS/CPA)'],
    formats: ['Search Text Ads', 'Shopping', 'YouTube In-Stream/Shorts', 'Performance Max', 'Demand Gen'],
    companyWorth: '$82.01B Q3 2026 Google Ads (+10.6%) · $240.89B 9M 2026 · YT >$60B/yr',
    profitWorth: 'Alphabet Q3 2026 Net Income: $26.2B (31.8% op. · 20.5% net)',
    companyRevenueSort: 240894,
    earningsWorth: 'Highest buying intent online; powers payouts for millions of AdSense, AdMob & YouTube creators',
    howItWorks: [
      'Whenever someone types a query (5T+ searches/yr, ~14B/day) or opens YouTube, Google runs a real-time Ad Rank auction (Bid × Quality Score).',
      'Advertisers use Search, Shopping, YouTube, or Performance Max across Google’s own apps plus 2M+ partner AdSense sites.',
      'Google removed/blocked >8.3B bad ads and suspended 24.9M advertiser accounts in its 2025 Safety Report (pub Apr 2026).',
      'Website owners connect via AdSense (or GAM), app devs via AdMob, and video creators via YouTube Partner Program (55% long-form / 45% Shorts).'
    ],
    pros: [
      'Highest commercial intent of any channel — users actively search for solutions.',
      'Complete stack for beginners and enterprises (Ads, YouTube, AdSense, AdMob, GAM).',
      'No large upfront budget needed — start small and scale with conversion tracking.'
    ],
    tradeoffs: [
      'Rising Search CPCs in finance, legal, SaaS, and competitive keywords.',
      'Complex policy suspensions and automated Performance Max black-box reporting.'
    ],
    bestFor: 'Almost every business seeking high-intent buyers, plus creators/publishers monetizing via YouTube, AdMob, or AdSense.',
    officialUrl: 'https://ads.google.com/',
    sourceNote: 'Alphabet Q3 2026 SEC Filing, FY25 Filing & Google Ads Safety Report (Apr 2026)'
  }
];

export const COMPANIES_SOURCES = [
  {
    id: 1,
    category: 'Financials',
    label: 'Alphabet Q3 2026 & FY 2025 SEC Earnings Releases (Google Ads $82.01B Q3 2026; YouTube >$60B)',
    url: 'https://www.sec.gov/Archives/edgar/data/1652044/000165204426000012/googexhibit991q42025.htm'
  },
  {
    id: 2,
    category: 'Financials',
    label: 'Strataigize — Google Ads Statistics 2026 (5T+ searches, Safety Report 8.3B blocked ads)',
    url: 'https://www.strataigize.com/insights/google-ads-statistics-2026/'
  },
  {
    id: 3,
    category: 'Financials',
    label: 'Amazon Ads Revenue Statistics 2026 ($68.63B FY 2025, $76B TTM Q2 2026, $19.64B Q3 2026)',
    url: 'https://wearesynq.com/research/amazon-ads-statistics'
  },
  {
    id: 4,
    category: 'Financials',
    label: 'AppLovin Q3 2026 SEC Earnings Release ($2.18B Q3 2026) & PPC Land FY25 Analysis ($5.48B FY25)',
    url: 'https://ppc.land/applovin-earns-in-two-days-what-criteo-earned-in-nine-months/'
  },
  {
    id: 5,
    category: 'Financials',
    label: 'The Trade Desk Annual & Quarterly Revenue Reports ($2.90B FY 2025, $2.99B TTM)',
    url: 'https://stockanalysis.com/stocks/ttd/revenue/'
  },
  {
    id: 6,
    category: 'Financials',
    label: 'Taboola Q3 2026 Financial Results ($462.3M Q3 2026)',
    url: 'https://investors.taboola.com/news-releases/news-release-details/taboola-reports-q3-2026-financial-results-full-page-monetization'
  },
  {
    id: 7,
    category: 'Financials',
    label: 'Teads Holding Co. (formerly Outbrain) Full-Year 2025 Results ($1,300.5M FY25)',
    url: 'https://investors.teads.com/news-releases/news-release-details/teads-holding-co-announces-fourth-quarter-and-full-year-2025'
  },
  {
    id: 8,
    category: 'Financials',
    label: 'Magnite FY 2025 & Q3 2026 Results ($714.0M FY25; $204.2M Q3 2026)',
    url: 'https://investor.magnite.com/news-releases/news-release-details/magnite-reports-third-quarter-2026-results'
  },
  {
    id: 9,
    category: 'Financials',
    label: 'PubMatic FY 2025 Earnings Release ($282.9M FY 2025)',
    url: 'https://pubmaticinc.gcs-web.com/news-releases/news-release-details/pubmatic-announces-fourth-quarter-and-fiscal-year-ended-2025'
  },
  {
    id: 10,
    category: 'Requirements',
    label: 'Google AdSense Revenue Share (80% net / ~68% effective / 51% Search)',
    url: 'https://support.google.com/adsense/answer/180195?hl=en'
  },
  {
    id: 11,
    category: 'Requirements',
    label: 'Raptive Help Center FAQ (25,000 monthly pageviews; 75% share; Net 45)',
    url: 'https://help.raptive.com/hc/en-us/articles/360031181471-Raptive-FAQs'
  },
  {
    id: 12,
    category: 'Requirements',
    label: 'Mediavine Application Requirements & Journey 2026 Updates ($5k/yr revenue; 5k sessions)',
    url: 'https://www.outrank.so/blog/mediavine-requirements'
  },
  {
    id: 13,
    category: 'Requirements',
    label: 'Ezoic 2026 Review (250k monthly users Feb 2026 update, $20 min, Net bonuses)',
    url: 'https://www.outrank.so/blog/ezoic-reviews'
  },
  {
    id: 14,
    category: 'Requirements',
    label: 'Adsterra Publisher Dashboard & Setup Guide (No traffic min, $5 Paxum payout)',
    url: 'https://adsterra.com/blog/set-up-publishers-dashboard/'
  },
  {
    id: 15,
    category: 'Requirements',
    label: 'Monetag Publisher Guide ($5 biweekly payout, claimed 90%+ rev share)',
    url: 'https://monetag.com/blog/adsterra-alternatives/'
  },
  {
    id: 16,
    category: 'Requirements',
    label: 'HilltopAds Publisher Guide (No traffic min, $20 weekly Net 7)',
    url: 'https://hilltopads.com/blog/best-popunder-ad-network-for-publishers-how-to-monetize-traffic-effectively/'
  },
  {
    id: 17,
    category: 'Requirements',
    label: 'RevContent Publisher Application ($100 ACH/PayPal, $1,000 wire, W-9/W-8BEN)',
    url: 'https://www.revcontent.com/revcontent-publisher-application'
  },
  {
    id: 18,
    category: 'Requirements',
    label: 'Carbon Ads vs EthicalAds (Developer niche, privacy-first contextual)',
    url: 'https://www.carbonads.net/compare/carbon-ads-vs-ethicalads'
  },
  {
    id: 19,
    category: 'Requirements',
    label: 'MGID Referral & Publisher Terms ($50 Tipalti / $100 PayPal, 3k daily visitors)',
    url: 'https://ref.mgid.com/'
  },
  {
    id: 20,
    category: 'Profits (Q3 2026)',
    label: 'Alphabet Q3 2026 SEC Earnings Release ($127.6B rev, 31.8% op. margin, $26.2B net income)',
    url: 'https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm'
  },
  {
    id: 21,
    category: 'Profits (Q3 2026)',
    label: 'Amazon Q3 2026 SEC Earnings Release ($201.9B sales, $28.1B op. income / 13.9%, $20.7B net income)',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm'
  },
  {
    id: 22,
    category: 'Profits (Q3 2026)',
    label: 'Meta Q3 2026 Analysis ($64.6B rev, $13B op. income / 20%, $9.86B net income, AI capex)',
    url: 'https://www.indmoney.com/blog/us-stocks/meta-stock-q3-earnings-analysis'
  },
  {
    id: 23,
    category: 'Profits (Q3 2026)',
    label: 'The Trade Desk Q3 2026 8-K ($735.97M rev, $38.05M GAAP net income, 36% Adj. EBITDA margin)',
    url: 'https://investors.thetradedesk.com/financials/quarterly-results/default.aspx'
  },
  {
    id: 24,
    category: 'Profits (Q3 2026)',
    label: 'PubMatic Q3 2026 SEC Release ($79.6M rev, $5.5M GAAP net income, $25.96M Adj. EBITDA)',
    url: 'https://www.sec.gov/Archives/edgar/data/1422930/000142293026000036/q326pressrelease.htm'
  },
  {
    id: 25,
    category: 'Profits (Q3 2026)',
    label: 'Teads Holding Co. Q3 2026 10-Q ($235.1M rev, -$325.5M net loss, guidance suspended)',
    url: 'https://www.stocktitan.net/sec-filings/TEAD/10-q-teads-holding-co-quarterly-earnings-report-19bf683e4af6.html'
  },
  {
    id: 26,
    category: 'India & FX (2027)',
    label: 'XE USD to INR Exchange Rate Chart (Jan 1, 2027 close: ₹93.53 per $1 USD)',
    url: 'https://www.xe.com/currencycharts/?from=USD&to=INR'
  },
  {
    id: 27,
    category: 'India & FX (2027)',
    label: 'AdSense Earnings India 2026–2027 (typical ₹50–₹250 RPM; finance/tech up to ₹830)',
    url: 'https://urbanmediaofficial.com/blog/how-much-does-google-adsense-pay-per-1000-views-in-2026/'
  }
];
