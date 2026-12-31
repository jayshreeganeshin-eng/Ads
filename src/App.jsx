import React, { useCallback, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AdsPage } from './pages/AdsPage';
import { ResearchesPage } from './pages/ResearchesPage';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { DEFAULT_SETTINGS, SITE_CONFIG, normalizeSettings } from '../shared/siteConfig.js';

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '') || '/';
  if (SITE_CONFIG.researchAliases.includes(clean)) {
    return '/researches';
  }
  return clean;
}

export function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [snapshot, setSnapshot] = useState({
    site: DEFAULT_SETTINGS.siteName,
    rotationMode: DEFAULT_SETTINGS.rotationMode,
    autoCycleSeconds: DEFAULT_SETTINGS.autoCycleSeconds,
    globalPointer: 0,
    settings: DEFAULT_SETTINGS,
    totalActiveAds: 0,
    totalStackedLinks: 0,
    ads: []
  });
  const [pointerOffset, setPointerOffset] = useState(0);
  const [autoCycleOverride, setAutoCycleOverride] = useState(null);

  const loadPublicAds = useCallback(async () => {
    try {
      const res = await fetch('/api/public/ads.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const mergedSettings = normalizeSettings({
        ...data.settings,
        siteName: data.settings?.siteName || data.site,
        rotationMode: data.settings?.rotationMode || data.rotationMode,
        autoCycleSeconds: data.settings?.autoCycleSeconds ?? data.autoCycleSeconds,
        globalPointer: data.settings?.globalPointer ?? data.globalPointer
      });
      setSnapshot({ ...data, settings: mergedSettings });
    } catch {
      // Keep current state cleanly if offline
    }
  }, []);

  useEffect(() => {
    loadPublicAds();
  }, [loadPublicAds]);

  const settings = snapshot.settings || DEFAULT_SETTINGS;
  const isAutoCycling =
    autoCycleOverride !== null ? autoCycleOverride : settings.rotationMode === 'auto-cycle';

  useEffect(() => {
    if (!isAutoCycling) return undefined;
    const ms = Math.max(3, Number(settings.autoCycleSeconds) || 12) * 1000;
    const timer = setInterval(() => setPointerOffset((p) => p + 1), ms);
    return () => clearInterval(timer);
  }, [isAutoCycling, settings.autoCycleSeconds]);

  useEffect(() => {
    const onPop = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const siteName = settings.siteName || SITE_CONFIG.defaultName;
    if (route === '/') {
      document.title = `Ads — Unlimited Rotating Ad Stacks | ${siteName}`;
    } else if (route === '/researches') {
      document.title = `Ad's Research — AI Slop, How Ads Work & Benchmarks | ${siteName}`;
    } else if (route === '/about') {
      document.title = `About — Cyclic Ad Stack, Logos & Open Access | ${siteName}`;
    }
  }, [route, settings.siteName]);

  const navigate = (path) => {
    const target = normalizePath(path);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const globalPointer = Math.max(0, (settings.globalPointer || 0) + pointerOffset);
  const isAdminRoute = route === '/admin';

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a
            href="/"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            <img src="/logo-mark.svg" alt="" width="34" height="34" className="brand-logo-img" />
            <span>{settings.siteName || 'ads'}</span>
          </a>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {/* Strictly 3 public pages — Admin Panel is hidden */}
          <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
            <a
              href="/"
              className={`nav-link ${route === '/' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
            >
              Ads
            </a>
            <a
              href="/researches"
              className={`nav-link ${route === '/researches' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/researches');
              }}
            >
              Ad's Research
            </a>
            <a
              href="/about"
              className={`nav-link ${route === '/about' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
            >
              About
            </a>
          </nav>
        </div>
      </header>

      <main>
        {isAdminRoute ? (
          <AdminPage
            onRefreshPublic={loadPublicAds}
            onNavigate={navigate}
          />
        ) : route === '/researches' ? (
          <ResearchesPage snapshot={snapshot} globalPointer={globalPointer} settings={settings} />
        ) : route === '/about' ? (
          <AboutPage snapshot={snapshot} globalPointer={globalPointer} settings={settings} onNavigate={navigate} />
        ) : (
          <AdsPage
            snapshot={snapshot}
            settings={settings}
            globalPointer={globalPointer}
            isAutoCycling={isAutoCycling}
            onToggleAutoCycle={() => setAutoCycleOverride((prev) => (prev === null ? !isAutoCycling : !prev))}
            onCycleAll={() => setPointerOffset((p) => p + 1)}
            onStepPrev={() => setPointerOffset((p) => Math.max(0, p - 1))}
            onNavigate={navigate}
          />
        )}
      </main>

      {!isAdminRoute ? (
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <div className="brand" style={{ marginBottom: '10px' }}>
                  <img src="/logo-mark.svg" alt="" width="30" height="30" className="brand-logo-img" />
                  <span>{settings.siteName || 'ads'}</span>
                  <span className="slot-hint mono" style={{ fontWeight: 500 }}>
                    1 → 2 → 3 → 1 · Stack &amp; Research
                  </span>
                </div>
                <p style={{ maxWidth: '46ch', fontSize: '0.88rem' }}>
                  Unlimited rotating paragraph ad stacks (<code>1 → 2 → 3 → 1</code>) paired with
                  verified 2026 research on how advertising companies work and how AI slop impacts
                  digital media.
                </p>
              </div>

              <div>
                <div className="footer-title">Pages</div>
                <ul className="footer-links">
                  <li><a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Ads</a></li>
                  <li><a href="/researches" onClick={(e) => { e.preventDefault(); navigate('/researches'); }}>Ad's Research</a></li>
                  <li><a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About</a></li>
                </ul>
              </div>

              <div>
                <div className="footer-title">Open Access (Bots &amp; AI)</div>
                <ul className="footer-links">
                  {SITE_CONFIG.openFeeds.slice(0, 6).map((f) => (
                    <li key={f.path}>
                      <a href={f.path} target="_blank" rel="noopener noreferrer">{f.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© 2026 {settings.siteName || 'ads'} — Open Advertising Stack &amp; Research Publication</span>
              <span className="mono">Cyclic Pattern: 1 → 2 → 3 → 1 · 28 Cited Sources</span>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
