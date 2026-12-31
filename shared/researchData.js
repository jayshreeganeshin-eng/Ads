export const REPORT_METADATA = {
  title: 'AI Slop, Verified Industry Facts, and How Advertising Companies Work',
  edition: 'December 2026 Edition',
  lastUpdated: '2026-12-31',
  totalSources: 28,
  totalGlossaryTerms: 28,
  totalPlatforms: 15,
  totalCountries: 26
};

export const RESEARCH_KEY_HIGHLIGHTS = [
  {
    value: '1.3%–2.4%',
    label: 'Open-web programmatic spend on AI slop',
    source: 'TAG / ANA / Fiducia (Jul 2026)'
  },
  {
    value: '$530M–$979M',
    label: 'Est. annual U.S. display spend on slop sites',
    source: 'VAB estimate (Oct 2026)'
  },
  {
    value: '6,032',
    label: 'Tracked global AI content farms',
    source: 'NewsGuard (Dec 10, 2026)'
  },
  {
    value: '62.3%',
    label: 'Global spend share: Meta, Google & Amazon',
    source: 'eMarketer forecast (Apr 2026)'
  },
  {
    value: '47.1%',
    label: 'Working media reaching publishers',
    source: 'ANA Q3 2025 Benchmark'
  },
  {
    value: '37 pts',
    label: 'Executive vs. youth AI ad perception gap',
    source: 'IAB “The AI Gap Widens” (2026)'
  }
];

export const AI_SLOP_PARAGRAPHS = [
  {
    id: 'definition',
    heading: 'What AI Slop Means in Advertising',
    text: 'The word “slop” moved from slang into mainstream reference in December 2025 when both Merriam-Webster and the American Dialect Society selected it as their 2025 Word of the Year. Merriam-Webster defined AI slop as “digital content of low quality that is produced usually in quantity by means of artificial intelligence,” capturing public frustration with synthetic articles, images, and videos engineered primarily to harvest clicks, views, or ad impressions rather than inform or entertain real readers.'
  },
  {
    id: 'definition-2',
    heading: null,
    text: 'Within the advertising industry, buyers and verification vendors draw an explicit line between using AI as a production tool and producing AI slop. In the July 2026 benchmark analysis published by the Trustworthy Accountability Group (TAG), the Association of National Advertisers (ANA), and Fiducia, participating quality vendors converged on defining AI slop as low-value, mass-produced content created primarily by AI for monetization with little or no human input, originality, or audience value—while explicitly excluding automated sports box scores, earnings recaps, human-edited reporting supported by AI research, transparent AI aggregators, and design tools. No vendor treated “AI-generated” alone as synonymous with “slop.”'
  },
  {
    id: 'definition-3',
    heading: null,
    text: 'In practice, AI slop appears on both sides of the advertising transaction. On the supply (publisher) side, it takes the form of templated websites and social channels stuffed with synthetic recipes, travel guides, parenting advice, personal-finance posts, and fabricated news articles designed to capture cheap traffic and collect programmatic payouts. On the demand (advertiser) side, it appears as generic synthetic ad copy, uncanny stock-like video spots, and algorithmically generated creative variations pushed out at high volume with minimal human direction or brand stewardship.'
  },
  {
    id: 'benchmark',
    heading: 'TAG / ANA / Fiducia Q1 2026 Benchmark: Why Slop Fools Ad Tools',
    text: 'On July 28, 2026, TAG, the ANA, and Fiducia released the first statistically rigorous sizing of AI slop inside programmatic media as part of the Q1 2026 ANA Programmatic Transparency Benchmark. Combining DeepSee domain-level classification ($33.97M matched open-web spend) with Mobian rendered page-level evaluation (233 million URLs, 4.45 billion impressions, $14.84M measured spend, and more than 30,000 human-verified page flags), researchers found that AI slop accounted for 1.3% to 2.4% of measured open-web programmatic spend—on par with the 1.1% share attributed to traditional Made-for-Advertising (MFA) sites in the same dataset—with individual advertiser exposure ranging from 0.11% to 13.84%.'
  },
  {
    id: 'benchmark-2',
    heading: null,
    text: 'Crucially, AI slop websites routinely fooled standard ad-verification tools. Engineered to place clean ad slots above the fold for crawlers, they posted an invalid traffic (IVT) rate of just 0.05% versus 0.32% for clean publisher inventory, achieved 77.2% viewability versus 74.9% for clean supply, and earned “premium” grades more than 70% of the time—commanding a higher TrueCPM of $7.08 compared with $6.15 on clean inventory. Structurally, 30.0% of AI slop domains were templated clone sites (25× the 1.2% clean rate), roughly 1 in 27 impressions (3.7%) on unknown long-tail domains was slop, smaller and native-format exchanges hit 4% to 8%, and 88% overlapped with MFA while 12% slipped past MFA filters entirely.'
  },
  {
    id: 'benchmark-3',
    heading: null,
    text: 'Applying the ANA’s 1.3%–2.4% open-web share to eMarketer’s $40.78 billion forecast for 2025 U.S. programmatic display spend, the Video Advertising Bureau (VAB) estimated in October 2026 that $530.1 million to $978.7 million in annual U.S. programmatic display budgets lands on AI slop websites. Across 11,552 identified AI slop domains, topics followed classic content-farm playbooks: parenting, travel, recipes, hairstyles, personal finance, and how-to guides.'
  },
  {
    id: 'investigations',
    heading: 'Investigations: NewsGuard, DecryptAds & DoubleVerify',
    text: 'On December 10, 2026, NewsGuard reported tracking 6,032 AI content farms globally. Analyzing Adbeat spend estimates for the 42 tracked AI content farms with measurable spend between March 1 and September 17, 2026, NewsGuard found 439 companies—including 141 major U.S. brands—spent $3.02 million placing programmatic ads on those sites. Just five advertisers represented 22% ($671,000) of the sample: Disney ($278,000 across 13 sites), Google ($239,000), Yahoo ($60,000), Norton ($50,000), and Canva ($43,000). One sampled site, DailyGalaxy.com, collected $134,000 from those five brands while distorting a September 2024 NASA study to claim Tuvalu would be “wiped off the world map by 2050” (the underlying study warned of regular flooding in half of Tuvalu’s capital, Funafuti). Google and Yahoo both operate ad networks with policies banning MFA/low-quality sites, yet their own ads appeared anyway through automated placements.'
  },
  {
    id: 'investigations-2',
    heading: null,
    text: 'Independent forensics uncovered fake human personas and cybersecurity risks alongside ad waste. In March 2026, DoubleVerify’s AutoBait investigation exposed over 200 MFA domains powered by generated slideshows. In October 2026, threat research firm DecryptAds traced roughly 400 AI recipe sites with AI-generated, face-swapped, or stock-photo “chef” profiles, fingerprinted to 2,116 related ad-funded domains running ads for Adobe, HBO Max, Siemens, Subaru, Capital One, and Pepsi. Just two sales houses managed ads.txt for roughly 96% of those sites (HBAgency: 1,631 / 77.1%; Ezoic: 407 / 19.2%), with partner lists spanning Russia, China, Cyprus, Turkey, and the UAE—and researchers detected a ClickFix malware lure injected via a third-party domain (senterprise2026[.]com) on one recipe site (dailytastekitchen[.]com).'
  },
  {
    id: 'auctions',
    heading: 'Why Programmatic Auctions & Automated Tools Breed AI Slop',
    text: 'AI slop thrives because open-web economics reward cheap scale and proxy metrics over reader satisfaction. Automated scripts register domains, spin up identical templates, generate hundreds of AI articles and images, insert sticky above-the-fold ad slots, and plug into open exchanges within hours. As TAG CEO Mike Zaneis noted in July 2026, operators watch vendor detection closely enough to rotate domains or tweak templates as soon as they are flagged. On social platforms, one verification vendor cited in the TAG/ANA/Fiducia release estimated 25% to 40% of social video inventory is misaligned, with AI slop forming a growing share.'
  },
  {
    id: 'auctions-2',
    heading: null,
    text: 'On the buying side, walled gardens increasingly steer brands toward black-box automation: Meta’s Advantage+ surpassed a $75 billion annual revenue run rate in Q2 2026 with nearly 10 million advertisers using at least one generative AI creative tool in Q3 2026 (up from 8M+ in Q1), while Google pushes Performance Max and AI Max. Critics warn this breeds “average-vertising”—feeding algorithms 15–20 statistical variations per ad set instead of distinct strategic concepts. Meanwhile, Imperva (2025) reports 51% of all web traffic is automated; bots now submit fake lead forms and fire conversion pixels, poisoning Smart Bidding signals. (Citation audit: the viral “$172B by 2028” ad-fraud stat does not appear on Juniper Research’s website, whose newest public forecast remains $68B for 2022.)'
  },
  {
    id: 'trust',
    heading: 'Consumer Trust, Fatigue & Real-World Backlash',
    text: 'Marketers are adopting generative AI rapidly—the IAB’s 2026 Video Ad Spend report projected roughly 40% of video ad creative would use generative AI in 2026 (up from ~30% in 2025), with 86% of video buyers already using or planning to use it—yet consumer surveys document rising skepticism toward visibly synthetic ads. A June 2026 Harris Poll with the 4As and Infillion found 78% of consumers say AI makes ads feel less authentic, 73% trust suspected AI-made ads less, 63% are less likely to buy from brands using AI ads, 65% want brands to stop talking about AI in marketing, and 54% report fatigue from hearing about it.'
  },
  {
    id: 'trust-2',
    heading: null,
    text: 'In the IAB’s 2026 “The AI Gap Widens” study (505 Gen Z/millennial consumers and 104 ad executives), 82% of executives believed younger consumers felt positive about AI-generated ads, yet only 45% actually did—a 37-point perception gap, widened from 32 points a year prior—with 39% of Gen Z explicitly negative, nearly double the 20% negative share among millennials. Gartner’s March 2026 survey (n=1,539 U.S. consumers) found 50% prefer brands without GenAI in consumer-facing content and 68% frequently wonder if content is real. Net Conversion (2026, n=1,500) logged 54% lower trust when ads look visibly AI-made, while Raptive (2025, n=3,000) found audiences penalize work they merely believe was AI-made—echoing backlash to Coca-Cola’s 2024/2025 AI holiday spots, Toys “R” Us’s 2024 Sora film, and McDonald’s AI creatives.'
  },
  {
    id: 'regulations',
    heading: 'Laws, Regulations & Platform Policies (2026)',
    text: 'Enforcement hardened globally in 2026. Article 50 of the EU AI Act (Regulation (EU) 2024/1689) took effect August 2, 2026, requiring deployers of realistic AI-generated images, video, and audio to disclose them visibly or audibly by first exposure (hidden metadata alone is insufficient), with maximum penalties up to €15 million or 3% of global annual turnover. New York began requiring conspicuous labels on ads featuring AI-generated human performers on June 9, 2026, while the U.S. FTC enforces existing truth-in-advertising and Endorsement Guides banning fake testimonials from nonexistent people. In India, MeitY notified IT Amendment Rules addressing synthetically generated information (SGI) on February 10, 2026, and ASCI’s Guidelines for Responsible Labelling of Synthetically Generated Content in Advertising (released September 29, 2026) took effect December 29, 2026 under a risk-based misleadingness standard.'
  },
  {
    id: 'regulations-2',
    heading: null,
    text: 'Major ad platforms and search engines shipped matching rules and provenance tools in parallel. In July 2026, Google Ads launched AI content label settings across Google Ads, DV360, CM360, Merchant Center, and Ads Editor (exempting disclosure overlays from watermark bans and warning of auto-labeling for Google AI assets). On October 7, 2026, Google opened SynthID Detector to the public, while Meta and TikTok inspect C2PA metadata (TikTok may reject unlabeled AI ads; Meta runs automated detection on political ads from June 2026). Google Search expanded its March 2024 “scaled content abuse” rules in October 2026 to classify fabricated author profiles and fake headshots as deception, and IAS launched its Low-Quality GenAI Avoidance pre-bid beta in April 2026.'
  }
];

export const SLOP_VS_CLEAN_METRICS = [
  {
    metric: 'Invalid Traffic (IVT)',
    slopVal: 0.05,
    cleanVal: 0.32,
    unit: '%',
    maxScale: 0.4,
    takeaway: 'Lower measured bot rate makes slop look “cleaner” to legacy checks'
  },
  {
    metric: 'Measured Viewability',
    slopVal: 77.2,
    cleanVal: 74.9,
    unit: '%',
    maxScale: 100,
    takeaway: 'Dense sticky slots above the fold push viewability above clean sites'
  },
  {
    metric: 'TrueCPM Price Paid',
    slopVal: 7.08,
    cleanVal: 6.15,
    unit: '$',
    maxScale: 8.5,
    takeaway: 'Graded “premium” >70% of the time, slop commanded a +15.1% TrueCPM'
  },
  {
    metric: 'Templated Clone Domains',
    slopVal: 30.0,
    cleanVal: 1.2,
    unit: '%',
    maxScale: 35,
    takeaway: '25× higher template cloning rate than clean editorial publishers'
  }
];

export const GLOBAL_AD_SHARE_2026 = [
  { name: 'Meta', share: 26.8, revenue: '$243.46B', q3Gross: '$63.06B (+25.9% YoY)', color: '#0f5132' },
  { name: 'Google', share: 26.4, revenue: '$239.54B', q3Gross: '$82.01B (+10.6% YoY)', color: '#2b6cb0' },
  { name: 'Amazon', share: 9.0, revenue: '9.0% share', q3Gross: '$19.64B (+10.9% YoY)', color: '#9f5a13' },
  { name: 'Rest of Global Market', share: 37.8, revenue: 'Open web, TikTok, etc.', q3Gross: 'eMarketer 2026 base', color: '#9a9589' }
];

export const SUPPLY_CHAIN_FLOW = [
  {
    label: 'ANA Q3 2025 Benchmark — Working Media',
    publisherPct: 47.1,
    feesPct: 52.9,
    note: 'Share of an advertiser’s dollar reaching publishers (up 11 pts vs. 2023). TrueAdSpend reached 39%; PMPs carried 81.6% of spend.'
  },
  {
    label: 'Adalytics Observed Long-Tail Case (Extreme)',
    publisherPct: 4.0,
    feesPct: 96.0,
    note: 'Documented automotive DSP bid of $8.04 where the publisher received just $0.29 (4%) before rebates or bid shading.'
  }
];

export const CONSUMER_TRUST_METRICS = [
  { label: 'Feel AI makes ads less authentic', pct: 78, source: 'Harris Poll / 4As / Infillion (Jun 2026)', tone: 'danger' },
  { label: 'Less likely to trust suspected AI ads', pct: 73, source: 'Harris Poll / 4As / Infillion (Jun 2026)', tone: 'danger' },
  { label: 'Frequently wonder if online content is real', pct: 68, source: 'Gartner (Mar 2026, n=1,539)', tone: 'ochre' },
  { label: 'Want brands to stop hyping AI in ads', pct: 65, source: 'Harris Poll / 4As / Infillion (Jun 2026)', tone: 'ochre' },
  { label: 'Less likely to buy from AI-ad brands', pct: 63, source: 'Harris Poll / 4As / Infillion (Jun 2026)', tone: 'danger' },
  { label: 'Execs expecting positive youth reaction', pct: 82, source: 'IAB “AI Gap Widens” (2026, n=104 execs)', tone: 'slate' },
  { label: 'Gen Z / Millennials actually positive', pct: 45, source: 'IAB “AI Gap Widens” (2026, n=505 youth)', tone: 'emerald' }
];

export const REGULATION_TIMELINE_2026 = [
  { date: 'Feb 10, 2026', region: 'India', title: 'MeitY IT Amendment Rules', detail: 'Notified rules governing synthetically generated information (SGI) and deepfakes on digital platforms.' },
  { date: 'Mar 2026', region: 'Industry', title: 'DoubleVerify AutoBait Report', detail: 'Exposed 200+ MFA domains built on auto-generated slideshow arbitrage.' },
  { date: 'Apr 2026', region: 'Verification', title: 'IAS GenAI Avoidance Beta', detail: 'Introduced pre-bid filtering aimed at low-quality generated inventory.' },
  { date: 'Jun 9, 2026', region: 'New York, US', title: 'Synthetic Performer Ad Law', detail: 'Required conspicuous disclosure labels on ads featuring AI-generated human performers.' },
  { date: 'Jul 9, 2026', region: 'Global Platform', title: 'Google Ads AI Label Controls', detail: 'Rolled out disclosure settings across Google Ads, DV360, CM360, Merchant Center & Ads Editor.' },
  { date: 'Jul 28, 2026', region: 'Industry', title: 'TAG / ANA / Fiducia Benchmark', detail: 'First rigorous open-web AI slop sizing: 1.3%–2.4% of measured programmatic spend.' },
  { date: 'Aug 2, 2026', region: 'European Union', title: 'EU AI Act Article 50 Effective', detail: 'Mandatory human-facing disclosure of realistic deepfakes; fines up to €15M or 3% turnover.' },
  { date: 'Sep 29, 2026', region: 'India', title: 'ASCI Guidelines Released', detail: 'Risk-based responsible labeling rules for synthetic content in advertising published.' },
  { date: 'Oct 7, 2026', region: 'Global Platform', title: 'SynthID Detector Public Launch', detail: 'Opened watermark checking to the public alongside Google Search fake-author updates.' },
  { date: 'Dec 10, 2026', region: 'Investigation', title: 'NewsGuard 6,032 Farms Report', detail: 'Documented $3.02M from 439 firms (141 US brands) landing on 42 sampled AI content farms.' },
  { date: 'Dec 29, 2026', region: 'India', title: 'ASCI Guidelines Take Effect', detail: 'Three-month transition window ended; responsible synthetic-ad labeling now active.' }
];

export const AI_SLOP_BENCHMARK_ROWS = [
  { source: 'TAG / ANA / Fiducia (Q1 2026)', date: 'Jul 2026', tag: 'Sizing', metric: '1.3%–2.4% of measured open-web programmatic spend went to AI slop (0.11%–13.84% by advertiser)' },
  { source: 'TAG / ANA / Fiducia (Q1 2026)', date: 'Jul 2026', tag: 'Metrics', metric: '0.05% IVT vs 0.32% clean · 77.2% viewability vs 74.9% clean · >70% “premium” · $7.08 vs $6.15 TrueCPM' },
  { source: 'TAG / ANA / Fiducia (Q1 2026)', date: 'Jul 2026', tag: 'Overlap', metric: '88% MFA overlap (12% escapes MFA filters) · 30.0% templated clone rate (25× clean 1.2%) · 11,552 slop domains' },
  { source: 'VAB US Display Estimate', date: 'Oct 2026', tag: 'Sizing', metric: '$530.1M–$978.7M/yr estimated U.S. programmatic display spend landing on AI slop websites' },
  { source: 'NewsGuard / Adbeat', date: 'Dec 2026', tag: 'Investigation', metric: '6,032 farms tracked · $3.02M spent by 439 firms (141 US brands) on 42 sampled sites in ~6.5 months' },
  { source: 'DecryptAds Investigation', date: 'Oct 2026', tag: 'Investigation', metric: '~400 fake-chef recipe sites tied to 2,116 domains · ~96% ads.txt via two sales houses (HBAgency 77.1%, Ezoic 19.2%)' },
  { source: 'ANA Q3 2025 Benchmark', date: 'Nov 2025', tag: 'Transparency', metric: '47.1% working media · 39% TrueAdSpend · 81.6% PMP share · $13.6B reclaimed · 0.39% MFA (CTV-incl.) · CTV unmeasured 28%→9.2%' },
  { source: 'ANA Q2 2025 Benchmark', date: 'Aug 2025', tag: 'Waste', metric: '$26.8B estimated wasted/inefficient programmatic spend (up from $20B in 2023)' },
  { source: 'eMarketer Global Forecast', date: 'Apr 2026', tag: 'Market', metric: 'Meta $243.46B (26.8%), Google $239.54B, Amazon 9.0% share — combined 62.3% of global digital ad spend' },
  { source: 'Q3 2026 Earnings (Gross)', date: 'Q3 2026', tag: 'Market', metric: 'Google $82.01B (+10.6% YoY), Meta $63.06B (+25.9% YoY), Amazon $19.64B (+10.9% YoY) quarterly ad revenue' }
];

export const HOW_ADS_WORK_PARAGRAPHS = [
  'Advertising companies sit across several layers connecting brands with audiences. Where ads appear splits into two worlds: walled gardens and the open web. Walled gardens—Meta, Google, Amazon, TikTok, and LinkedIn—control their own user relationships, inventory, and buying interface. In eMarketer’s April 2026 forecast (net digital ad revenue, excluding traffic-acquisition costs), Meta was projected to overtake Google globally for the first time at $243.46 billion (26.8% share) versus Google’s $239.54 billion, with Amazon reaching 9.0% (up from 8.0% in 2024)—a combined 62.3% of global digital spend. Separate IAB/PwC figures put 2025 U.S. digital ad revenue at $294.6 billion (+13.9% YoY). On a Q3 2026 quarterly gross-revenue basis, Google reported $82.01B (+10.6% YoY), Meta $63.06B (+25.9% YoY), and Amazon $19.64B (+10.9% YoY).',
  'At the strategy and production layer, advertising agencies earn money via monthly retainers, fixed project fees, hourly rates, percentage-of-spend commissions (historically modeled on a 15% benchmark), performance pricing, or hybrid contracts. Large agency holding companies have also expanded principal media buying—purchasing bulk inventory on their own balance sheet and reselling it to clients at a margin—trading fee transparency for negotiated pricing unless contracts mandate log-level audit rights.',
  'Across the open web—independent news outlets, niche communities, blogs, apps, podcasts, and Connected TV—ads are transacted in milliseconds via real-time bidding (RTB) or curated Private Marketplaces (PMPs), which accounted for 81.6% of benchmarked spend in the ANA’s Q3 2025 report. Buyers price inventory via CPM (cost per thousand impressions), CPC (cost per click), CPA/CPL (cost per acquisition or lead), or ROAS targets, while DSPs, data brokers, verification vendors, exchanges, and SSPs each deduct fees known as the ad-tech tax.',
  'Benchmark series show why denominators matter when judging ad waste. In Q2 2025, the ANA estimated $26.8 billion in wasted or inefficient programmatic spend (up from $20B in 2023). By Q3 2025, marketers reclaimed $13.6 billion in working media value, raised working media share to 47.1% (TrueAdSpend: 39%), cut non-measurable CTV impressions from 28% to 9.2%, and pushed MFA down to 0.39% across CTV-inclusive spend—whereas long-tail open-web audits (1.1% MFA, 1.3%–2.4% AI slop) show vulnerabilities persist. In one extreme automotive DSP chain, Adalytics observed a publisher receiving just $0.29 (4%) of an $8.04 bid.'
];

export const FIGHT_SLOP_PARAGRAPHS = [
  {
    role: 'For Advertisers & Media Buyers',
    text: 'Move beyond legacy proxy checks like basic viewability, low IVT, and headline CPM. Ask verification vendors directly whether their models separate genuine editorial journalism from templated AI slop, audit spend passing through smaller and native-format exchanges (where slop spikes to 4%–8%), and apply rendered page-level inspection plus dynamic domain suppression lists on unknown long-tail inventory.'
  },
  {
    role: 'For Publishers & Supply Paths',
    text: 'Tighten supply paths with direct publisher contracts, vetted Private Marketplaces (PMPs), and active Supply Path Optimization (SPO). Audit ads.txt, app-ads.txt, and sellers.json files to spot unvetted sales houses or high-risk reseller chains. Reputable publishers stand out through visible human authorship, transparent AI-assistance disclosures, and independent audits such as AAM Ethical AI Certification.'
  },
  {
    role: 'For Creative & Compliance Teams',
    text: 'Keep humans accountable for concepting, product accuracy, copy review, and brand voice—using AI for research, resizing, or prototyping rather than shipping visibly synthetic flagship ads. Maintain a pre-launch checklist covering realistic AI faces, voices, or testimonials, align disclosures with EU AI Act, New York, FTC, ASCI, and platform policies, and preserve C2PA provenance metadata and watermarks.'
  }
];

export const COMPLIANCE_CHECKLIST = [
  { id: 'human-edit', group: 'Creative', label: 'Human editorial sign-off completed for factual claims, product visuals, and brand voice' },
  { id: 'synthetic-face', group: 'Disclosure', label: 'Checked for realistic AI-generated human faces, voices, or deepfakes (EU AI Act Art. 50 / NY law)' },
  { id: 'no-fake-testimonial', group: 'Legal', label: 'Confirmed zero fabricated testimonials or reviews from nonexistent people (FTC Endorsement Guides)' },
  { id: 'asci-india', group: 'India', label: 'Verified ASCI risk-based synthetic labeling & MeitY SGI compliance (effective Dec 29, 2026)' },
  { id: 'platform-labels', group: 'Platform', label: 'Configured Google Ads / Meta / TikTok AI label settings without stripping C2PA or SynthID metadata' },
  { id: 'spo-audit', group: 'Supply Chain', label: 'Audited ads.txt, sellers.json, and small/native exchange placements to block AI clone farms' }
];

export const RTB_STEPS = [
  {
    step: 'STEP 01',
    timing: 'Pre-auction',
    party: 'Advertiser / DSP',
    title: 'Advertiser & Campaign Goal',
    summary: 'A brand sets its budget, audience criteria, creative assets, pricing model (CPM/CPC/CPA), frequency caps, and brand-safety exclusion lists inside a DSP or walled garden.'
  },
  {
    step: 'STEP 02',
    timing: '~5–15 ms',
    party: 'Publisher / SSP',
    title: 'Publisher Slot & SSP Request',
    summary: 'When a reader opens a page, the publisher’s ad server and supply-side platform (SSP) detect available ad units, apply price floors, and emit an OpenRTB bid request.'
  },
  {
    step: 'STEP 03',
    timing: '~10–20 ms',
    party: 'Ad Exchange',
    title: 'Ad Exchange Fan-Out',
    summary: 'An exchange (such as Google AdX, Magnite, or PubMatic) broadcasts the request to eligible DSPs while attaching ads.txt and sellers.json supply-chain authorization signals.'
  },
  {
    step: 'STEP 04',
    timing: '~30–60 ms',
    party: 'Competing DSPs',
    title: 'DSP Valuation & Bidding',
    summary: 'Each DSP scores viewability history, contextual relevance, rendered-page safety, frequency caps, and conversion odds, then returns a CPM bid inside a 50–100 ms window.'
  },
  {
    step: 'STEP 05',
    timing: '~10–20 ms',
    party: 'Ad Server',
    title: 'Auction Clear & Creative Render',
    summary: 'The highest valid bid clears the first-price auction (often adjusted via bid shading), sends creative markup to the browser, and renders inside the reserved slot.'
  },
  {
    step: 'STEP 06',
    timing: 'Post-bid',
    party: 'Verification & Billing',
    title: 'IVT Filtering, Verification & Payout',
    summary: 'Post-bid monitors check viewability, invalid traffic, and domain suitability; intermediaries deduct take rates and the publisher receives its net working-media payout.'
  }
];

export const AD_GLOSSARY = [
  { term: 'AI Slop', category: 'Quality', def: 'Low-value, mass-produced synthetic content created primarily by AI for monetization with little human input, originality, or audience value.' },
  { term: 'Ad Exchange', category: 'Ecosystem', def: 'Digital marketplace where publishers’ available ad slots are auctioned in real time to competing demand platforms (e.g., Google AdX).' },
  { term: 'ads.txt', category: 'Trust', def: 'Public file hosted on a publisher domain listing authorized sellers permitted to monetize its inventory.' },
  { term: 'Bid Shading', category: 'Auction', def: 'Algorithm used in first-price auctions to lower an advertiser’s bid toward the estimated minimum winning price.' },
  { term: 'C2PA', category: 'Regulation', def: 'Coalition for Content Provenance and Authenticity metadata standard certifying media origin and AI edits.' },
  { term: 'CPA / CPL', category: 'Pricing', def: 'Cost Per Acquisition or Lead — payout triggered by a verified purchase, install, or qualified form submission.' },
  { term: 'CPC', category: 'Pricing', def: 'Cost Per Click — advertiser pays only when a visitor clicks the creative.' },
  { term: 'CPM', category: 'Pricing', def: 'Cost Per Mille — amount paid per 1,000 ad impressions delivered.' },
  { term: 'CTR', category: 'Metrics', def: 'Click-Through Rate — clicks divided by impressions, expressed as a percentage.' },
  { term: 'Direct Deals / PMP', category: 'Auction', def: 'Invitation-only Private Marketplaces and guaranteed contracts offering tighter quality control than open auctions.' },
  { term: 'DSP', category: 'Ecosystem', def: 'Demand-Side Platform used by advertisers and agencies to automate bidding across exchanges (e.g., The Trade Desk, DV360).' },
  { term: 'eCPM', category: 'Pricing', def: 'Effective CPM — total earnings divided by impressions in thousands for cross-format comparison.' },
  { term: 'Fill Rate', category: 'Metrics', def: 'Percentage of ad requests successfully filled with a paid creative.' },
  { term: 'Header Bidding', category: 'Auction', def: 'Pre-auction technique inviting multiple SSPs to bid simultaneously before the primary ad server picks a winner.' },
  { term: 'IVT', category: 'Quality', def: 'Invalid Traffic — bots, crawlers, click farms, and automated scripts excluded from valid ad billing.' },
  { term: 'MFA', category: 'Quality', def: 'Made-for-Advertising sites designed primarily to maximize ad impressions per visit via dense layouts and clickbait arbitrage.' },
  { term: 'Page RPM', category: 'Metrics', def: 'Estimated publisher revenue earned per 1,000 pageviews across all ads rendered on the page.' },
  { term: 'Price Floor', category: 'Auction', def: 'Minimum CPM threshold a publisher accepts before allowing lower bids to clear.' },
  { term: 'Principal Media', category: 'Ecosystem', def: 'Agency model buying ad inventory wholesale on its own balance sheet and reselling it to clients at a margin.' },
  { term: 'ROAS', category: 'Metrics', def: 'Return on Ad Spend — gross revenue generated divided by advertising cost.' },
  { term: 'RTB', category: 'Auction', def: 'Real-Time Bidding — automated millisecond-scale auctions pricing individual impressions as a page loads.' },
  { term: 'sellers.json', category: 'Trust', def: 'Vendor-hosted manifest exposing who pays whom and verifying direct vs. reseller roles across ad tech.' },
  { term: 'Session RPM', category: 'Metrics', def: 'Revenue earned per 1,000 full user visits (sessions), capturing multi-page engagement depth.' },
  { term: 'SPO', category: 'Auction', def: 'Supply Path Optimization — cutting redundant intermediaries and resellers to maximize working media.' },
  { term: 'SSP', category: 'Ecosystem', def: 'Supply-Side Platform used by publishers to package, floor-price, and expose empty ad slots to buyers.' },
  { term: 'SynthID', category: 'Regulation', def: 'Google DeepMind watermarking and public detection tool (opened Oct 2026) for supported AI-generated media.' },
  { term: 'TrueAdSpend / TrueCPM', category: 'Metrics', def: 'ANA efficiency benchmarks adjusting raw spend and CPM for fees, fraud, MFA, and non-viewable impressions.' },
  { term: 'Walled Garden', category: 'Ecosystem', def: 'Closed ad ecosystem (Meta, Google, Amazon, TikTok) controlling its own data, inventory, buying UI, and measurement.' }
];

export const PLATFORMS = [
  { name: 'Google AdSense', type: 'Display / Managed', minTraffic: 'No strict minimum', revShare: '~68% content / 80% net', approval: 'Easy–Moderate', pros: 'Fast setup, strong global fill, native/auto formats.', tradeoffs: 'Lower RPM than header-bidding managers; strict policy bans.' },
  { name: 'Mediavine', type: 'Display / Managed', minTraffic: '50,000 sessions/mo (Journey lower)', revShare: '75%–90%', approval: 'Strict (Tier 1 heavy)', pros: 'Top Tier 1 RPMs, lightweight script, strong support.', tradeoffs: 'Requires high-quality US/CA/UK/AU original traffic.' },
  { name: 'Raptive', type: 'Display / Managed', minTraffic: '100,000 pageviews/mo', revShare: '75%+', approval: 'Strict', pros: 'Premium lifestyle/editorial CPMs and dedicated ad ops.', tradeoffs: 'High traffic gate; mostly English Tier 1 sites.' },
  { name: 'Ezoic', type: 'Display / Managed', minTraffic: 'Flexible tiers', revShare: 'Varies / plan-based', approval: 'Moderate', pros: 'AI layout testing, accessible for growing publishers.', tradeoffs: 'Careful Core Web Vitals tuning and ads.txt auditing required.' },
  { name: 'Playwire', type: 'Display / Managed', minTraffic: '500K+ PVs typical', revShare: 'Negotiated', approval: 'Selective', pros: 'Strong gaming, entertainment, and video header bidding.', tradeoffs: 'Minimum scale required; managed onboarding.' },
  { name: 'Google Ad Manager (AdX)', type: 'Enterprise / SSP', minTraffic: 'Large / MCM partner', revShare: '80%–90% via MCM', approval: 'Strict', pros: 'Direct deals, PMPs, full yield stack control.', tradeoffs: 'Complex ad ops setup; usually requires an ops team.' },
  { name: 'PubMatic', type: 'Enterprise / SSP', minTraffic: 'Enterprise / wrapper', revShare: 'Contractual', approval: 'Strict', pros: 'Strong CTV, omnichannel, and SPO transparency.', tradeoffs: 'Not self-serve for small standalone sites.' },
  { name: 'Magnite', type: 'Enterprise / SSP', minTraffic: 'Enterprise', revShare: 'Contractual', approval: 'Strict', pros: 'Largest independent sell-side CTV & display scale.', tradeoffs: 'Enterprise onboarding only.' },
  { name: 'Amazon Publisher Services', type: 'Enterprise / SSP', minTraffic: '100K+ uniques typical', revShare: '0% publisher fee on TAM/UAM', approval: 'Moderate–Strict', pros: 'Unique retail buyer demand lifts auction density.', tradeoffs: 'Works alongside GAM/Prebid rather than standalone.' },
  { name: 'Meta Audience Network', type: 'Self-Serve / Global', minTraffic: 'App-focused', revShare: 'Auction-based', approval: 'Moderate', pros: 'Deep mobile app demand and strong fill rates.', tradeoffs: 'Limited open-web browser placement scope.' },
  { name: 'PropellerAds / Monetag', type: 'Self-Serve / Global', minTraffic: 'None', revShare: 'Dynamic CPA/CPM', approval: 'Fast', pros: 'Accepts global Tier 2/3 traffic, smartlinks & pop formats.', tradeoffs: 'Aggressive formats can hurt UX if overused.' },
  { name: 'Adsterra', type: 'Self-Serve / Global', minTraffic: 'None', revShare: 'Dynamic CPM/CPA', approval: 'Fast', pros: 'Popunder, social bar, smartlink & banner coverage worldwide.', tradeoffs: 'Requires monitoring ad quality and malware filters.' },
  { name: 'Taboola', type: 'Native', minTraffic: '500K+ PVs typical', revShare: 'Negotiated', approval: 'Selective', pros: 'High-volume in-feed recommendation widgets.', tradeoffs: 'Clickbait-style creatives can clash with editorial brands.' },
  { name: 'Outbrain', type: 'Native', minTraffic: 'Enterprise / mid-size', revShare: 'Negotiated', approval: 'Selective', pros: 'Premium publisher native circulation network.', tradeoffs: 'Lower RPM on short single-page visits.' },
  { name: 'Carbon / Direct Sponsorships', type: 'Developer / Direct', minTraffic: 'Targeted niche', revShare: '70%–100% direct', approval: 'Curated', pros: 'Zero ad-tech tax on direct deals, clean privacy-friendly UX.', tradeoffs: 'Requires niche authority (dev, finance, B2B) or sales work.' }
];

export const COUNTRIES = [
  { country: 'United States', tier: 'Tier 1', displayRpm: [12, 38], cpc: '$1.80–$6.50', note: 'Largest digital ad spend globally; top Q4 retail surge.' },
  { country: 'Australia', tier: 'Tier 1', displayRpm: [9, 28], cpc: '$1.30–$4.20', note: 'High purchasing power, competitive finance & home verticals.' },
  { country: 'Canada', tier: 'Tier 1', displayRpm: [8, 25], cpc: '$1.10–$3.80', note: 'Strong English/French advertiser density mirroring US.' },
  { country: 'United Kingdom', tier: 'Tier 1', displayRpm: [8, 24], cpc: '$1.00–$3.60', note: 'Mature programmatic market with strict privacy rules.' },
  { country: 'Switzerland', tier: 'Tier 1', displayRpm: [9, 26], cpc: '$1.20–$4.00', note: 'Wealthy multilingual demand across banking & luxury.' },
  { country: 'Norway', tier: 'Tier 1', displayRpm: [8, 23], cpc: '$1.00–$3.20', note: 'High GDP per capita and digital commerce adoption.' },
  { country: 'Germany', tier: 'Tier 1', displayRpm: [6, 19], cpc: '$0.80–$2.60', note: 'Largest EU programmatic spend; strong B2B & automotive.' },
  { country: 'Netherlands', tier: 'Tier 1', displayRpm: [6, 18], cpc: '$0.75–$2.40', note: 'High English proficiency and dense SaaS demand.' },
  { country: 'Sweden', tier: 'Tier 1', displayRpm: [6, 17], cpc: '$0.70–$2.20', note: 'Strong tech/fintech CPMs and mobile-first readers.' },
  { country: 'New Zealand', tier: 'Tier 1', displayRpm: [6, 18], cpc: '$0.80–$2.50', note: 'Smaller volume but premium English-language bids.' },
  { country: 'Singapore', tier: 'Tier 1', displayRpm: [5, 16], cpc: '$0.70–$2.40', note: 'APAC finance, SaaS, and regional headquarters hub.' },
  { country: 'Japan', tier: 'Tier 1', displayRpm: [5, 15], cpc: '$0.65–$2.10', note: 'Huge mobile spend; localized Japanese copy essential.' },
  { country: 'France', tier: 'Tier 2', displayRpm: [4, 13], cpc: '$0.55–$1.80', note: 'Strong luxury, travel, and retail media growth.' },
  { country: 'United Arab Emirates', tier: 'Tier 2', displayRpm: [4, 14], cpc: '$0.60–$2.20', note: 'High real-estate, fintech, and travel ad budgets.' },
  { country: 'South Korea', tier: 'Tier 2', displayRpm: [4, 12], cpc: '$0.50–$1.70', note: 'High gaming and electronics spend; mobile dominated.' },
  { country: 'Italy', tier: 'Tier 2', displayRpm: [3.5, 11], cpc: '$0.45–$1.40', note: 'Moderate CPMs with seasonal tourism spikes.' },
  { country: 'Spain', tier: 'Tier 2', displayRpm: [3, 10], cpc: '$0.40–$1.30', note: 'Expanding e-commerce and video demand.' },
  { country: 'Poland', tier: 'Tier 2', displayRpm: [2.5, 8], cpc: '$0.30–$1.00', note: 'Fastest-growing Central European digital hub.' },
  { country: 'Brazil', tier: 'Tier 2', displayRpm: [2, 6.5], cpc: '$0.20–$0.75', note: 'Massive scale in LATAM; strong social & video fill.' },
  { country: 'Mexico', tier: 'Tier 2', displayRpm: [2, 6], cpc: '$0.18–$0.70', note: 'Cross-border US/LATAM ecommerce demand.' },
  { country: 'India', tier: 'Tier 3', displayRpm: [0.6, 3.2], cpc: '$0.05–$0.35', note: 'Massive volume; English SaaS/finance earns 3–5× general news.' },
  { country: 'Indonesia', tier: 'Tier 3', displayRpm: [0.5, 2.4], cpc: '$0.04–$0.25', note: 'Mobile-first scale; fintech & e-commerce niches lift RPM.' },
  { country: 'Philippines', tier: 'Tier 3', displayRpm: [0.6, 2.6], cpc: '$0.05–$0.28', note: 'Strong English reach; BPO & remittance niches perform best.' },
  { country: 'Nigeria', tier: 'Tier 3', displayRpm: [0.4, 2.0], cpc: '$0.03–$0.20', note: 'Rapid internet adoption; direct crypto/fintech deals beat open display.' },
  { country: 'Pakistan', tier: 'Tier 3', displayRpm: [0.35, 1.8], cpc: '$0.03–$0.18', note: 'Volume-driven traffic; global English niches lift yield.' },
  { country: 'Bangladesh', tier: 'Tier 3', displayRpm: [0.3, 1.5], cpc: '$0.02–$0.15', note: 'Best monetized via direct/CPA offers or international audiences.' }
];

// Synced 1:1 with calculator multipliers so every niche is selectable with zero drift
export const NICHES = [
  { name: 'Insurance & Legal', tier1Rpm: '$25–$65', intent: 'High commercial', mult: 2.7 },
  { name: 'Personal Finance & Investing', tier1Rpm: '$20–$55', intent: 'High commercial', mult: 2.3 },
  { name: 'B2B SaaS & Cloud Software', tier1Rpm: '$18–$48', intent: 'Enterprise buyer', mult: 2.1 },
  { name: 'Cybersecurity & VPNs', tier1Rpm: '$15–$40', intent: 'Affiliate + CPM', mult: 1.8 },
  { name: 'Home Improvement & Solar', tier1Rpm: '$14–$36', intent: 'High ticket', mult: 1.6 },
  { name: 'Real Estate & Mortgages', tier1Rpm: '$14–$34', intent: 'Local high value', mult: 1.55 },
  { name: 'Digital Marketing & Ad Tech', tier1Rpm: '$12–$30', intent: 'B2B recurring', mult: 1.35 },
  { name: 'Health & Wellness (Verified)', tier1Rpm: '$10–$26', intent: 'Strict E-E-A-T', mult: 1.25 },
  { name: 'Travel & Airlines', tier1Rpm: '$8–$22', intent: 'Seasonal surge', mult: 1.15 },
  { name: 'Food & Original Recipes', tier1Rpm: '$7–$20', intent: 'Long session depth', mult: 1.1 },
  { name: 'Consumer Tech & How-To', tier1Rpm: '$6–$18', intent: 'Global evergreen', mult: 1.0 },
  { name: 'Gaming & Entertainment', tier1Rpm: '$3–$10', intent: 'High volume / low CPC', mult: 0.55 }
];

export const FORMAT_SPECS = [
  { key: 'Full', formatId: 'full', dims: 'Interstitial / Vignette', cpm: '$4–$18', note: 'Highest viewability & CTR; cap frequency to protect UX.' },
  { key: 'Popup', formatId: 'popup', dims: 'Popunder / OnClick', cpm: '$1–$9', note: 'High global fill on Tier 2/3 traffic; intrusive on editorial brands.' },
  { key: 'Square', formatId: 'square', dims: '250×250 · 300×300', cpm: '$1.5–$8', note: 'Compact inline block suited to paragraph breaks and grids.' },
  { key: 'Rectangle', formatId: 'rectangle', dims: '300×250 · 336×280', cpm: '$2–$12', note: 'Workhorse programmatic unit with deepest buyer competition.' },
  { key: 'Banner', formatId: 'banner', dims: '728×90 · 468×60 · 320×50', cpm: '$1–$8', note: 'Classic header/sticky mobile anchor unit with steady fill.' },
  { key: 'Skyscraper', formatId: 'skyscraper', dims: '160×600 · 300×600', cpm: '$3–$14', note: 'Sticky desktop sidebar unit; strong viewability time.' },
  { key: 'Native', formatId: 'native', dims: 'In-Feed Editorial Card', cpm: '$2–$11', note: 'Blends into paragraph rhythm; label clearly as sponsored.' },
  { key: 'Video', formatId: 'video', dims: 'Pre-roll / Outstream', cpm: '$8–$28', note: 'Highest display-class CPMs; heavier page weight.' },
  { key: 'Smartlink', formatId: 'smartlink', dims: 'Dynamic Redirect', cpm: 'eCPM $1–$15+', note: 'Auto-routes each visitor by geo, OS, and device to top offer.' }
];

export const PLAYBOOK_CARDS = [
  {
    num: '01',
    title: 'Traffic & High-Earning Geography Strategy',
    body: 'Audience geography routinely shifts RPM by 10× to 25× for the exact same pageview count. Targeting high-intent English or localized Tier 1 search queries—while monetizing Tier 2/3 audiences via multi-geo smartlinks or direct CPA offers—lifts blended revenue without resorting to empty clickbait.'
  },
  {
    num: '02',
    title: 'Viewability, Layout & Core Web Vitals',
    body: 'Buyers pay higher CPMs for inventory that renders cleanly inside the viewport without jumping content (low CLS) or freezing interaction (low INP). Sticky anchor bars, lazy-loaded paragraph slots, and reserved container heights lift viewability above 70% legitimately—without stuffing walls of overlapping popups.'
  },
  {
    num: '03',
    title: 'Ad Stack, SPO & Anti-Slop Quality',
    body: 'Long-term yield beats short-term arbitrage. Maintain clean ads.txt and sellers.json files, audit sales houses carefully (DecryptAds found ~96% of 2,116 fake-chef domains routed through two managers), shift toward Private Marketplaces and direct deals, and earn buyer trust with verifiable human authorship.'
  },
  {
    num: '04',
    title: 'Stack Multiple Revenue Streams Beyond Display',
    body: 'Display CPMs fluctuate sharply by quarter (peaking in Q4, dipping in Q1). Durable publishers pair paragraph display stacks with affiliate offers, direct brand sponsorships (0% ad-tech tax), newsletters, and original research hubs that keep readers coming back organically.'
  },
  {
    num: '05',
    title: 'Bots, AI Agents & Invalid Traffic (Crucial Distinction)',
    body: 'This publication permanently welcomes legitimate search crawlers and AI agents to read and index public pages, feeds, and research. Legitimate crawling is fundamentally different from ad fraud / Invalid Traffic (IVT): never pay bots to click ads, never fire fake conversion pixels, and align human-facing disclosures with EU AI Act, New York, FTC, and India ASCI rules.'
  }
];

export const ABOUT_PARAGRAPHS = [
  {
    heading: 'What This “Ads” Website Is Built For',
    text: 'This website—ads—is an open-access advertising stack and research publication built around one clear architecture: demonstrating and running unlimited rotating paragraph ad slots across all three public pages (Ads, Ad’s Research, and About), paired with verified 2026 research on how advertising companies actually operate and how AI slop affects digital media.'
  },
  {
    heading: 'How Unlimited Cyclic Stacks (1 → 2 → 3 → 1) Work',
    text: 'The core unit is simple: one paragraph equals one ad slot. Every campaign record can store up to 15 validated outbound links across banners, rectangles, squares, skyscrapers, fullscreen interstitials, popups, native cards, video units, or smartlinks. As visitors read between paragraphs or scroll endlessly down the Ads page, slots step cyclically through the active queue (1 → 2 → 3 → 1) so every placement receives balanced exposure.'
  },
  {
    heading: 'Automatic Format Detection & Safe Slot Rendering',
    text: 'When URLs, dimensions, or pasted HTML snippets are added through the Smart Paste parser, the shared format detector automatically reads dimensions (such as 300×250, 728×90, or 160×600) and keywords to classify each link into one of nine standardized ad formats. When zero live ads are published, clean placeholders preserve rhythm and visitors can toggle an illustrative local preview stack without polluting live API feeds.'
  },
  {
    heading: 'Permanent Open Access for Search Bots & AI Agents',
    text: 'Every public page and machine-readable feed—robots.txt, sitemap.xml, llms.txt, llms-full.txt, /api/public/ads.json, /api/public/research.json, /api/public/formats.json, and /api/public/meta.json—is permanently open with no login wall, no CAPTCHA, and wildcard CORS headers so search crawlers and AI tools can verify facts, citations, and live active stacks reliably.'
  },
  {
    heading: 'Why Research Belongs Next to the Ad Stack',
    text: 'Programmatic advertising faces a credibility crunch driven by opaque intermediary fees (only 47.1% working media in ANA Q3 2025 benchmarks) and fast-spinning AI slop farms. Publishing 28 cited primary sources and interactive economics tools right beside a working cyclic ad stack gives advertisers, publishers, and readers an honest look at how modern ad tech turns pageviews into revenue.'
  }
];

export const BRAND_SYSTEM = {
  colors: [
    { name: 'Forest Emerald', hex: '#0f5132', role: 'Primary brand, active states, CTA, Slot 1' },
    { name: 'Warm Ochre', hex: '#9f5a13', role: 'Editorial accent, Slot 3, warning highlights' },
    { name: 'Warm Ivory Paper', hex: '#faf9f6', role: 'Primary reading canvas' },
    { name: 'Soft Linen', hex: '#f3f1eb', role: 'Subtle section contrast & sticky sub-nav' },
    { name: 'Rich Charcoal Ink', hex: '#141413', role: 'Display headlines & primary ink' },
    { name: 'Slate Blue', hex: '#2b6cb0', role: 'Benchmark series comparison' }
  ],
  typography: [
    { role: 'Display & Editorial Headings', family: 'Newsreader', sample: 'Unlimited rotating ad stacks' },
    { role: 'Body Copy & UI Controls', family: 'Inter', sample: 'Clean high-legibility interface text' },
    { role: 'Data, Dimensions & Slot IDs', family: 'JetBrains Mono', sample: 'SLOT #01 · 728×90 · 1 → 2 → 3 → 1' }
  ]
};

// Complete 28-source bibliography synced with AdsResearchs.md
export const SOURCES_LIST = [
  { id: 1, category: 'Benchmark', date: 'Jul 28, 2026', label: 'TAG / ANA / Fiducia — AI Slop Quantified in Digital Advertising Supply Chain for First Time (PR Newswire)', url: 'https://www.prnewswire.com/news-releases/tagana-fiducia-analysis-quantifies-level-of-ai-slop-in-digital-advertising-supply-chain-for-first-time-302836519.html' },
  { id: 2, category: 'Benchmark', date: 'Jul 28, 2026', label: 'ADWEEK — AI Slop Is Fooling Advertisers’ Verification Tools', url: 'https://www.adweek.com/media/ai-slop-is-fooling-advertisers-verification-tools/' },
  { id: 3, category: 'Benchmark', date: 'Oct 30, 2026', label: 'Palai Media / VAB — Up to $978.7M in US Programmatic Budgets Lands on AI-Slop Sites', url: 'https://palai.media/en/news/978m-us-programmatic-budgets-on-ai-slop-sites' },
  { id: 4, category: 'Investigation', date: 'Dec 10, 2026', label: 'NewsGuard — Disney, Google, and Yahoo Among 141 Top Brands Wasting Ad Dollars On AI Content Farms', url: 'https://www.newsguardtech.com/special-reports/disney-google-and-yahoo-among-141-top-brands-wasting-ad-dollars-on-ai-content-farms' },
  { id: 5, category: 'Investigation', date: 'Nov 9, 2026', label: 'PPC Land / DecryptAds — Adobe and Pepsi Ads Ran on AI Recipe Sites With Fake Chefs', url: 'https://ppc.land/adobe-and-pepsi-ads-ran-on-ai-recipe-sites-with-fake-chefs-decryptads-finds/' },
  { id: 6, category: 'Benchmark', date: 'Nov 5, 2025', label: 'ANA — Q3 2025 Programmatic Transparency Benchmark Reveals $13.6B in Efficiency Gains', url: 'https://www.ana.net/content/show/id/pr-2025-11-transparency' },
  { id: 7, category: 'Benchmark', date: 'Aug 15, 2025', label: 'Measured / ANA Q2 2025 — ANA Finds $26.8B in Programmatic Waste', url: 'https://www.measured.com/blog/ana-finds-26-8b-in-programmatic-waste-what-marketers-can-do-now/' },
  { id: 8, category: 'Investigation', date: '2025–2026', label: 'Adalytics — How Much in Fees Are Ad Tech Companies Charging Publishers?', url: 'https://adalytics.io/blog/adtech-supply-fees' },
  { id: 9, category: 'Market', date: 'Apr 13, 2026', label: 'eMarketer — Meta to Surpass Google in Digital Ad Revenues for First Time Ever', url: 'https://www.emarketer.com/press-releases/meta-to-surpass-google-in-digital-ad-revenues-for-first-time-ever/' },
  { id: 10, category: 'Market', date: 'Apr 14, 2026', label: 'Marketing Dive — Meta to Shoot Past Google in Digital Ad Revenue for First Time', url: 'https://www.marketingdive.com/news/meta-to-surpass-google-in-digital-ad-revenue-for-first-time-emarketer/817384/' },
  { id: 11, category: 'Market', date: '2026', label: 'No Fluff Advisory / IAB & PwC — Borrowed Trust: The State of Native Advertising in 2026', url: 'https://nofluffadvisory.com/research/native-advertising-2026/' },
  { id: 12, category: 'Market', date: 'Nov 28, 2026', label: 'Turnalar — Digital Advertising Market 2026: Revenue, Share & Trends', url: 'https://turnalar.co/blog/digital-advertising-market' },
  { id: 13, category: 'Market', date: 'Dec 7, 2026', label: 'Coupler.io — Facebook Ads Statistics 2027 (citing Meta Q2/Q3 2026 releases)', url: 'https://blog.coupler.io/facebook-ads-statistics/' },
  { id: 14, category: 'Context', date: 'Dec 15, 2025', label: 'PBS News / Merriam-Webster — Word of the Year for 2025 Is AI “Slop”', url: 'https://www.pbs.org/newshour/nation/merriam-websters-word-of-the-year-for-2025-is-ais-slop' },
  { id: 15, category: 'Context', date: 'May 22, 2026', label: 'Texas State Library — Information Literacy in the Age of AI Slop', url: 'https://www.tsl.texas.gov/ld/librarydevelopments/2026/05/22/lets-talk-about-ai-3/' },
  { id: 16, category: 'Consumer Survey', date: 'Jul 6, 2026', label: 'Kompozy / Harris Poll, 4As, Infillion & IAB — Why “AI-first” Brands Are Falling Flat (2026)', url: 'https://kompozy.io/guides/ai-marketing-backlash' },
  { id: 17, category: 'Consumer Survey', date: 'Oct 19, 2026', label: 'AdDogs / IAB & Gartner — AI-Generated Ads: What the 2026 Evidence Shows', url: 'https://www.addogs.ai/blog/ai-generated-ads' },
  { id: 18, category: 'Consumer Survey', date: 'Dec 2, 2026', label: 'Solid Blog / Raptive & Net Conversion — AI Slop Ads: Why Fully Generated Ads Backfire', url: 'https://www.solidlabs.com/blog/ai-slop-ads' },
  { id: 19, category: 'Analysis', date: 'May 7, 2026', label: 'MTM Video — Why “AI Slop” Now Beats Your Best Creative on Meta and Google', url: 'https://www.mtm.video/blog/why-ai-slop-beats-your-best-creative-meta-google' },
  { id: 20, category: 'Analysis', date: 'Oct 26, 2025', label: 'PPC Land — Meta’s AI Advertising Gamble: Brand Control vs. Algorithmic Efficiency', url: 'https://ppc.land/metas-ai-advertising-gamble-brand-control-versus-algorithmic-efficiency/' },
  { id: 21, category: 'Audit', date: 'Dec 10, 2026', label: 'SEO Design Chicago — Programmatic Advertising Statistics & Ad-Fraud Citation Audit', url: 'https://seodesignchicago.com/programmatic-ad-tips/programmatic-advertising-statistics-complete-data-guide-for-2025/' },
  { id: 22, category: 'Regulation', date: 'Nov 25, 2026', label: 'European Commission — Code of Practice on Transparency of AI-Generated Content (EU AI Act Art. 50)', url: 'https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content' },
  { id: 23, category: 'Regulation', date: 'Jul 9, 2026', label: 'Google Ads Policy Help — Updates to AI Labeling Requirements (July 2026)', url: 'https://support.google.com/adspolicy/answer/17257106?hl=en' },
  { id: 24, category: 'Regulation', date: 'Sep 29, 2026', label: 'ASCI India — Guidelines for Responsible Labelling of Synthetically Generated Content in Advertising', url: 'https://www.ascionline.in/wp-content/uploads/2026/09/Press-Release_Guidelines-for-Responsible-Labelling-of-Synthetically-Generated-Content-in-Advertising.pdf' },
  { id: 25, category: 'Regulation', date: 'Feb 10, 2026', label: 'MeitY, Government of India — IT (Intermediary Guidelines & Digital Media Ethics Code) Amendment Rules, 2026', url: 'https://www.meity.gov.in/static/uploads/2025/10/065b6deb585441b5ccdf8be42502a49c.pdf' },
  { id: 26, category: 'Regulation', date: 'Oct 19, 2026', label: 'Overads — AI-Generated Content Disclosure Rules for Ads (EU, Meta, FTC)', url: 'https://overads.io/blog/ai-generated-ad-disclosure-rules' },
  { id: 27, category: 'Regulation', date: 'Oct 29, 2026', label: 'Genly — AI Labels on Ads: What Meta and the EU AI Act Require (2026)', url: 'https://trygenly.io/en/blog/ai-label-ads-meta-ai-act' },
  { id: 28, category: 'Regulation', date: '2026', label: 'Lume Studio — AI-Generated Ads Disclosure Rules for 2026: EU, US and Platforms', url: 'https://lume-studio.ai/blog/ai-generated-ads-disclosure-rules' }
];
