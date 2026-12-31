import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Wand2, X } from 'lucide-react';
import { FORMAT_META, VALID_FORMATS, detectAdFormat } from '../../utils/adFormats';
import { EMPTY_LINK } from './adminConstants';

export function AdminAdEditor({
  mode,
  setMode,
  editingId,
  title,
  setTitle,
  category,
  setCategory,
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
  busy,
  onSmartPaste,
  onSaveAd,
  onBulkImport,
  onResetForm
}) {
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

  return (
    <div className="admin-section-card">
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

        {editingId && mode === 'single' ? (
          <div className="editing-pill" role="status">
            <span>Editing existing ad{title ? `: ${title}` : ''}</span>
            <button type="button" className="inline-icon-btn" onClick={onResetForm} aria-label="Cancel editing">
              <X size={13} />
            </button>
          </div>
        ) : null}
      </div>

      {mode === 'single' ? (
        <form onSubmit={onSaveAd}>
          <div className="field-grid" style={{ marginBottom: '12px' }}>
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
                className="input"
                maxLength={60}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="General, Display, Native..."
              />
            </div>
            <div className="field">
              <label htmlFor="ad-priority">Priority (-1000 to 100000, higher shows first)</label>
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
              <span className="slot-hint mono">{paragraph.length}/4000</span>
            </div>
            <textarea
              id="ad-para"
              className="textarea"
              maxLength={4000}
              value={paragraph}
              onChange={(e) => setParagraph(e.target.value)}
              placeholder="Write the ad paragraph that renders on the public site…"
            />
          </div>

          <div className="field smart-paste-box" style={{ marginBottom: '14px' }}>
            <label htmlFor="smart-paste">Smart Paste URLs / HTML Tags (auto-detects format &amp; size)</label>
            <textarea
              id="smart-paste"
              className="textarea"
              style={{ minHeight: '68px' }}
              value={smartPasteText}
              onChange={(e) => setSmartPasteText(e.target.value)}
              placeholder={'Paste URLs, "Label | https://...", <a href="...">, <img>, or <script src="..."> tags'}
            />
            <button type="button" className="btn btn-sm" style={{ marginTop: '8px' }} onClick={onSmartPaste}>
              <Wand2 size={13} /> Extract &amp; Auto-Detect Links
            </button>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div className="label-row" style={{ marginBottom: '6px' }}>
              <span className="field-group-label">Rotating Links ({links.length}/15)</span>
              <span className="slot-hint">Reorder links to control rotation sequence</span>
            </div>
            {links.map((lk, idx) => {
              const autoPreview =
                lk.format === 'auto' && lk.url.trim().length >= 10
                  ? detectAdFormat({ url: lk.url, label: lk.label, size: lk.size })
                  : null;
              return (
                <div key={idx} className="link-row">
                  <input
                    className="input"
                    aria-label={`Link ${idx + 1} label`}
                    placeholder="Button / Alt Label"
                    maxLength={120}
                    value={lk.label}
                    onChange={(e) => updateLink(idx, { label: e.target.value })}
                  />
                  <input
                    className="input"
                    aria-label={`Link ${idx + 1} URL`}
                    placeholder="https://…"
                    maxLength={2048}
                    value={lk.url}
                    onChange={(e) => updateLink(idx, { url: e.target.value })}
                  />
                  <select
                    className="select"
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
                    className="input"
                    aria-label={`Link ${idx + 1} size`}
                    placeholder={autoPreview?.size || 'Size'}
                    maxLength={40}
                    value={lk.size || ''}
                    onChange={(e) => updateLink(idx, { size: e.target.value })}
                  />
                  <div className="link-row-actions">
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
                      title="Remove link"
                      aria-label={`Remove link ${idx + 1}`}
                      onClick={() => setLinks((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
            {links.length < 15 ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setLinks((prev) => [...prev, { ...EMPTY_LINK }])}
              >
                <Plus size={13} /> Add Link
              </button>
            ) : null}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {editingId ? 'Save Ad Changes' : 'Publish New Ad'}
            </button>
            <button type="button" className="btn" disabled={busy} onClick={onResetForm}>
              {editingId ? 'Cancel Edit' : 'Clear Form'}
            </button>
          </div>
        </form>
      ) : (
        <div>
          <p style={{ fontSize: '0.88rem' }}>
            Separate each ad paragraph with a blank line. Include at least one{' '}
            <code>https://</code> URL (or HTML tag) inside each block.
          </p>
          <textarea
            className="textarea"
            style={{ minHeight: '220px', marginBottom: '12px' }}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'First promo paragraph https://example.com/banner-728x90\n\nSecond native paragraph https://example.com/native-offer'}
          />
          <button type="button" className="btn btn-primary" disabled={busy || !bulkText.trim()} onClick={onBulkImport}>
            Import Bulk Paragraphs
          </button>
        </div>
      )}
    </div>
  );
}
