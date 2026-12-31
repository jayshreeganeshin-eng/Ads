import React, { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import {
  LogOut,
  Plus,
  Trash2,
  Pause,
  Play,
  RefreshCw,
  Download,
  Upload,
  Wand2
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError
} from '../firebase';
import { FORMAT_META, VALID_FORMATS, detectAdFormat, parseSmartPaste } from '../utils/adFormats';

const EMPTY_LINK = { label: '', url: '', format: 'auto', size: '' };

const STARTER_ADS = [
  {
    title: 'Global Display Banner Stack',
    category: 'Display',
    paragraph: 'High-viewability responsive leaderboard and inline rectangle rotation designed for desktop and mobile paragraph breaks.',
    links: [
      { label: 'Banner 728x90 Sample', url: 'https://example.com/ads/leaderboard-728x90', format: 'banner', size: '728x90' },
      { label: 'Rectangle 300x250 Sample', url: 'https://example.com/ads/rectangle-300x250', format: 'rectangle', size: '300x250' },
      { label: 'Square 300x300 Sample', url: 'https://example.com/ads/square-300x300', format: 'square', size: '300x300' }
    ]
  },
  {
    title: 'Editorial Native Sponsor Stack',
    category: 'Native',
    paragraph: 'Clean in-feed sponsor recommendations blending naturally with research paragraphs and explicitly labeled as sponsored content.',
    links: [
      { label: 'Native Card Offer 1', url: 'https://example.com/ads/native-feed-1', format: 'native', size: 'Responsive' },
      { label: 'Native Card Offer 2', url: 'https://example.com/ads/native-feed-2', format: 'native', size: 'Responsive' }
    ]
  },
  {
    title: 'Video & Fullscreen Unit Stack',
    category: 'Video',
    paragraph: 'Premium outstream video and frequency-capped interstitial formats optimized for high Tier 1 engagement.',
    links: [
      { label: 'Video Outstream Slot', url: 'https://example.com/ads/video-outstream', format: 'video', size: '16:9' },
      { label: 'Fullscreen Interstitial', url: 'https://example.com/ads/fullscreen-interstitial', format: 'full', size: 'Full' }
    ]
  },
  {
    title: 'Multi-Geo Smartlink Queue',
    category: 'Smartlink',
    paragraph: 'Adaptive smartlinks that route global visitors across Tier 1, Tier 2, and Tier 3 demand sources automatically.',
    links: [
      { label: 'Global Smartlink A', url: 'https://example.com/ads/smartlink-global-a', format: 'smartlink', size: 'Smartlink' },
      { label: 'Global Smartlink B', url: 'https://example.com/ads/smartlink-global-b', format: 'smartlink', size: 'Smartlink' }
    ]
  },
  {
    title: 'Sidebar Skyscraper Stack',
    category: 'Display',
    paragraph: 'Tall vertical 160x600 and 300x600 placements built to stay visible beside long-form industry research sections.',
    links: [
      { label: 'Skyscraper 160x600', url: 'https://example.com/ads/skyscraper-160x600', format: 'skyscraper', size: '160x600' },
      { label: 'Halfpage 300x600', url: 'https://example.com/ads/halfpage-300x600', format: 'skyscraper', size: '300x600' }
    ]
  },
  {
    title: 'Popunder / Modal Fallback',
    category: 'Fallback',
    paragraph: 'Secondary high-fill popup fallback slot kept optional and frequency-capped for broad global traffic coverage.',
    links: [
      { label: 'Popup Fallback Slot', url: 'https://example.com/ads/popup-fallback', format: 'popup', size: 'Popup' }
    ]
  }
];

export function AdminPage({ onRefreshPublic }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showOpenLink, setShowOpenLink] = useState(false);

  const [ads, setAds] = useState([]);
  const [settings, setSettings] = useState({
    siteName: 'ads',
    rotationMode: 'sequential',
    autoCycleSeconds: 12,
    globalPointer: 0,
    botsAllowed: true
  });

  const [mode, setMode] = useState('single');
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState(10);
  const [status, setStatus] = useState('active');
  const [paragraph, setParagraph] = useState('');
  const [links, setLinks] = useState([{ ...EMPTY_LINK }]);
  const [smartPasteText, setSmartPasteText] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  // Set noindex on hidden /admin route
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const prev = robots?.getAttribute('content') || 'index, follow';
    if (robots) robots.setAttribute('content', 'noindex, nofollow');
    document.title = 'Restricted Panel — ads';
    return () => {
      if (robots) robots.setAttribute('content', prev);
    };
  }, []);

  // Gate 127.0.0.1 redirect to localhost for Firebase Auth popup
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.hostname === '127.0.0.1') {
      url.hostname = 'localhost';
      window.location.replace(url.toString());
    }
    if (window.self !== window.top) {
      setShowOpenLink(true);
    }
  }, []);

  useEffect(() => {
    let unsubAds = null;
    let unsubSettings = null;

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);

      unsubAds?.();
      unsubSettings?.();
      unsubAds = null;
      unsubSettings = null;

      if (!u || u.email !== ADMIN_EMAIL || !u.emailVerified) {
        setAds([]);
        return;
      }

      unsubAds = onSnapshot(
        collection(db, 'ads'),
        (snap) => {
          const rows = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.priority || 0) - (a.priority || 0) || (b.createdAt || 0) - (a.createdAt || 0));
          setAds(rows);
        },
        (err) => {
          setNotice({ type: 'error', text: err.message });
          handleFirestoreError(err, OperationType.LIST, 'ads');
        }
      );

      unsubSettings = onSnapshot(
        doc(db, 'siteSettings', 'global'),
        (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            setSettings({
              siteName: d.siteName || 'ads',
              rotationMode: d.rotationMode || 'sequential',
              autoCycleSeconds: Number(d.autoCycleSeconds) || 12,
              globalPointer: Number(d.globalPointer) || 0,
              botsAllowed: true
            });
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, 'siteSettings/global');
        }
      );
    });

    return () => {
      unsubAuth();
      unsubAds?.();
      unsubSettings?.();
    };
  }, []);

  const flash = (type, text) => setNotice({ type, text });

  const handleSignIn = async () => {
    setAuthError('');
    const standalone = new URL(window.location.href);
    if (standalone.hostname === '127.0.0.1') {
      standalone.hostname = 'localhost';
      window.location.replace(standalone.toString());
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = err?.code || '';
      if (
        code.includes('popup-blocked') ||
        code.includes('popup-closed-by-user') ||
        code.includes('cancelled-popup-request') ||
        code.includes('unauthorized-domain')
      ) {
        setShowOpenLink(true);
      }
      setAuthError(err?.message || 'Sign-in failed.');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setPriority(10);
    setStatus('active');
    setParagraph('');
    setLinks([{ ...EMPTY_LINK }]);
    setSmartPasteText('');
  };

  const sanitizeLinks = (rawLinks) =>
    rawLinks
      .map((l) => {
        const url = (l.url || '').trim();
        if (!/^https?:\/\/[^/ ]+.*$/i.test(url)) return null;
        const label = (l.label || '').trim() || 'Visit Link';
        const detected = l.format === 'auto' ? detectAdFormat({ url, label, size: l.size }) : null;
        const format = VALID_FORMATS.includes(l.format) ? l.format : detected?.format || 'auto';
        const size = ((l.size || detected?.size || '') + '').trim().slice(0, 40);
        const item = {
          label: label.slice(0, 120),
          url: url.slice(0, 2048),
          format
        };
        if (size) item.size = size;
        return item;
      })
      .filter(Boolean)
      .slice(0, 15);

  const handleSmartPaste = () => {
    const parsed = parseSmartPaste(smartPasteText);
    if (!parsed.length) {
      flash('warn', 'No valid http(s) URLs or HTML tags detected.');
      return;
    }
    setLinks((prev) => {
      const cleaned = prev.filter((p) => p.url.trim());
      return [...cleaned, ...parsed].slice(0, 15);
    });
    setSmartPasteText('');
    flash('success', `Parsed ${parsed.length} link(s) with automatic format detection.`);
  };

  const handleSaveAd = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanLinks = sanitizeLinks(links);
    if (!paragraph.trim()) {
      flash('error', 'Paragraph text is required.');
      return;
    }
    if (!cleanLinks.length) {
      flash('error', 'Add at least one valid http:// or https:// link.');
      return;
    }
    setBusy(true);
    const now = Date.now();
    try {
      if (editingId) {
        const existing = ads.find((a) => a.id === editingId);
        const payload = {
          ownerId: existing.ownerId,
          title: title.trim().slice(0, 120),
          paragraph: paragraph.trim().slice(0, 4000),
          category: (category.trim() || 'General').slice(0, 60),
          links: cleanLinks,
          activeIndex: Math.min(existing.activeIndex || 0, cleanLinks.length - 1),
          cycleCount: existing.cycleCount || 0,
          status,
          isPublic: status === 'active',
          priority: Math.max(-1000, Math.min(100000, parseInt(priority, 10) || 0)),
          createdAt: existing.createdAt,
          updatedAt: Math.max(now, existing.createdAt)
        };
        await updateDoc(doc(db, 'ads', editingId), payload);
        flash('success', 'Ad updated.');
      } else {
        const payload = {
          ownerId: user.uid,
          title: title.trim().slice(0, 120),
          paragraph: paragraph.trim().slice(0, 4000),
          category: (category.trim() || 'General').slice(0, 60),
          links: cleanLinks,
          activeIndex: 0,
          cycleCount: 0,
          status,
          isPublic: status === 'active',
          priority: Math.max(-1000, Math.min(100000, parseInt(priority, 10) || 0)),
          createdAt: now,
          updatedAt: now
        };
        await addDoc(collection(db, 'ads'), payload);
        flash('success', 'New paragraph ad published.');
      }
      resetForm();
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      handleFirestoreError(err, OperationType.WRITE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkImport = async () => {
    if (!isAdmin || !bulkText.trim()) return;
    const blocks = bulkText
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);
    let created = 0;
    setBusy(true);
    try {
      for (const block of blocks) {
        const parsedLinks = parseSmartPaste(block);
        if (!parsedLinks.length) continue;
        const cleanCopy = block
          .replace(/https?:\/\/\S+/gi, '')
          .replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 4000) || 'Sponsored paragraph placement';
        const now = Date.now();
        await addDoc(collection(db, 'ads'), {
          ownerId: user.uid,
          title: `Bulk Ad #${created + 1}`,
          paragraph: cleanCopy,
          category: 'Bulk',
          links: parsedLinks,
          activeIndex: 0,
          cycleCount: 0,
          status: 'active',
          isPublic: true,
          priority: Math.max(0, 100 - created),
          createdAt: now,
          updatedAt: now
        });
        created += 1;
      }
      setBulkText('');
      flash('success', `Imported ${created} paragraph ad(s).`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      handleFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadStarters = async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      for (let i = 0; i < STARTER_ADS.length; i += 1) {
        const s = STARTER_ADS[i];
        const now = Date.now();
        await addDoc(collection(db, 'ads'), {
          ownerId: user.uid,
          title: s.title,
          paragraph: s.paragraph,
          category: s.category,
          links: s.links,
          activeIndex: 0,
          cycleCount: 0,
          status: 'active',
          isPublic: true,
          priority: 60 - i * 5,
          createdAt: now,
          updatedAt: now
        });
      }
      flash('success', 'Loaded 6 starter ads (replace example.com links with real URLs).');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAutoOrganize = async () => {
    if (!isAdmin || !ads.length) return;
    setBusy(true);
    try {
      for (let i = 0; i < ads.length; i += 1) {
        const a = ads[i];
        const now = Date.now();
        await updateDoc(doc(db, 'ads', a.id), {
          priority: (ads.length - i) * 10,
          activeIndex: i % a.links.length,
          updatedAt: Math.max(now, a.createdAt || 0)
        });
      }
      flash('success', 'Auto-organized all ads in cyclic 1 → 2 → 3 → 1 order.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (ad) => {
    const nextStatus = ad.status === 'active' ? 'paused' : 'active';
    const now = Date.now();
    await updateDoc(doc(db, 'ads', ad.id), {
      status: nextStatus,
      isPublic: nextStatus === 'active',
      updatedAt: Math.max(now, ad.createdAt || 0)
    });
    onRefreshPublic?.();
  };

  const handleCycleOne = async (ad) => {
    const now = Date.now();
    await updateDoc(doc(db, 'ads', ad.id), {
      activeIndex: ((ad.activeIndex || 0) + 1) % ad.links.length,
      cycleCount: (ad.cycleCount || 0) + 1,
      updatedAt: Math.max(now, ad.createdAt || 0)
    });
    onRefreshPublic?.();
  };

  const handleDelete = async (ad) => {
    if (!window.confirm(`Delete "${ad.title || ad.category}"?`)) return;
    await deleteDoc(doc(db, 'ads', ad.id));
    onRefreshPublic?.();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'global'), {
        ownerId: user.uid,
        siteName: settings.siteName.trim().slice(0, 60) || 'ads',
        rotationMode: settings.rotationMode === 'auto-cycle' ? 'auto-cycle' : 'sequential',
        autoCycleSeconds: Math.min(120, Math.max(5, parseInt(settings.autoCycleSeconds, 10) || 12)),
        globalPointer: Math.max(0, parseInt(settings.globalPointer, 10) || 0),
        botsAllowed: true,
        updatedAt: Date.now()
      });
      flash('success', 'Site settings saved.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/global');
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(ads, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ads-export.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error('Expected a JSON array of ad records.');
      let added = 0;
      for (const row of data) {
        const cleanLinks = sanitizeLinks(row.links || []);
        if (!cleanLinks.length || !row.paragraph) continue;
        const now = Date.now();
        await addDoc(collection(db, 'ads'), {
          ownerId: user.uid,
          title: String(row.title || '').slice(0, 120),
          paragraph: String(row.paragraph).slice(0, 4000),
          category: String(row.category || 'Imported').slice(0, 60),
          links: cleanLinks,
          activeIndex: 0,
          cycleCount: 0,
          status: row.status === 'paused' ? 'paused' : 'active',
          isPublic: row.status !== 'paused',
          priority: parseInt(row.priority, 10) || 0,
          createdAt: now,
          updatedAt: now
        });
        added += 1;
      }
      flash('success', `Imported ${added} ad(s) from JSON.`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', `Import failed: ${err.message}`);
    }
  };

  const startEdit = (ad) => {
    setMode('single');
    setEditingId(ad.id);
    setTitle(ad.title || '');
    setCategory(ad.category || 'General');
    setPriority(ad.priority ?? 10);
    setStatus(ad.status || 'active');
    setParagraph(ad.paragraph || '');
    setLinks(ad.links?.length ? ad.links.map((l) => ({ ...EMPTY_LINK, ...l })) : [{ ...EMPTY_LINK }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <section className="section">
        <div className="container">Checking authentication…</div>
      </section>
    );
  }

  if (!user || !isAdmin) {
    const standaloneHref = (() => {
      const u = new URL(window.location.href);
      if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
      return u.toString();
    })();

    return (
      <section className="section">
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="card">
            <div className="section-kicker">Hidden Route · Restricted Access</div>
            <h1>Admin Panel</h1>
            <p>
              Sign in with Google using the authorized owner account to add, edit, pause,
              bulk-import, or delete live rotating ads.
            </p>
            {user && !isAdmin ? (
              <div className="alert alert-error">
                Signed in as <strong>{user.email}</strong>, which is not authorized for admin
                writes.
              </div>
            ) : null}
            {authError ? <div className="alert alert-error">{authError}</div> : null}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={handleSignIn}>
                Sign in with Google
              </button>
              {user ? (
                <button type="button" className="btn" onClick={() => signOut(auth)}>
                  <LogOut size={15} /> Sign Out
                </button>
              ) : null}
            </div>
            {showOpenLink ? (
              <p style={{ marginTop: '14px', fontSize: '0.84rem' }}>
                Popup blocked or inside an embedded preview?{' '}
                <a href={standaloneHref} target="_blank" rel="noopener noreferrer">
                  Open in Browser to Sign In
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="toolbar">
          <div>
            <div className="section-kicker">Hidden Admin Panel · {user.email}</div>
            <h1 style={{ marginBottom: '4px' }}>Manage Unlimited Ads</h1>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a href="/" className="btn btn-sm">View Live Ads Page</a>
            <button type="button" className="btn btn-sm" onClick={() => signOut(auth)}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

        {notice.text ? (
          <div className={`alert alert-${notice.type === 'error' ? 'error' : notice.type === 'warn' ? 'warn' : 'success'}`}>
            {notice.text}
          </div>
        ) : null}

        <div className="admin-grid">
          <div className="card">
            <div className="tablist" style={{ marginBottom: '16px' }}>
              <button
                type="button"
                className={`tab-btn ${mode === 'single' ? 'active' : ''}`}
                onClick={() => setMode('single')}
              >
                Single Ad (1 Paragraph)
              </button>
              <button
                type="button"
                className={`tab-btn ${mode === 'bulk' ? 'active' : ''}`}
                onClick={() => setMode('bulk')}
              >
                Bulk Paragraphs
              </button>
            </div>

            {mode === 'single' ? (
              <form onSubmit={handleSaveAd}>
                <div className="field-grid" style={{ marginBottom: '12px' }}>
                  <div className="field">
                    <label htmlFor="ad-title">Title (optional)</label>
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
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ad-priority">Priority (-1000 to 100000)</label>
                    <input
                      id="ad-priority"
                      type="number"
                      className="input"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ad-status">Status</label>
                    <select
                      id="ad-status"
                      className="select"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="active">Active (Public)</option>
                      <option value="paused">Paused (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div className="field" style={{ marginBottom: '12px' }}>
                  <label htmlFor="ad-para">Paragraph Copy (1–4000 chars)</label>
                  <textarea
                    id="ad-para"
                    className="textarea"
                    maxLength={4000}
                    value={paragraph}
                    onChange={(e) => setParagraph(e.target.value)}
                    placeholder="Write the ad paragraph that renders between content paragraphs…"
                  />
                </div>

                <div className="field" style={{ marginBottom: '12px' }}>
                  <label htmlFor="smart-paste">Smart Paste URLs / HTML Tags (auto-detects format &amp; size)</label>
                  <textarea
                    id="smart-paste"
                    className="textarea"
                    style={{ minHeight: '68px' }}
                    value={smartPasteText}
                    onChange={(e) => setSmartPasteText(e.target.value)}
                    placeholder={'Paste URLs, "Label | https://...", <a href="...">, <img>, or <script src="..."> tags'}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ marginTop: '6px' }}
                    onClick={handleSmartPaste}
                  >
                    <Wand2 size={13} /> Extract &amp; Auto-Detect Links
                  </button>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>
                    Rotating Links (1–15 links)
                  </label>
                  {links.map((lk, idx) => (
                    <div key={idx} className="link-row">
                      <input
                        className="input"
                        placeholder="Label"
                        maxLength={120}
                        value={lk.label}
                        onChange={(e) => {
                          const next = [...links];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setLinks(next);
                        }}
                      />
                      <input
                        className="input"
                        placeholder="https://…"
                        maxLength={2048}
                        value={lk.url}
                        onChange={(e) => {
                          const next = [...links];
                          next[idx] = { ...next[idx], url: e.target.value };
                          setLinks(next);
                        }}
                      />
                      <select
                        className="select"
                        value={lk.format || 'auto'}
                        onChange={(e) => {
                          const next = [...links];
                          next[idx] = { ...next[idx], format: e.target.value };
                          setLinks(next);
                        }}
                      >
                        {VALID_FORMATS.map((f) => (
                          <option key={f} value={f}>{f === 'auto' ? 'Auto' : FORMAT_META[f].label}</option>
                        ))}
                      </select>
                      <input
                        className="input"
                        placeholder="Size"
                        maxLength={40}
                        value={lk.size || ''}
                        onChange={(e) => {
                          const next = [...links];
                          next[idx] = { ...next[idx], size: e.target.value };
                          setLinks(next);
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setLinks((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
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
                    {editingId ? 'Save Changes' : 'Publish New Ad'}
                  </button>
                  <button type="button" className="btn" onClick={resetForm}>
                    Clear Form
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
                <button type="button" className="btn btn-primary" disabled={busy} onClick={handleBulkImport}>
                  Import Bulk Paragraphs
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="card" style={{ marginBottom: '16px' }}>
              <h3>Site Settings</h3>
              <form onSubmit={handleSaveSettings}>
                <div className="field-grid" style={{ marginBottom: '12px' }}>
                  <div className="field">
                    <label htmlFor="set-name">Site Name</label>
                    <input
                      id="set-name"
                      className="input"
                      maxLength={60}
                      value={settings.siteName}
                      onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="set-mode">Rotation Mode</label>
                    <select
                      id="set-mode"
                      className="select"
                      value={settings.rotationMode}
                      onChange={(e) => setSettings({ ...settings, rotationMode: e.target.value })}
                    >
                      <option value="sequential">Sequential (1 → 2 → 3 → 1)</option>
                      <option value="auto-cycle">Auto-Cycle Timer</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="set-sec">Auto-Cycle Seconds (5–120)</label>
                    <input
                      id="set-sec"
                      type="number"
                      min="5"
                      max="120"
                      className="input"
                      value={settings.autoCycleSeconds}
                      onChange={(e) => setSettings({ ...settings, autoCycleSeconds: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="set-ptr">Global Pointer</label>
                    <input
                      id="set-ptr"
                      type="number"
                      min="0"
                      className="input"
                      value={settings.globalPointer}
                      onChange={(e) => setSettings({ ...settings, globalPointer: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                  Save Settings
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Quick Tools</h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={handleAutoOrganize}>
                  <Wand2 size={13} /> Auto-Organize All
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={handleLoadStarters}>
                  Load 6 Starter Ads
                </button>
                <button type="button" className="btn btn-sm" onClick={handleExport}>
                  <Download size={13} /> Export JSON
                </button>
                <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Import JSON
                  <input type="file" accept="application/json" hidden onChange={handleImportFile} />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '24px' }}>
          <h3>Published &amp; Paused Ads ({ads.length})</h3>
          {ads.length === 0 ? (
            <div className="card">
              <p style={{ margin: 0 }}>No ads saved yet. Use the form above or Load 6 Starter Ads.</p>
            </div>
          ) : (
            ads.map((ad, idx) => (
              <div key={ad.id} className="ad-manage-card">
                <div className="toolbar" style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="slot-tag">Stack {(idx % 3) + 1}</span>
                    <strong>{ad.title || ad.category}</strong>
                    <span className={`format-badge`}>
                      {ad.status}
                    </span>
                    <span className="slot-hint mono">
                      P:{ad.priority} · {ad.links?.length || 0} link(s)
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-sm" onClick={() => handleCycleOne(ad)}>
                      <RefreshCw size={12} /> Cycle
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => handleToggleStatus(ad)}>
                      {ad.status === 'active' ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Activate</>}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => startEdit(ad)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(ad)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>{ad.paragraph}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
