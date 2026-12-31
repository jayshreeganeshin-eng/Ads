import React, { useCallback, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AdsPage } from './pages/AdsPage';
import { ResearchesPage } from './pages/ResearchesPage';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '') || '/';
  if (clean === '/researchs' || clean === '/research' || clean === '/adsresearchs' || clean === '/adsresearches') {
    return '/researches';
  }
  return clean;
}

export function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [snapshot, setSnapshot] = useState({
    site: 'ads',
    rotationMode: 'sequential',
    autoCycleSeconds: 12,
    globalPointer: 0,
    totalActiveAds: 0,
    totalStackedLinks: 0,
    ads: []
  });
  const [pointerOffset, setPointerOffset] = useState(0);

  const loadPublicAds = useCallback(async () => {
    try {
      const res = await fetch('/api/public/ads.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setSnapshot(data);
    } catch {
      // Keep current state cleanly if offline
    }
  }, []);

  useEffect(() => {
    loadPublicAds();
  }, [loadPublicAds]);

  // Auto-cycle when enabled in site settings
  useEffect(() => {
    if (snapshot.rotationMode !== 'auto-cycle') return undefined;
    const ms = Math.max(5, Number(snapshot.autoCycleSeconds) || 12) * 1000;
    const timer = setInterval(() => setPointerOffset((p) => p + 1), ms);
    return () => clearInterval(timer);
  }, [snapshot.rotationMode, snapshot.autoCycleSeconds]);

  useEffect(() => {
    const onPop = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (route === '/') {
      document.title = "Ads — Unlimited Rotating Ad Stacks | ads";
    } else if (route === '/researches') {
      document.title = "Ad's Research — AI Slop, How Ads Work & Benchmarks | ads";
    } else if (route === '/about') {
      document.title = "About — Unlimited Ad Stack & Open Access | ads";
    }
  }, [route]);

  const navigate = (path) => {
    const target = normalizePath(path);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const globalPointer = (snapshot.globalPointer || 0) + pointerOffset;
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
            <span className="brand-mark">123</span>
            <span>{snapshot.site || 'ads'}</span>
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
          <AdminPage onRefreshPublic={loadPublicAds} />
        ) : route === '/researches' ? (
          <ResearchesPage snapshot={snapshot} globalPointer={globalPointer} />
        ) : route === '/about' ? (
          <AboutPage snapshot={snapshot} globalPointer={globalPointer} onNavigate={navigate} />
        ) : (
          <AdsPage
            snapshot={snapshot}
            globalPointer={globalPointer}
            onCycleAll={() => setPointerOffset((p) => p + 1)}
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
                  <span className="brand-mark">123</span>
                  <span>{snapshot.site || 'ads'}</span>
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
                  <li>
                    <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
                      Ads
                    </a>
                  </li>
                  <li>
                    <a href="/researches" onClick={(e) => { e.preventDefault(); navigate('/researches'); }}>
                      Ad's Research
                    </a>
                  </li>
                  <li>
                    <a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>
                      About
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div className="footer-title">Open Access (Bots &amp; AI)</div>
                <ul className="footer-links">
                  <li><a href="/robots.txt" target="_blank" rel="noopener noreferrer">robots.txt</a></li>
                  <li><a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">sitemap.xml</a></li>
                  <li><a href="/llms.txt" target="_blank" rel="noopener noreferrer">llms.txt</a></li>
                  <li><a href="/llms-full.txt" target="_blank" rel="noopener noreferrer">llms-full.txt</a></li>
                  <li><a href="/api/public/ads.json" target="_blank" rel="noopener noreferrer">ads.json API</a></li>
                  <li><a href="/api/public/meta.json" target="_blank" rel="noopener noreferrer">meta.json API</a></li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© 2026 {snapshot.site || 'ads'} — Open Advertising Stack &amp; Research Publication</span>
              <span className="mono">Cyclic Pattern: 1 → 2 → 3 → 1</span>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
