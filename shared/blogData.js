// Shared blog post utilities, Blogger/Blogspot XML + HTML exporters, RSS 2.0 builder,
// and 5 built-in verified January 2027 blog posts tied to shared/researchData.js and shared/companiesData.js.

export const BLOG_CATEGORIES = [
  'AI Slop & Quality',
  'Ad Companies & Profits',
  'Beginner Guides',
  'Ad Stack Engineering',
  'Privacy & Bot Traffic'
];

export const BLOG_BOUNDS = {
  titleMax: 140,
  slugMax: 90,
  excerptMax: 360,
  contentMax: 24000,
  categoryMax: 60,
  authorMax: 80,
  maxTags: 10,
  tagMax: 36
};

export const BLOG_METADATA = {
  brandName: 'webadsites.blogspot.com',
  fallbackOrigin: 'https://adsweb.cloud.run',
  edition: 'January 2027 Edition',
  lastUpdated: '2027-01-01',
  defaultAuthor: 'ads Editorial Team'
};

export function escapeHtmlText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeXmlText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function slugifyBlogTitle(input = '') {
  return String(input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BLOG_BOUNDS.slugMax);
}

export function isValidBlogSlug(slug = '') {
  const s = String(slug || '').trim();
  return s.length >= 2 && s.length <= BLOG_BOUNDS.slugMax && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
}

export function estimateReadMinutes(content = '') {
  const words = String(content || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.min(60, Math.ceil(words / 210)));
}

export function normalizeBlogTags(rawTags) {
  const list = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === 'string'
      ? rawTags.split(',')
      : [];
  const seen = new Set();
  const out = [];
  for (const t of list) {
    const clean = String(t || '').trim().slice(0, BLOG_BOUNDS.tagMax);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= BLOG_BOUNDS.maxTags) break;
  }
  return out;
}

export function normalizeBlogPost(raw = {}, fallbackIndex = 0) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const title = String(p.title || '').trim().slice(0, BLOG_BOUNDS.titleMax) || `Untitled Post ${fallbackIndex + 1}`;
  const slugCandidate = slugifyBlogTitle(p.slug || title);
  const slug = isValidBlogSlug(slugCandidate) ? slugCandidate : `post-${fallbackIndex + 1}`;
  const content = String(p.content || '').trim().slice(0, BLOG_BOUNDS.contentMax);
  const excerptRaw = String(p.excerpt || '').trim().slice(0, BLOG_BOUNDS.excerptMax);
  const fallbackExcerpt = content
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 220);
  const excerpt = excerptRaw || (fallbackExcerpt ? `${fallbackExcerpt}${content.length > 220 ? '…' : ''}` : title);
  const status = p.status === 'draft' ? 'draft' : 'published';
  const now = Date.now();
  const createdAt = Number.isFinite(Number(p.createdAt)) && Number(p.createdAt) > 0 ? Math.trunc(Number(p.createdAt)) : now;
  const updatedAt = Number.isFinite(Number(p.updatedAt)) && Number(p.updatedAt) >= createdAt ? Math.trunc(Number(p.updatedAt)) : createdAt;
  const publishedAt = Number.isFinite(Number(p.publishedAt)) && Number(p.publishedAt) > 0 ? Math.trunc(Number(p.publishedAt)) : createdAt;

  return {
    id: String(p.id || slug),
    slug,
    title,
    excerpt,
    content,
    category: String(p.category || BLOG_CATEGORIES[0]).trim().slice(0, BLOG_BOUNDS.categoryMax) || BLOG_CATEGORIES[0],
    tags: normalizeBlogTags(p.tags),
    author: String(p.author || BLOG_METADATA.defaultAuthor).trim().slice(0, BLOG_BOUNDS.authorMax) || BLOG_METADATA.defaultAuthor,
    readMinutes: Number.isFinite(Number(p.readMinutes)) && Number(p.readMinutes) >= 1
      ? Math.min(60, Math.trunc(Number(p.readMinutes)))
      : estimateReadMinutes(content),
    featured: Boolean(p.featured),
    status,
    isPublic: status === 'published' && p.isPublic !== false,
    syndicationDomain: String(p.syndicationDomain || BLOG_METADATA.brandName).trim().slice(0, 120) || BLOG_METADATA.brandName,
    sourceLabel: String(p.sourceLabel || '').trim().slice(0, 120),
    isBuiltin: Boolean(p.isBuiltin),
    createdAt,
    updatedAt,
    publishedAt
  };
}

export function validateBlogPostDraft(draft = {}) {
  const errors = {};
  const title = String(draft.title || '').trim();
  const slug = slugifyBlogTitle(draft.slug || title);
  const content = String(draft.content || '').trim();
  const excerpt = String(draft.excerpt || '').trim();
  const category = String(draft.category || '').trim();

  if (!title) errors.title = 'Post title is required.';
  else if (title.length > BLOG_BOUNDS.titleMax) errors.title = `Title must be ${BLOG_BOUNDS.titleMax} characters or fewer.`;

  if (!isValidBlogSlug(slug)) {
    errors.slug = 'Slug must contain 2–90 lowercase letters, numbers, or hyphens.';
  }

  if (!content) errors.content = 'Article body content is required.';
  else if (content.length > BLOG_BOUNDS.contentMax) errors.content = `Content must be ${BLOG_BOUNDS.contentMax} characters or fewer.`;

  if (excerpt.length > BLOG_BOUNDS.excerptMax) {
    errors.excerpt = `Excerpt must be ${BLOG_BOUNDS.excerptMax} characters or fewer.`;
  }

  if (!category) errors.category = 'Category is required.';

  return {
    valid: Object.keys(errors).length === 0,
    slug,
    errors
  };
}

export function mergeBlogPosts(firestorePosts = [], builtInPosts = BUILTIN_BLOG_POSTS, { includeDrafts = false } = {}) {
  const bySlug = new Map();
  for (let i = 0; i < builtInPosts.length; i += 1) {
    const norm = normalizeBlogPost({ ...builtInPosts[i], isBuiltin: true }, i);
    bySlug.set(norm.slug, norm);
  }
  for (let i = 0; i < firestorePosts.length; i += 1) {
    const raw = firestorePosts[i];
    if (!raw) continue;
    const norm = normalizeBlogPost({ ...raw, isBuiltin: false }, i);
    bySlug.set(norm.slug, norm);
  }

  const all = Array.from(bySlug.values());
  const visible = includeDrafts ? all : all.filter((p) => p.status === 'published' && p.isPublic);
  return visible.sort((a, b) => (Number(b.featured) - Number(a.featured)) || (b.publishedAt - a.publishedAt) || a.title.localeCompare(b.title));
}

export function filterBlogPosts(posts = [], { category = 'All', tag = '', q = '', sort = 'newest' } = {}) {
  const cat = String(category || 'All').trim();
  const tagLower = String(tag || '').trim().toLowerCase();
  const query = String(q || '').trim().toLowerCase();

  const filtered = (Array.isArray(posts) ? posts : []).filter((p) => {
    if (!p) return false;
    if (cat && cat !== 'All' && p.category !== cat) return false;
    if (tagLower && !(p.tags || []).some((t) => String(t).toLowerCase() === tagLower)) return false;
    if (!query) return true;
    return (
      (p.title || '').toLowerCase().includes(query) ||
      (p.excerpt || '').toLowerCase().includes(query) ||
      (p.category || '').toLowerCase().includes(query) ||
      (p.content || '').toLowerCase().includes(query) ||
      (p.tags || []).some((t) => String(t).toLowerCase().includes(query))
    );
  });

  const sorted = [...filtered];
  if (sort === 'oldest') sorted.sort((a, b) => a.publishedAt - b.publishedAt);
  else if (sort === 'read-time') sorted.sort((a, b) => b.readMinutes - a.readMinutes || b.publishedAt - a.publishedAt);
  else if (sort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title));
  else sorted.sort((a, b) => (Number(b.featured) - Number(a.featured)) || (b.publishedAt - a.publishedAt));
  return sorted;
}

// Parse simple structured Markdown-style content into typed blocks for safe React, HTML & Blogger rendering
export function parseBlogBlocks(content = '') {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let listItems = [];
  let paraLines = [];

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };
  const flushPara = () => {
    if (paraLines.length) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ').trim() });
      paraLines = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      flushPara();
      continue;
    }
    if (line.startsWith('### ')) {
      flushList();
      flushPara();
      const text = line.slice(4).trim();
      blocks.push({ type: 'h3', id: slugifyBlogTitle(text), text });
      continue;
    }
    if (line.startsWith('## ')) {
      flushList();
      flushPara();
      const text = line.slice(3).trim();
      blocks.push({ type: 'h2', id: slugifyBlogTitle(text), text });
      continue;
    }
    if (line.startsWith('> ')) {
      flushList();
      flushPara();
      blocks.push({ type: 'quote', text: line.slice(2).trim() });
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      flushPara();
      listItems.push(line.replace(/^[-*]\s+/, '').trim());
      continue;
    }
    flushList();
    paraLines.push(line);
  }
  flushList();
  flushPara();
  return blocks;
}

function formatInlineHtml(str = '') {
  return escapeHtmlText(str)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:#efede6;padding:1px 5px;border-radius:4px;font-family:monospace;font-size:0.92em;">$1</code>');
}

export function renderBlogPostBloggerHtml(post, { siteOrigin = BLOG_METADATA.fallbackOrigin, syndicationDomain = BLOG_METADATA.brandName } = {}) {
  const blocks = parseBlogBlocks(post.content);
  const articleUrl = `${siteOrigin.replace(/\/+$/, '')}/blog/${post.slug}`;
  const bodyHtml = blocks
    .map((b) => {
      if (b.type === 'h2') return `<h2 style="font-family:Georgia,serif;color:#141413;margin:28px 0 10px;line-height:1.25;">${formatInlineHtml(b.text)}</h2>`;
      if (b.type === 'h3') return `<h3 style="font-family:Georgia,serif;color:#141413;margin:22px 0 8px;line-height:1.3;">${formatInlineHtml(b.text)}</h3>`;
      if (b.type === 'quote') {
        return `<blockquote style="margin:18px 0;padding:12px 16px;border-left:4px solid #0f5132;background:#f3f1eb;color:#141413;font-style:italic;">${formatInlineHtml(b.text)}</blockquote>`;
      }
      if (b.type === 'list') {
        const items = b.items.map((it) => `<li style="margin-bottom:6px;line-height:1.6;">${formatInlineHtml(it)}</li>`).join('\n');
        return `<ul style="margin:12px 0 18px 20px;padding:0;color:#2b2a27;">\n${items}\n</ul>`;
      }
      return `<p style="margin:0 0 16px;line-height:1.72;color:#2b2a27;font-size:16px;">${formatInlineHtml(b.text)}</p>`;
    })
    .join('\n');

  const tagPills = (post.tags || [])
    .map((t) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:3px 10px;border:1px solid #cfc9bc;border-radius:999px;font-size:12px;color:#0f5132;background:#edf6f0;">${escapeHtmlText(t)}</span>`)
    .join('');

  return `<!-- Ready for Blogger / Blogspot HTML View (${escapeHtmlText(syndicationDomain)}) -->
<article style="max-width:760px;margin:0 auto;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#141413;background:#faf9f6;padding:24px;border:1px solid #ded8cc;border-radius:12px;">
  <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#0f5132;font-weight:700;margin-bottom:8px;">
    ${escapeHtmlText(post.category)} · ${post.readMinutes} min read
  </div>
  <h1 style="font-family:Georgia,serif;font-size:30px;line-height:1.2;margin:0 0 12px;color:#141413;">${escapeHtmlText(post.title)}</h1>
  <p style="font-size:17px;line-height:1.55;color:#4a4843;margin:0 0 18px;border-bottom:1px solid #ded8cc;padding-bottom:16px;">${escapeHtmlText(post.excerpt)}</p>
  ${bodyHtml}
  <div style="margin-top:24px;padding-top:16px;border-top:1px solid #ded8cc;">
    ${tagPills}
    <p style="font-size:13px;color:#5c5850;margin:12px 0 0;">
      Published by <strong>${escapeHtmlText(post.author)}</strong> · Original interactive version:
      <a href="${escapeHtmlText(articleUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0f5132;font-weight:600;">${escapeHtmlText(articleUrl)}</a>
    </p>
  </div>
</article>`;
}

export function renderBlogPostMarkdown(post, { siteOrigin = BLOG_METADATA.fallbackOrigin, syndicationDomain = BLOG_METADATA.brandName } = {}) {
  const isoDate = new Date(post.publishedAt || Date.now()).toISOString().slice(0, 10);
  const articleUrl = `${siteOrigin.replace(/\/+$/, '')}/blog/${post.slug}`;
  return `---
title: "${post.title.replace(/"/g, '\\"')}"
slug: "${post.slug}"
date: "${isoDate}"
category: "${post.category.replace(/"/g, '\\"')}"
author: "${post.author.replace(/"/g, '\\"')}"
tags: [${(post.tags || []).map((t) => `"${t.replace(/"/g, '\\"')}"`).join(', ')}]
readMinutes: ${post.readMinutes}
canonical: "${articleUrl}"
syndicationTarget: "${syndicationDomain}"
excerpt: "${post.excerpt.replace(/"/g, '\\"')}"
---

# ${post.title}

*${post.excerpt}*

${post.content}

---
Source & interactive tools: ${articleUrl}
`;
}

export function buildBloggerAtomXml(posts = [], { siteOrigin = BLOG_METADATA.fallbackOrigin, syndicationDomain = BLOG_METADATA.brandName, blogTitle = `${syndicationDomain} — ads Blog` } = {}) {
  const origin = siteOrigin.replace(/\/+$/, '');
  const updatedIso = new Date(
    Math.max(Date.parse('2027-01-01T00:00:00Z'), ...posts.map((p) => Number(p.updatedAt) || 0))
  ).toISOString();

  const entries = posts
    .map((post, idx) => {
      const pubIso = new Date(post.publishedAt || Date.now()).toISOString();
      const updIso = new Date(post.updatedAt || post.publishedAt || Date.now()).toISOString();
      const html = renderBlogPostBloggerHtml(post, { siteOrigin: origin, syndicationDomain });
      const labelCats = [post.category, ...(post.tags || [])]
        .filter(Boolean)
        .map((label) => `    <category scheme="http://www.blogger.com/atom/ns#" term="${escapeXmlText(label)}" />`)
        .join('\n');
      return `  <entry>
    <id>tag:${escapeXmlText(syndicationDomain)},2027:post-${idx + 1}-${escapeXmlText(post.slug)}</id>
    <published>${pubIso}</published>
    <updated>${updIso}</updated>
    <category scheme="http://schemas.google.com/g/2005#kind" term="http://schemas.google.com/blogger/2008/kind#post" />
${labelCats}
    <title type="text">${escapeXmlText(post.title)}</title>
    <content type="html">${escapeXmlText(html)}</content>
    <link rel="alternate" type="text/html" href="${escapeXmlText(`${origin}/blog/${post.slug}`)}" title="${escapeXmlText(post.title)}" />
    <author>
      <name>${escapeXmlText(post.author)}</name>
    </author>
  </entry>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>tag:${escapeXmlText(syndicationDomain)},2027:blog-export</id>
  <title type="text">${escapeXmlText(blogTitle)}</title>
  <subtitle type="text">Verified 2026–2027 advertising research, Easy-to-Enterprise ad networks, India RPM math, and cyclic paragraph ad stacks.</subtitle>
  <updated>${updatedIso}</updated>
  <link rel="alternate" type="text/html" href="${escapeXmlText(`${origin}/blog`)}" />
  <generator version="2.2.0">${escapeXmlText(origin)}</generator>
${entries}
</feed>`;
}

export function buildRssXml(posts = [], { siteOrigin = BLOG_METADATA.fallbackOrigin, blogTitle = 'ads Blog — Research, Ad Networks & Stack Engineering', blogDescription = 'Verified 2026–2027 articles on AI slop, 22 ad companies & Q3 2026 profits, beginner RPM math, privacy/bots, and cyclic ad stacks.' } = {}) {
  const origin = siteOrigin.replace(/\/+$/, '');
  const lastBuild = new Date(
    Math.max(Date.parse('2027-01-01T00:00:00Z'), ...posts.map((p) => Number(p.updatedAt) || 0))
  ).toUTCString();

  const items = posts
    .map((p) => {
      const link = `${origin}/blog/${p.slug}`;
      const pubDate = new Date(p.publishedAt || Date.now()).toUTCString();
      return `    <item>
      <title>${escapeXmlText(p.title)}</title>
      <link>${escapeXmlText(link)}</link>
      <guid isPermaLink="true">${escapeXmlText(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXmlText(p.category)}</category>
      <description>${escapeXmlText(p.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXmlText(blogTitle)}</title>
    <link>${escapeXmlText(`${origin}/blog`)}</link>
    <description>${escapeXmlText(blogDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXmlText(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
}

// 5 verified built-in blog posts derived exclusively from repo's Jan 2027 primary-sourced research
export const BUILTIN_BLOG_POSTS = [
  {
    id: 'builtin-ai-slop-2027',
    slug: 'ai-slop-digital-advertising-2027',
    title: 'AI Slop in Digital Advertising: Verified 2026–2027 Data, Investigations & Rules',
    excerpt:
      'What TAG, ANA, Fiducia, NewsGuard, DoubleVerify, and 2026 disclosure laws actually proved about AI slop, MFA clones, viewability illusions, and brand waste.',
    category: 'AI Slop & Quality',
    tags: ['AI Slop', 'Programmatic', 'EU AI Act', 'NewsGuard', 'Jan 2027'],
    author: 'ads Research Desk',
    featured: true,
    status: 'published',
    isPublic: true,
    sourceLabel: 'TAG / ANA / Fiducia, NewsGuard, DoubleVerify, VAB & EU AI Act (2026–2027)',
    createdAt: Date.parse('2027-01-01T08:00:00Z'),
    updatedAt: Date.parse('2027-01-01T08:00:00Z'),
    publishedAt: Date.parse('2027-01-01T08:00:00Z'),
    content: `## Why "AI Slop" Became Advertising's Biggest Quality Problem

Merriam-Webster and the American Dialect Society both named **"slop"** their 2025 Word of the Year, defining AI slop as low-quality digital content produced in quantity with AI to harvest clicks, views, or ad impressions. By mid-2026, industry verification bodies drew a practical line: using AI as a production assistant is **not** slop, whereas mass-producing synthetic articles or videos purely to trigger programmatic payouts with little human editing **is**.

## What the TAG / ANA / Fiducia Q1 2026 Benchmark Found

Published July 28, 2026 across 233 million URLs and 4.45 billion impressions, the first rigorous open-web measurement of AI slop uncovered a counterintuitive trap: automated quality filters often **rewarded** slop sites instead of blocking them.

- **1.3% to 2.4%** of measured open-web programmatic spend landed on AI slop domains (with individual advertiser exposure ranging from 0.11% to 13.84%).
- Slop sites posted **0.05% invalid traffic (IVT)** versus **0.32%** on clean publisher inventory—because crawlers saw tidy above-the-fold layouts.
- Viewability reached **77.2%** on slop sites versus **74.9%** on clean sites, earning "premium" grades over 70% of the time and a higher TrueCPM (**$7.08 vs. $6.15**).
- **30.0%** of identified AI slop domains were templated clone sites—25× the 1.2% rate seen on clean publishers.
- Applying those shares to eMarketer's forecast, the Video Advertising Bureau (VAB) estimated **$530.1M to $978.7M** in annual U.S. programmatic display spend flows to slop websites.

## Major Investigations: NewsGuard, DoubleVerify & DecryptAds

Independent forensics revealed both brand-safety embarrassment and security risk. On December 10, 2026, **NewsGuard** reported tracking **6,032 global AI content farms**; on just 42 sampled sites with measurable spend, **439 companies** (including 141 major U.S. brands) spent **$3.02M** automatically. Earlier in 2026, **DoubleVerify's AutoBait** investigation uncovered 200+ slideshow MFA domains, and **DecryptAds** traced roughly 400 AI recipe sites linked to 2,116 ad-funded domains—two sales houses handled ads.txt for 96% of them.

> Note on citation hygiene: the viral claim of "$172B in ad fraud by 2028" does not appear on Juniper Research's website, whose newest public forecast remains $68B for 2022.

## Consumer Backlash and 2026 Disclosure Laws

In the **IAB "The AI Gap Widens" (2026)** survey, **82%** of ad executives assumed younger audiences felt positive about AI-generated ads, yet only **45%** actually did—a **37-point perception gap**. A June 2026 Harris Poll (with 4As and Infillion) reported **78%** of consumers say AI makes ads feel less authentic and **73%** trust suspected AI-made ads less.

- **EU AI Act Article 50 (effective Aug 2, 2026):** Requires visible or audible disclosure of realistic AI-generated images, video, and audio by first exposure (fines up to €15M or 3% of global turnover).
- **India (MeitY IT Amendment Rules & ASCI Guidelines):** MeitY notified synthetically generated information rules in Feb 2026; ASCI's labeling guidelines took effect Dec 29, 2026.
- **New York & FTC:** NY mandated conspicuous labels on ads using AI human performers on June 9, 2026, alongside ongoing FTC bans on fabricated testimonials.

## Practical Checklist to Stay Clean and Profitable

If you publish articles or run campaigns, prioritize transparent authorship, genuine human editing, a clean \`ads.txt\`, clear **Sponsored** labeling, and reserved ad containers with zero dark patterns. Explore the interactive charts, compliance checklist, and all 44 cited sources on **Ad's Research**.`
  },
  {
    id: 'builtin-22-ad-companies-profits',
    slug: '22-ad-companies-easy-to-enterprise-profits-2027',
    title: '22 Ad Companies Ranked Easy → Enterprise with Q3 2026 Profits (USD & INR)',
    excerpt:
      'From zero-minimum starter networks (Adsterra, Monetag, HilltopAds) through AdSense, Raptive, and Mediavine up to Google, Meta, Amazon, AppLovin, and Taboola SEC profits.',
    category: 'Ad Companies & Profits',
    tags: ['Ad Networks', 'AdSense', 'Adsterra', 'Q3 2026 Profits', 'INR'],
    author: 'ads Research Desk',
    featured: true,
    status: 'published',
    isPublic: true,
    sourceLabel: 'SEC Q3 2026 / FY25 Filings & Official Network Docs (1 USD ≈ ₹93.53 INR)',
    createdAt: Date.parse('2026-12-30T10:00:00Z'),
    updatedAt: Date.parse('2027-01-01T07:50:00Z'),
    publishedAt: Date.parse('2026-12-30T10:00:00Z'),
    content: `## Clarifying "TerraAds" Before You Start

Many beginners search for "TerraAds," though there is no major ad network officially operating under that name. In almost every case, publishers are looking for **Adsterra**—the well-known zero-minimum network listed first in our Easy tier.

## Revenue Is Not Profit: Lessons from Q3 2026 SEC Filings

Headline ad revenue hides wildly different business models. Looking at audited Q3 2026 and FY 2025 filings side by side makes the margin gap unmistakable:

- **Alphabet / Google (Q3 2026):** Massive scale with **$26.2B quarterly net income** (and $240.89B gross ad revenue across 9M 2026).
- **AppLovin:** Automated AI mobile mediation delivered **$1.44B net income on $2.18B revenue**—a **66% net margin** with roughly 900 employees.
- **Taboola:** Generated **$462.3M** in Q3 2026 revenue yet kept **$18.4M net income (4.0% net margin)** because most ad dollars go back to publishers as traffic acquisition cost (TAC).
- **Teads Holding Co. (merged with Outbrain):** Posted a **$325.5M net loss** in Q3 2026 as revenue fell 26.3%, illustrating how thin open-web moats compress under pressure.

## The Easy → High Publisher Ladder (USD & INR at ₹93.53/$1)

Using the January 1, 2027 XE close of **1 USD ≈ ₹93.53 INR**, publishers typically move through four clear stages rather than staying stuck on low-RPM units:

- **Tier 1 · Easy Starter ($5–$50/mo | ₹470–₹4,680):** Adsterra, Monetag, HilltopAds, and PropellerAds offer fast approval and low **$5 minimums (≈₹468)** with zero traffic threshold—ideal for testing layout mechanics, though RPMs are modest.
- **Tier 2 · Medium & Contextual ($50–$500/mo | ₹4,680–₹46,765):** Google AdSense ($100 / ≈₹9,353 payout threshold), Journey by Mediavine (5k sessions), RevContent, Media.net, MGID, and Carbon/EthicalAds.
- **Tier 3 · Strict Header Bidding ($500–$15,000/mo | ₹46,765–₹14.0L):** Raptive (25k pageviews) and Mediavine Main (75%–90% rev share) alongside Ezoic lift RPM 2×–4× on high-intent Tier-1 content.
- **Tier 4 · Enterprise & Walled Gardens ($15k–$100k+/mo to billions):** Amazon Ads & APS, Magnite, PubMatic, The Trade Desk, AppLovin, Meta Ads, and Google Ads dominate programmatic exchange and direct walled-garden budgets.

## Private vs. Public Transparency

Only publicly traded companies publish audited SEC revenue and margin numbers. Private publisher networks—including **Adsterra, Monetag, HilltopAds, PropellerAds, RevContent, Media.net, Journey by Mediavine, MGID, Carbon Ads & EthicalAds, Raptive, Mediavine, and Ezoic**—are honestly marked as undisclosed on our **Ad's Companies** directory rather than guessed.

> Tip: Compare all 22 companies interactively by difficulty tier, payout threshold, mechanics, pros, trade-offs, and verified sources on the **Ad's Companies** page.`
  },
  {
    id: 'builtin-beginner-cpm-cpc-rpm-india',
    slug: 'beginners-guide-online-ads-cpm-cpc-rpm-india',
    title: "Beginner's Guide to Online Ads: CPM, CPC, CPA, RPM & Real India Math",
    excerpt:
      'Zero-jargon breakdown of how advertisers pay, how publishers actually earn their first $100 (₹9,353 INR), and why geography creates a 10×–30× revenue gap.',
    category: 'Beginner Guides',
    tags: ['CPM', 'CPC', 'RPM', 'India Ads', 'Beginner Guide'],
    author: 'ads Editorial Team',
    featured: false,
    status: 'published',
    isPublic: true,
    sourceLabel: 'dentsu-e4m India Report, WordStream/LocaliQ & XE FX Jan 1, 2027',
    createdAt: Date.parse('2026-12-28T09:00:00Z'),
    updatedAt: Date.parse('2027-01-01T07:50:00Z'),
    publishedAt: Date.parse('2026-12-28T09:00:00Z'),
    content: `## Four Pricing Rules Every Publisher Needs to Know

Online advertising looks complicated until you strip away the acronyms. Almost every transaction relies on four simple rules:

- **CPM (Cost Per Mille):** What an advertiser pays per **1,000 ad impressions** (views). Formula: \`(Spend / Impressions) × 1,000\`.
- **CPC (Cost Per Click):** What an advertiser pays when someone actually clicks an ad. Formula: \`Spend / Clicks\`.
- **CPA / CPL (Cost Per Action or Lead):** Payment triggered only after a signup, form submission, or purchase.
- **RPM (Revenue Per Mille):** What **you as the publisher** earn per **1,000 pageviews** after network fees. Formula: \`(Earnings / Pageviews) × 1,000\`.

## Real India Math: Reaching Your First $100 (₹9,353 INR)

At **₹93.53 per USD** (Jan 1, 2027 close), hitting Google AdSense's **$100** payout minimum equals roughly **₹9,353**. On a general Indian website earning **₹50 to ₹250 RPM**, reaching that first withdrawal takes roughly **37,000 to 187,000 pageviews**.

Meanwhile, the **dentsu-e4m India Digital Advertising Report** tracks rapid local expansion—India's digital ad market is moving from **₹71,621 Cr toward ₹98,034 Cr**, driven by mobile video, social feeds, and search. Still, U.S. personal finance, insurance, or developer pages routinely command **10× to 30× higher RPMs** than general entertainment pages for identical traffic volume.

## Keep Margins High and Accounts Safe

Solo website owners running clean evergreen content or free web tools (calculators, converters, directories) keep **60%–85% net profit** because hosting, domains, and analytics cost just $5–$50/month. Never use fake clicks, auto-refresh tricks, or bot traffic—ad networks detect invalid traffic aggressively and forfeit balances permanently.

Try plugging your own monthly pageviews, audience country, and niche into our interactive **RPM Calculator** inside **Ad's Research** to test realistic ranges before investing.`
  },
  {
    id: 'builtin-cyclic-ad-stacks-formats',
    slug: 'cyclic-paragraph-ad-stacks-auto-format-detection',
    title: 'How Cyclic 1 → 2 → 3 → 1 Paragraph Ad Stacks & Auto Format Detection Work',
    excerpt:
      'Inside the architecture of adsweb.cloud.run: deterministic round-robin queues, 9 standardized ad unit detectors, clean inline embeds, gzip feeds, and zero-CLS containers.',
    category: 'Ad Stack Engineering',
    tags: ['Ad Stack', 'Architecture', 'CLS', 'Formats', 'Open Feeds'],
    author: 'ads Engineering',
    featured: false,
    status: 'published',
    isPublic: true,
    sourceLabel: 'ads Platform Engineering Docs (v2.1+)',
    createdAt: Date.parse('2026-12-26T12:00:00Z'),
    updatedAt: Date.parse('2027-01-01T18:10:00Z'),
    publishedAt: Date.parse('2026-12-26T12:00:00Z'),
    content: `## Why the 1 Paragraph = 1 Ad Cyclic Model Works

Instead of dumping five noisy popups at the top of a page, a **1 Paragraph = 1 Ad** stack interleaves one balanced container between natural reading breaks. Every slot pulls sequentially from a deterministic round-robin queue (**1 → 2 → 3 → 1**), ensuring campaign #2 and #3 receive equal rotation across the entire site—including **Ads**, **Ad's Research**, **Ad's Companies**, **Blog**, and **About**.

## Auto-Detecting 9 Standardized Ad Formats

Whenever an admin pastes a URL, Markdown link, pipe-delimited label, or HTML tag into the **Admin Panel Smart Paste**, \`shared/adFormats.js\` automatically classifies it across 9 standardized units—ignoring false year-pair tokens like \`2025x2026\`:

- **Display Dimensions:** Banner (\`728×90\`, \`468×60\`, \`320×50\`), Rectangle (\`300×250\`, \`336×280\`), Square (\`250×250\`, \`300×300\`), and Skyscraper (\`160×600\`, \`300×600\`).
- **Rich & Dynamic Units:** Full / Interstitial, Popup / Popunder, Native In-Feed, Video (\`.mp4\`, \`.m3u8\`, pre-roll/outstream), and geo-adaptive Smartlink.

## Performance, Security & Open Machine-Readable Feeds

Live cards reserve explicit container dimensions to avoid layout shifts (CLS), load external embeds lazily with centered brand-logo placeholders, open clicked links in new tabs with \`rel="sponsored noopener noreferrer"\`, and fall back gracefully to clean cards when an iframe times out or matches the same origin.

On the backend, Express serves built-in **gzip-compressed** feeds with weak **ETag / 304 Not Modified** support and wildcard CORS so crawlers and AI agents can read everything directly without CAPTCHAs:

- \`/api/public/ads.json\` (supports \`?category=\`, \`?format=\`, \`?q=\`, \`?limit=\`, \`?offset=\`)
- \`/api/public/blog.json\`, \`/rss.xml\`, and \`/api/public/blogger-export.xml\`
- \`/api/public/research.json\`, \`/api/public/companies.json\`, \`/llms.txt\`, and \`/llms-full.txt\``
  },
  {
    id: 'builtin-cookies-adblock-bots-2026',
    slug: 'cookies-ad-blockers-bot-traffic-2026-myths',
    title: 'Cookies, Ad Blockers & Imperva 2026 Bot Traffic Myths Explained',
    excerpt:
      'Why third-party cookies did not vanish in Chrome, how ad blockers reshape open-web inventory, and why 53% of global web traffic is now automated.',
    category: 'Privacy & Bot Traffic',
    tags: ['Cookies', 'Ad Blockers', 'Bot Traffic', 'Imperva 2026', 'AI Search'],
    author: 'ads Research Desk',
    featured: false,
    status: 'published',
    isPublic: true,
    sourceLabel: 'Google Chrome Privacy Updates, Imperva 2026 Bad Bot Report & WPP Media',
    createdAt: Date.parse('2026-12-22T15:00:00Z'),
    updatedAt: Date.parse('2027-01-01T07:50:00Z'),
    publishedAt: Date.parse('2026-12-22T15:00:00Z'),
    content: `## Myth 1: "Third-Party Cookies Are Completely Dead in Chrome"

No. Google dropped its plan to force-block third-party cookies in Chrome in July 2024 and confirmed in April 2025 that it would not ship a standalone deprecation prompt. Still, Safari and Firefox block cross-site cookies by default, making **first-party data, contextual targeting, and high-intent search topics** much safer long-term bets than cookie-only retargeting.

## Myth 2: "All Bot Traffic Is Bad for the Web"

According to the **Imperva 2026 Bad Bot Report**, automated traffic climbed to **53% of all web traffic**—leaving only **47% human**, with **40% bad bots** (scraping, credential stuffing, fake lead submissions, and pixel poisoning) and the rest **good bots** (search engines and legitimate AI indexing agents).

> Good bots that index public research and feeds are fundamentally distinct from Invalid Traffic (IVT) that fakes clicks or poisons Smart Bidding conversions.

That is why this platform keeps all public pages and JSON/RSS feeds permanently open to crawlers and AI agents (\`Allow: /\`, wildcard CORS, zero CAPTCHAs), while protecting write routes and ad-network economics strictly inside Firebase Auth + Firestore Security Rules.

## Myth 3: "Banner Ads Alone Will Survive AI Answer Search"

Heading into 2027, **WPP Media** forecasts ad spending inside AI answer experiences (Google AI Overviews, AI Mode, and ChatGPT) to more than double from **$9.8B in 2026 to $22.9B in 2027**, and surpass **$120B by 2030**. Publishers who rely exclusively on generic rewrite blogs risk losing clicks to AI summaries—whereas **original data benchmarks, interactive calculators, clean tooling, and verified primary-source directories** keep readers returning directly.

## What to Do Right Now

- Audit your analytics for impossible bounce spikes, fake form leads, and suspicious referral spikes that poison automated ad bidding.
- Reserve clean ad dimensions and never use intrusive overlays—aggressive ads drive even higher ad-blocker adoption and bounce rates.
- Publish transparent, machine-readable summaries (\`llms.txt\`, \`rss.xml\`, structured JSON-LD) so search and AI assistants cite your original work properly.`
  }
];
