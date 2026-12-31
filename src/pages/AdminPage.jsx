import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import {
  ExternalLink,
  LayoutGrid,
  LogOut,
  Megaphone,
  Save,
  Sliders,
  Wand2
} from 'lucide-react';
import { OperationType, auth, db, logFirestoreError } from '../firebase';
import { FORMAT_META, parseSmartPaste, resolveFormat } from '../utils/adFormats';
import { DEFAULT_SETTINGS, isAuthorizedAdminUser, normalizeSettings } from '../../shared/siteConfig.js';
import {
  EMPTY_LINK,
  STARTER_ADS,
  buildSettingsPayload,
  chunkArray,
  clampPriority,
  sanitizeLinks
} from '../components/admin/adminConstants';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminAdEditor } from '../components/admin/AdminAdEditor';
import { AdminAdList } from '../components/admin/AdminAdList';
import { AdminBehaviorTab, AdminLayoutTab } from '../components/admin/AdminSettingsTabs';
import { AdminToolsTab } from '../components/admin/AdminToolsTab';

export function AdminPage({ onRefreshPublic, onNavigate }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showOpenLink, setShowOpenLink] = useState(false);

  const [tab, setTab] = useState('ads');
  const [ads, setAds] = useState([]);
  const [settingsOwnerId, setSettingsOwnerId] = useState(null);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [settingsDirty, setSettingsDirty] = useState(false);
  const settingsDirtyRef = useRef(false);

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

  const isAdmin = isAuthorizedAdminUser(user);

  useEffect(() => {
    settingsDirtyRef.current = settingsDirty;
  }, [settingsDirty]);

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
    try {
      const url = new URL(window.location.href);
      if (url.hostname === '127.0.0.1') {
        url.hostname = 'localhost';
        window.location.replace(url.toString());
        return;
      }
    } catch {
      // Ignore malformed location edge cases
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

      if (!isAuthorizedAdminUser(u)) {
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
          logFirestoreError(err, OperationType.LIST, 'ads');
        }
      );

      unsubSettings = onSnapshot(
        doc(db, 'siteSettings', 'global'),
        (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            if (d.ownerId) setSettingsOwnerId(d.ownerId);
            // Do not wipe out unsaved form edits while the admin is actively editing
            if (!settingsDirtyRef.current) {
              setSettings(normalizeSettings(d));
            }
          }
        },
        (err) => {
          setNotice({ type: 'error', text: err.message });
          logFirestoreError(err, OperationType.GET, 'siteSettings/global');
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
        (a.links || []).some(
          (l) => (l.label || '').toLowerCase().includes(q) || (l.url || '').toLowerCase().includes(q)
        )
      );
    });
  }, [ads, listSearch, listStatus, listCategory]);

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
    const cleanLinks = sanitizeLinks(links, settings.ctaDefaultLabel);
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
        if (!existing) {
          flash('error', 'This ad no longer exists. It may have been deleted in another tab.');
          resetForm();
          return;
        }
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
          priority: clampPriority(priority),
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
          priority: clampPriority(priority),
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
      logFirestoreError(err, OperationType.WRITE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (ad) => {
    if (!isAdmin) return;
    const cleanLinks = sanitizeLinks(ad.links, settings.ctaDefaultLabel);
    if (!cleanLinks.length) {
      flash('error', 'Cannot duplicate an ad with no valid links.');
      return;
    }
    setBusy(true);
    try {
      const now = Date.now();
      await addDoc(collection(db, 'ads'), {
        ownerId: user.uid,
        title: `${ad.title || ad.category} (Copy)`.slice(0, 120),
        paragraph: String(ad.paragraph || '').trim().slice(0, 4000) || 'Sponsored placement',
        category: (String(ad.category || 'General').trim() || 'General').slice(0, 60),
        links: cleanLinks,
        activeIndex: 0,
        cycleCount: 0,
        status: 'active',
        isPublic: true,
        priority: clampPriority((Number(ad.priority) || 0) - 1),
        createdAt: now,
        updatedAt: now
      });
      flash('success', `Duplicated "${ad.title || ad.category}".`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleShiftPriority = async (ad, delta) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const nextPriority = clampPriority((Number(ad.priority) || 0) + delta);
      const now = Date.now();
      await updateDoc(doc(db, 'ads', ad.id), {
        priority: nextPriority,
        updatedAt: Math.max(now, ad.createdAt || 0)
      });
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleBulkStatus = async (nextStatus) => {
    if (!isAdmin || !ads.length) return;
    const targets = ads.filter((a) => a.status !== nextStatus);
    if (!targets.length) {
      flash('warn', `All ads are already ${nextStatus}.`);
      return;
    }
    const verb = nextStatus === 'active' ? 'Activate' : 'Pause';
    if (!window.confirm(`${verb} ${targets.length} ad(s)?`)) return;
    setBusy(true);
    try {
      const now = Date.now();
      for (const chunk of chunkArray(targets, 400)) {
        const batch = writeBatch(db);
        for (const a of chunk) {
          batch.update(doc(db, 'ads', a.id), {
            status: nextStatus,
            isPublic: nextStatus === 'active',
            updatedAt: Math.max(now, a.createdAt || 0)
          });
        }
        await batch.commit();
      }
      flash('success', `Updated ${targets.length} ad(s) to ${nextStatus}.`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.UPDATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!isAdmin || !ads.length) return;
    if (!window.confirm(`Permanently delete ALL ${ads.length} ads? Export JSON first if you need a backup.`)) return;
    setBusy(true);
    try {
      for (const chunk of chunkArray(ads, 400)) {
        const batch = writeBatch(db);
        for (const a of chunk) {
          batch.delete(doc(db, 'ads', a.id));
        }
        await batch.commit();
      }
      if (editingId) resetForm();
      flash('success', 'All ads deleted.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.DELETE, 'ads');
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
    setBusy(true);
    try {
      const items = [];
      for (const block of blocks) {
        const parsedLinks = parseSmartPaste(block);
        if (!parsedLinks.length) continue;
        const cleanCopy = block
          .replace(/https?:\/\/\S+/gi, '')
          .replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 4000) || 'Sponsored paragraph placement';
        const snippet = cleanCopy !== 'Sponsored paragraph placement'
          ? cleanCopy.split(/\s+/).slice(0, 5).join(' ').slice(0, 60)
          : parsedLinks[0].label;
        items.push({ snippet, cleanCopy, parsedLinks });
      }

      if (!items.length) {
        flash('warn', 'No blocks contained valid http(s) URLs.');
        return;
      }

      const now = Date.now();
      const indexedItems = items.map((item, idx) => ({ item, idx }));
      for (const chunk of chunkArray(indexedItems, 400)) {
        const batch = writeBatch(db);
        for (const { item, idx } of chunk) {
          const ref = doc(collection(db, 'ads'));
          batch.set(ref, {
            ownerId: user.uid,
            title: String(item.snippet || `Bulk Ad #${idx + 1}`).slice(0, 120),
            paragraph: item.cleanCopy,
            category: 'Bulk',
            links: item.parsedLinks,
            activeIndex: 0,
            cycleCount: 0,
            status: 'active',
            isPublic: true,
            priority: clampPriority(100 - idx),
            createdAt: now,
            updatedAt: now
          });
        }
        await batch.commit();
      }
      setBulkText('');
      flash('success', `Imported ${items.length} paragraph ad(s).`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadStarters = async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const now = Date.now();
      const batch = writeBatch(db);
      STARTER_ADS.forEach((s, i) => {
        const ref = doc(collection(db, 'ads'));
        batch.set(ref, {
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
      });
      await batch.commit();
      flash('success', 'Loaded 6 starter ads (replace example.com links with real URLs).');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoOrganize = async () => {
    if (!isAdmin || !ads.length) return;
    setBusy(true);
    try {
      const now = Date.now();
      const indexed = ads.map((a, i) => ({ a, i }));
      for (const chunk of chunkArray(indexed, 400)) {
        const batch = writeBatch(db);
        for (const { a, i } of chunk) {
          const linkCount = Array.isArray(a.links) ? a.links.length : 0;
          batch.update(doc(db, 'ads', a.id), {
            priority: clampPriority((ads.length - i) * 10),
            activeIndex: linkCount > 0 ? i % linkCount : 0,
            updatedAt: Math.max(now, a.createdAt || 0)
          });
        }
        await batch.commit();
      }
      flash('success', 'Auto-organized all ads in cyclic 1 → 2 → 3 → 1 order.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.UPDATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (ad) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const nextStatus = ad.status === 'active' ? 'paused' : 'active';
      const now = Date.now();
      await updateDoc(doc(db, 'ads', ad.id), {
        status: nextStatus,
        isPublic: nextStatus === 'active',
        updatedAt: Math.max(now, ad.createdAt || 0)
      });
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleCycleOne = async (ad) => {
    if (!isAdmin || !ad.links?.length) return;
    setBusy(true);
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'ads', ad.id), {
        activeIndex: ((ad.activeIndex || 0) + 1) % ad.links.length,
        cycleCount: (ad.cycleCount || 0) + 1,
        updatedAt: Math.max(now, ad.createdAt || 0)
      });
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (ad) => {
    if (!isAdmin) return;
    if (!window.confirm(`Delete "${ad.title || ad.category}"?`)) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'ads', ad.id));
      if (editingId === ad.id) resetForm();
      flash('success', `Deleted "${ad.title || ad.category}".`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.DELETE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e?.preventDefault?.();
    if (!isAdmin) return;
    setBusy(true);
    try {
      const payload = buildSettingsPayload(settings, settingsOwnerId || user.uid);
      await setDoc(doc(db, 'siteSettings', 'global'), payload);
      setSettings(normalizeSettings(payload));
      setSettingsDirty(false);
      flash('success', 'All site settings saved! Changes reflect on the live site within ~5 seconds.');
      onRefreshPublic?.();
    } catch (err) {
      flash('error', err.message);
      logFirestoreError(err, OperationType.WRITE, 'siteSettings/global');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = () => {
    setSettings({ ...DEFAULT_SETTINGS });
    setSettingsDirty(true);
    flash('warn', 'Defaults loaded into the form. Click "Save All Settings" to publish.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ settings, ads }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ads-platform-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportFile = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || !isAdmin) return;
    setBusy(true);
    try {
      const parsed = JSON.parse(await file.text());
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.ads) ? parsed.ads : null;
      if (!rows) throw new Error('Expected a JSON array of ads or a backup object with an ads array.');

      const validRows = [];
      for (const row of rows) {
        if (!row || typeof row !== 'object') continue;
        const cleanLinks = sanitizeLinks(row.links || [], settings.ctaDefaultLabel);
        const cleanPara = String(row.paragraph || '').trim().slice(0, 4000);
        if (!cleanLinks.length || !cleanPara) continue;
        validRows.push({ row, cleanLinks, cleanPara });
      }

      if (!validRows.length) {
        flash('warn', 'No valid ads with paragraph text and http(s) links found in JSON.');
        return;
      }

      const now = Date.now();
      for (const chunk of chunkArray(validRows, 400)) {
        const batch = writeBatch(db);
        for (const { row, cleanLinks, cleanPara } of chunk) {
          const ref = doc(collection(db, 'ads'));
          const isPaused = row.status === 'paused';
          batch.set(ref, {
            ownerId: user.uid,
            title: String(row.title || '').trim().slice(0, 120),
            paragraph: cleanPara,
            category: (String(row.category || 'Imported').trim() || 'Imported').slice(0, 60),
            links: cleanLinks,
            activeIndex: 0,
            cycleCount: 0,
            status: isPaused ? 'paused' : 'active',
            isPublic: !isPaused,
            priority: clampPriority(row.priority),
            createdAt: now,
            updatedAt: now
          });
        }
        await batch.commit();
      }

      flash('success', `Imported ${validRows.length} ad(s) from JSON.`);
      onRefreshPublic?.();
    } catch (err) {
      flash('error', `Import failed: ${err.message}`);
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      input.value = '';
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      flash('error', `Sign out failed: ${err.message}`);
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

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSettingsDirty(true);
  };

  if (!authReady) {
    return (
      <section className="section">
        <div className="container">
          <div className="card" style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
            Loading restricted admin panel…
          </div>
        </div>
      </section>
    );
  }

  if (!user || !isAdmin) {
    return (
      <AdminLogin
        user={user}
        isAdmin={isAdmin}
        showOpenLink={showOpenLink}
        setShowOpenLink={setShowOpenLink}
        onNavigate={onNavigate}
      />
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
              Control all ads, how many show, rotation, link behavior, and page text.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {settingsDirty ? <span className="slot-tag">Unsaved settings</span> : null}
            <a href="/" className="btn btn-sm" target="_blank" rel="noopener noreferrer">
              View Live Site <ExternalLink size={12} />
            </a>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleSaveSettings}>
              <Save size={13} /> Save All Settings
            </button>
            <button type="button" className="btn btn-sm" onClick={handleSignOut}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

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
            <div className="stat-value">Ads First</div>
            <div className="stat-label">Home Layout (Hero Locked Bottom)</div>
          </div>
        </div>

        {notice.text ? (
          <div
            className={`alert alert-dismissible alert-${notice.type === 'error' ? 'error' : notice.type === 'warn' ? 'warn' : 'success'}`}
            role={notice.type === 'error' ? 'alert' : 'status'}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              className="inline-icon-btn"
              aria-label="Dismiss notification"
              onClick={() => setNotice({ type: '', text: '' })}
            >
              ×
            </button>
          </div>
        ) : null}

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
            <AdminAdEditor
              mode={mode}
              setMode={setMode}
              editingId={editingId}
              title={title}
              setTitle={setTitle}
              category={category}
              setCategory={setCategory}
              priority={priority}
              setPriority={setPriority}
              status={status}
              setStatus={setStatus}
              paragraph={paragraph}
              setParagraph={setParagraph}
              links={links}
              setLinks={setLinks}
              smartPasteText={smartPasteText}
              setSmartPasteText={setSmartPasteText}
              bulkText={bulkText}
              setBulkText={setBulkText}
              busy={busy}
              onSmartPaste={handleSmartPaste}
              onSaveAd={handleSaveAd}
              onBulkImport={handleBulkImport}
              onResetForm={resetForm}
            />
            <AdminAdList
              ads={ads}
              filteredAdsList={filteredAdsList}
              categories={categories}
              listSearch={listSearch}
              setListSearch={setListSearch}
              listStatus={listStatus}
              setListStatus={setListStatus}
              listCategory={listCategory}
              setListCategory={setListCategory}
              busy={busy}
              onShiftPriority={handleShiftPriority}
              onCycleOne={handleCycleOne}
              onDuplicate={handleDuplicate}
              onToggleStatus={handleToggleStatus}
              onEdit={startEdit}
              onDelete={handleDelete}
            />
          </>
        ) : null}

        {tab === 'layout' ? (
          <AdminLayoutTab
            settings={settings}
            categories={categories}
            busy={busy}
            settingsDirty={settingsDirty}
            updateSetting={updateSetting}
            onSaveSettings={handleSaveSettings}
            onResetDefaults={handleResetDefaults}
          />
        ) : null}

        {tab === 'behavior' ? (
          <AdminBehaviorTab
            settings={settings}
            busy={busy}
            settingsDirty={settingsDirty}
            updateSetting={updateSetting}
            onSaveSettings={handleSaveSettings}
            onResetDefaults={handleResetDefaults}
          />
        ) : null}

        {tab === 'tools' ? (
          <AdminToolsTab
            stats={stats}
            adsCount={ads.length}
            busy={busy}
            onAutoOrganize={handleAutoOrganize}
            onLoadStarters={handleLoadStarters}
            onBulkStatus={handleBulkStatus}
            onExport={handleExport}
            onImportFile={handleImportFile}
            onDeleteAll={handleDeleteAll}
          />
        ) : null}
      </div>
    </section>
  );
}
export default AdminPage;
