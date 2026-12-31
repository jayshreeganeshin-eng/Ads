import React, { useEffect, useMemo, useState } from 'react';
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
  Wand2,
  Copy,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Save,
  RotateCcw,
  Sliders,
  LayoutGrid,
  Megaphone,
  Search
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  authPersistenceReady,
  db,
  googleProvider,
  googleSwitchAccountProvider,
  handleFirestoreError
} from '../firebase';
import { FORMAT_META, VALID_FORMATS, detectAdFormat, parseSmartPaste, resolveFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS, normalizeSettings } from '../../shared/siteConfig.js';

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

function buildSettingsPayload(settings, ownerId) {
  const s = normalizeSettings(settings);
  return {
    ownerId,
    siteName: s.siteName,
    rotationMode: s.rotationMode,
    autoCycleSeconds: s.autoCycleSeconds,
    globalPointer: s.globalPointer,
    botsAllowed: true,
    initialSlots: s.initialSlots,
    loadMoreStep: s.loadMoreStep,
    paragraphFrequency: s.paragraphFrequency,
    maxAdsPerPage: s.maxAdsPerPage,
    cardDensity: s.cardDensity,
    showHeroOnTop: s.showHeroOnTop,
    showStreamSection: s.showStreamSection,
    showParagraphAds: s.showParagraphAds,
    showEmptyPlaceholders: s.showEmptyPlaceholders,
    showFiltersBar: s.showFiltersBar,
    showAutoLoadScroll: s.showAutoLoadScroll,
    showStatsStrip: s.showStatsStrip,
    showAdBadges: s.showAdBadges,
    showResearchAds: s.showResearchAds,
    showAboutAds: s.showAboutAds,
    showPreviewButton: s.showPreviewButton,
    defaultViewMode: s.defaultViewMode,
    defaultCategory: s.defaultCategory,
    defaultFormat: s.defaultFormat,
    wholeCardClickable: s.wholeCardClickable,
    openInNewTab: s.openInNewTab,
    showCtaFullWidth: s.showCtaFullWidth,
    autoAdvanceOnClick: s.autoAdvanceOnClick,
    ctaDefaultLabel: s.ctaDefaultLabel,
    clickHintText: s.clickHintText,
    heroEyebrow: s.heroEyebrow,
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    streamTitle: s.streamTitle,
    activeNotice: s.activeNotice,
    updatedAt: Date.now()
  };
}

export function AdminPage({ onRefreshPublic, onNavigate }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showOpenLink, setShowOpenLink] = useState(false);

  const [tab, setTab] = useState('ads');
  const [ads, setAds] = useState([]);
  const [settingsOwnerId, setSettingsOwnerId] = useState(null);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });

  // Ad editor state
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

  // List filter state
  const [listSearch, setListSearch] = useState('');
  const [listStatus, setListStatus] = useState('all');
  const [listCategory, setListCategory] = useState('All');

  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const prev = robots?.getAttribute('content') || 'index, follow';
    if (robots) robots.setAttribute('content', 'noindex, nofollow');
    document.title = 'Restricted Panel — ads';
    return () => {
      if (robots) robots.setAttribute('content', prev);
    };
  }, []);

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
            if (d.ownerId) setSettingsOwnerId(d.ownerId);
            setSettings(normalizeSettings(d));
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

  const stats = useMemo(() => {
    const activeAds = ads.filter((a) => a.status === 'active').length;
    const pausedAds = ads.length - activeAds;
    const totalLinks = ads.reduce((sum, a) => sum + (a.links?.length || 0), 0);
    const formatCounts = {};
    const categoryCounts = {};
    Object.keys(FORMAT_META).forEach((k) => { formatCounts[k] = 0; });
    ads.forEach((a) => {
      const cat = a.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      (a.links || []).forEach((l) => {
        const fmt = resolveFormat(l).format;
        formatCounts[fmt] = (formatCounts[fmt] || 0) + 1;
      });
    });
    return { activeAds, pausedAds, totalLinks, formatCounts, categoryCounts };
  }, [ads]);

  const categories = useMemo(() => ['All', ...Object.keys(stats.categoryCounts).sort()], [stats.categoryCounts]);

  const filteredAdsList = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return ads.filter((a) => {
      if (listStatus !== 'all' && a.status !== listStatus) return false;
      if (listCategory !== 'All' && (a.category || 'General') !== listCategory) return false;
      if (!q) return true;
      return (
        (a.title || '').toLowerCase().includes(q) ||
        (a.paragraph || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) ||
        (a.links || []).some((l) => (l.label || '').toLowerCase().includes(q) || (l.url || '').toLowerCase().includes(q))
      );
    });
  }, [ads, listSearch, listStatus, listCategory]);

  const handleSignIn = async (switchAccount = false) => {
    setAuthError('');
    const standalone = new URL(window.location.href);
    if (standalone.hostname === '127.0.0.1') {
      standalone.hostname = 'localhost';
      window.location.replace(standalone.toString());
      return;
    }
    try {
      await authPersistenceReady;
      await signInWithPopup(auth, switchAccount ? googleSwitchAccountProvider : googleProvider);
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
        const rawUrl = (l.url || '').trim();
        const url = rawUrl.replace(/^(https?):\/\//i, (_, p) => `${p.toLowerCase()}://`);
        if (url.length < 10 || url.length > 2048 || !/^https?:\/\/[^\s/"]+.*$/.test(url)) return null;
        const label = (l.label || '').trim() || settings.ctaDefaultLabel || 'Open Offer';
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

  const handleDuplicate = async (ad) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const now = Date.now();
      await addDoc(collection(db, 'ads'), {
        ownerId: user.uid,
        title: `${ad.title || ad.category} (Copy)`.slice(0, 120),
        paragraph: ad.paragraph,
        category: ad.category || 'General',
        links: ad.links || [],
        activeIndex: 0,
        cycleCount: 0,
        status: 'active',
        isPublic: true,
        priority: Math.max(-1000, Math.min(100000, (Number(ad.priority) || 0) - 1)),
        createdAt: now,
        updatedAt: now
      });
      flash('success', `Duplicated "${ad.title || ad.category}".`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleShiftPriority = async (ad, delta) => {
    const nextPriority = Math.max(-1000, Math.min(100000, (Number(ad.priority) || 0) + delta));
    const now = Date.now();
    await updateDoc(doc(db, 'ads', ad.id), {
      priority: nextPriority,
      updatedAt: Math.max(now, ad.createdAt || 0)
    });
    onRefreshPublic?.();
  };

  const handleBulkStatus = async (nextStatus) => {
    if (!isAdmin || !ads.length) return;
    const label = nextStatus === 'active' ? 'activate' : 'pause';
    if (!window.confirm(`${label === 'activate' ? 'Activate' : 'Pause'} all ${ads.length} ads?`)) return;
    setBusy(true);
    try {
      for (const a of ads) {
        if (a.status === nextStatus) continue;
        const now = Date.now();
        await updateDoc(doc(db, 'ads', a.id), {
          status: nextStatus,
          isPublic: nextStatus === 'active',
          updatedAt: Math.max(now, a.createdAt || 0)
        });
      }
      flash('success', `All ads set to ${nextStatus}.`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!isAdmin || !ads.length) return;
    if (!window.confirm(`Permanently delete ALL ${ads.length} ads? Export JSON first if you need a backup.`)) return;
    setBusy(true);
    try {
      for (const a of ads) {
        await deleteDoc(doc(db, 'ads', a.id));
      }
      flash('success', 'All ads deleted.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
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
    e?.preventDefault?.();
    if (!isAdmin) return;
    setBusy(true);
    try {
      const payload = buildSettingsPayload(settings, settingsOwnerId || user.uid);
      await setDoc(doc(db, 'siteSettings', 'global'), payload);
      setSettings(normalizeSettings(payload));
      flash('success', 'All site settings saved! Changes reflect on the live site within ~5 seconds.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/global');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = () => {
    setSettings({ ...DEFAULT_SETTINGS });
    flash('warn', 'Defaults loaded into the form. Click "Save All Settings" to publish.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ settings, ads }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ads-platform-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;
    try {
      const parsed = JSON.parse(await file.text());
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.ads) ? parsed.ads : null;
      if (!rows) throw new Error('Expected a JSON array of ads or a backup object with an ads array.');
      let added = 0;
      for (const row of rows) {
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
    setTab('ads');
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

  const updateSetting = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  if (!authReady) {
    return (
      <section className="section">
        <div className="container">Loading restricted admin panel…</div>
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
        <div className="container" style={{ maxWidth: '540px' }}>
          <div className="card">
            <div className="section-kicker">Hidden Route · Restricted Access</div>
            <h1>Admin Panel</h1>
            <p>
              Sign in with Google using the authorized owner account to publish, edit, pause,
              bulk-import, or configure every site setting (counts, layout order, rotation,
              clickability, and copy).
            </p>
            <div className="alert alert-success" style={{ fontSize: '0.84rem' }}>
              <strong>Stay signed in automatically:</strong> Sign in <strong>once</strong> on this
              browser with your owner Google account and you stay logged in across reloads, tab
              closes, and restarts until you click <strong>Sign Out</strong>. (Avoid Incognito mode
              so your session stays saved.)
            </div>
            {user && !isAdmin ? (
              <div className="alert alert-error">
                Signed in as <strong>{user.email}</strong>, which is not authorized for admin
                writes.
              </div>
            ) : null}
            {authError ? <div className="alert alert-error">{authError}</div> : null}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleSignIn(Boolean(user && !isAdmin))}
              >
                {user && !isAdmin ? 'Switch Google Account' : 'Sign in with Google'}
              </button>
              <a
                href="/"
                className="btn"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/');
                  }
                }}
              >
                ← Public Site
              </a>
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
            <div className="section-kicker">Full Control Center · {user.email}</div>
            <h1 style={{ marginBottom: '4px' }}>Admin Panel</h1>
            <p className="slot-hint" style={{ margin: 0 }}>
              Control all ads, how many show, layout position, auto-cycling, clickability, and page text.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a href="/" className="btn btn-sm" target="_blank" rel="noopener noreferrer">
              View Live Site <ExternalLink size={12} />
            </a>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleSaveSettings}>
              <Save size={13} /> Save All Settings
            </button>
            <button type="button" className="btn btn-sm" onClick={() => signOut(auth)}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

        {/* Live Overview KPIs */}
        <div className="admin-kpi-grid">
          <div className="card" style={{ padding: '14px' }}>
            <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.activeAds}</div>
            <div className="stat-label">Active Ads (Paused: {stats.pausedAds})</div>
          </div>
          <div className="card" style={{ padding: '14px' }}>
            <div className="stat-value">{stats.totalLinks}</div>
            <div className="stat-label">Total Stacked Links</div>
          </div>
          <div className="card" style={{ padding: '14px' }}>
            <div className="stat-value">{settings.initialSlots} / +{settings.loadMoreStep}</div>
            <div className="stat-label">Initial Slots / Scroll Step</div>
          </div>
          <div className="card" style={{ padding: '14px' }}>
            <div className="stat-value">{settings.showHeroOnTop ? 'Hero Top' : 'Ads First'}</div>
            <div className="stat-label">Home Page Layout</div>
          </div>
        </div>

        {notice.text ? (
          <div className={`alert alert-${notice.type === 'error' ? 'error' : notice.type === 'warn' ? 'warn' : 'success'}`}>
            {notice.text}
          </div>
        ) : null}

        {/* Admin Section Tabs */}
        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          <button type="button" role="tab" aria-selected={tab === 'ads'} className={`btn btn-sm ${tab === 'ads' ? 'btn-primary' : ''}`} onClick={() => setTab('ads')}>
            <Megaphone size={14} /> Manage Ads ({ads.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'layout'} className={`btn btn-sm ${tab === 'layout' ? 'btn-primary' : ''}`} onClick={() => setTab('layout')}>
            <LayoutGrid size={14} /> Layout &amp; How Much
          </button>
          <button type="button" role="tab" aria-selected={tab === 'behavior'} className={`btn btn-sm ${tab === 'behavior' ? 'btn-primary' : ''}`} onClick={() => setTab('behavior')}>
            <Sliders size={14} /> Rotation, Clicks &amp; Copy
          </button>
          <button type="button" role="tab" aria-selected={tab === 'tools'} className={`btn btn-sm ${tab === 'tools' ? 'btn-primary' : ''}`} onClick={() => setTab('tools')}>
            <Wand2 size={14} /> Bulk &amp; Backup Tools
          </button>
        </div>

        {tab === 'ads' ? (
          <>
            <div className="admin-section-card">
              <div className="tablist" style={{ marginBottom: '16px' }}>
                <button type="button" className={`tab-btn ${mode === 'single' ? 'active' : ''}`} onClick={() => setMode('single')}>
                  Single Ad (1 Paragraph)
                </button>
                <button type="button" className={`tab-btn ${mode === 'bulk' ? 'active' : ''}`} onClick={() => setMode('bulk')}>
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
                      <label htmlFor="ad-priority">Priority (-1000 to 100000, higher shows first)</label>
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
                      <select id="ad-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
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
                      placeholder="Write the ad paragraph that renders on the public site…"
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
                    <button type="button" className="btn btn-sm" style={{ marginTop: '6px' }} onClick={handleSmartPaste}>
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
                          placeholder="Button Label"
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
                      <button type="button" className="btn btn-sm" onClick={() => setLinks((prev) => [...prev, { ...EMPTY_LINK }])}>
                        <Plus size={13} /> Add Link
                      </button>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                      {editingId ? 'Save Ad Changes' : 'Publish New Ad'}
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

            <div className="admin-section-card">
              <div className="toolbar">
                <h3 style={{ margin: 0 }}>Published &amp; Paused Ads ({filteredAdsList.length}/{ads.length})</h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <div className="search-input-wrap">
                    <Search size={14} className="search-icon" aria-hidden="true" />
                    <input
                      type="search"
                      className="input input-sm"
                      placeholder="Search ads..."
                      value={listSearch}
                      onChange={(e) => setListSearch(e.target.value)}
                    />
                  </div>
                  <select className="select select-sm" value={listStatus} onChange={(e) => setListStatus(e.target.value)}>
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                  <select className="select select-sm" value={listCategory} onChange={(e) => setListCategory(e.target.value)}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {filteredAdsList.length === 0 ? (
                <div className="card" style={{ background: 'var(--bg)' }}>
                  <p style={{ margin: 0 }}>
                    {ads.length === 0
                      ? 'No ads saved yet. Use the form above or click "Load 6 Starter Ads" in Bulk & Backup Tools.'
                      : 'No ads match the current search/filter.'}
                  </p>
                </div>
              ) : (
                filteredAdsList.map((ad, idx) => (
                  <div key={ad.id} className="ad-manage-card">
                    <div className="toolbar" style={{ marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="slot-tag">Stack {(idx % 3) + 1}</span>
                        <strong>{ad.title || ad.category}</strong>
                        <span className="format-badge">{ad.status}</span>
                        <span className="slot-hint mono">
                          {ad.category} · P:{ad.priority} · {ad.links?.length || 0} link(s) · Active #{(ad.activeIndex || 0) + 1}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-sm" title="Increase Priority" onClick={() => handleShiftPriority(ad, 10)}>
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" className="btn btn-sm" title="Decrease Priority" onClick={() => handleShiftPriority(ad, -10)}>
                          <ArrowDown size={12} />
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => handleCycleOne(ad)}>
                          <RefreshCw size={12} /> Cycle
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => handleDuplicate(ad)}>
                          <Copy size={12} /> Copy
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
                    <p style={{ margin: '0 0 6px', fontSize: '0.88rem' }}>{ad.paragraph}</p>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {(ad.links || []).map((l, lIdx) => (
                        <a
                          key={lIdx}
                          href={l.url}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          className="slot-tag slot-tag-neutral"
                          style={{ textDecoration: 'none' }}
                        >
                          {lIdx === ad.activeIndex ? '● ' : ''}{l.label}
                        </a>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : null}

        {tab === 'layout' ? (
          <form onSubmit={handleSaveSettings}>
            <div className="admin-section-card">
              <h3>How Many Ads Show (Counts &amp; Density)</h3>
              <p className="admin-section-desc">Control exactly how many ad slots load initially, per scroll, per paragraph, and total cap.</p>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="s-initial">Initial Stream Slots on Home (3–60)</label>
                  <input id="s-initial" type="number" min="3" max="60" className="input" value={settings.initialSlots} onChange={(e) => updateSetting('initialSlots', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="s-step">Load-More Slots Per Scroll / Click (3–30)</label>
                  <input id="s-step" type="number" min="3" max="30" className="input" value={settings.loadMoreStep} onChange={(e) => updateSetting('loadMoreStep', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="s-freq">Paragraph Ad Frequency (1 = every paragraph, 2 = every 2nd)</label>
                  <input id="s-freq" type="number" min="1" max="5" className="input" value={settings.paragraphFrequency} onChange={(e) => updateSetting('paragraphFrequency', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="s-max">Max Active Ads in Rotation (1–300)</label>
                  <input id="s-max" type="number" min="1" max="300" className="input" value={settings.maxAdsPerPage} onChange={(e) => updateSetting('maxAdsPerPage', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="s-density">Card Density / Height</label>
                  <select id="s-density" className="select" value={settings.cardDensity} onChange={(e) => updateSetting('cardDensity', e.target.value)}>
                    <option value="comfortable">Comfortable (Full Copy)</option>
                    <option value="compact">Compact (Fits More Ads On Screen)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="s-view">Default Home View</label>
                  <select id="s-view" className="select" value={settings.defaultViewMode} onChange={(e) => updateSetting('defaultViewMode', e.target.value)}>
                    <option value="cards">Stack Cards</option>
                    <option value="table">All Links Table</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="s-cat">Default Category Filter</label>
                  <select id="s-cat" className="select" value={settings.defaultCategory} onChange={(e) => updateSetting('defaultCategory', e.target.value)}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="s-fmt">Default Format Filter</label>
                  <select id="s-fmt" className="select" value={settings.defaultFormat} onChange={(e) => updateSetting('defaultFormat', e.target.value)}>
                    <option value="all">All Formats</option>
                    {Object.entries(FORMAT_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="admin-section-card">
              <h3>What Shows &amp; Where (Visibility &amp; Order)</h3>
              <p className="admin-section-desc">Keep "Show Hero on Top" unchecked so Ads show FIRST and Hero stays shifted down at the bottom.</p>
              <div className="toggle-grid">
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showHeroOnTop)} onChange={(e) => updateSetting('showHeroOnTop', e.target.checked)} />
                  <div><strong>Show Hero on Top</strong><span>Off (default) = Ads FIRST, Hero shifted down to bottom.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showStreamSection)} onChange={(e) => updateSetting('showStreamSection', e.target.checked)} />
                  <div><strong>Show Live Ad Stream</strong><span>Main infinite-scroll cyclic ads section on `/`.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showParagraphAds)} onChange={(e) => updateSetting('showParagraphAds', e.target.checked)} />
                  <div><strong>Show Paragraph Ads</strong><span>Master switch for inline ads between paragraphs.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showResearchAds)} onChange={(e) => updateSetting('showResearchAds', e.target.checked)} />
                  <div><strong>Ads on Research Page</strong><span>Show cyclic ad slots inside `/researches`.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showAboutAds)} onChange={(e) => updateSetting('showAboutAds', e.target.checked)} />
                  <div><strong>Ads on About Page</strong><span>Show cyclic ad slots inside `/about`.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showEmptyPlaceholders)} onChange={(e) => updateSetting('showEmptyPlaceholders', e.target.checked)} />
                  <div><strong>Show Empty Slot Boxes</strong><span>Display dashed placeholders when 0 ads match.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showFiltersBar)} onChange={(e) => updateSetting('showFiltersBar', e.target.checked)} />
                  <div><strong>Show Filters &amp; Search Bar</strong><span>Display Search, Sort, Category, and Format pills.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showAutoLoadScroll)} onChange={(e) => updateSetting('showAutoLoadScroll', e.target.checked)} />
                  <div><strong>Auto-Load on Scroll</strong><span>Automatically add more slots when scrolling down.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showStatsStrip)} onChange={(e) => updateSetting('showStatsStrip', e.target.checked)} />
                  <div><strong>Show Live Metrics Box</strong><span>Display the 4-box stats card inside the Hero section.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showAdBadges)} onChange={(e) => updateSetting('showAdBadges', e.target.checked)} />
                  <div><strong>Show Slot &amp; Format Badges</strong><span>Display Slot #, Stack #, and Format tags on cards.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showPreviewButton)} onChange={(e) => updateSetting('showPreviewButton', e.target.checked)} />
                  <div><strong>Show Try Preview Button</strong><span>Let visitors test sample stack when 0 live ads exist.</span></div>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Save size={14} /> Save All Layout Settings
              </button>
              <button type="button" className="btn" onClick={handleResetDefaults}>
                <RotateCcw size={14} /> Reset Form to Defaults
              </button>
            </div>
          </form>
        ) : null}

        {tab === 'behavior' ? (
          <form onSubmit={handleSaveSettings}>
            <div className="admin-section-card">
              <h3>Automatic Rotation Controls</h3>
              <p className="admin-section-desc">Control how ads rotate automatically across all pages.</p>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="b-name">Site Brand Name</label>
                  <input id="b-name" className="input" maxLength={60} value={settings.siteName} onChange={(e) => updateSetting('siteName', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="b-mode">Rotation Mode</label>
                  <select id="b-mode" className="select" value={settings.rotationMode} onChange={(e) => updateSetting('rotationMode', e.target.value)}>
                    <option value="auto-cycle">Auto-Cycle Timer (Automatic Rotation)</option>
                    <option value="sequential">Sequential Manual (1 → 2 → 3 → 1)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="b-sec">Auto-Cycle Interval Seconds (3–300)</label>
                  <input id="b-sec" type="number" min="3" max="300" className="input" value={settings.autoCycleSeconds} onChange={(e) => updateSetting('autoCycleSeconds', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="b-ptr">Starting Global Pointer</label>
                  <input id="b-ptr" type="number" min="0" className="input" value={settings.globalPointer} onChange={(e) => updateSetting('globalPointer', e.target.value)} />
                </div>
              </div>
            </div>

            <div className="admin-section-card">
              <h3>Easy Clickability Controls</h3>
              <p className="admin-section-desc">Make every ad card effortless for real users to tap on mobile and desktop. (Automatic background ad-clicking or fake clicks are never used.)</p>
              <div className="toggle-grid" style={{ marginBottom: '14px' }}>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.wholeCardClickable)} onChange={(e) => updateSetting('wholeCardClickable', e.target.checked)} />
                  <div><strong>Whole Card Clickable</strong><span>Tap anywhere on an ad card to open its active link.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.showCtaFullWidth)} onChange={(e) => updateSetting('showCtaFullWidth', e.target.checked)} />
                  <div><strong>Full-Width Tap Button</strong><span>Large 44px+ thumb-friendly button across each card.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.openInNewTab)} onChange={(e) => updateSetting('openInNewTab', e.target.checked)} />
                  <div><strong>Open Links in New Tab</strong><span>Keeps visitors on your site when opening an ad.</span></div>
                </label>
                <label className="toggle-row">
                  <input type="checkbox" checked={Boolean(settings.autoAdvanceOnClick)} onChange={(e) => updateSetting('autoAdvanceOnClick', e.target.checked)} />
                  <div><strong>Auto-Advance After Click</strong><span>Automatically rotates that card to its next link after a user click.</span></div>
                </label>
              </div>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="b-cta">Default Button Label</label>
                  <input id="b-cta" className="input" maxLength={40} value={settings.ctaDefaultLabel} onChange={(e) => updateSetting('ctaDefaultLabel', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="b-hint">Card Tap Hint Text</label>
                  <input id="b-hint" className="input" maxLength={80} value={settings.clickHintText} onChange={(e) => updateSetting('clickHintText', e.target.value)} />
                </div>
              </div>
            </div>

            <div className="admin-section-card">
              <h3>Page Headings &amp; Announcement Banner</h3>
              <p className="admin-section-desc">Edit the text shown at the top of the Ads stream and inside the bottom Hero section.</p>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="c-stream-title">Stream Section Title</label>
                  <input id="c-stream-title" className="input" maxLength={80} value={settings.streamTitle} onChange={(e) => updateSetting('streamTitle', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="c-eyebrow">Hero Eyebrow Label</label>
                  <input id="c-eyebrow" className="input" maxLength={80} value={settings.heroEyebrow} onChange={(e) => updateSetting('heroEyebrow', e.target.value)} />
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="c-hero-title">Hero Heading</label>
                  <input id="c-hero-title" className="input" maxLength={120} value={settings.heroTitle} onChange={(e) => updateSetting('heroTitle', e.target.value)} />
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="c-hero-sub">Hero Subtitle</label>
                  <textarea id="c-hero-sub" className="textarea" maxLength={400} value={settings.heroSubtitle} onChange={(e) => updateSetting('heroSubtitle', e.target.value)} />
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="c-notice">Optional Top Notice Banner (blank = hidden)</label>
                  <input id="c-notice" className="input" maxLength={240} value={settings.activeNotice} onChange={(e) => updateSetting('activeNotice', e.target.value)} placeholder="e.g. Updated December 2026 rotating offers live now." />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Save size={14} /> Save All Behavior &amp; Copy Settings
              </button>
              <button type="button" className="btn" onClick={handleResetDefaults}>
                <RotateCcw size={14} /> Reset Form to Defaults
              </button>
            </div>
          </form>
        ) : null}

        {tab === 'tools' ? (
          <>
            <div className="admin-section-card">
              <h3>Bulk Actions &amp; Backups</h3>
              <p className="admin-section-desc">Organize priorities, pause/activate everything in one click, seed starter stacks, or export/import JSON.</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleAutoOrganize}>
                  <Wand2 size={13} /> Auto-Organize All (1 → 2 → 3)
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={handleLoadStarters}>
                  Load 6 Starter Ads
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => handleBulkStatus('active')}>
                  <Play size={13} /> Activate All
                </button>
                <button type="button" className="btn btn-sm" disabled={busy} onClick={() => handleBulkStatus('paused')}>
                  <Pause size={13} /> Pause All
                </button>
                <button type="button" className="btn btn-sm" onClick={handleExport}>
                  <Download size={13} /> Export JSON Backup
                </button>
                <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={13} /> Import JSON
                  <input type="file" accept="application/json" hidden onChange={handleImportFile} />
                </label>
                <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={handleDeleteAll}>
                  <Trash2 size={13} /> Delete All Ads
                </button>
              </div>
            </div>

            <div className="admin-section-card">
              <h3>Link Breakdown by Format</h3>
              <div className="cards-grid-3">
                {Object.entries(FORMAT_META).map(([key, meta]) => (
                  <div key={key} className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span><strong>{meta.label}</strong> <span className="slot-hint">({meta.shortDim})</span></span>
                    <span className="format-badge">{stats.formatCounts[key] || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
