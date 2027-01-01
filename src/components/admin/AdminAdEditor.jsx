import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
  X
} from 'lucide-react';
import {
  FORMAT_META,
  VALID_FORMATS,
  detectAdFormat,
  normalizeUrlInput,
  resolveFormat
} from '../../../shared/adFormats.js';
import { AdEmbed } from '../AdEmbed';
import { EMPTY_LINK, parseBulkBlocks, validateAdDraft } from './adminConstants';

export function AdminAdEditor({
  mode,
  setMode,
  editingId,
  editingMeta,
  title,
  setTitle,
  category,
  setCategory,
  existingCategories,
  priority,
  setPriority,
  status,
  setStatus,
  paragraph,
  setParagraph,
  links,
  setLinks,
  smartPasteText,
  setSmartPasteText,
  bulkText,
  setBulkText,
  resetCycleOnSave,
  setResetCycleOnSave,
  defaultCtaLabel,
  busy,
  onSmartPaste,
  onSaveAd,
  onBulkImport,
  onResetForm
}) {
  const [showPreview, setShowPreview] = useState(false);
  const [previewCompact, setPreviewCompact] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const draftCheck = useMemo(
    () => validateAdDraft({ paragraph, links }),
    [paragraph, links]
  );

  const bulkPreview = useMemo(() => (mode === 'bulk' ? parseBulkBlocks(bulkText) : null), [mode, bulkText]);

  const moveLink = (idx, dir) => {
    setLinks((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const updateLink = (idx, patch) => {
    setLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setSubmittedOnce(true);
    if (!draftCheck.valid) return;
    const saved = await onSaveAd(e);
    if (saved) setSubmittedOnce(false);
  };

  const firstValidLink = links.find((_, idx) => draftCheck.linkIssues[idx]?.valid);
  const previewLink = firstValidLink
    ? {
        ...firstValidLink,
        label: firstValidLink.label.trim() || defaultCtaLabel || 'Open Offer'
      }
    : null;
  const previewFormat = previewLink ? resolveFormat(previewLink).format : 'smartlink';

  const handleKeyDown = async (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (mode === 'single') {
        e.preventDefault();
        setSubmittedOnce(true);
        if (draftCheck.valid && !busy) {
          const saved = await onSaveAd(e);
          if (saved) setSubmittedOnce(false);
        }
      }
    }
  };

  return (
    <div className="admin-section-card" onKeyDown={handleKeyDown}>
      <div className="toolbar" style={{ marginBottom: '14px' }}>
        <div className="tablist" role="tablist" aria-label="Editor mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'single'}
            className={`tab-btn ${mode === 'single' ? 'active' : ''}`}
            onClick={() => setMode('single')}
          >
            Single Ad (1 Paragraph)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bulk'}
            className={`tab-btn ${mode === 'bulk' ? 'active' : ''}`}
            onClick={() => setMode('bulk')}
          >
            Bulk Paragraphs
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {mode === 'single' ? (
            <button
              type="button"
              className={`btn btn-sm ${showPreview ? 'btn-active-emerald' : ''}`}
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
              {showPreview ? 'Hide Preview' : 'Preview Card'}
            </button>
          ) : null}

          {editingId && mode === 'single' ? (
            <div className="editing-pill" role="status">
              <span>Editing{title ? `: ${title}` : ' existing ad'}</span>
              <button type="button" className="inline-icon-btn" onClick={() => { setSubmittedOnce(false); onResetForm(); }} aria-label="Cancel editing">
                <X size={13} />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {mode === 'single' ? (
        <form onSubmit={handleSubmit} noValidate>
          <div className="field-grid field-grid-4" style={{ marginBottom: '12px' }}>
            <div className="field">
              <div className="label-row">
                <label htmlFor="ad-title">Title (optional)</label>
                <span className="slot-hint mono">{title.length}/120</span>
              </div>
              <input
                id="ad-title"
                className="input"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q1 SaaS Banner Stack"
              />
            </div>
            <div className="field">
              <label htmlFor="ad-category">Category</label>
              <input
                id="ad-category"
                list="admin-category-options"
                className="input"
                maxLength={60}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="General, Display, Native..."
              />
              <datalist id="admin-category-options">
                {existingCategories.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c} />
                ))}
                <option value="Display" />
                <option value="Native" />
                <option value="Video" />
                <option value="Smartlink" />
                <option value="Fallback" />
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="ad-priority">Priority (-1000 to 100000)</label>
              <input
                id="ad-priority"
                type="number"
                min={-1000}
                max={100000}
                className="input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ad-status">Status</label>
              <select id="ad-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="active">Active (Public)</option>
                <option value="paused">Paused (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="field" style={{ marginBottom: '12px' }}>
            <div className="label-row">
              <label htmlFor="ad-para">Paragraph Copy</label>
              <span className={`slot-hint mono ${paragraph.length > 3600 ? 'text-warn' : ''}`}>
                {paragraph.length}/4000
              </span>
            </div>
            <textarea
              id="ad-para"
              className={`textarea ${submittedOnce && draftCheck.paragraphError ? 'input-invalid' : ''}`}
              maxLength={4000}
              value={paragraph}
              onChange={(e) => setParagraph(e.target.value)}
              placeholder="Write the ad paragraph that renders on the public site…"
            />
            {submittedOnce && draftCheck.paragraphError ? (
              <div className="field-error" role="alert">
                <AlertCircle size={13} aria-hidden="true" /> {draftCheck.paragraphError}
              </div>
            ) : null}
          </div>

          <div className="field smart-paste-box" style={{ marginBottom: '14px' }}>
            <div className="label-row">
              <label htmlFor="smart-paste">Smart Paste URLs / Markdown / HTML Tags</label>
              <span className="slot-hint">Auto-detects format &amp; dimensions</span>
            </div>
            <textarea
              id="smart-paste"
              className="textarea"
              style={{ minHeight: '64px' }}
              value={smartPasteText}
              onChange={(e) => setSmartPasteText(e.target.value)}
              placeholder={'Paste plain URLs, "Label | https://...", [Label](https://...), <a href="...">, <img>, or <script src="..."> tags'}
            />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={!smartPasteText.trim()}
                onClick={onSmartPaste}
              >
                <Wand2 size={13} /> Extract &amp; Auto-Detect Links
              </button>
              <span className="slot-hint">Duplicates are skipped automatically; max 15 links per ad.</span>
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div className="label-row" style={{ marginBottom: '8px' }}>
              <span className="field-group-label" style={{ margin: 0 }}>
                Rotating Links ({links.length}/15)
              </span>
              <span className="slot-hint">Reorder links to control 1 → 2 → 3 rotation sequence</span>
            </div>

            {submittedOnce && draftCheck.linksError ? (
              <div className="alert alert-error" role="alert" style={{ marginBottom: '10px', padding: '9px 12px' }}>
                {draftCheck.linksError}
              </div>
            ) : null}

            <div className="link-editor-list">
              {links.map((lk, idx) => {
                const check = draftCheck.linkIssues[idx];
                const rawUrl = String(lk.url || '').trim();
                const showError = Boolean(rawUrl && !check?.valid) || (submittedOnce && !check?.valid && links.length === 1);
                const isDup = draftCheck.duplicateIndices.has(idx);
                const autoPreview =
                  lk.format === 'auto' && rawUrl.length >= 10
                    ? detectAdFormat({ url: lk.url, label: lk.label, size: lk.size })
                    : null;

                return (
                  <div
                    key={lk._key || `${rawUrl || 'empty'}-${idx}`}
                    className={`link-editor-item ${showError ? 'link-editor-item-error' : isDup ? 'link-editor-item-warn' : ''}`}
                  >
                    <div className="link-editor-header">
                      <span className="slot-tag slot-tag-neutral">Link #{idx + 1}</span>
                      {autoPreview ? (
                        <span className="slot-hint mono">
                          Auto: {FORMAT_META[autoPreview.format]?.label} ({autoPreview.size})
                        </span>
                      ) : lk.format && lk.format !== 'auto' ? (
                        <span className="format-badge">{FORMAT_META[lk.format]?.label || lk.format}</span>
                      ) : null}
                      {isDup ? <span className="slot-tag">Duplicate URL</span> : null}
                      <div className="link-row-actions" style={{ marginLeft: 'auto' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          disabled={idx === 0}
                          title="Move link up"
                          aria-label={`Move link ${idx + 1} up`}
                          onClick={() => moveLink(idx, -1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          disabled={idx === links.length - 1}
                          title="Move link down"
                          aria-label={`Move link ${idx + 1} down`}
                          onClick={() => moveLink(idx, 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          disabled={links.length <= 1}
                          title={links.length <= 1 ? 'At least 1 link required' : 'Remove link'}
                          aria-label={`Remove link ${idx + 1}`}
                          onClick={() => setLinks((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="link-editor-fields">
                      <input
                        className="input input-sm"
                        aria-label={`Link ${idx + 1} label`}
                        placeholder="Label (defaults to CTA label)"
                        maxLength={120}
                        value={lk.label}
                        onChange={(e) => updateLink(idx, { label: e.target.value })}
                      />
                      <input
                        className={`input input-sm ${showError ? 'input-invalid' : ''}`}
                        aria-label={`Link ${idx + 1} URL`}
                        placeholder="https://example.com/offer"
                        maxLength={2048}
                        value={lk.url}
                        onChange={(e) => updateLink(idx, { url: e.target.value })}
                      />
                      <select
                        className="select select-sm"
                        style={{ width: '100%' }}
                        aria-label={`Link ${idx + 1} format`}
                        value={lk.format || 'auto'}
                        onChange={(e) => updateLink(idx, { format: e.target.value })}
                      >
                        {VALID_FORMATS.map((f) => (
                          <option key={f} value={f}>
                            {f === 'auto'
                              ? autoPreview
                                ? `Auto (${FORMAT_META[autoPreview.format]?.label || autoPreview.format})`
                                : 'Auto'
                              : FORMAT_META[f].label}
                          </option>
                        ))}
                      </select>
                      <input
                        className="input input-sm"
                        aria-label={`Link ${idx + 1} size`}
                        placeholder={autoPreview?.size || 'Size'}
                        maxLength={40}
                        value={lk.size || ''}
                        onChange={(e) => updateLink(idx, { size: e.target.value })}
                      />
                    </div>

                    {showError ? (
                      <div className="field-error">
                        <AlertCircle size={13} aria-hidden="true" />
                        <span>{check.reason}</span>
                        {check.suggestion ? (
                          <button
                            type="button"
                            className="inline-link-btn"
                            onClick={() => updateLink(idx, { url: normalizeUrlInput(lk.url) })}
                          >
                            Fix → {check.suggestion.slice(0, 48)}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {links.length < 15 ? (
              <button
                type="button"
                className="btn btn-sm"
                style={{ marginTop: '8px' }}
                onClick={() =>
                  setLinks((prev) => [
                    ...prev,
                    {
                      ...EMPTY_LINK,
                      _key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
                    }
                  ])
                }
              >
                <Plus size={13} /> Add Link
              </button>
            ) : null}
          </div>

          {editingId ? (
            <label className="toggle-row" style={{ marginBottom: '14px' }}>
              <input
                type="checkbox"
                checked={resetCycleOnSave}
                onChange={(e) => setResetCycleOnSave(e.target.checked)}
              />
              <div>
                <strong>Reset rotation pointer &amp; cycle counter on save</strong>
                <span>
                  Currently at link #{(editingMeta?.activeIndex || 0) + 1}, cycled {editingMeta?.cycleCount || 0} time(s).
                </span>
              </div>
            </label>
          ) : null}

          {showPreview ? (
            <div className="admin-preview-panel">
              <div className="label-row" style={{ marginBottom: '8px' }}>
                <span className="slot-tag">
                  <Sparkles size={11} style={{ marginRight: '4px' }} /> Safe Card Preview (Sandboxed Mock)
                </span>
                <button
                  type="button"
                  className="inline-link-btn"
                  onClick={() => setPreviewCompact((c) => !c)}
                >
                  Switch to {previewCompact ? 'Comfortable' : 'Compact'}
                </button>
              </div>
              <div style={{ maxWidth: '420px' }}>
                <article className={`ad-slot ad-slot-live ad-slot-content-card ${previewCompact ? 'ad-slot-dense' : ''}`}>
                  {paragraph.trim() ? (
                    <div className="ad-slot-content-head">
                      <p className="ad-slot-copy" style={{ marginBottom: 0 }}>
                        {previewCompact && paragraph.trim().length > 140
                          ? `${paragraph.trim().slice(0, 137)}…`
                          : paragraph.trim()}
                      </p>
                    </div>
                  ) : null}
                  {previewLink ? (
                    <AdEmbed
                      link={previewLink}
                      title={title}
                      paragraph=""
                      format={previewFormat}
                      compact={previewCompact}
                      isDemo
                    />
                  ) : (
                    <div className="ad-embed-placeholder mono">Add a valid link URL to preview card target.</div>
                  )}
                </article>
              </div>
            </div>
          ) : null}

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {editingId ? 'Save Ad Changes' : 'Publish New Ad'}
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => { setSubmittedOnce(false); onResetForm(); }}
            >
              {editingId ? 'Cancel Edit' : (
                <>
                  <RotateCcw size={13} /> Clear Form
                </>
              )}
            </button>
            <span className="slot-hint mono" style={{ marginLeft: 'auto' }}>
              Shortcut: Ctrl/Cmd+S to save
            </span>
          </div>
        </form>
      ) : (
        <div>
          <p style={{ fontSize: '0.88rem', marginBottom: '10px' }}>
            Separate each ad paragraph with a blank line. Include at least one{' '}
            <code>https://</code> URL, Markdown link, <code>Label | https://...</code> line, or HTML tag per block.
            Label-only lines are automatically stripped from the rendered paragraph copy.
          </p>
          <textarea
            className="textarea"
            style={{ minHeight: '220px', marginBottom: '12px' }}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'First promo paragraph\nBanner Offer | https://example.com/banner-728x90\n\nSecond native paragraph [Read Guide](https://example.com/native-offer)'}
          />
          {bulkPreview && bulkPreview.totalBlocks > 0 ? (
            <div className="alert alert-success" style={{ marginBottom: '12px', padding: '10px 12px' }}>
              Detected <strong>{bulkPreview.validItems.length}</strong> valid ad block(s) with{' '}
              <strong>
                {bulkPreview.validItems.reduce((sum, item) => sum + item.parsedLinks.length, 0)}
              </strong>{' '}
              link(s)
              {bulkPreview.skippedBlocks > 0
                ? ` (${bulkPreview.skippedBlocks} block(s) skipped — no valid http(s) URL)`
                : ''}.
            </div>
          ) : null}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !bulkPreview?.validItems.length}
              onClick={onBulkImport}
            >
              Import {bulkPreview?.validItems.length || ''} Bulk Paragraph{(bulkPreview?.validItems.length || 0) === 1 ? '' : 's'}
            </button>
            {bulkText ? (
              <button type="button" className="btn" disabled={busy} onClick={() => setBulkText('')}>
                Clear
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
