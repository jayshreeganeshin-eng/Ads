import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { FileText, LayoutGrid, Megaphone, RotateCcw, Save, Sliders, Wand2 } from 'lucide-react';
import { OperationType, db, formatFirestoreError, logFirestoreError } from '../firebase';
import { parseSmartPasteDetailed, resolveFormat } from '../../shared/adFormats.js';
import {
  BLOG_METADATA,
  BUILTIN_BLOG_POSTS,
  estimateReadMinutes,
  normalizeBlogPost,
  normalizeBlogTags
} from '../../shared/blogData.js';
import {
  DEFAULT_SETTINGS,
  getModifiedSettingKeys,
  normalizeSettings
} from '../../shared/siteConfig.js';
import {
  EMPTY_LINK,
  STARTER_ADS,
  buildLiveStackPositionMap,
  buildSettingsPayload,
  chunkArray,
  clampPriority,
  computeAdminStats,
  parseBulkBlocks,
  sanitizeLinks,
  validateAdDraft
} from '../components/admin/adminConstants';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useAdminFirestore } from '../hooks/useAdminFirestore';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminKpiStrip } from '../components/admin/AdminKpiStrip';
import { AdminToast } from '../components/admin/AdminToast';
import { AdminAdEditor } from '../components/admin/AdminAdEditor';
import { AdminAdList } from '../components/admin/AdminAdList';
import { AdminBlogTab } from '../components/admin/AdminBlogTab';
import { AdminBehaviorTab, AdminLayoutTab } from '../components/admin/AdminSettingsTabs';
import { AdminToolsTab } from '../components/admin/AdminToolsTab';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';

export function AdminPage({ onRefreshPublic, onNavigate }) {
  const { user, authReady, isAdmin, refreshUser, getIdToken, signOutUser } = useAdminAuth();
  const [showOpenLink, setShowOpenLink] = useState(false);

  const [tab, setTab] = useState('ads');
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [confirmState, setConfirmState] = useState({ open: false });

  const flash = useCallback((type, text) => setNotice({ type, text }), []);
  const clearNotice = useCallback(() => setNotice({ type: '', text: '' }), []);

  const {
    ads,
    adsLoading,
    blogPosts,
    blogLoading,
    settingsOwnerId,
    savedSettings,
    settings,
    setSettings,
    settingsDirty,
    setSettingsDirty,
    lastSyncedAt,
    diagnostics,
    fetchDiagnostics,
    invalidateServerCache,
    updateSetting,
    applySettingsPreset,
    discardSettingsChanges,
    markSettingsSaved
  } = useAdminFirestore({
    isAdmin,
    userKey: user?.uid || null,
    getIdToken,
    onRefreshPublic,
    flash
  });

  // Ad editor state
  const [mode, setMode] = useState('single');
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState(10);
  const [status, setStatus] = useState('active');
  const [paragraph, setParagraph] = useState('');
  const [links, setLinks] = useState([{ ...EMPTY_LINK }]);
  const [resetCycleOnSave, setResetCycleOnSave] = useState(false);
  const [smartPasteText, setSmartPasteText] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [skipDuplicateImports, setSkipDuplicateImports] = useState(true);

  // List filters, sort, & bulk selection
  const [listSearch, setListSearch] = useState('');
  const [listStatus, setListStatus] = useState('all');
  const [listCategory, setListCategory] = useState('All');
  const [listFormat, setListFormat] = useState('all');
  const [listSort, setListSort] = useState('priority');
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  const resetForm = useCallback(() => {
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setPriority(10);
    setStatus('active');
    setParagraph('');
    setLinks([{ ...EMPTY_LINK }]);
    setResetCycleOnSave(false);
    setSmartPasteText('');
  }, []);

  // Reset editor/selection state cleanly when signing out or changing account
  useEffect(() => {
    if (!isAdmin) {
      resetForm();
      setBulkText('');
      setSelectedIds(new Set());
      clearNotice();
    }
  }, [isAdmin, user?.uid, resetForm, clearNotice]);

  // Prune deleted IDs from selection set whenever ads change
  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const validIds = new Set(ads.map((a) => a.id));
      let changed = false;
      const next = new Set();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
        else changed = true;
      });
      return changed ? next : prev;
    });
  }, [ads]);

  // Warn before closing tab with unsaved settings
  useEffect(() => {
    if (!settingsDirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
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

  const stats = useMemo(() => computeAdminStats(ads), [ads]);
  const liveStackMap = useMemo(() => buildLiveStackPositionMap(ads), [ads]);
  const categories = useMemo(
    () => ['All', ...Object.keys(stats.categoryCounts).sort()],
    [stats.categoryCounts]
  );
  const modifiedKeys = useMemo(
    () => new Set(getModifiedSettingKeys(settings, savedSettings)),
    [settings, savedSettings]
  );

  const editingMeta = useMemo(
    () => (editingId ? ads.find((a) => a.id === editingId) || null : null),
    [ads, editingId]
  );

  const filteredAdsList = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    const list = ads.filter((a) => {
      if (listStatus !== 'all' && a.status !== listStatus) return false;
      if (listCategory !== 'All' && (a.category || 'General') !== listCategory) return false;
      if (listFormat !== 'all' && !(a.links || []).some((l) => resolveFormat(l).format === listFormat)) {
        return false;
      }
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

    if (listSort === 'newest') return list.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (listSort === 'updated') return list.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (listSort === 'cycles') return list.slice().sort((a, b) => (b.cycleCount || 0) - (a.cycleCount || 0));
    if (listSort === 'links') return list.slice().sort((a, b) => (b.links?.length || 0) - (a.links?.length || 0));
    if (listSort === 'title') {
      return list.slice().sort((a, b) => (a.title || a.category || '').localeCompare(b.title || b.category || ''));
    }
    return list;
  }, [ads, listSearch, listStatus, listCategory, listFormat, listSort]);

  const askConfirm = (config) => setConfirmState({ ...config, open: true });
  const closeConfirm = () => setConfirmState({ open: false });

  const handleSmartPaste = () => {
    const existingUrls = links.map((l) => l.url).filter(Boolean);
    const remaining = Math.max(0, 15 - links.filter((l) => l.url.trim()).length);
    if (remaining === 0) {
      flash('warn', 'This ad already has the maximum of 15 links. Remove one before pasting more.');
      return;
    }
    const { links: parsed, duplicatesSkipped, truncatedCount } = parseSmartPasteDetailed(smartPasteText, {
      maxLinks: remaining,
      existingUrls
    });
    if (!parsed.length) {
      flash(
        'warn',
        duplicatesSkipped > 0
          ? `All ${duplicatesSkipped} detected URL(s) are already in this ad.`
          : 'No valid http(s) URLs, Markdown links, or HTML tags detected.'
      );
      return;
    }
    setLinks((prev) => [...prev.filter((p) => p.url.trim()), ...parsed].slice(0, 15));
    setSmartPasteText('');
    const parts = [`Added ${parsed.length} link(s)`];
    if (duplicatesSkipped > 0) parts.push(`${duplicatesSkipped} duplicate skipped`);
    if (truncatedCount > 0) parts.push(`${truncatedCount} capped at max 15`);
    flash('success', `${parts.join(' · ')}.`);
  };

  const handleSaveAd = async (e) => {
    e?.preventDefault?.();
    if (!isAdmin) return false;
    const check = validateAdDraft({ paragraph, links });
    if (!check.valid) {
      flash('error', check.paragraphError || check.linksError);
      return false;
    }
    const cleanLinks = sanitizeLinks(links, settings.ctaDefaultLabel);
    if (!cleanLinks.length) {
      flash('error', 'Add at least one valid http:// or https:// link.');
      return false;
    }
    setBusy(true);
    const now = Date.now();
    try {
      if (editingId) {
        const existing = ads.find((a) => a.id === editingId);
        if (!existing) {
          flash('error', 'This ad no longer exists. It may have been deleted in another tab.');
          resetForm();
          return false;
        }
        const safeCreatedAt = Number(existing.createdAt) || now;
        const payload = {
          ownerId: existing.ownerId || user.uid,
          title: title.trim().slice(0, 120),
          paragraph: paragraph.trim().slice(0, 4000),
          category: (category.trim() || 'General').slice(0, 60),
          links: cleanLinks,
          activeIndex: resetCycleOnSave ? 0 : Math.min(existing.activeIndex || 0, cleanLinks.length - 1),
          cycleCount: resetCycleOnSave ? 0 : Number(existing.cycleCount) || 0,
          status,
          isPublic: status === 'active',
          priority: clampPriority(priority),
          createdAt: safeCreatedAt,
          updatedAt: Math.max(now, safeCreatedAt)
        };
        await updateDoc(doc(db, 'ads', editingId), payload);
        flash('success', resetCycleOnSave ? 'Ad updated and rotation counter reset.' : 'Ad updated.');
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
      await invalidateServerCache();
      return true;
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.WRITE, 'ads');
      return false;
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
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleShiftPriority = async (ad, delta) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'ads', ad.id), {
        priority: clampPriority((Number(ad.priority) || 0) + delta),
        updatedAt: Math.max(now, ad.createdAt || 0)
      });
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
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
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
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
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleResetCycle = async (ad) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'ads', ad.id), {
        activeIndex: 0,
        cycleCount: 0,
        updatedAt: Math.max(now, ad.createdAt || 0)
      });
      flash('success', `Reset rotation counter for "${ad.title || ad.category}".`);
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (ad) => {
    if (!isAdmin) return;
    askConfirm({
      title: 'Delete ad?',
      description: `Permanently delete "${ad.title || ad.category}" and its ${ad.links?.length || 0} link(s)? This cannot be undone.`,
      confirmLabel: 'Delete Ad',
      danger: true,
      onConfirm: async () => {
        closeConfirm();
        setBusy(true);
        try {
          await deleteDoc(doc(db, 'ads', ad.id));
          if (editingId === ad.id) resetForm();
          flash('success', `Deleted "${ad.title || ad.category}".`);
          await invalidateServerCache();
        } catch (err) {
          flash('error', formatFirestoreError(err));
          logFirestoreError(err, OperationType.DELETE, `ads/${ad.id}`);
        } finally {
          setBusy(false);
        }
      }
    });
  };

  const executeBatchUpdates = async (targets, buildUpdate, successMsg) => {
    setBusy(true);
    try {
      const now = Date.now();
      for (const chunk of chunkArray(targets, 400)) {
        const batch = writeBatch(db);
        for (const a of chunk) {
          batch.update(doc(db, 'ads', a.id), buildUpdate(a, now));
        }
        await batch.commit();
      }
      setSelectedIds(new Set());
      flash('success', successMsg);
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleBatchAction = (action, value) => {
    const targets = ads.filter((a) => selectedIds.has(a.id));
    if (!targets.length) return;

    if (action === 'activate') {
      executeBatchUpdates(
        targets,
        (a, now) => ({ status: 'active', isPublic: true, updatedAt: Math.max(now, a.createdAt || 0) }),
        `Activated ${targets.length} selected ad(s).`
      );
      return;
    }
    if (action === 'pause') {
      executeBatchUpdates(
        targets,
        (a, now) => ({ status: 'paused', isPublic: false, updatedAt: Math.max(now, a.createdAt || 0) }),
        `Paused ${targets.length} selected ad(s).`
      );
      return;
    }
    if (action === 'priorityUp' || action === 'priorityDown') {
      const delta = action === 'priorityUp' ? 10 : -10;
      executeBatchUpdates(
        targets,
        (a, now) => ({
          priority: clampPriority((Number(a.priority) || 0) + delta),
          updatedAt: Math.max(now, a.createdAt || 0)
        }),
        `Shifted priority by ${delta > 0 ? '+10' : '-10'} on ${targets.length} ad(s).`
      );
      return;
    }
    if (action === 'category' && value) {
      const cleanCat = String(value).trim().slice(0, 60);
      executeBatchUpdates(
        targets,
        (a, now) => ({ category: cleanCat, updatedAt: Math.max(now, a.createdAt || 0) }),
        `Moved ${targets.length} ad(s) to "${cleanCat}".`
      );
      return;
    }
    if (action === 'delete') {
      askConfirm({
        title: `Delete ${targets.length} selected ad(s)?`,
        description: 'This permanently removes all selected ads from Firestore. Export a JSON backup first if needed.',
        confirmLabel: `Delete ${targets.length} Ad(s)`,
        danger: true,
        onConfirm: async () => {
          closeConfirm();
          setBusy(true);
          try {
            for (const chunk of chunkArray(targets, 400)) {
              const batch = writeBatch(db);
              for (const a of chunk) batch.delete(doc(db, 'ads', a.id));
              await batch.commit();
            }
            if (editingId && selectedIds.has(editingId)) resetForm();
            setSelectedIds(new Set());
            flash('success', `Deleted ${targets.length} selected ad(s).`);
            await invalidateServerCache();
          } catch (err) {
            flash('error', formatFirestoreError(err));
            logFirestoreError(err, OperationType.DELETE, 'ads');
          } finally {
            setBusy(false);
          }
        }
      });
    }
  };

  const handleBulkStatus = (nextStatus) => {
    if (!isAdmin || !ads.length) return;
    const targets = ads.filter((a) => a.status !== nextStatus);
    if (!targets.length) {
      flash('warn', `All ads are already ${nextStatus}.`);
      return;
    }
    const verb = nextStatus === 'active' ? 'Activate' : 'Pause';
    askConfirm({
      title: `${verb} all ${targets.length} ad(s)?`,
      description:
        nextStatus === 'active'
          ? 'All paused ads will become visible in the public cyclic rotation.'
          : 'All active ads will be hidden from the public site immediately.',
      confirmLabel: `${verb} All`,
      danger: nextStatus === 'paused',
      onConfirm: () => {
        closeConfirm();
        executeBatchUpdates(
          targets,
          (a, now) => ({
            status: nextStatus,
            isPublic: nextStatus === 'active',
            updatedAt: Math.max(now, a.createdAt || 0)
          }),
          `Updated ${targets.length} ad(s) to ${nextStatus}.`
        );
      }
    });
  };

  const handleDeleteAll = () => {
    if (!isAdmin || !ads.length) return;
    askConfirm({
      title: `Delete ALL ${ads.length} ads?`,
      description: 'This wipes the entire /ads collection permanently. Export a JSON backup first if you may need to restore.',
      confirmLabel: 'Delete Everything',
      danger: true,
      onConfirm: async () => {
        closeConfirm();
        setBusy(true);
        try {
          for (const chunk of chunkArray(ads, 400)) {
            const batch = writeBatch(db);
            for (const a of chunk) batch.delete(doc(db, 'ads', a.id));
            await batch.commit();
          }
          if (editingId) resetForm();
          setSelectedIds(new Set());
          flash('success', 'All ads deleted.');
          await invalidateServerCache();
        } catch (err) {
          flash('error', formatFirestoreError(err));
          logFirestoreError(err, OperationType.DELETE, 'ads');
        } finally {
          setBusy(false);
        }
      }
    });
  };

  const handleBulkImport = async () => {
    if (!isAdmin || !bulkText.trim()) return;
    const { validItems, skippedBlocks } = parseBulkBlocks(bulkText);
    if (!validItems.length) {
      flash('warn', 'No blocks contained valid http(s) URLs.');
      return;
    }
    setBusy(true);
    try {
      const now = Date.now();
      const indexedItems = validItems.map((item, idx) => ({ item, idx }));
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
      flash(
        'success',
        `Imported ${validItems.length} paragraph ad(s)${skippedBlocks > 0 ? ` (${skippedBlocks} skipped)` : ''}.`
      );
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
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
      flash('success', 'Loaded 6 starter ads (replace example.com links with real campaign URLs).');
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoOrganize = async () => {
    if (!isAdmin || !ads.length) return;
    const validAds = ads.filter((a) => Array.isArray(a.links) && a.links.length > 0);
    if (!validAds.length) {
      flash('warn', 'No ads with valid links to organize.');
      return;
    }
    setBusy(true);
    try {
      const now = Date.now();
      const indexed = validAds.map((a, i) => ({ a, i }));
      for (const chunk of chunkArray(indexed, 400)) {
        const batch = writeBatch(db);
        for (const { a, i } of chunk) {
          batch.update(doc(db, 'ads', a.id), {
            priority: clampPriority((validAds.length - i) * 10),
            activeIndex: i % a.links.length,
            updatedAt: Math.max(now, a.createdAt || 0)
          });
        }
        await batch.commit();
      }
      flash('success', `Auto-organized ${validAds.length} ad(s) in cyclic 1 → 2 → 3 → 1 order.`);
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, 'ads');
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
      markSettingsSaved(normalizeSettings(payload));
      flash('success', 'All site settings saved and server cache refreshed.');
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.WRITE, 'siteSettings/global');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = () => {
    setSettings({ ...DEFAULT_SETTINGS });
    setSettingsDirty(true);
    flash('warn', 'Factory defaults loaded into the form. Click Save to publish.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), settings, ads }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ads-platform-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flash('success', `Exported ${ads.length} ad(s) and settings to JSON.`);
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

      const existingKeys = new Set(
        ads.map((a) => `${String(a.paragraph || '').trim()}||${a.links?.[0]?.url || ''}`)
      );

      const validRows = [];
      let skippedDuplicates = 0;
      let skippedInvalid = 0;

      for (const row of rows) {
        if (!row || typeof row !== 'object') {
          skippedInvalid += 1;
          continue;
        }
        const cleanLinks = sanitizeLinks(row.links || [], settings.ctaDefaultLabel);
        const cleanPara = String(row.paragraph || '').trim().slice(0, 4000);
        if (!cleanLinks.length || !cleanPara) {
          skippedInvalid += 1;
          continue;
        }
        const key = `${cleanPara}||${cleanLinks[0].url}`;
        if (skipDuplicateImports && existingKeys.has(key)) {
          skippedDuplicates += 1;
          continue;
        }
        existingKeys.add(key);
        validRows.push({ row, cleanLinks, cleanPara });
      }

      if (!validRows.length) {
        flash(
          'warn',
          `Nothing to import (${skippedDuplicates} duplicate(s), ${skippedInvalid} invalid row(s)).`
        );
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

      const extras = [];
      if (skippedDuplicates > 0) extras.push(`${skippedDuplicates} duplicate skipped`);
      if (skippedInvalid > 0) extras.push(`${skippedInvalid} invalid skipped`);
      flash(
        'success',
        `Imported ${validRows.length} ad(s)${extras.length ? ` (${extras.join(', ')})` : ''}.`
      );
      await invalidateServerCache();
    } catch (err) {
      flash('error', `Import failed: ${err.message}`);
      logFirestoreError(err, OperationType.CREATE, 'ads');
    } finally {
      input.value = '';
      setBusy(false);
    }
  };

  const handleFlushCache = async () => {
    setBusy(true);
    try {
      const result = await invalidateServerCache();
      await fetchDiagnostics();
      if (result?.ok) {
        flash('success', 'Server snapshot cache flushed and refreshed.');
      } else {
        flash('warn', `Public snapshot refreshed locally, but server cache flush failed: ${result?.error || 'Unavailable'}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBlogPost = async (draft) => {
    if (!isAdmin) return false;
    setBusy(true);
    const now = Date.now();
    try {
      const normalized = normalizeBlogPost({
        ...draft,
        tags: normalizeBlogTags(draft.tags),
        readMinutes: estimateReadMinutes(draft.content)
      });
      const existing = draft.id ? blogPosts.find((p) => p.id === draft.id) : null;
      if (existing) {
        const safeCreatedAt = Number(existing.createdAt) || now;
        const payload = {
          ownerId: existing.ownerId || user.uid,
          slug: normalized.slug,
          title: normalized.title,
          excerpt: normalized.excerpt,
          content: normalized.content,
          category: normalized.category,
          tags: normalized.tags,
          author: normalized.author,
          readMinutes: normalized.readMinutes,
          featured: Boolean(normalized.featured),
          status: normalized.status,
          isPublic: normalized.status === 'published',
          syndicationDomain: (draft.syndicationDomain || settings.blogSyndicationDomain || BLOG_METADATA.brandName).slice(0, 120),
          sourceLabel: normalized.sourceLabel,
          createdAt: safeCreatedAt,
          updatedAt: Math.max(now, safeCreatedAt),
          publishedAt: Number(existing.publishedAt) || safeCreatedAt
        };
        await updateDoc(doc(db, 'blogPosts', existing.id), payload);
        flash('success', `Updated blog post "${payload.title}".`);
      } else {
        const payload = {
          ownerId: user.uid,
          slug: normalized.slug,
          title: normalized.title,
          excerpt: normalized.excerpt,
          content: normalized.content,
          category: normalized.category,
          tags: normalized.tags,
          author: normalized.author,
          readMinutes: normalized.readMinutes,
          featured: Boolean(normalized.featured),
          status: normalized.status,
          isPublic: normalized.status === 'published',
          syndicationDomain: (draft.syndicationDomain || settings.blogSyndicationDomain || BLOG_METADATA.brandName).slice(0, 120),
          sourceLabel: normalized.sourceLabel,
          createdAt: now,
          updatedAt: now,
          publishedAt: now
        };
        await addDoc(collection(db, 'blogPosts'), payload);
        flash('success', `Published blog post "${payload.title}".`);
      }
      await invalidateServerCache();
      return true;
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.WRITE, 'blogPosts');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBlogPost = (post) => {
    if (!isAdmin || !post?.id) return;
    askConfirm({
      title: 'Delete blog post?',
      description: `Permanently delete "${post.title}" from Firestore? If it shares a slug with a built-in post, the default built-in version will reappear.`,
      confirmLabel: 'Delete Post',
      danger: true,
      onConfirm: async () => {
        closeConfirm();
        setBusy(true);
        try {
          await deleteDoc(doc(db, 'blogPosts', post.id));
          flash('success', `Deleted "${post.title}".`);
          await invalidateServerCache();
        } catch (err) {
          flash('error', formatFirestoreError(err));
          logFirestoreError(err, OperationType.DELETE, `blogPosts/${post.id}`);
        } finally {
          setBusy(false);
        }
      }
    });
  };

  const handleToggleBlogStatus = async (post) => {
    if (!isAdmin || !post?.id) return;
    setBusy(true);
    try {
      const nextStatus = post.status === 'published' ? 'draft' : 'published';
      const now = Date.now();
      await updateDoc(doc(db, 'blogPosts', post.id), {
        status: nextStatus,
        isPublic: nextStatus === 'published',
        updatedAt: Math.max(now, post.createdAt || 0)
      });
      flash('success', `Post marked as ${nextStatus}.`);
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, `blogPosts/${post.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleBlogFeatured = async (post) => {
    if (!isAdmin || !post?.id) return;
    setBusy(true);
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'blogPosts', post.id), {
        featured: !post.featured,
        updatedAt: Math.max(now, post.createdAt || 0)
      });
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.UPDATE, `blogPosts/${post.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedBuiltinPosts = async () => {
    if (!isAdmin) return;
    const existingSlugs = new Set(blogPosts.map((p) => p.slug));
    const missing = BUILTIN_BLOG_POSTS.filter((p) => !existingSlugs.has(p.slug));
    if (!missing.length) {
      flash('warn', 'All 5 built-in blog posts are already saved in Firestore.');
      return;
    }
    setBusy(true);
    try {
      const now = Date.now();
      const batch = writeBatch(db);
      for (const p of missing) {
        const ref = doc(collection(db, 'blogPosts'));
        batch.set(ref, {
          ownerId: user.uid,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          content: p.content,
          category: p.category,
          tags: normalizeBlogTags(p.tags),
          author: p.author || BLOG_METADATA.defaultAuthor,
          readMinutes: estimateReadMinutes(p.content),
          featured: Boolean(p.featured),
          status: 'published',
          isPublic: true,
          syndicationDomain: (settings.blogSyndicationDomain || BLOG_METADATA.brandName).slice(0, 120),
          sourceLabel: String(p.sourceLabel || '').slice(0, 120),
          createdAt: now,
          updatedAt: now,
          publishedAt: now
        });
      }
      await batch.commit();
      flash('success', `Seeded ${missing.length} built-in verified post(s) into Firestore.`);
      await invalidateServerCache();
    } catch (err) {
      flash('error', formatFirestoreError(err));
      logFirestoreError(err, OperationType.CREATE, 'blogPosts');
    } finally {
      setBusy(false);
    }
  };

  const handleImportBlogPostsJson = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || !isAdmin) return;
    setBusy(true);
    try {
      const parsed = JSON.parse(await file.text());
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.posts) ? parsed.posts : null;
      if (!rows) throw new Error('Expected a JSON array of blog posts or an object with a posts array.');
      const existingSlugs = new Set(blogPosts.map((p) => p.slug));
      const now = Date.now();
      const toCreate = [];
      for (const row of rows) {
        if (!row || typeof row !== 'object' || !String(row.title || '').trim() || !String(row.content || '').trim()) continue;
        const norm = normalizeBlogPost(row);
        if (existingSlugs.has(norm.slug)) continue;
        existingSlugs.add(norm.slug);
        toCreate.push(norm);
      }
      if (!toCreate.length) {
        flash('warn', 'No new valid blog posts found to import.');
        return;
      }
      for (const chunk of chunkArray(toCreate, 400)) {
        const batch = writeBatch(db);
        for (const p of chunk) {
          const ref = doc(collection(db, 'blogPosts'));
          batch.set(ref, {
            ownerId: user.uid,
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            content: p.content,
            category: p.category,
            tags: p.tags,
            author: p.author,
            readMinutes: p.readMinutes,
            featured: Boolean(p.featured),
            status: p.status === 'draft' ? 'draft' : 'published',
            isPublic: p.status !== 'draft',
            syndicationDomain: (settings.blogSyndicationDomain || BLOG_METADATA.brandName).slice(0, 120),
            sourceLabel: p.sourceLabel,
            createdAt: now,
            updatedAt: now,
            publishedAt: now
          });
        }
        await batch.commit();
      }
      flash('success', `Imported ${toCreate.length} blog post(s) into Firestore.`);
      await invalidateServerCache();
    } catch (err) {
      flash('error', `Blog import failed: ${err.message}`);
      logFirestoreError(err, OperationType.CREATE, 'blogPosts');
    } finally {
      input.value = '';
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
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
    setResetCycleOnSave(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        onRefreshUser={refreshUser}
        onSignOut={handleSignOut}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <section className="section admin-console-section">
      <div className="container">
        <AdminHeader
          user={user}
          lastSyncedAt={lastSyncedAt}
          settingsDirty={settingsDirty}
          modifiedCount={modifiedKeys.size}
          busy={busy}
          onSaveSettings={handleSaveSettings}
          onDiscardSettings={discardSettingsChanges}
          onSignOut={handleSignOut}
        />

        <AdminKpiStrip stats={stats} settings={settings} diagnostics={diagnostics} />

        <AdminToast notice={notice} onDismiss={clearNotice} />

        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          <button type="button" role="tab" aria-selected={tab === 'ads'} className={`btn btn-sm ${tab === 'ads' ? 'btn-primary' : ''}`} onClick={() => setTab('ads')}>
            <Megaphone size={14} /> Manage Ads ({ads.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'blog'} className={`btn btn-sm ${tab === 'blog' ? 'btn-primary' : ''}`} onClick={() => setTab('blog')}>
            <FileText size={14} /> Blog Posts ({Math.max(BUILTIN_BLOG_POSTS.length, blogPosts.length)})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'layout'} className={`btn btn-sm ${tab === 'layout' ? 'btn-primary' : ''}`} onClick={() => setTab('layout')}>
            <LayoutGrid size={14} /> Layout &amp; Presets
          </button>
          <button type="button" role="tab" aria-selected={tab === 'behavior'} className={`btn btn-sm ${tab === 'behavior' ? 'btn-primary' : ''}`} onClick={() => setTab('behavior')}>
            <Sliders size={14} /> Rotation, Links &amp; Copy
          </button>
          <button type="button" role="tab" aria-selected={tab === 'tools'} className={`btn btn-sm ${tab === 'tools' ? 'btn-primary' : ''}`} onClick={() => setTab('tools')}>
            <Wand2 size={14} /> Tools, Backups &amp; Diagnostics
          </button>
        </div>

        {tab === 'ads' ? (
          <>
            <AdminAdEditor
              mode={mode}
              setMode={setMode}
              editingId={editingId}
              editingMeta={editingMeta}
              title={title}
              setTitle={setTitle}
              category={category}
              setCategory={setCategory}
              existingCategories={categories}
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
              resetCycleOnSave={resetCycleOnSave}
              setResetCycleOnSave={setResetCycleOnSave}
              defaultCtaLabel={settings.ctaDefaultLabel}
              busy={busy}
              onSmartPaste={handleSmartPaste}
              onSaveAd={handleSaveAd}
              onBulkImport={handleBulkImport}
              onResetForm={resetForm}
            />
            <AdminAdList
              ads={ads}
              adsLoading={adsLoading}
              filteredAdsList={filteredAdsList}
              liveStackMap={liveStackMap}
              categories={categories}
              listSearch={listSearch}
              setListSearch={setListSearch}
              listStatus={listStatus}
              setListStatus={setListStatus}
              listCategory={listCategory}
              setListCategory={setListCategory}
              listFormat={listFormat}
              setListFormat={setListFormat}
              listSort={listSort}
              setListSort={setListSort}
              selectedIds={selectedIds}
              setSelectedIds={setSelectedIds}
              busy={busy}
              onShiftPriority={handleShiftPriority}
              onCycleOne={handleCycleOne}
              onResetCycle={handleResetCycle}
              onDuplicate={handleDuplicate}
              onToggleStatus={handleToggleStatus}
              onEdit={startEdit}
              onDelete={handleDelete}
              onBatchAction={handleBatchAction}
            />
          </>
        ) : null}

        {tab === 'blog' ? (
          <AdminBlogTab
            blogPosts={blogPosts}
            blogLoading={blogLoading}
            settings={settings}
            busy={busy}
            onSavePost={handleSaveBlogPost}
            onDeletePost={handleDeleteBlogPost}
            onTogglePostStatus={handleToggleBlogStatus}
            onToggleFeatured={handleToggleBlogFeatured}
            onSeedBuiltinPosts={handleSeedBuiltinPosts}
            onImportPostsJson={handleImportBlogPostsJson}
            flash={flash}
          />
        ) : null}

        {tab === 'layout' ? (
          <AdminLayoutTab
            settings={settings}
            modifiedKeys={modifiedKeys}
            categories={categories}
            busy={busy}
            settingsDirty={settingsDirty}
            updateSetting={updateSetting}
            applyPreset={applySettingsPreset}
            onSaveSettings={handleSaveSettings}
            onDiscardSettings={discardSettingsChanges}
            onResetDefaults={handleResetDefaults}
          />
        ) : null}

        {tab === 'behavior' ? (
          <AdminBehaviorTab
            settings={settings}
            modifiedKeys={modifiedKeys}
            busy={busy}
            settingsDirty={settingsDirty}
            updateSetting={updateSetting}
            onSaveSettings={handleSaveSettings}
            onDiscardSettings={discardSettingsChanges}
            onResetDefaults={handleResetDefaults}
          />
        ) : null}

        {tab === 'tools' ? (
          <AdminToolsTab
            stats={stats}
            adsCount={ads.length}
            diagnostics={diagnostics}
            skipDuplicateImports={skipDuplicateImports}
            setSkipDuplicateImports={setSkipDuplicateImports}
            busy={busy}
            onAutoOrganize={handleAutoOrganize}
            onLoadStarters={handleLoadStarters}
            onBulkStatus={handleBulkStatus}
            onExport={handleExport}
            onImportFile={handleImportFile}
            onDeleteAll={handleDeleteAll}
            onRefreshDiagnostics={fetchDiagnostics}
            onFlushCache={handleFlushCache}
          />
        ) : null}

        {settingsDirty ? (
          <div className="admin-sticky-save-bar" role="region" aria-label="Unsaved settings bar">
            <span>
              <strong>{modifiedKeys.size || 'Unsaved'}</strong> setting change{modifiedKeys.size === 1 ? '' : 's'} not yet published
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" disabled={busy} onClick={discardSettingsChanges}>
                <RotateCcw size={13} /> Discard
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleSaveSettings}>
                <Save size={13} /> Save &amp; Publish Settings
              </button>
            </div>
          </div>
        ) : null}

        <ConfirmDialog
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          confirmLabel={confirmState.confirmLabel}
          danger={confirmState.danger}
          busy={busy}
          onConfirm={confirmState.onConfirm}
          onCancel={closeConfirm}
        />
      </div>
    </section>
  );
}
export default AdminPage;
