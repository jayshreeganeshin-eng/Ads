import React from 'react';
import { Download, Pause, Play, Trash2, Upload, Wand2 } from 'lucide-react';
import { FORMAT_META } from '../../utils/adFormats';

export function AdminToolsTab({
  stats,
  adsCount,
  busy,
  onAutoOrganize,
  onLoadStarters,
  onBulkStatus,
  onExport,
  onImportFile,
  onDeleteAll
}) {
  return (
    <>
      <div className="admin-section-card">
        <h3>Bulk Actions &amp; Backups</h3>
        <p className="admin-section-desc">
          Organize priorities atomically, pause or activate everything in one click, seed starter stacks, or export/import JSON backups.
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" disabled={busy || adsCount === 0} onClick={onAutoOrganize}>
            <Wand2 size={13} /> Auto-Organize All (1 → 2 → 3)
          </button>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={onLoadStarters}>
            Load 6 Starter Ads
          </button>
          <button type="button" className="btn btn-sm" disabled={busy || adsCount === 0} onClick={() => onBulkStatus('active')}>
            <Play size={13} /> Activate All
          </button>
          <button type="button" className="btn btn-sm" disabled={busy || adsCount === 0} onClick={() => onBulkStatus('paused')}>
            <Pause size={13} /> Pause All
          </button>
          <button type="button" className="btn btn-sm" onClick={onExport}>
            <Download size={13} /> Export JSON Backup
          </button>
          <label className={`btn btn-sm ${busy ? 'btn-disabled-label' : ''}`} style={{ cursor: busy ? 'not-allowed' : 'pointer' }}>
            <Upload size={13} /> Import JSON
            <input type="file" accept="application/json,.json" hidden disabled={busy} onChange={onImportFile} />
          </label>
          <button type="button" className="btn btn-danger btn-sm" disabled={busy || adsCount === 0} onClick={onDeleteAll}>
            <Trash2 size={13} /> Delete All Ads
          </button>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>Link Breakdown by Format</h3>
        <div className="cards-grid-3">
          {Object.entries(FORMAT_META).map(([key, meta]) => (
            <div key={key} className="stat-item format-breakdown-item">
              <span>
                <strong>{meta.label}</strong> <span className="slot-hint">({meta.shortDim})</span>
              </span>
              <span className="format-badge">{stats.formatCounts[key] || 0}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
