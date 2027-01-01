---
title: "How Cyclic 1 → 2 → 3 → 1 Paragraph Ad Stacks & Auto Format Detection Work"
slug: "cyclic-paragraph-ad-stacks-auto-format-detection"
date: "2026-12-26"
category: "Ad Stack Engineering"
author: "ads Engineering"
tags: ["Ad Stack", "Architecture", "CLS", "Formats", "Open Feeds"]
readMinutes: 2
canonical: "https://adsweb.cloud.run/blog/cyclic-paragraph-ad-stacks-auto-format-detection"
syndicationTarget: "webadsites.blogspot.com"
excerpt: "Inside the architecture of adsweb.cloud.run: deterministic round-robin queues, 9 standardized ad unit detectors, clean inline embeds, gzip feeds, and zero-CLS containers."
---

# How Cyclic 1 → 2 → 3 → 1 Paragraph Ad Stacks & Auto Format Detection Work

*Inside the architecture of adsweb.cloud.run: deterministic round-robin queues, 9 standardized ad unit detectors, clean inline embeds, gzip feeds, and zero-CLS containers.*

## Why the 1 Paragraph = 1 Ad Cyclic Model Works

Instead of dumping five noisy popups at the top of a page, a **1 Paragraph = 1 Ad** stack interleaves one balanced container between natural reading breaks. Every slot pulls sequentially from a deterministic round-robin queue (**1 → 2 → 3 → 1**), ensuring campaign #2 and #3 receive equal rotation across the entire site—including **Ads**, **Ad's Research**, **Ad's Companies**, **Blog**, and **About**.

## Auto-Detecting 9 Standardized Ad Formats

Whenever an admin pastes a URL, Markdown link, pipe-delimited label, or HTML tag into the **Admin Panel Smart Paste**, `shared/adFormats.js` automatically classifies it across 9 standardized units—ignoring false year-pair tokens like `2025x2026`:

- **Display Dimensions:** Banner (`728×90`, `468×60`, `320×50`), Rectangle (`300×250`, `336×280`), Square (`250×250`, `300×300`), and Skyscraper (`160×600`, `300×600`).
- **Rich & Dynamic Units:** Full / Interstitial, Popup / Popunder, Native In-Feed, Video (`.mp4`, `.m3u8`, pre-roll/outstream), and geo-adaptive Smartlink.

## Performance, Security & Open Machine-Readable Feeds

Live cards reserve explicit container dimensions to avoid layout shifts (CLS), load external embeds lazily with centered brand-logo placeholders, open clicked links in new tabs with `rel="sponsored noopener noreferrer"`, and fall back gracefully to clean cards when an iframe times out or matches the same origin.

On the backend, Express serves built-in **gzip-compressed** feeds with weak **ETag / 304 Not Modified** support and wildcard CORS so crawlers and AI agents can read everything directly without CAPTCHAs:

- `/api/public/ads.json` (supports `?category=`, `?format=`, `?q=`, `?limit=`, `?offset=`)
- `/api/public/blog.json`, `/rss.xml`, and `/api/public/blogger-export.xml`
- `/api/public/research.json`, `/api/public/companies.json`, `/llms.txt`, and `/llms-full.txt`

---
Source & interactive tools: https://adsweb.cloud.run/blog/cyclic-paragraph-ad-stacks-auto-format-detection
