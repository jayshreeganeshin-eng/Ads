import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { isAuthorizedAdminEmail, isAuthorizedAdminUser } from '../shared/adminAuth.js';
import {
  DEFAULT_SETTINGS,
  getModifiedSettingKeys,
  normalizeSettings
} from '../shared/siteConfig.js';
import {
  buildCyclicStream,
  buildRoundRobinQueue,
  compareAds,
  detectAdFormat,
  filterAdsCollection,
  normalizeUrlInput,
  parseSmartPasteDetailed,
  validateHttpUrl
} from '../shared/adFormats.js';
import {
  AD_GLOSSARY,
  COUNTRIES,
  PLATFORMS,
  REPORT_METADATA,
  SOURCES_LIST
} from '../shared/researchData.js';
import {
  AD_COMPANIES,
  COMPANIES_METADATA,
  COMPANIES_SOURCES
} from '../shared/companiesData.js';
import {
  buildLiveStackPositionMap,
  buildSettingsPayload,
  computeAdminStats,
  parseBulkBlocks,
  validateAdDraft
} from '../src/components/admin/adminConstants.js';
import {
  buildLlmsTxt,
  buildSitemapXml,
  getBaseUrl,
  renderRouteHtml
} from '../server/feeds.js';
import {
  BUILTIN_BLOG_POSTS,
  buildBloggerAtomXml,
  buildRssXml,
  filterBlogPosts,
  isValidBlogSlug,
  mergeBlogPosts,
  parseBlogBlocks,
  renderBlogPostBloggerHtml,
  slugifyBlogTitle,
  validateBlogPostDraft
} from '../shared/blogData.js';
import { createApp } from '../server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('adminAuth requires exact email and emailVerified === true', () => {
  assert.equal(isAuthorizedAdminEmail('jayshreeganesh.in@gmail.com', true), true);
  assert.equal(isAuthorizedAdminEmail('JAYSHREEGANESH.IN@GMAIL.COM', true), true);
  assert.equal(isAuthorizedAdminEmail('jayshreeganesh.in@gmail.com', false), false);
  assert.equal(isAuthorizedAdminEmail('other@example.com', true), false);
  assert.equal(isAuthorizedAdminUser({ email: 'jayshreeganesh.in@gmail.com', emailVerified: true }), true);
  assert.equal(isAuthorizedAdminUser({ email: 'jayshreeganesh.in@gmail.com', emailVerified: false }), false);
  assert.equal(isAuthorizedAdminUser(null), false);
});

test('normalizeSettings enforces bounds, showCompaniesAds, showBlogAds, blogSyndicationDomain, and permanent locked invariants', () => {
  const n = normalizeSettings({
    siteName: '  My Ads  ',
    autoCycleSeconds: 1,
    initialSlots: 999,
    loadMoreStep: -5,
    paragraphFrequency: 10,
    maxAdsPerPage: 0,
    botsAllowed: false,
    showHeroOnTop: true,
    showFiltersBar: true,
    showAdBadges: true,
    showCompaniesAds: false,
    showBlogAds: false,
    blogSyndicationDomain: '  https://myblog.blogspot.com/  ',
    openInNewTab: false,
    defaultFormat: 'VIDEO'
  });

  assert.equal(n.siteName, 'My Ads');
  assert.equal(n.autoCycleSeconds, 3);
  assert.equal(n.initialSlots, 60);
  assert.equal(n.loadMoreStep, 3);
  assert.equal(n.paragraphFrequency, 5);
  assert.equal(n.maxAdsPerPage, 1);
  assert.equal(n.botsAllowed, true);
  assert.equal(n.showHeroOnTop, false);
  assert.equal(n.showFiltersBar, false);
  assert.equal(n.showAdBadges, false);
  assert.equal(n.showCompaniesAds, false);
  assert.equal(n.showBlogAds, false);
  assert.equal(typeof n.blogSyndicationDomain, 'string');
  assert.ok(n.blogSyndicationDomain.includes('myblog.blogspot.com'));
  assert.equal(n.openInNewTab, true);
  assert.equal(n.defaultFormat, 'video');

  const payload = buildSettingsPayload(n, 'owner-uid');
  assert.equal(payload.showCompaniesAds, false);
  assert.equal(payload.showBlogAds, false);
  assert.equal(payload.blogSyndicationDomain, n.blogSyndicationDomain);

  const modified = getModifiedSettingKeys(
    { ...DEFAULT_SETTINGS, initialSlots: 24, cardDensity: 'compact', showCompaniesAds: false, showBlogAds: false },
    DEFAULT_SETTINGS
  );
  assert.deepEqual(modified.sort(), ['cardDensity', 'initialSlots', 'showBlogAds', 'showCompaniesAds']);
});

test('URL validation suggests https:// prefix and normalizes scheme', () => {
  const bare = validateHttpUrl('example.com/offer');
  assert.equal(bare.valid, false);
  assert.equal(bare.suggestion, 'https://example.com/offer');
  assert.equal(normalizeUrlInput('HTTPS://Example.com/x'), 'https://Example.com/x');
  assert.equal(validateHttpUrl('https://example.com/offer').valid, true);
  assert.equal(validateHttpUrl('javascript:alert(1)').valid, false);
});

test('detectAdFormat handles units and ignores year pairs like 2025x2026', () => {
  assert.equal(detectAdFormat({ url: 'https://example.com/banner-728x90.png' }).format, 'banner');
  assert.equal(detectAdFormat({ url: 'https://example.com/300x250' }).format, 'rectangle');
  assert.equal(detectAdFormat({ url: 'https://example.com/160x600' }).format, 'skyscraper');
  assert.equal(detectAdFormat({ url: 'https://example.com/clip.mp4' }).format, 'video');
  assert.equal(detectAdFormat({ url: 'https://example.com/articles/2025x2026-review' }).format, 'smartlink');
});

test('parseSmartPasteDetailed parses Markdown, HTML, pipe labels, skips duplicates and enforces cap', () => {
  const input = [
    '[Hero Banner](https://example.com/banner-728x90)',
    '<a href="https://example.com/native-card?a=1&amp;b=2">Native Offer</a>',
    'Pipe Label | https://example.com/video.mp4',
    'Duplicate | https://example.com/banner-728x90',
    'https://example.com/extra-1',
    'https://example.com/extra-2'
  ].join('\n');

  const res = parseSmartPasteDetailed(input, { maxLinks: 4, existingUrls: ['https://example.com/extra-2'] });
  assert.equal(res.links.length, 4);
  assert.equal(res.links[0].label, 'Hero Banner');
  assert.equal(res.links[0].format, 'banner');
  assert.equal(res.links[1].url, 'https://example.com/native-card?a=1&b=2');
  assert.equal(res.links[2].label, 'Pipe Label');
  assert.equal(res.links[2].format, 'video');
  assert.ok(res.duplicatesSkipped >= 2);
});

test('compareAds, buildRoundRobinQueue, buildCyclicStream, and filterAdsCollection work consistently', () => {
  const ads = [
    { id: 'b', title: 'B', category: 'Native', priority: 10, createdAt: 100, status: 'active', links: [{ label: 'N1', url: 'https://b.com/native', format: 'native' }] },
    { id: 'a', title: 'A', category: 'Display', priority: 20, createdAt: 50, status: 'active', links: [{ label: 'D1', url: 'https://a.com/banner-728x90', format: 'banner' }, { label: 'D2', url: 'https://a.com/rect-300x250', format: 'rectangle' }] }
  ];
  const sorted = [...ads].sort(compareAds);
  assert.equal(sorted[0].id, 'a');

  const queue0 = buildRoundRobinQueue(sorted, 0);
  const queue1 = buildRoundRobinQueue(sorted, 1);
  assert.equal(queue0[0].adId, 'a');
  assert.equal(queue1[0].adId, queue0[1].adId);

  const stream = buildCyclicStream(sorted, 5, 1);
  assert.equal(stream.length, 5);
  assert.equal(stream[0].adId, queue1[0].adId);

  const filtered = filterAdsCollection(ads, { format: 'banner', q: '728' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'a');
});

test('researchData and companiesData metadata counts and uniqueness invariants hold', () => {
  assert.equal(REPORT_METADATA.totalSources, SOURCES_LIST.length);
  assert.equal(REPORT_METADATA.totalGlossaryTerms, AD_GLOSSARY.length);
  assert.equal(REPORT_METADATA.totalPlatforms, PLATFORMS.length);
  assert.equal(REPORT_METADATA.totalCountries, COUNTRIES.length);
  assert.equal(new Set(SOURCES_LIST.map((s) => s.url)).size, SOURCES_LIST.length);
  assert.deepEqual(SOURCES_LIST.map((s) => s.id), Array.from({ length: SOURCES_LIST.length }, (_, i) => i + 1));

  assert.equal(COMPANIES_METADATA.totalCompanies, AD_COMPANIES.length);
  assert.equal(COMPANIES_METADATA.totalSources, COMPANIES_SOURCES.length);
  assert.equal(new Set(AD_COMPANIES.map((c) => c.id)).size, AD_COMPANIES.length);
  assert.equal(new Set(COMPANIES_SOURCES.map((s) => s.url)).size, COMPANIES_SOURCES.length);
});

test('blogData built-ins, validation, merging, parsing, XSS escaping, and XML exporters work safely', () => {
  assert.equal(BUILTIN_BLOG_POSTS.length, 5);
  assert.equal(new Set(BUILTIN_BLOG_POSTS.map((p) => p.slug)).size, BUILTIN_BLOG_POSTS.length);
  for (const post of BUILTIN_BLOG_POSTS) {
    assert.equal(isValidBlogSlug(post.slug), true, `Invalid built-in slug: ${post.slug}`);
    assert.ok(validateBlogPostDraft(post).valid, `Invalid built-in post: ${post.slug}`);
  }

  assert.equal(slugifyBlogTitle('AI Slop: 2027 Guide! (India)'), 'ai-slop-2027-guide-india');
  assert.equal(isValidBlogSlug('bad slug!'), false);
  assert.equal(isValidBlogSlug('a'), false);
  assert.equal(validateBlogPostDraft({ title: '', content: '', category: '' }).valid, false);

  const overridden = mergeBlogPosts([
    {
      id: 'override-1',
      slug: BUILTIN_BLOG_POSTS[0].slug,
      title: 'Overridden Title',
      excerpt: 'Updated excerpt',
      content: '## Heading\n\nUpdated body',
      category: 'AI Slop & Quality',
      status: 'published',
      isPublic: true,
      publishedAt: Date.now()
    },
    {
      id: 'hidden-2',
      slug: BUILTIN_BLOG_POSTS[1].slug,
      title: 'Hidden Draft',
      content: 'Draft body',
      category: 'Ad Companies & Profits',
      status: 'draft',
      isPublic: false,
      publishedAt: Date.now()
    }
  ]);
  assert.equal(overridden.length, 4);
  assert.equal(overridden.find((p) => p.slug === BUILTIN_BLOG_POSTS[0].slug)?.title, 'Overridden Title');
  assert.equal(overridden.some((p) => p.slug === BUILTIN_BLOG_POSTS[1].slug), false);

  const withDrafts = mergeBlogPosts(
    [{ slug: BUILTIN_BLOG_POSTS[1].slug, title: 'Hidden Draft', content: 'Draft', category: 'Ad Companies & Profits', status: 'draft' }],
    BUILTIN_BLOG_POSTS,
    { includeDrafts: true }
  );
  assert.equal(withDrafts.length, 5);

  const filtered = filterBlogPosts(BUILTIN_BLOG_POSTS, { category: 'Beginner Guides', q: 'india', sort: 'title' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].slug, 'beginners-guide-online-ads-cpm-cpc-rpm-india');

  const blocks = parseBlogBlocks('## Intro\n\nHello **world** with `code`.\n\n- Item 1\n- Item 2\n\n> Quote here\n\n### Sub');
  assert.deepEqual(blocks.map((b) => b.type), ['h2', 'paragraph', 'list', 'quote', 'h3']);

  const xssPost = {
    ...BUILTIN_BLOG_POSTS[0],
    title: 'Test <script>alert(1)</script>',
    excerpt: 'Safe "quote" & <img src=x onerror=alert(1)>',
    content: '## Safe <b>H2</b>\n\nBody <script>evil()</script> **bold** `tag`'
  };
  const bloggerHtml = renderBlogPostBloggerHtml(xssPost, { siteOrigin: 'https://adsweb.cloud.run', syndicationDomain: 'webadsites.blogspot.com' });
  assert.equal(bloggerHtml.includes('<script>'), false);
  assert.equal(bloggerHtml.includes('&lt;script&gt;'), true);
  assert.equal(bloggerHtml.includes('<strong>bold</strong>'), true);

  const atomXml = buildBloggerAtomXml([xssPost], { siteOrigin: 'https://adsweb.cloud.run', syndicationDomain: 'webadsites.blogspot.com' });
  assert.match(atomXml, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(atomXml, /blogger\/2008\/kind#post/);
  assert.equal(atomXml.includes('<script>'), false);

  const rssXml = buildRssXml([xssPost], { siteOrigin: 'https://adsweb.cloud.run' });
  assert.match(rssXml, /<rss version="2\.0"/);
  assert.match(rssXml, /\/blog\/ai-slop-digital-advertising-2027/);
  assert.equal(rssXml.includes('<script>'), false);
});

test('feeds helpers handle IPv6 host, dynamic llms.txt company list, sitemap lastmod, and route HTML', () => {
  const mkReq = (headers) => ({
    protocol: 'https',
    get: (k) => headers[k.toLowerCase()]
  });
  assert.equal(getBaseUrl(mkReq({ host: '[::1]:8080', 'x-forwarded-proto': 'http' })), 'http://[::1]:8080');
  assert.equal(getBaseUrl(mkReq({ host: 'evil/path?x=1' })), 'https://adsweb.cloud.run');

  const llms = buildLlmsTxt('https://adsweb.cloud.run', { site: 'ads', totalActiveAds: 0, totalStackedLinks: 0, ads: [] });
  for (const company of AD_COMPANIES) {
    assert.ok(llms.includes(company.name), `Missing company in llms.txt: ${company.name}`);
  }

  const sitemap = buildSitemapXml('https://adsweb.cloud.run');
  assert.match(sitemap, new RegExp(`<lastmod>${REPORT_METADATA.lastUpdated}</lastmod>`));

  const template = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const companiesHtml = renderRouteHtml(template, '/companies', 'https://adsweb.cloud.run');
  assert.match(companiesHtml, /Ad's Companies/);
  assert.match(companiesHtml, /rel="canonical" href="https:\/\/adsweb\.cloud\.run\/companies"/);
  const adminHtml = renderRouteHtml(template, '/admin', 'https://adsweb.cloud.run');
  assert.match(adminHtml, /noindex, nofollow/);
});

test('adminConstants validation, bulk parser, stats, and live stack map', () => {
  const draft = validateAdDraft({
    paragraph: 'Promo copy',
    links: [{ label: 'Bad', url: 'example.com/nope', format: 'auto' }]
  });
  assert.equal(draft.valid, false);
  assert.equal(draft.linkIssues[0].suggestion, 'https://example.com/nope');

  const bulk = parseBulkBlocks('First promo paragraph\nBanner Label | https://example.com/banner-728x90\n\nNo url block\n\nSecond copy [Read](https://example.com/native-1)');
  assert.equal(bulk.validItems.length, 2);
  assert.equal(bulk.skippedBlocks, 1);
  assert.equal(bulk.validItems[0].cleanCopy, 'First promo paragraph');
  assert.equal(bulk.validItems[0].parsedLinks[0].label, 'Banner Label');
  assert.equal(bulk.validItems[1].cleanCopy, 'Second copy Read');

  const ads = [
    { id: '1', status: 'active', priority: 20, createdAt: 1, category: 'Display', paragraph: 'ok', cycleCount: 5, links: [{ label: 'L1', url: 'https://x.com/banner-728x90', format: 'banner' }] },
    { id: '2', status: 'paused', priority: 30, createdAt: 2, category: 'Native', paragraph: 'ok', cycleCount: 2, links: [{ label: 'L2', url: 'https://y.com/native', format: 'native' }] },
    { id: '3', status: 'active', priority: 10, createdAt: 3, category: 'Display', paragraph: 'ok', cycleCount: 1, links: [{ label: 'L3', url: 'https://z.com/video.mp4', format: 'video' }] }
  ];
  const stats = computeAdminStats(ads);
  assert.equal(stats.activeAds, 2);
  assert.equal(stats.pausedAds, 1);
  assert.equal(stats.totalCycles, 8);

  const stackMap = buildLiveStackPositionMap(ads);
  assert.equal(stackMap.get('1').order, 1);
  assert.equal(stackMap.get('1').stackSlot, 1);
  assert.equal(stackMap.get('3').order, 2);
  assert.equal(stackMap.get('3').stackSlot, 2);
  assert.equal(stackMap.has('2'), false);
});

test('Express server endpoints, gzip compression, security headers, weak ETag, and admin auth guards', async () => {
  const prevProject = process.env.FIREBASE_PROJECT_ID;
  const prevDb = process.env.FIRESTORE_DATABASE_ID;
  delete process.env.FIREBASE_PROJECT_ID;
  delete process.env.FIRESTORE_DATABASE_ID;

  // Use isolated dir without firebase-applet-config.json so tests run fast offline without ADC
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ads-test-'));
  const distSrc = path.join(rootDir, 'dist');
  const tmpDist = path.join(tmpRoot, 'dist');
  if (fs.existsSync(path.join(distSrc, 'index.html'))) {
    fs.mkdirSync(tmpDist, { recursive: true });
    fs.copyFileSync(path.join(distSrc, 'index.html'), path.join(tmpDist, 'index.html'));
  } else {
    fs.mkdirSync(tmpDist, { recursive: true });
    fs.copyFileSync(path.join(rootDir, 'index.html'), path.join(tmpDist, 'index.html'));
  }

  const app = createApp({ rootDir: tmpRoot });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.ok, true);
    assert.equal(typeof healthJson.serverTimeMs, 'number');

    const adsRes = await fetch(`${base}/api/public/ads.json`);
    assert.equal(adsRes.status, 200);
    assert.equal(adsRes.headers.get('access-control-allow-origin'), '*');
    const etag = adsRes.headers.get('etag');
    if (etag) {
      const strong = etag.replace(/^W\//i, '');
      const cached = await fetch(`${base}/api/public/ads.json`, { headers: { 'If-None-Match': strong } });
      assert.equal(cached.status, 304);
      const weakCached = await fetch(`${base}/api/public/ads.json`, { headers: { 'If-None-Match': `W/${strong}` } });
      assert.equal(weakCached.status, 304);
    }

    const adsJson = await adsRes.json();
    assert.equal('blogPosts' in adsJson, false);

    const filteredRes = await fetch(`${base}/api/public/ads.json?limit=5&offset=0&format=banner`);
    assert.equal(filteredRes.status, 200);
    const filteredJson = await filteredRes.json();
    assert.equal(filteredJson.filters.format, 'banner');
    assert.equal(typeof filteredJson.pagination.hasMore, 'boolean');

    const missingAd = await fetch(`${base}/api/public/ads/does-not-exist.json`);
    assert.equal(missingAd.status, 404);

    // Public Blog API, single-post export, RSS 2.0 & Blogger Atom XML
    const blogFeedRes = await fetch(`${base}/api/public/blog.json`);
    assert.equal(blogFeedRes.status, 200);
    assert.equal(blogFeedRes.headers.get('access-control-allow-origin'), '*');
    const blogFeed = await blogFeedRes.json();
    assert.equal(blogFeed.totalPublished, 5);
    assert.equal(blogFeed.syndicationDomain, 'webadsites.blogspot.com');
    assert.equal(blogFeed.posts.length, 5);

    const blogFilteredRes = await fetch(`${base}/api/public/blog.json?category=Beginner+Guides&limit=1&offset=0`);
    assert.equal(blogFilteredRes.status, 200);
    const blogFiltered = await blogFilteredRes.json();
    assert.equal(blogFiltered.posts.length, 1);
    assert.equal(blogFiltered.pagination.totalMatching, 1);

    const singleBlogRes = await fetch(`${base}/api/public/blog/ai-slop-digital-advertising-2027.json?includeExport=1`);
    assert.equal(singleBlogRes.status, 200);
    const singleBlog = await singleBlogRes.json();
    assert.equal(singleBlog.post.slug, 'ai-slop-digital-advertising-2027');
    assert.match(singleBlog.bloggerHtml, /Blogger \/ Blogspot/);
    assert.match(singleBlog.markdown, /canonical:/);

    const missingBlogApi = await fetch(`${base}/api/public/blog/does-not-exist.json`);
    assert.equal(missingBlogApi.status, 404);

    const rssRes = await fetch(`${base}/rss.xml`);
    assert.equal(rssRes.status, 200);
    assert.match(rssRes.headers.get('content-type') || '', /rss\+xml/);
    const rssText = await rssRes.text();
    assert.match(rssText, /<rss version="2\.0"/);
    assert.match(rssText, /ai-slop-digital-advertising-2027/);

    const bloggerRes = await fetch(`${base}/api/public/blogger-export.xml?download=1`);
    assert.equal(bloggerRes.status, 200);
    assert.match(bloggerRes.headers.get('content-type') || '', /atom\+xml/);
    assert.match(bloggerRes.headers.get('content-disposition') || '', /adsweb-blogger-export\.xml/);
    const bloggerText = await bloggerRes.text();
    assert.match(bloggerText, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);

    const blogAlias = await fetch(`${base}/blogpost`, { redirect: 'manual' });
    assert.equal(blogAlias.status, 301);
    assert.equal(blogAlias.headers.get('location'), '/blog');

    const blogIndexHtml = await fetch(`${base}/blog`);
    assert.equal(blogIndexHtml.status, 200);
    const blogIndexText = await blogIndexHtml.text();
    assert.match(blogIndexText, /Blog/);
    assert.match(blogIndexText, /rel="canonical" href="[^"]*\/blog"/);

    const blogPostHtml = await fetch(`${base}/blog/ai-slop-digital-advertising-2027`);
    assert.equal(blogPostHtml.status, 200);
    const blogPostText = await blogPostHtml.text();
    assert.match(blogPostText, /"@type":"BlogPosting"/);
    assert.match(blogPostText, /og:type" content="article"/);

    const missingBlogHtml = await fetch(`${base}/blog/unknown-post-slug`);
    assert.equal(missingBlogHtml.status, 404);

    // Verify gzip compression works cleanly using Node built-in zlib
    const gzRes = await new Promise((resolve, reject) => {
      const req = http.get(`${base}/api/public/research.json`, { headers: { 'Accept-Encoding': 'gzip' } }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      });
      req.on('error', reject);
    });
    assert.equal(gzRes.status, 200);
    assert.equal(gzRes.headers['content-encoding'], 'gzip');
    const research = JSON.parse(zlib.gunzipSync(gzRes.body).toString('utf8'));
    assert.equal(research.sources.length, 44);
    assert.equal(research.glossary.length, research.metadata.totalGlossaryTerms);
    assert.ok(Array.isArray(research.beginnerGuideCards) && research.beginnerGuideCards.length === 4);
    assert.ok(Array.isArray(research.pricingModelsExplained) && research.pricingModelsExplained.length === 4);
    assert.ok(Array.isArray(research.adCostBenchmarks2026) && research.adCostBenchmarks2026.length === 6);
    assert.ok(Array.isArray(research.faq) && research.faq.length >= 8);
    assert.ok(research.indiaAdSnapshot && Array.isArray(research.indiaAdSnapshot.channelSplit));
    assert.ok(Array.isArray(research.aboutParagraphs) && research.aboutParagraphs.length > 0);
    assert.ok(research.brandSystem && Array.isArray(research.brandSystem.colors));

    const companiesRes = await fetch(`${base}/api/public/companies.json`);
    assert.equal(companiesRes.status, 200);
    assert.equal(companiesRes.headers.get('access-control-allow-origin'), '*');
    const companiesData = await companiesRes.json();
    assert.equal(companiesData.companies.length, 22);
    assert.equal(companiesData.tiers.length, 4);
    assert.ok(companiesData.companies.some((c) => c.id === 'adsterra' && /TerraAds/i.test(c.aka)));
    assert.ok(companiesData.companies.some((c) => c.id === 'google-ads' && /\$26\.2B/.test(c.profitWorth)));
    assert.ok(companiesData.companies.some((c) => c.id === 'google-adsense'));
    assert.equal(companiesData.sources.length, 27);
    assert.equal(companiesData.earningsProfitLadder.length, 6);
    assert.equal(companiesData.easyToHighProfitParagraphs.length, 6);
    assert.equal(companiesData.profitLeaderboard.length, 10);
    assert.ok(companiesData.metadata.usdToInrRate > 80);

    const companiesHtml = await fetch(`${base}/companies`);
    assert.equal(companiesHtml.status, 200);
    assert.match(await companiesHtml.text(), /Ad's Companies/);

    const companyAlias = await fetch(`${base}/company`, { redirect: 'manual' });
    assert.equal(companyAlias.status, 301);
    assert.equal(companyAlias.headers.get('location'), '/companies');

    const metaRes = await fetch(`${base}/api/public/meta.json`);
    const meta = await metaRes.json();
    assert.ok(meta.stackModel.supportedQueryFilters.includes('format'));
    assert.equal(meta.pages.length, 5);
    assert.ok(meta.botPolicy.companiesJsonFeed.endsWith('/api/public/companies.json'));

    const robots = await fetch(`${base}/robots.txt`);
    assert.match(await robots.text(), /Disallow:\s*\/admin/);

    const sitemap = await fetch(`${base}/sitemap.xml`);
    const sitemapText = await sitemap.text();
    assert.match(sitemapText, /<urlset/);
    assert.match(sitemapText, /\/companies<\/loc>/);
    assert.match(sitemapText, /\/blog\/ai-slop-digital-advertising-2027<\/loc>/);
    assert.match(sitemapText, /\/rss\.xml<\/loc>/);

    const llms = await fetch(`${base}/llms.txt`);
    assert.equal(llms.status, 200);
    const llmsText = await llms.text();
    assert.match(llmsText, /Ad's Companies/);
    assert.match(llmsText, /PropellerAds/);
    assert.match(llmsText, /ai-slop-digital-advertising-2027/);
    assert.match(llmsText, /rss\.xml/);

    const aliasRes = await fetch(`${base}/research`, { redirect: 'manual' });
    assert.equal(aliasRes.status, 301);
    assert.equal(aliasRes.headers.get('location'), '/researches');

    const diagUnauth = await fetch(`${base}/api/admin/diagnostics`);
    assert.ok(diagUnauth.status === 401 || diagUnauth.status === 503);

    const flushUnauth = await fetch(`${base}/api/admin/cache/invalidate`, { method: 'POST' });
    assert.ok(flushUnauth.status === 401 || flushUnauth.status === 503);

    const badApi = await fetch(`${base}/api/unknown`);
    assert.equal(badApi.status, 404);
  } finally {
    if (prevProject === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProject;
    if (prevDb === undefined) delete process.env.FIRESTORE_DATABASE_ID;
    else process.env.FIRESTORE_DATABASE_ID = prevDb;
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
