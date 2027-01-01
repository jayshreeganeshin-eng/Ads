import React from 'react';
import { AlertTriangle, CheckCircle2, Layers, Link2, Megaphone, RefreshCw } from 'lucide-react';

export function AdminKpiStrip({ stats, settings, diagnostics }) {
  const driftSec = diagnostics?.clockDriftSec;
  const clockWarning = typeof driftSec === 'number' && Math.abs(driftSec) > 300;
  const activePct = stats.activeAds + stats.pausedAds > 0
    ? Math.round((stats.activeAds / (stats.activeAds + stats.pausedAds)) * 100)
    : 0;
  const catCount = Object.keys(stats.categoryCounts || {}).length;

  return (
    <div className="admin-kpi-grid">
      <div className="card admin-kpi-card">
        <div className="admin-kpi-top">
          <span className="admin-kpi-label">Active Ads</span>
          <Megaphone size={15} className="admin-kpi-icon" aria-hidden="true" />
        </div>
        <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.activeAds}</div>
        <div className="stat-label">
          {stats.pausedAds} paused · {activePct}% live · {catCount} categor{catCount === 1 ? 'y' : 'ies'}
        </div>
      </div>

      <div className="card admin-kpi-card">
        <div className="admin-kpi-top">
          <span className="admin-kpi-label">Stacked Links</span>
          <Link2 size={15} className="admin-kpi-icon" aria-hidden="true" />
        </div>
        <div className="stat-value">{stats.totalLinks}</div>
        <div className="stat-label">
          {stats.avgLinksPerAd.toFixed(1)} avg / ad · {stats.totalCycles.toLocaleString()} total cycles
        </div>
      </div>

      <div className="card admin-kpi-card">
        <div className="admin-kpi-top">
          <span className="admin-kpi-label">Stream Cadence</span>
          <Layers size={15} className="admin-kpi-icon" aria-hidden="true" />
        </div>
        <div className="stat-value">
          {settings.initialSlots} <span className="admin-kpi-sub">/ +{settings.loadMoreStep}</span>
        </div>
        <div className="stat-label">
          {settings.rotationMode === 'auto-cycle' ? `Auto-cycle every ${settings.autoCycleSeconds}s` : 'Sequential manual'} · {settings.cardDensity}
        </div>
      </div>

      <div className={`card admin-kpi-card ${clockWarning || stats.adsWithIssues > 0 ? 'admin-kpi-warn' : ''}`}>
        <div className="admin-kpi-top">
          <span className="admin-kpi-label">Health &amp; Clock</span>
          {clockWarning || stats.adsWithIssues > 0 ? (
            <AlertTriangle size={15} className="admin-kpi-icon-warn" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={15} className="admin-kpi-icon" aria-hidden="true" />
          )}
        </div>
        <div className="stat-value admin-kpi-status">
          {clockWarning
            ? `Skew ${Math.round(driftSec / 60)}m`
            : stats.adsWithIssues > 0
              ? `${stats.adsWithIssues} issue${stats.adsWithIssues === 1 ? '' : 's'}`
              : diagnostics?.data?.dbConnected
                ? 'Healthy'
                : 'Client OK'}
        </div>
        <div className="stat-label">
          {clockWarning
            ? 'Device clock >5m off server (rules limit ±10m)'
            : diagnostics?.data
              ? `Cache ${diagnostics.data.cacheAgeMs !== null ? `${Math.round(diagnostics.data.cacheAgeMs / 1000)}s` : 'cold'} · DB ${diagnostics.data.dbConnected ? 'connected' : 'offline'}`
              : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <RefreshCw size={11} aria-hidden="true" /> Ads-first layout locked
                  </span>
                )}
        </div>
      </div>
    </div>
  );
}
