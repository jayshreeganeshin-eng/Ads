import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  Copy,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Square,
  Trash2
} from 'lucide-react';
import { FORMAT_META, resolveFormat } from '../../../shared/adFormats.js';
import { formatRelativeTime } from './adminConstants';

const PAGE_SIZE_OPTIONS = [15, 30, 60, 0];

export function AdminAdList({
  ads,
  adsLoading,
  filteredAdsList,
  liveStackMap,
  categories,
  listSearch,
  setListSearch,
  listStatus,
  setListStatus,
  listCategory,
  setListCategory,
  listFormat,
  setListFormat,
  listSort,
  setListSort,
  selectedIds,
  setSelectedIds,
  busy,
  onShiftPriority,
  onCycleOne,
  onResetCycle,
  onDuplicate,
  onToggleStatus,
  onEdit,
  onDelete,
  onBatchAction
}) {
  const [pageSize, setPageSize] = useState(15);
  const [page, setPage] = useState(1);
  const [batchCategory, setBatchCategory] = useState('');

  const hasFilters =
    Boolean(listSearch.trim()) ||
    listStatus !== 'all' ||
    listCategory !== 'All' ||
    listFormat !== 'all';

  useEffect(() => {
    setPage(1);
  }, [listSearch, listStatus, listCategory, listFormat, listSort, pageSize]);

  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(filteredAdsList.length / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);

  const visibleAds = useMemo(() => {
    if (pageSize === 0) return filteredAdsList;
    const start = (safePage - 1) * pageSize;
    return filteredAdsList.slice(start, start + pageSize);
  }, [filteredAdsList, pageSize, safePage]);

  const selectedCount = selectedIds.size;
  const allVisibleSelected = visibleAds.length > 0 && visibleAds.every((a) => selectedIds.has(a.id));

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleAds.forEach((a) => next.delete(a.id));
      } else {
        visibleAds.forEach((a) => next.add(a.id));
      }
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedIds(new Set(filteredAdsList.map((a) => a.id)));
  };

  return (
    <div className="admin-section-card">
      <div className="toolbar" style={{ marginBottom: '12px' }}>
        <h3 style={{ margin: 0 }}>
          Ads Directory ({filteredAdsList.length}/{ads.length})
        </h3>

        <div className="admin-list-filters">
          <div className="search-input-wrap">
            <Search size={14} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input input-sm"
              placeholder="Search title, copy, URL..."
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
          <select
            className="select select-sm"
            aria-label="Filter by format"
            value={listFormat}
            onChange={(e) => setListFormat(e.target.value)}
          >
            <option value="all">All Formats</option>
            {Object.entries(FORMAT_META).map(([k, m]) => (
              <option key={k} value={k}>{m.label}</option>
            ))}
          </select>
          <select
            className="select select-sm"
            aria-label="Sort ads"
            value={listSort}
            onChange={(e) => setListSort(e.target.value)}
          >
            <option value="priority">Sort: Priority</option>
            <option value="newest">Sort: Newest</option>
            <option value="updated">Sort: Recently Updated</option>
            <option value="cycles">Sort: Most Cycled</option>
            <option value="links">Sort: Most Links</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => {
                setListSearch('');
                setListStatus('all');
                setListCategory('All');
                setListFormat('all');
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {filteredAdsList.length > 0 ? (
        <div className="admin-selection-bar">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-ghost" onClick={toggleSelectVisible}>
              {allVisibleSelected ? <CheckSquare size={14} color="var(--accent)" /> : <Square size={14} />}
              {allVisibleSelected ? 'Unselect page' : `Select page (${visibleAds.length})`}
            </button>
            {filteredAdsList.length > visibleAds.length ? (
              <button type="button" className="inline-link-btn" onClick={selectAllFiltered}>
                Select all {filteredAdsList.length} matching
              </button>
            ) : null}
            {selectedCount > 0 ? (
              <>
                <span className="slot-tag">{selectedCount} selected</span>
                <button type="button" className="inline-link-btn" onClick={() => setSelectedIds(new Set())}>
                  Clear selection
                </button>
              </>
            ) : null}
          </div>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="slot-hint">Per page:</span>
            <select
              className="select select-sm"
              aria-label="Ads per page"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              {PAGE_SIZE_OPTIONS.map((sz) => (
                <option key={sz} value={sz}>{sz === 0 ? 'All' : sz}</option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {selectedCount > 0 ? (
        <div className="admin-bulk-bar" role="region" aria-label="Bulk actions for selected ads">
          <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>
            Bulk actions ({selectedCount}):
          </span>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onBatchAction('activate')}>
            <Play size={12} /> Activate
          </button>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onBatchAction('pause')}>
            <Pause size={12} /> Pause
          </button>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onBatchAction('priorityUp')}>
            <ArrowUp size={12} /> +10 Priority
          </button>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onBatchAction('priorityDown')}>
            <ArrowDown size={12} /> -10 Priority
          </button>
          <div className="admin-batch-cat">
            <input
              type="text"
              className="input input-sm"
              style={{ width: '130px' }}
              placeholder="New category"
              aria-label="Category for selected ads"
              maxLength={60}
              value={batchCategory}
              onChange={(e) => setBatchCategory(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-sm"
              disabled={busy || !batchCategory.trim()}
              onClick={() => {
                onBatchAction('category', batchCategory.trim());
                setBatchCategory('');
              }}
            >
              Apply
            </button>
          </div>
          <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onBatchAction('delete')}>
            <Trash2 size={12} /> Delete
          </button>
        </div>
      ) : null}

      {adsLoading ? (
        <div className="empty-state">Loading ads from Firestore…</div>
      ) : filteredAdsList.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0 }}>
            {ads.length === 0
              ? 'No ads saved yet. Use the form above or click "Load 6 Starter Ads" in Bulk & Backup Tools.'
              : 'No ads match the current search or filter.'}
          </p>
        </div>
      ) : (
        visibleAds.map((ad) => {
          const stackInfo = liveStackMap.get(ad.id);
          const isSelected = selectedIds.has(ad.id);
          return (
            <div
              key={ad.id}
              className={`ad-manage-card ${ad.status === 'paused' ? 'ad-manage-card-paused' : ''} ${isSelected ? 'ad-manage-card-selected' : ''}`}
            >
              <div className="toolbar" style={{ marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type="checkbox"
                    className="admin-row-checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectOne(ad.id)}
                    aria-label={`Select ${ad.title || ad.category}`}
                  />
                  {stackInfo ? (
                    <span className="slot-tag" title={`Live position #${stackInfo.order}`}>
                      #{stackInfo.order} · Stack {stackInfo.stackSlot}/3
                    </span>
                  ) : (
                    <span className="slot-tag slot-tag-neutral">Offline</span>
                  )}
                  <strong>{ad.title || ad.category}</strong>
                  <span className={`format-badge ${ad.status === 'paused' ? 'badge-paused' : ''}`}>
                    {ad.status}
                  </span>
                  <span className="slot-hint mono">
                    {ad.category} · P:{ad.priority ?? 0} · {ad.links?.length || 0} link(s) · Active #{(ad.activeIndex || 0) + 1} · {ad.cycleCount || 0} cycle(s) · upd {formatRelativeTime(ad.updatedAt)}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={busy}
                    title="Increase Priority (+10)"
                    aria-label="Increase Priority"
                    onClick={() => onShiftPriority(ad, 10)}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={busy}
                    title="Decrease Priority (-10)"
                    aria-label="Decrease Priority"
                    onClick={() => onShiftPriority(ad, -10)}
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={busy || !ad.links?.length}
                    title="Advance active link to next in rotation"
                    onClick={() => onCycleOne(ad)}
                  >
                    <RefreshCw size={12} /> Cycle
                  </button>
                  {(ad.cycleCount || 0) > 0 || (ad.activeIndex || 0) > 0 ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      disabled={busy}
                      title="Reset cycle count and active link to #1"
                      onClick={() => onResetCycle(ad)}
                    >
                      <RotateCcw size={12} />
                    </button>
                  ) : null}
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
          );
        })
      )}

      {totalPages > 1 ? (
        <div className="admin-pagination">
          <span className="slot-hint mono">
            Page {safePage} of {totalPages} ({filteredAdsList.length} total matching)
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="btn btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
