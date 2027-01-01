import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AdsPage } from './pages/AdsPage';
import { ResearchesPage } from './pages/ResearchesPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { BlogPage } from './pages/BlogPage';
import { AboutPage } from './pages/AboutPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { REPORT_METADATA } from '../shared/researchData.js';
import { DEFAULT_SETTINGS, SITE_CONFIG, normalizeSettings } from '../shared/siteConfig.js';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '') || '/';
  if (SITE_CONFIG.researchAliases.includes(clean)) {
    return '/researches';
  }
  if (SITE_CONFIG.companiesAliases?.includes(clean)) {
    return '/companies';
  }
  if (SITE_CONFIG.blogAliases?.includes(clean)) {
    return '/blog';
  }
  return clean;
}

function NotFoundPage({ onNavigate }) {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '640px', textAlign: 'center', padding: '48px 16px' }}>
        <div className="section-kicker">Error 404</div>
        <h1>Page not found</h1>
        <p>
          The requested page does not exist. Jump back to the unlimited ad stack, read the 2026–2027
          research report, browse Ad's Companies, explore the Blog, or learn how the platform works.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
            Browse Ads
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('/researches')}>
            Ad's Research
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('/companies')}>
            Ad's Companies
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('/blog')}>
            Blog
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('/about')}>
            About
          </button>
        </div>
      </div>
    </section>
  );
}

export function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const fetchSeqRef = useRef(0);
  const abortRef = useRef(null);

  const [snapshotStatus, setSnapshotStatus] = useState('loading');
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
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  const loadPublicAds = useCallback(async () => {
    const seq = ++fetchSeqRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/public/ads.json', {
        cache: 'no-store',
        signal: controller.signal
      });
      if (!res.ok) {
        if (seq === fetchSeqRef.current) setSnapshotStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
        return;
      }
      const data = await res.json();
      if (seq !== fetchSeqRef.current) return;
      const mergedSettings = normalizeSettings({
        ...data.settings,
        siteName: data.settings?.siteName || data.site,
        rotationMode: data.settings?.rotationMode || data.rotationMode,
        autoCycleSeconds: data.settings?.autoCycleSeconds ?? data.autoCycleSeconds,
        globalPointer: data.settings?.globalPointer ?? data.globalPointer
      });
      setSnapshot({ ...data, settings: mergedSettings });
      setSnapshotStatus('ready');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (seq === fetchSeqRef.current) setSnapshotStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }
  }, []);

  useEffect(() => {
    loadPublicAds();
    return () => abortRef.current?.abort();
  }, [loadPublicAds]);

  // Refresh snapshot and toggle tab visibility state so background tabs pause auto-cycling
  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState === 'visible';
      setTabVisible(visible);
      if (visible) {
        loadPublicAds();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [loadPublicAds]);

  const settings = snapshot.settings || DEFAULT_SETTINGS;
  const isAdminRoute = route === '/admin';
  const isBlogRoute = route === '/blog' || route.startsWith('/blog/');
  const isAutoCycling =
    autoCycleOverride !== null ? autoCycleOverride : settings.rotationMode === 'auto-cycle';

  // Pause rotation while tab is hidden or on /admin to save CPU/bandwidth
  useEffect(() => {
    if (!isAutoCycling || !tabVisible || isAdminRoute) return undefined;
    const ms = Math.max(3, Number(settings.autoCycleSeconds) || 12) * 1000;
    const timer = setInterval(() => setPointerOffset((p) => p + 1), ms);
    return () => clearInterval(timer);
  }, [isAutoCycling, tabVisible, isAdminRoute, settings.autoCycleSeconds]);

  useEffect(() => {
    const onPop = () => {
      setRoute(normalizePath(window.location.pathname));
      setMenuOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Close mobile menu on Escape or outside click
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen]);

  const scrollTimerRef = useRef(null);

  useEffect(() => () => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
  }, []);

  useEffect(() => {
    const siteName = settings.siteName || SITE_CONFIG.defaultName;
    const pageDef = SITE_CONFIG.publicPages.find((p) => p.path === route);
    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    const canonicalUrl = `${window.location.origin}${route === '/' ? '/' : route}`;

    if (route === '/admin') {
      const title = `Restricted Panel — ${siteName}`;
      document.title = title;
      setMeta('meta[name="robots"]', 'content', 'noindex, nofollow');
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[name="twitter:title"]', 'content', title);
      setMeta('link[rel="canonical"]', 'href', canonicalUrl);
      setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    } else if (pageDef) {
      const title = pageDef.title.replace(/\| ads$/, `| ${siteName}`);
      document.title = title;
      setMeta('meta[name="description"]', 'content', pageDef.description);
      setMeta('meta[name="robots"]', 'content', 'index, follow');
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', pageDef.description);
      setMeta('meta[property="og:url"]', 'content', canonicalUrl);
      setMeta('meta[name="twitter:title"]', 'content', title);
      setMeta('meta[name="twitter:description"]', 'content', pageDef.description);
      setMeta('link[rel="canonical"]', 'href', canonicalUrl);
    } else if (route.startsWith('/blog/')) {
      setMeta('meta[name="robots"]', 'content', 'index, follow');
      setMeta('meta[property="og:url"]', 'content', canonicalUrl);
      setMeta('link[rel="canonical"]', 'href', canonicalUrl);
    } else {
      const title = `Page Not Found — ${siteName}`;
      const desc = 'The requested page does not exist.';
      document.title = title;
      setMeta('meta[name="description"]', 'content', desc);
      setMeta('meta[name="robots"]', 'content', 'noindex, follow');
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', desc);
      setMeta('meta[name="twitter:title"]', 'content', title);
      setMeta('meta[name="twitter:description"]', 'content', desc);
      setMeta('link[rel="canonical"]', 'href', canonicalUrl);
    }
  }, [route, settings.siteName]);

  const navigate = useCallback((rawTarget) => {
    const [rawPath, hashPart] = String(rawTarget || '/').split('#');
    const target = normalizePath(rawPath || '/');
    const fullUrl = hashPart ? `${target}#${hashPart}` : target;
    if (`${window.location.pathname}${window.location.hash}` !== fullUrl) {
      window.history.pushState({}, '', fullUrl);
    }
    setRoute(target);
    setMenuOpen(false);
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    if (hashPart) {
      scrollTimerRef.current = setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const globalPointer = Math.max(0, (settings.globalPointer || 0) + pointerOffset);
  const isKnownPublicRoute =
    route === '/' || route === '/researches' || route === '/companies' || isBlogRoute || route === '/about';
  const showGlobalNotice = !isAdminRoute && isKnownPublicRoute && route !== '/' && Boolean(settings.activeNotice);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header" ref={headerRef}>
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
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {/* 5 public pages — Admin Panel remains hidden at /admin */}
          <nav
            id="primary-navigation"
            className={`main-nav ${menuOpen ? 'open' : ''}`}
            aria-label="Primary navigation"
          >
            <a
              href="/"
              className={`nav-link ${route === '/' ? 'active' : ''}`}
              aria-current={route === '/' ? 'page' : undefined}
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
              aria-current={route === '/researches' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/researches');
              }}
            >
              Ad's Research
            </a>
            <a
              href="/companies"
              className={`nav-link ${route === '/companies' ? 'active' : ''}`}
              aria-current={route === '/companies' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/companies');
              }}
            >
              Ad's Companies
            </a>
            <a
              href="/blog"
              className={`nav-link ${isBlogRoute ? 'active' : ''}`}
              aria-current={isBlogRoute ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
            >
              Blog
            </a>
            <a
              href="/about"
              className={`nav-link ${route === '/about' ? 'active' : ''}`}
              aria-current={route === '/about' ? 'page' : undefined}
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

      <main id="main-content">
        {showGlobalNotice ? (
          <div className="global-notice-strip" role="status">
            <div className="container">{settings.activeNotice}</div>
          </div>
        ) : null}

        <ErrorBoundary>
          {isAdminRoute ? (
            <Suspense
              fallback={
                <section className="section">
                  <div className="container">
                    <div className="card" style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
                      Loading restricted admin panel…
                    </div>
                  </div>
                </section>
              }
            >
              <AdminPage onRefreshPublic={loadPublicAds} onNavigate={navigate} />
            </Suspense>
          ) : route === '/researches' ? (
            <ResearchesPage snapshot={snapshot} globalPointer={globalPointer} settings={settings} />
          ) : route === '/companies' ? (
            <CompaniesPage snapshot={snapshot} globalPointer={globalPointer} settings={settings} onNavigate={navigate} />
          ) : isBlogRoute ? (
            <BlogPage
              route={route}
              snapshot={snapshot}
              globalPointer={globalPointer}
              settings={settings}
              onNavigate={navigate}
            />
          ) : route === '/about' ? (
            <AboutPage snapshot={snapshot} globalPointer={globalPointer} settings={settings} onNavigate={navigate} />
          ) : route === '/' ? (
            <AdsPage
              snapshot={snapshot}
              snapshotStatus={snapshotStatus}
              settings={settings}
              globalPointer={globalPointer}
              isAutoCycling={isAutoCycling}
              onToggleAutoCycle={() => setAutoCycleOverride((prev) => (prev === null ? !isAutoCycling : !prev))}
              onCycleAll={() => setPointerOffset((p) => p + 1)}
              onNavigate={navigate}
            />
          ) : (
            <NotFoundPage onNavigate={navigate} />
          )}
        </ErrorBoundary>
      </main>

      {!isAdminRoute && isKnownPublicRoute ? (
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <div className="brand" style={{ marginBottom: '10px' }}>
                  <img src="/logo-mark.svg" alt="" width="30" height="30" className="brand-logo-img" />
                  <span>{settings.siteName || 'ads'}</span>
                  <span className="slot-hint mono" style={{ fontWeight: 500 }}>
                    {SITE_CONFIG.cyclePattern} · Stack &amp; Blog
                  </span>
                </div>
                <p style={{ maxWidth: '46ch', fontSize: '0.88rem' }}>
                  Unlimited rotating paragraph ad stacks (<code>{SITE_CONFIG.cyclePattern}</code>) paired with
                  verified 2026–2027 research, Easy-to-Enterprise ad networks, and Blog articles formatted
                  for{' '}
                  <a
                    href={(() => {
                      const raw = (settings.blogSyndicationDomain || SITE_CONFIG.blogSyndicationDomain).trim();
                      return /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+|\/+$/g, '')}/`;
                    })()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {settings.blogSyndicationDomain || SITE_CONFIG.blogSyndicationDomain}
                  </a>.
                </p>
              </div>

              <div>
                <div className="footer-title">Pages</div>
                <ul className="footer-links">
                  <li><a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Ads</a></li>
                  <li><a href="/researches" onClick={(e) => { e.preventDefault(); navigate('/researches'); }}>Ad's Research</a></li>
                  <li><a href="/companies" onClick={(e) => { e.preventDefault(); navigate('/companies'); }}>Ad's Companies</a></li>
                  <li><a href="/blog" onClick={(e) => { e.preventDefault(); navigate('/blog'); }}>Blog</a></li>
                  <li><a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About</a></li>
                </ul>
              </div>

              <div>
                <div className="footer-title">Open Access (Bots &amp; AI)</div>
                <ul className="footer-links footer-links-grid">
                  {SITE_CONFIG.openFeeds.map((f) => (
                    <li key={f.path}>
                      <a href={f.path} target="_blank" rel="noopener noreferrer">{f.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© 2026–2027 {settings.siteName || 'ads'} — Open Advertising Stack, Blog &amp; Research Publication</span>
              <span className="mono">
                Cyclic Pattern: {SITE_CONFIG.cyclePattern} · {REPORT_METADATA.totalSources} Cited Sources
              </span>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
