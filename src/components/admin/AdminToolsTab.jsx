import React from 'react';
import {
  Activity,
  Download,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Upload,
  Wand2
} from 'lucide-react';
import { FORMAT_META } from '../../../shared/adFormats.js';
import { SITE_CONFIG } from '../../../shared/siteConfig.js';

export function AdminToolsTab({
  stats,
  adsCount,
  diagnostics,
  skipDuplicateImports,
  setSkipDuplicateImports,
  busy,
  onAutoOrganize,
  onLoadStarters,
  onBulkStatus,
  onExport,
  onImportFile,
  onDeleteAll,
  onRefreshDiagnostics,
  onFlushCache
}) {
  const maxFormatCount = Math.max(1, ...Object.values(stats.formatCounts || {}));
  const categoryEntries = Object.entries(stats.categoryCounts || {}).sort((a, b) => b[1] - a[1]);
  const maxCatCount = Math.max(1, ...categoryEntries.map(([, c]) => c));

  const diag = diagnostics?.data;
  const driftSec = diagnostics?.clockDriftSec;

  return (
    <>
      <div className="admin-section-card">
        <h3>Bulk Actions &amp; Backups</h3>
        <p className="admin-section-desc">
          Organize priorities atomically, pause or activate everything in one click, seed starter stacks, or export/import JSON backups.
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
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

        <label className="toggle-row" style={{ maxWidth: '460px' }}>
          <input
            type="checkbox"
            checked={skipDuplicateImports}
            onChange={(e) => setSkipDuplicateImports(e.target.checked)}
          />
          <div>
            <strong>Skip duplicate ads on JSON import</strong>
            <span>Prevents re-importing ads that match an existing paragraph + first URL.</span>
          </div>
        </label>
      </div>

      <div className="admin-section-card">
        <div className="toolbar" style={{ marginBottom: '12px' }}>
          <div>
            <h3 style={{ margin: 0 }}>
              <Activity size={16} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: '6px', color: 'var(--accent)' }} />
              Server Diagnostics &amp; Cache Control
            </h3>
            <p className="admin-section-desc" style={{ margin: '2px 0 0' }}>
              Authenticated backend health check verifying Admin ID token, Firestore connection, and device clock accuracy.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" disabled={diagnostics?.loading || busy} onClick={onRefreshDiagnostics}>
              <RefreshCw size={13} /> Refresh Diagnostics
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={onFlushCache}>
              Flush Server Cache
            </button>
          </div>
        </div>

        {diagnostics?.error ? (
          <div className="alert alert-warn" role="status" style={{ marginBottom: '12px' }}>
            Diagnostics unavailable: {diagnostics.error}
          </div>
        ) : null}

        <div className="cards-grid-3" style={{ marginBottom: '14px' }}>
          <div className="stat-item">
            <div className="stat-value" style={{ color: diag?.dbConnected ? 'var(--accent)' : 'var(--ochre)' }}>
              {diag ? (diag.dbConnected ? 'Connected' : 'Offline') : '—'}
            </div>
            <div className="stat-label">Backend Firestore Admin DB</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">
              {diag?.cacheAgeMs !== null && diag?.cacheAgeMs !== undefined
                ? `${Math.round(diag.cacheAgeMs / 1000)}s / ${Math.round((diag.cacheTtlMs || 5000) / 1000)}s`
                : 'Cold'}
            </div>
            <div className="stat-label">Snapshot Cache Age / TTL</div>
          </div>
          <div className="stat-item">
            <div
              className="stat-value"
              style={{
                color:
                  typeof driftSec === 'number' && Math.abs(driftSec) > 300
                    ? 'var(--danger)'
                    : 'var(--accent)'
              }}
            >
              {typeof driftSec === 'number' ? `${driftSec > 0 ? '+' : ''}${driftSec}s` : '—'}
            </div>
            <div className="stat-label">Device vs Server Clock Drift (±600s limit)</div>
          </div>
        </div>

        <div className="admin-diag-links">
          {SITE_CONFIG.openFeeds.slice(4).map((f) => (
            <a key={f.path} href={f.path} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              {f.label} <ExternalLink size={12} />
            </a>
          ))}
        </div>
      </div>

      <div className="cards-grid-2">
        <div className="admin-section-card" style={{ marginBottom: 0 }}>
          <h3>Link Breakdown by Format</h3>
          <div className="bar-list">
            {Object.entries(FORMAT_META).map(([key, meta]) => {
              const count = stats.formatCounts[key] || 0;
              return (
                <div key={key} className="bar-row">
                  <span>
                    <strong>{meta.label}</strong>
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${count > 0 ? Math.max(4, (count / maxFormatCount) * 100) : 0}%` }}
                    />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="admin-section-card" style={{ marginBottom: 0 }}>
          <h3>Ads Breakdown by Category</h3>
          {categoryEntries.length === 0 ? (
            <div className="empty-state">No categories yet.</div>
          ) : (
            <div className="bar-list">
              {categoryEntries.map(([cat, count]) => (
                <div key={cat} className="bar-row">
                  <span><strong>{cat}</strong></span>
                  <div className="bar-track">
                    <div
                      className="bar-fill bar-fill-tier2"
                      style={{ width: `${count > 0 ? Math.max(4, (count / maxCatCount) * 100) : 0}%` }}
                    />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
