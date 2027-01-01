import React from 'react';
import { ExternalLink, LogOut, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { formatRelativeTime } from './adminConstants';

export function AdminHeader({
  user,
  lastSyncedAt,
  settingsDirty,
  modifiedCount,
  busy,
  onSaveSettings,
  onDiscardSettings,
  onSignOut
}) {
  return (
    <header className="admin-header-bar">
      <div className="admin-header-info">
        <div className="admin-status-row">
          <span className="admin-live-pill">
            <span className="admin-live-dot" aria-hidden="true" />
            Live Sync
          </span>
          <span className="slot-hint mono">
            <ShieldCheck size={12} aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: '3px' }} />
            {user.email}
          </span>
          {lastSyncedAt ? (
            <span className="slot-hint mono">· synced {formatRelativeTime(lastSyncedAt)}</span>
          ) : null}
        </div>
        <h1 className="admin-console-title">Admin Control Center</h1>
        <p className="slot-hint" style={{ margin: 0 }}>
          Manage rotating paragraph ads, stream density, rotation rules, backups, and live diagnostics.
        </p>
      </div>

      <div className="admin-header-actions">
        {settingsDirty ? (
          <>
            <span className="slot-tag">
              {modifiedCount > 0 ? `${modifiedCount} unsaved setting${modifiedCount === 1 ? '' : 's'}` : 'Unsaved settings'}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              disabled={busy}
              onClick={onDiscardSettings}
            >
              <RotateCcw size={13} /> Discard
            </button>
          </>
        ) : null}
        <a href="/" className="btn btn-sm" target="_blank" rel="noopener noreferrer">
          View Live Site <ExternalLink size={12} />
        </a>
        {settingsDirty ? (
          <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={onSaveSettings}>
            <Save size={13} /> Save Settings
          </button>
        ) : null}
        <button type="button" className="btn btn-sm" onClick={onSignOut}>
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </header>
  );
}
