import React from 'react';
import { ArrowDown, ArrowUp, Copy, Pause, Play, RefreshCw, Search, Trash2 } from 'lucide-react';
import { FORMAT_META, resolveFormat } from '../../utils/adFormats';

export function AdminAdList({
  ads,
  filteredAdsList,
  categories,
  listSearch,
  setListSearch,
  listStatus,
  setListStatus,
  listCategory,
  setListCategory,
  busy,
  onShiftPriority,
  onCycleOne,
  onDuplicate,
  onToggleStatus,
  onEdit,
  onDelete
}) {
  const hasFilters = Boolean(listSearch.trim()) || listStatus !== 'all' || listCategory !== 'All';

  return (
    <div className="admin-section-card">
      <div className="toolbar">
        <h3 style={{ margin: 0 }}>
          Published &amp; Paused Ads ({filteredAdsList.length}/{ads.length})
        </h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap">
            <Search size={14} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input input-sm"
              placeholder="Search ads..."
              aria-label="Search ads"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
            />
          </div>
          <select
            className="select select-sm"
            aria-label="Filter by status"
            value={listStatus}
            onChange={(e) => setListStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
          </select>
          <select
            className="select select-sm"
            aria-label="Filter by category"
            value={listCategory}
            onChange={(e) => setListCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => {
                setListSearch('');
                setListStatus('all');
                setListCategory('All');
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {filteredAdsList.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0 }}>
            {ads.length === 0
              ? 'No ads saved yet. Use the form above or click "Load 6 Starter Ads" in Bulk & Backup Tools.'
              : 'No ads match the current search or filter.'}
          </p>
        </div>
      ) : (
        filteredAdsList.map((ad, idx) => (
          <div key={ad.id} className="ad-manage-card">
            <div className="toolbar" style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="slot-tag">Stack {(idx % 3) + 1}</span>
                <strong>{ad.title || ad.category}</strong>
                <span className={`format-badge ${ad.status === 'paused' ? 'badge-paused' : ''}`}>
                  {ad.status}
                </span>
                <span className="slot-hint mono">
                  {ad.category} · P:{ad.priority} · {ad.links?.length || 0} link(s) · Active #{(ad.activeIndex || 0) + 1}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy}
                  title="Increase Priority"
                  aria-label="Increase Priority"
                  onClick={() => onShiftPriority(ad, 10)}
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy}
                  title="Decrease Priority"
                  aria-label="Decrease Priority"
                  onClick={() => onShiftPriority(ad, -10)}
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy || !ad.links?.length}
                  onClick={() => onCycleOne(ad)}
                >
                  <RefreshCw size={12} /> Cycle
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onDuplicate(ad)}>
                  <Copy size={12} /> Copy
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onToggleStatus(ad)}>
                  {ad.status === 'active' ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Activate</>}
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onEdit(ad)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  disabled={busy}
                  aria-label={`Delete ${ad.title || ad.category}`}
                  onClick={() => onDelete(ad)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
            <p style={{ margin: '0 0 8px', fontSize: '0.88rem' }}>{ad.paragraph}</p>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {(ad.links || []).map((l, lIdx) => {
                const resolved = resolveFormat(l);
                const fmtLabel = FORMAT_META[resolved.format]?.label || resolved.format;
                return (
                  <a
                    key={lIdx}
                    href={l.url}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className={`slot-tag ${lIdx === ad.activeIndex ? '' : 'slot-tag-neutral'}`}
                    style={{ textDecoration: 'none' }}
                    title={`${fmtLabel} · ${l.url}`}
                  >
                    {lIdx === ad.activeIndex ? '● ' : ''}
                    {l.label} ({fmtLabel})
                  </a>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
