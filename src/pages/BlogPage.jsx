import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Rss,
  Search,
  Sparkles,
  Tag
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import {
  BLOG_METADATA,
  BUILTIN_BLOG_POSTS,
  filterBlogPosts,
  mergeBlogPosts,
  parseBlogBlocks,
  renderBlogPostBloggerHtml,
  renderBlogPostMarkdown
} from '../../shared/blogData.js';
import { DEFAULT_SETTINGS } from '../../shared/siteConfig.js';

function renderInlineFormatted(text = '') {
  // Safe React tokenizer supporting **bold** and `code` without dangerouslySetInnerHTML
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatDate(ts) {
  const n = Number(ts) || 0;
  if (!n) return 'Jan 1, 2027';
  try {
    return new Date(n).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return 'Jan 1, 2027';
  }
}

export function BlogPage({
  route = '/blog',
  snapshot,
  globalPointer,
  settings: propSettings,
  onNavigate
}) {
  const ads = snapshot?.ads || [];
  const cfg = { ...DEFAULT_SETTINGS, ...(propSettings || snapshot?.settings || {}) };
  const showAds = cfg.showBlogAds !== false && cfg.showParagraphAds !== false;
  const freq = Math.max(1, Number(cfg.paragraphFrequency) || 1);
  const syndicationDomain = cfg.blogSyndicationDomain || BLOG_METADATA.brandName;
  const syndicationHref = /^https?:\/\//i.test(syndicationDomain.trim())
    ? syndicationDomain.trim()
    : `https://${syndicationDomain.trim().replace(/^\/+|\/+$/g, '')}/`;

  const [posts, setPosts] = useState(() => mergeBlogPosts([], BUILTIN_BLOG_POSTS));
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [copiedState, setCopiedState] = useState('');
  const [copyWarning, setCopyWarning] = useState('');
  const [readProgress, setReadProgress] = useState(0);
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  // Load live merged posts (Firestore overrides + built-ins) from open public feed
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    fetch('/api/public/blog.json', { cache: 'no-store', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.posts)) return;
        setPosts(data.posts);
      })
      .catch(() => {
        // Fallback smoothly to built-in posts when offline
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [snapshot?.blogLastModified, snapshot?.totalPublishedPosts]);

  const activeSlug = useMemo(() => {
    if (!route.startsWith('/blog/')) return '';
    return route.slice('/blog/'.length).replace(/\/+$/, '').toLowerCase();
  }, [route]);

  const activePost = useMemo(
    () => (activeSlug ? posts.find((p) => p.slug === activeSlug) || null : null),
    [activeSlug, posts]
  );

  // Reading progress indicator for article pages
  useEffect(() => {
    if (!activePost) {
      setReadProgress(0);
      return undefined;
    }
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(100);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activePost]);

  // Update document title & description for active blog article
  useEffect(() => {
    if (!activePost) return;
    const siteName = cfg.siteName || 'ads';
    document.title = `${activePost.title} | ${siteName} Blog`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', activePost.excerpt);
  }, [activePost, cfg.siteName]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category))).sort()],
    [posts]
  );
  const allTags = useMemo(
    () => Array.from(new Set(posts.flatMap((p) => p.tags || []))).sort(),
    [posts]
  );
  const filteredPosts = useMemo(
    () => filterBlogPosts(posts, { category: categoryFilter, tag: tagFilter, q: searchQuery, sort: sortBy }),
    [posts, categoryFilter, tagFilter, searchQuery, sortBy]
  );

  const totalReadMins = useMemo(
    () => posts.reduce((sum, p) => sum + (Number(p.readMinutes) || 1), 0),
    [posts]
  );

  const copyText = async (labelKey, text) => {
    setCopyWarning('');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      setCopiedState(labelKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedState(''), 2000);
    } catch {
      setCopyWarning('Copy blocked by browser permissions. Use the download button or copy manually.');
    }
  };

  const slotCounter = { n: 0, p: 0 };
  const maybeRenderSlot = (compact = true) => {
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
        compact={compact}
      />
    );
  };

  // Article Reader View (/blog/:slug)
  if (activeSlug) {
    if (!activePost) {
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: '640px', textAlign: 'center', padding: '48px 16px' }}>
            <div className="section-kicker">Blog Article Not Found</div>
            <h1>That blog post could not be found</h1>
            <p>It may have been moved to draft status or renamed. Browse all published articles below.</p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('/blog')}>
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Blog
            </button>
          </div>
        </section>
      );
    }

    const blocks = parseBlogBlocks(activePost.content);
    const headings = blocks.filter((b) => b.type === 'h2' || b.type === 'h3');
    const origin = typeof window !== 'undefined' ? window.location.origin : BLOG_METADATA.fallbackOrigin;
    const articleUrl = `${origin}/blog/${activePost.slug}`;
    const bloggerHtml = renderBlogPostBloggerHtml(activePost, { siteOrigin: origin, syndicationDomain });
    const markdown = renderBlogPostMarkdown(activePost, { siteOrigin: origin, syndicationDomain });
    const related = posts.filter((p) => p.slug !== activePost.slug).slice(0, 3);

    return (
      <>
        <div className="reading-progress-track" aria-hidden="true">
          <div className="reading-progress-fill" style={{ width: `${readProgress}%` }} />
        </div>

        <section className="hero">
          <div className="container" style={{ maxWidth: '960px' }}>
            <div style={{ marginBottom: '12px' }}>
              <a
                href="/blog"
                className="btn btn-sm btn-ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blog');
                }}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                All Blog Posts
              </a>
            </div>
            <div className="hero-eyebrow" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span>{activePost.category}</span>
              <span>·</span>
              <span>{formatDate(activePost.publishedAt)}</span>
              <span>·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} aria-hidden="true" /> {activePost.readMinutes} min read
              </span>
              {activePost.featured ? <span className="slot-tag">Featured</span> : null}
            </div>
            <h1 className="blog-article-title">{activePost.title}</h1>
            <p className="hero-lead">{activePost.excerpt}</p>

            <div className="blog-meta-bar">
              <span>By <strong>{activePost.author}</strong></span>
              {activePost.sourceLabel ? (
                <span className="slot-hint">Sources: {activePost.sourceLabel}</span>
              ) : null}
            </div>

            <div className="blog-export-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => copyText('link', articleUrl)}
              >
                {copiedState === 'link' ? <Check size={13} /> : <Copy size={13} />}
                {copiedState === 'link' ? 'Link Copied' : 'Copy Link'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => copyText('blogger', bloggerHtml)}
              >
                {copiedState === 'blogger' ? <Check size={13} /> : <Code2 size={13} />}
                {copiedState === 'blogger' ? 'Copied Blogger HTML' : 'Copy Blogger HTML'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => downloadTextFile(`${activePost.slug}.md`, markdown, 'text/markdown;charset=utf-8')}
              >
                <Download size={13} /> Markdown (.md)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => downloadTextFile(`${activePost.slug}-blogger.html`, bloggerHtml, 'text/html;charset=utf-8')}
              >
                <FileText size={13} /> Blogger HTML File
              </button>
            </div>
            {copyWarning ? <div className="alert alert-warn" role="status" style={{ marginTop: '10px' }}>{copyWarning}</div> : null}
          </div>
        </section>

        <section className="section">
          <div className="container blog-article-layout">
            <article className="editorial-flow blog-article-body">
              {blocks.map((block, idx) => {
                if (block.type === 'h2') {
                  return <h2 key={`${block.id}-${idx}`} id={block.id} className="editorial-subheading anchor-target">{block.text}</h2>;
                }
                if (block.type === 'h3') {
                  return <h3 key={`${block.id}-${idx}`} id={block.id} className="blog-h3 anchor-target">{block.text}</h3>;
                }
                if (block.type === 'quote') {
                  return (
                    <div key={`quote-${idx}`} className="editorial-pair">
                      <blockquote className="blog-quote">{renderInlineFormatted(block.text)}</blockquote>
                      {maybeRenderSlot(true)}
                    </div>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <div key={`list-${idx}`} className="editorial-pair">
                      <ul className="blog-list">
                        {block.items.map((item, liIdx) => (
                          <li key={liIdx}>{renderInlineFormatted(item)}</li>
                        ))}
                      </ul>
                      {maybeRenderSlot(true)}
                    </div>
                  );
                }
                return (
                  <div key={`para-${idx}`} className="editorial-pair">
                    <p className="editorial-paragraph">{renderInlineFormatted(block.text)}</p>
                    {maybeRenderSlot(true)}
                  </div>
                );
              })}

              {(activePost.tags || []).length > 0 ? (
                <div className="blog-tags-footer">
                  <Tag size={14} aria-hidden="true" />
                  {activePost.tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setTagFilter(t);
                        onNavigate('/blog');
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              ) : null}
            </article>

            <aside className="blog-sidebar">
              {headings.length > 0 ? (
                <div className="card blog-toc-card">
                  <div className="section-kicker" style={{ marginBottom: '8px' }}>On This Page</div>
                  <nav aria-label="Article table of contents" className="blog-toc-list">
                    {headings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`blog-toc-link ${h.type === 'h3' ? 'is-nested' : ''}`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </div>
              ) : null}

              <div className="card blog-syndication-card">
                <div className="section-kicker" style={{ marginBottom: '6px' }}>
                  <Globe size={12} aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: '4px' }} />
                  Blogger / Blogspot Ready
                </div>
                <p style={{ fontSize: '0.84rem', marginBottom: '10px' }}>
                  Live mirror:{' '}
                  <a href={syndicationHref} target="_blank" rel="noopener noreferrer">
                    <code>{syndicationDomain}</code>
                  </a>
                  . Copy the inline-styled HTML snippet and paste it into Blogger HTML view, or
                  download the full Atom XML import.
                </p>
                <a
                  href="/api/public/blogger-export.xml?download=1"
                  className="btn btn-sm"
                  style={{ width: '100%' }}
                >
                  <Download size={13} /> Full Blogger XML Export
                </a>
              </div>
            </aside>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">Continue Reading</div>
                <h2>More posts from the blog</h2>
              </div>
              <div className="cards-grid-3">
                {related.map((post) => (
                  <article key={post.slug} className="card blog-card">
                    <div className="label-row" style={{ marginBottom: '6px' }}>
                      <span className="slot-tag slot-tag-neutral">{post.category}</span>
                      <span className="slot-hint mono">{post.readMinutes} min</span>
                    </div>
                    <h3>
                      <a
                        href={`/blog/${post.slug}`}
                        className="blog-card-title-link"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/blog/${post.slug}`);
                        }}
                      >
                        {post.title}
                      </a>
                    </h3>
                    <p style={{ fontSize: '0.88rem', flex: 1 }}>{post.excerpt}</p>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onNavigate(`/blog/${post.slug}`)}
                    >
                      Read Article <ArrowRight size={13} />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </>
    );
  }

  // Blog Index View (/blog)
  const featuredPost = filteredPosts.find((p) => p.featured) || null;
  const listPosts = featuredPost && !searchQuery && categoryFilter === 'All' && !tagFilter
    ? filteredPosts.filter((p) => p.slug !== featuredPost.slug)
    : filteredPosts;

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">
            Page 4 of 5 · {syndicationDomain} · {BLOG_METADATA.edition}
          </div>
          <h1>Blog &amp; Blogpost Library: verified ad research, profits &amp; guides.</h1>
          <div className="editorial-flow" style={{ marginTop: '12px' }}>
            <div className="editorial-pair">
              <p className="hero-lead" style={{ margin: 0 }}>
                In-depth articles prepared for{' '}
                <a href={syndicationHref} target="_blank" rel="noopener noreferrer">
                  <strong>{syndicationDomain}</strong>
                </a>
                , RSS readers, and Blogger/Blogspot import—paired with cyclic <code>1 → 2 → 3 → 1</code>{' '}
                ad slots between paragraphs and zero-auth JSON/XML feeds for bots and AI agents.
              </p>
              {maybeRenderSlot(true)}
            </div>
          </div>

          <div className="hero-actions" style={{ marginTop: '16px' }}>
            <a href="/api/public/blogger-export.xml?download=1" className="btn btn-primary btn-sm">
              <Download size={14} aria-hidden="true" />
              Download Blogger XML Export
            </a>
            <a href={syndicationHref} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <Globe size={14} aria-hidden="true" />
              Open {syndicationDomain}
            </a>
            <a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <Rss size={14} aria-hidden="true" />
              RSS 2.0 Feed
            </a>
            <a href="/api/public/blog.json" target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <ExternalLink size={14} aria-hidden="true" />
              blog.json API
            </a>
          </div>

          <div className="stat-strip" style={{ marginTop: '20px' }}>
            <div className="stat-item">
              <div className="stat-value" style={{ color: 'var(--accent)' }}>{posts.length}</div>
              <div className="stat-label">Published Blog Posts</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{Math.max(0, categories.length - 1)}</div>
              <div className="stat-label">Topic Categories</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{totalReadMins}m</div>
              <div className="stat-label">Total Read Time</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">RSS + XML</div>
              <div className="stat-label">Blogger Ready Exports</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card blog-controls-card" style={{ marginBottom: '20px' }}>
            <div className="toolbar" style={{ marginBottom: '12px' }}>
              <div className="chip-row" role="group" aria-label="Filter posts by category">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <select
                className="select select-sm"
                aria-label="Sort blog posts"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Sort: Featured &amp; Newest</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="read-time">Sort: Longest Read</option>
                <option value="title">Sort: Title (A–Z)</option>
              </select>
            </div>

            <div className="company-filter-bar">
              <div className="search-input-wrap" style={{ flex: '1 1 260px' }}>
                <Search size={14} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="input input-sm"
                  placeholder="Search articles, AI slop, AdSense, India, bots..."
                  aria-label="Search blog posts"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {tagFilter ? (
                <button type="button" className="btn btn-sm btn-active-emerald" onClick={() => setTagFilter('')}>
                  Tag: {tagFilter} ×
                </button>
              ) : null}

              {(categoryFilter !== 'All' || tagFilter || searchQuery) ? (
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    setCategoryFilter('All');
                    setTagFilter('');
                    setSearchQuery('');
                  }}
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
          </div>

          {featuredPost && !searchQuery && categoryFilter === 'All' && !tagFilter ? (
            <article className="card blog-featured-card" style={{ marginBottom: '22px' }}>
              <div className="label-row" style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="slot-tag">
                    <Sparkles size={11} style={{ marginRight: '4px' }} /> Featured Post
                  </span>
                  <span className="format-badge">{featuredPost.category}</span>
                </div>
                <span className="slot-hint mono">
                  {formatDate(featuredPost.publishedAt)} · {featuredPost.readMinutes} min read
                </span>
              </div>
              <h2 style={{ marginBottom: '8px' }}>
                <a
                  href={`/blog/${featuredPost.slug}`}
                  className="blog-card-title-link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${featuredPost.slug}`);
                  }}
                >
                  {featuredPost.title}
                </a>
              </h2>
              <p className="hero-lead" style={{ marginBottom: '16px', fontSize: '1rem' }}>
                {featuredPost.excerpt}
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate(`/blog/${featuredPost.slug}`)}
                >
                  <BookOpen size={14} aria-hidden="true" /> Read Full Article
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    copyText(
                      `feat-${featuredPost.slug}`,
                      renderBlogPostBloggerHtml(featuredPost, {
                        siteOrigin: typeof window !== 'undefined' ? window.location.origin : BLOG_METADATA.fallbackOrigin,
                        syndicationDomain
                      })
                    )
                  }
                >
                  {copiedState === `feat-${featuredPost.slug}` ? <Check size={13} /> : <Code2 size={13} />}
                  {copiedState === `feat-${featuredPost.slug}` ? 'Copied HTML' : 'Copy Blogger HTML'}
                </button>
              </div>
            </article>
          ) : null}

          {filteredPosts.length === 0 ? (
            <div className="empty-state">
              No blog posts matched your filters. Try clearing your search or category selection.
            </div>
          ) : (
            <div className="blog-cards-grid">
              {listPosts.map((post, idx) => (
                <React.Fragment key={post.slug}>
                  <article className="card blog-card">
                    <div className="label-row" style={{ marginBottom: '8px' }}>
                      <span className="slot-tag slot-tag-neutral">{post.category}</span>
                      <span className="slot-hint mono">
                        {formatDate(post.publishedAt)} · {post.readMinutes}m
                      </span>
                    </div>
                    <h3>
                      <a
                        href={`/blog/${post.slug}`}
                        className="blog-card-title-link"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/blog/${post.slug}`);
                        }}
                      >
                        {post.title}
                      </a>
                    </h3>
                    <p style={{ fontSize: '0.9rem', flex: 1 }}>{post.excerpt}</p>
                    <div className="blog-card-tags">
                      {(post.tags || []).slice(0, 4).map((t) => (
                        <button
                          key={t}
                          type="button"
                          className="slot-tag slot-tag-neutral blog-tag-btn"
                          onClick={() => setTagFilter(t)}
                        >
                          #{t}
                        </button>
                      ))}
                    </div>
                    <div className="blog-card-footer">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onNavigate(`/blog/${post.slug}`)}
                      >
                        Read Article <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          copyText(
                            post.slug,
                            renderBlogPostBloggerHtml(post, {
                              siteOrigin: typeof window !== 'undefined' ? window.location.origin : BLOG_METADATA.fallbackOrigin,
                              syndicationDomain
                            })
                          )
                        }
                      >
                        {copiedState === post.slug ? <Check size={13} /> : <Code2 size={13} />}
                        {copiedState === post.slug ? 'Copied' : 'Blogger HTML'}
                      </button>
                    </div>
                  </article>

                  {showAds && (idx + 1) % 2 === 0 ? (
                    <div className="company-inline-ad-row">{maybeRenderSlot(true)}</div>
                  ) : null}
                </React.Fragment>
              ))}
            </div>
          )}

          {allTags.length > 0 ? (
            <div className="card" style={{ marginTop: '22px' }}>
              <div className="section-kicker" style={{ marginBottom: '8px' }}>Browse by Topic Tag</div>
              <div className="chip-row">
                {allTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${tagFilter === t ? 'active' : ''}`}
                    onClick={() => setTagFilter((prev) => (prev === t ? '' : t))}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="card alert-info blog-domain-note" style={{ marginTop: '22px' }}>
            <div className="section-kicker" style={{ marginBottom: '4px' }}>
              Publishing to {syndicationDomain} (Blogger / Blogspot)
            </div>
            <p style={{ margin: '0 0 10px', fontSize: '0.9rem' }}>
              Mirror all {posts.length} articles to your live Blogger site{' '}
              <a href={syndicationHref} target="_blank" rel="noopener noreferrer">
                <strong>{syndicationDomain}</strong>
              </a>{' '}
              in under a minute:
            </p>
            <ol className="blog-setup-steps">
              <li>Click <strong>Download Blogger XML Export</strong> above to save <code>adsweb-blogger-export.xml</code>.</li>
              <li>Open Blogger (<strong>Settings</strong> → <strong>Manage blog</strong> → <strong>Import content</strong>) and upload the XML file.</li>
              <li>Or open any article above and click <strong>Copy Blogger HTML</strong> to paste directly into Blogger&rsquo;s HTML view.</li>
              <li>Manage, edit, draft, or add new posts anytime inside the hidden <strong>Admin Panel → Blog Posts</strong> tab.</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
