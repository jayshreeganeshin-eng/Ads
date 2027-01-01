# Ads
Ads, Advertise, Promotion

Live site: https://adsweb.cloud.run

## Public Pages
1. **Ads** (`/`) — Unlimited cyclic paragraph ad stacks (`1 → 2 → 3 → 1`) with infinite scroll, frameless inline live ad embeds, centered brand logo loading placeholders, new-tab ad links, and bottom overview metrics.
2. **Ad's Research** (`/researches`) — Plain-English beginner guide, worked `$100` & `100k pageviews` math examples, 2026–2027 global & India ad market data, advertiser cost benchmarks, Chrome cookies / ad blockers / Imperva 2026 bot traffic, AI slop research, interactive RPM calculator with quick presets, searchable 15 ad platforms table, 26 Tier 1–3 countries, niches & formats, compliance checklist, FAQ, and 44 cited sources — with ad slots between paragraphs.
3. **Ad's Companies** (`/companies`) — 22 advertising companies ordered Easy → Medium → Strict → High/Enterprise (`Adsterra` [clarifying "TerraAds"], `Monetag`, `HilltopAds`, `PropellerAds`, `Google AdSense`, `RevContent`, `Media.net`, `Journey by Mediavine`, `MGID`, `Carbon/EthicalAds`, `Raptive`, `Mediavine`, `Ezoic`, `PubMatic`, `Magnite`, `Teads/Outbrain`, `Taboola`, `The Trade Desk`, `AppLovin`, `Amazon Ads & APS`, `Meta Ads`, `Google Ads`) with an Easy → High earnings & net profit ladder (USD + INR `₹` at `₹93.53/$1`), Q3 2026 SEC profit & margin leaderboard, entry requirements, payouts, step-by-step mechanics, cyclic ad slots on every paragraph & directory row, search/filter/sort/table view, and 27 sources.
4. **About** (`/about`) — Purpose of the `ads` site, brand system, cyclic rotation demo, auto format detector with quick samples, and 9 permanently open bot/AI feeds (with pretty-printed JSON preview).

## Hidden Admin Panel (`/admin`)
- Protected by Firebase Auth (Google Sign-In active; Email/Password UI ready once enabled in Firebase Console) and Firestore Security Rules scoped to the verified owner account.
- Modular architecture: `src/hooks/useAdminAuth.js`, `src/hooks/useAdminFirestore.js`, and `src/components/admin/*`.
- Features inline URL validation with one-click `https://` fix, duplicate URL alerts, Markdown/HTML/plain Smart Paste, safe card preview, bulk paragraph preview, format filter, sorting, true live stack position badges, multi-select bulk actions, pagination, quick layout presets, per-page ad toggles (`Research`, `Companies`, `About`), modified-field indicators, sticky unsaved-settings bar, accessible confirmation modals, duplicate-safe JSON import/export, email-verification resend/refresh workflow, and authenticated server diagnostics + cache flush (`/api/admin/diagnostics`, `/api/admin/cache/invalidate`).

## Open API Feeds & Query Filters
- `/api/public/ads.json` — Supports `?category=`, `?format=`, `?q=`, `?limit=`, `?offset=`, and `ETag`/`304 Not Modified`.
- `/api/public/ads/:id.json` — Single active public ad lookup.
- `/api/public/research.json` — Structured January 2027 plain-English guide, 2026–2027 data, brand system, FAQ, and 44 cited sources.
- `/api/public/companies.json` — 22 ad companies ordered Easy → Enterprise with requirements, mechanics, payouts, and verified revenue worth.
- `/api/public/formats.json` — Standardized metadata for all 9 auto-detected ad formats.
- `/api/public/meta.json` — Site identity, brand system, stack rules, and bot policy metadata.
- `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/health`.

## Environment Variables (Server Optional)
- `FIREBASE_PROJECT_ID` — Fallback when `firebase-applet-config.json` is not mounted.
- `FIRESTORE_DATABASE_ID` — Named Firestore database ID (e.g. `ads-db`).
- `PORT` — HTTP port (defaults to `8080`).

## Research Notes
- [AdsResearchs.md](AdsResearchs.md) — Full standalone Markdown report covering the plain-English guide, real 2026–2027 market & India data, ad cost benchmarks, privacy/cookies/ad blockers, AI slop, verified facts, ad-tech mechanics, regulations, glossary, and 44 cited sources.

## Local Development & Verification
```bash
npm ci
npm test
npm run build
npm start
```
