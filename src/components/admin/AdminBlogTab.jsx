import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Pencil,
  RotateCcw,
  Rss,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload
} from 'lucide-react';
import {
  BLOG_BOUNDS,
  BLOG_CATEGORIES,
  BLOG_METADATA,
  BUILTIN_BLOG_POSTS,
  buildBloggerAtomXml,
  estimateReadMinutes,
  mergeBlogPosts,
  normalizeBlogTags,
  parseBlogBlocks,
  renderBlogPostBloggerHtml,
  slugifyBlogTitle,
  validateBlogPostDraft
} from '../../../shared/blogData.js';

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EMPTY_DRAFT = {
  id: null,
  isBuiltin: false,
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: BLOG_CATEGORIES[0],
  tagsText: '',
  author: BLOG_METADATA.defaultAuthor,
  sourceLabel: '',
  featured: false,
  status: 'published',
  createdAt: null,
  publishedAt: null
};

export function AdminBlogTab({
  blogPosts = [],
  blogLoading = false,
  settings = {},
  busy = false,
  onSavePost,
  onDeletePost,
  onTogglePostStatus,
  onToggleFeatured,
  onSeedBuiltinPosts,
  onImportPostsJson,
  flash
}) {
  const syndicationDomain = settings.blogSyndicationDomain || BLOG_METADATA.brandName;
  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : BLOG_METADATA.fallbackOrigin;

  const [draft, setDraft] = useState({ ...EMPTY_DRAFT });
  const [slugTouched, setSlugTouched] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedSlug, setCopiedSlug] = useState('');
  const timerRef = useRef(null);

  const mergedAll = useMemo(
    () => mergeBlogPosts(blogPosts, BUILTIN_BLOG_POSTS, { includeDrafts: true }),
    [blogPosts]
  );

  const firestoreBySlug = useMemo(() => {
    const map = new Map();
    for (const p of blogPosts) {
      if (p?.slug) map.set(p.slug, p);
    }
    return map;
  }, [blogPosts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedAll.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [mergedAll, search, statusFilter]);

  const check = useMemo(() => validateBlogPostDraft(draft), [draft]);
  const readMins = useMemo(() => estimateReadMinutes(draft.content), [draft.content]);

  const resetDraft = () => {
    setDraft({ ...EMPTY_DRAFT });
    setSlugTouched(false);
    setSubmittedOnce(false);
    setShowPreview(false);
  };

  const startEditPost = (post) => {
    const liveMatch = firestoreBySlug.get(post.slug);
    const target = liveMatch || post;
    setDraft({
      id: liveMatch ? liveMatch.id : null,
      isBuiltin: !liveMatch && Boolean(post.isBuiltin),
      title: target.title || '',
      slug: target.slug || '',
      excerpt: target.excerpt || '',
      content: target.content || '',
      category: target.category || BLOG_CATEGORIES[0],
      tagsText: (target.tags || []).join(', '),
      author: target.author || BLOG_METADATA.defaultAuthor,
      sourceLabel: target.sourceLabel || '',
      featured: Boolean(target.featured),
      status: target.status === 'draft' ? 'draft' : 'published',
      createdAt: liveMatch ? liveMatch.createdAt : null,
      publishedAt: target.publishedAt || null
    });
    setSlugTouched(true);
    setSubmittedOnce(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setSubmittedOnce(true);
    if (!check.valid) {
      flash?.('error', Object.values(check.errors)[0] || 'Fix blog post validation errors.');
      return;
    }
    const ok = await onSavePost?.({
      ...draft,
      slug: check.slug,
      tags: normalizeBlogTags(draft.tagsText),
      readMinutes: readMins,
      syndicationDomain
    });
    if (ok) resetDraft();
  };

  const handleCopyBloggerHtml = async (post) => {
    try {
      const html = renderBlogPostBloggerHtml(post, { siteOrigin, syndicationDomain });
      await navigator.clipboard.writeText(html);
      setCopiedSlug(post.slug);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedSlug(''), 1800);
      flash?.('success', `Copied Blogger/Blogspot HTML for "${post.title}".`);
    } catch {
      flash?.('warn', 'Clipboard unavailable. Download the Blogger Atom XML export instead.');
    }
  };

  const handleDownloadBloggerXml = () => {
    const published = mergedAll.filter((p) => p.status === 'published' && p.isPublic);
    const xml = buildBloggerAtomXml(published, { siteOrigin, syndicationDomain });
    downloadFile('adsweb-blogger-export.xml', xml, 'application/atom+xml;charset=utf-8');
    flash?.('success', `Exported ${published.length} published post(s) to adsweb-blogger-export.xml.`);
  };

  const handleExportJson = () => {
    downloadFile(
      `ads-blog-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify({ exportedAt: new Date().toISOString(), syndicationDomain, posts: blogPosts }, null, 2),
      'application/json'
    );
    flash?.('success', `Exported ${blogPosts.length} Firestore blog post(s) to JSON.`);
  };

  const previewBlocks = useMemo(() => (showPreview ? parseBlogBlocks(draft.content) : []), [showPreview, draft.content]);

  return (
    <>
      <div className="admin-section-card">
        <div className="toolbar" style={{ marginBottom: '12px' }}>
          <div>
            <h3 style={{ margin: 0 }}>
              <FilePlus2 size={16} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: '6px', color: 'var(--accent)' }} />
              {draft.id ? 'Edit Blog Post' : draft.isBuiltin ? 'Customize Built-in Post (Saves to Firestore)' : 'Create New Blog Post'}
            </h3>
            <p className="admin-section-desc" style={{ margin: '2px 0 0' }}>
              Posts publish live on <code>/blog/:slug</code>, <code>/rss.xml</code>, <code>/api/public/blog.json</code>, and Blogger export for <code>{syndicationDomain}</code>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${showPreview ? 'btn-active-emerald' : ''}`}
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
              {showPreview ? 'Hide Preview' : 'Preview Post'}
            </button>
            {(draft.id || draft.isBuiltin || draft.title || draft.content) ? (
              <button type="button" className="btn btn-sm btn-ghost" onClick={resetDraft}>
                <RotateCcw size={13} /> Reset
              </button>
            ) : null}
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-grid field-grid-4" style={{ marginBottom: '12px' }}>
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <div className="label-row">
                <label htmlFor="blog-title">Post Title</label>
                <span className="slot-hint mono">{draft.title.length}/{BLOG_BOUNDS.titleMax}</span>
              </div>
              <input
                id="blog-title"
                className={`input ${submittedOnce && check.errors.title ? 'input-invalid' : ''}`}
                maxLength={BLOG_BOUNDS.titleMax}
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    title,
                    slug: slugTouched ? prev.slug : slugifyBlogTitle(title)
                  }));
                }}
                placeholder="e.g. Complete 2027 Guide to High-RPM Display Stacks"
              />
            </div>

            <div className="field">
              <label htmlFor="blog-category">Category</label>
              <input
                id="blog-category"
                list="blog-cat-list"
                className="input"
                maxLength={BLOG_BOUNDS.categoryMax}
                value={draft.category}
                onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
              />
              <datalist id="blog-cat-list">
                {BLOG_CATEGORIES.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="blog-status">Status</label>
              <select
                id="blog-status"
                className="select"
                value={draft.status}
                onChange={(e) => setDraft((prev) => ({ ...prev, status: e.target.value }))}
              >
                <option value="published">Published (Public)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="field-grid field-grid-4" style={{ marginBottom: '12px' }}>
            <div className="field">
              <label htmlFor="blog-slug">URL Slug (/blog/slug)</label>
              <input
                id="blog-slug"
                className={`input mono ${submittedOnce && check.errors.slug ? 'input-invalid' : ''}`}
                maxLength={BLOG_BOUNDS.slugMax}
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setDraft((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="auto-generated-from-title"
              />
            </div>

            <div className="field">
              <label htmlFor="blog-author">Author</label>
              <input
                id="blog-author"
                className="input"
                maxLength={BLOG_BOUNDS.authorMax}
                value={draft.author}
                onChange={(e) => setDraft((prev) => ({ ...prev, author: e.target.value }))}
              />
            </div>

            <div className="field">
              <label htmlFor="blog-tags">Tags (comma-separated, max 10)</label>
              <input
                id="blog-tags"
                className="input"
                value={draft.tagsText}
                onChange={(e) => setDraft((prev) => ({ ...prev, tagsText: e.target.value }))}
                placeholder="AI Slop, AdSense, India, 2027"
              />
            </div>

            <div className="field">
              <label htmlFor="blog-source">Sources Note (optional)</label>
              <input
                id="blog-source"
                className="input"
                maxLength={120}
                value={draft.sourceLabel}
                onChange={(e) => setDraft((prev) => ({ ...prev, sourceLabel: e.target.value }))}
                placeholder="SEC Q3 2026, TAG/ANA..."
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: '12px' }}>
            <div className="label-row">
              <label htmlFor="blog-excerpt">Excerpt / SEO Description (auto-filled if left blank)</label>
              <span className="slot-hint mono">{draft.excerpt.length}/{BLOG_BOUNDS.excerptMax}</span>
            </div>
            <input
              id="blog-excerpt"
              className="input"
              maxLength={BLOG_BOUNDS.excerptMax}
              value={draft.excerpt}
              onChange={(e) => setDraft((prev) => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Concise 1–2 sentence summary for cards, RSS, and Google/OG previews."
            />
          </div>

          <div className="field" style={{ marginBottom: '12px' }}>
            <div className="label-row">
              <label htmlFor="blog-content">Article Content (supports ## Heading, ### Sub, - Bullets, &gt; Quote, **bold**, `code`)</label>
              <span className="slot-hint mono">{draft.content.length}/{BLOG_BOUNDS.contentMax} · ~{readMins} min read</span>
            </div>
            <textarea
              id="blog-content"
              className={`textarea ${submittedOnce && check.errors.content ? 'input-invalid' : ''}`}
              style={{ minHeight: '220px', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}
              maxLength={BLOG_BOUNDS.contentMax}
              value={draft.content}
              onChange={(e) => setDraft((prev) => ({ ...prev, content: e.target.value }))}
              placeholder={'## Introduction\nWrite crisp paragraphs separated by blank lines.\n\n- Bullet point one\n- Bullet point two'}
            />
          </div>

          <label className="toggle-row" style={{ marginBottom: '14px', maxWidth: '420px' }}>
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(e) => setDraft((prev) => ({ ...prev, featured: e.target.checked }))}
            />
            <div>
              <strong>Feature at top of /blog</strong>
              <span>Highlights this post in the hero slot of the Blog index.</span>
            </div>
          </label>

          {showPreview ? (
            <div className="admin-preview-panel" style={{ marginBottom: '14px' }}>
              <div className="label-row" style={{ marginBottom: '8px' }}>
                <span className="slot-tag">
                  <Sparkles size={11} style={{ marginRight: '4px' }} /> Safe Article Preview ({readMins} min read)
                </span>
                <span className="slot-hint mono">/blog/{check.slug || 'slug'}</span>
              </div>
              <h3 style={{ marginTop: 0 }}>{draft.title || 'Untitled Blog Post'}</h3>
              {previewBlocks.length === 0 ? (
                <p className="slot-hint">Start typing content above to preview rendered blocks.</p>
              ) : (
                previewBlocks.map((b, i) => {
                  if (b.type === 'h2') return <h4 key={i} style={{ margin: '12px 0 6px' }}>{b.text}</h4>;
                  if (b.type === 'h3') return <h5 key={i} style={{ margin: '10px 0 4px' }}>{b.text}</h5>;
                  if (b.type === 'quote') return <blockquote key={i} className="blog-quote" style={{ margin: '8px 0' }}>{b.text}</blockquote>;
                  if (b.type === 'list') {
                    return (
                      <ul key={i} style={{ margin: '6px 0 10px 18px' }}>
                        {b.items.map((it, k) => <li key={k}>{it}</li>)}
                      </ul>
                    );
                  }
                  return <p key={i} style={{ fontSize: '0.9rem', marginBottom: '8px' }}>{b.text}</p>;
                })
              )}
            </div>
          ) : null}

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <FileText size={14} /> {draft.id ? 'Save Post Changes' : 'Publish Blog Post'}
            </button>
            <button type="button" className="btn" disabled={busy} onClick={resetDraft}>
              {draft.id ? 'Cancel Edit' : 'Clear Form'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-section-card">
        <div className="toolbar" style={{ marginBottom: '12px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Blogger / Blogspot Export &amp; Sync Tools</h3>
            <p className="admin-section-desc" style={{ margin: '2px 0 0' }}>
              Target domain: <code>{syndicationDomain}</code>. Seed the 5 verified built-ins to Firestore to edit/draft them directly, or export everything to Blogger XML.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleDownloadBloggerXml}>
              <Download size={13} /> Download Blogger XML
            </button>
            <button type="button" className="btn btn-sm" disabled={busy} onClick={onSeedBuiltinPosts}>
              <Sparkles size={13} /> Seed 5 Built-in Posts
            </button>
            <a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <Rss size={13} /> RSS 2.0
            </a>
            <button type="button" className="btn btn-sm" onClick={handleExportJson}>
              <Download size={13} /> Export JSON
            </button>
            <label className={`btn btn-sm ${busy ? 'btn-disabled-label' : ''}`} style={{ cursor: busy ? 'not-allowed' : 'pointer' }}>
              <Upload size={13} /> Import JSON
              <input type="file" accept="application/json,.json" hidden disabled={busy} onChange={onImportPostsJson} />
            </label>
          </div>
        </div>

        <div className="admin-list-filters" style={{ marginBottom: '12px' }}>
          <div className="search-input-wrap" style={{ flex: '1 1 220px' }}>
            <Search size={14} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input input-sm"
              placeholder="Search blog posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select select-sm"
            aria-label="Filter blog posts by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All ({mergedAll.length})</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {blogLoading ? (
          <div className="empty-state">Loading blog posts from Firestore…</div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty-state">No blog posts match your search.</div>
        ) : (
          filteredPosts.map((post) => {
            const fsDoc = firestoreBySlug.get(post.slug);
            return (
              <div
                key={post.slug}
                className={`ad-manage-card ${post.status === 'draft' ? 'ad-manage-card-paused' : ''}`}
              >
                <div className="toolbar" style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {post.featured ? <span className="slot-tag">Featured</span> : null}
                    <span className={`format-badge ${post.status === 'draft' ? 'badge-paused' : ''}`}>
                      {post.status}
                    </span>
                    <span className="slot-tag slot-tag-neutral">
                      {fsDoc ? 'Firestore' : 'Built-in'}
                    </span>
                    <strong>{post.title}</strong>
                  </div>

                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                    >
                      <ExternalLink size={12} /> View
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopyBloggerHtml(post)}
                    >
                      {copiedSlug === post.slug ? <Check size={12} /> : <Code2 size={12} />}
                      {copiedSlug === post.slug ? 'Copied' : 'Blogger HTML'}
                    </button>
                    {fsDoc ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={busy}
                          onClick={() => onToggleFeatured?.(fsDoc)}
                          title="Toggle featured"
                        >
                          <Star size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={busy}
                          onClick={() => onTogglePostStatus?.(fsDoc)}
                        >
                          {fsDoc.status === 'published' ? 'Set Draft' : 'Publish'}
                        </button>
                      </>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={busy}
                      onClick={() => startEditPost(post)}
                    >
                      <Pencil size={12} /> {fsDoc ? 'Edit' : 'Customize'}
                    </button>
                    {fsDoc ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        disabled={busy}
                        aria-label={`Delete ${post.title}`}
                        onClick={() => onDeletePost?.(fsDoc)}
                      >
                        <Trash2 size={12} />
                      </button>
                    ) : null}
                  </div>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '0.86rem' }}>{post.excerpt}</p>
                <div className="slot-hint mono">
                  /blog/{post.slug} · {post.category} · {post.readMinutes} min · {(post.tags || []).join(', ')}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
