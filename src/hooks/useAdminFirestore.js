import { useCallback, useEffect, useRef, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { compareAds } from '../../shared/adFormats.js';
import { DEFAULT_SETTINGS, normalizeSettings } from '../../shared/siteConfig.js';
import { OperationType, db, formatFirestoreError, logFirestoreError } from '../firebase';

export function useAdminFirestore({ isAdmin, userKey, getIdToken, onRefreshPublic, flash }) {
  const [ads, setAds] = useState([]);
  const [adsLoading, setAdsLoading] = useState(false);
  const [blogPosts, setBlogPosts] = useState([]);
  const [blogLoading, setBlogLoading] = useState(false);
  const [settingsOwnerId, setSettingsOwnerId] = useState(null);
  const [savedSettings, setSavedSettings] = useState({ ...DEFAULT_SETTINGS });
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [diagnostics, setDiagnostics] = useState({ loading: false, data: null, error: '', clockDriftSec: null });

  const settingsDirtyRef = useRef(false);
  useEffect(() => {
    settingsDirtyRef.current = settingsDirty;
  }, [settingsDirty]);

  const fetchDiagnostics = useCallback(async () => {
    if (!isAdmin) return null;
    setDiagnostics((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/diagnostics', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store'
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      const driftSec =
        typeof data.serverTimeMs === 'number' ? Math.round((Date.now() - data.serverTimeMs) / 1000) : null;
      setDiagnostics({ loading: false, data, error: '', clockDriftSec: driftSec });
      return data;
    } catch (err) {
      setDiagnostics((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || 'Diagnostics endpoint unavailable'
      }));
      return null;
    }
  }, [isAdmin, getIdToken]);

  const invalidateServerCache = useCallback(async () => {
    let result = { ok: false, error: 'Missing authentication token.' };
    try {
      const token = await getIdToken();
      if (!token) {
        onRefreshPublic?.();
        return result;
      }
      const res = await fetch('/api/admin/cache/invalidate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
      });
      if (res.ok) {
        result = { ok: true, error: '' };
      } else {
        const body = await res.json().catch(() => ({}));
        result = { ok: false, error: body.error || `HTTP ${res.status}` };
      }
    } catch (err) {
      result = { ok: false, error: err?.message || 'Cache invalidation endpoint unreachable.' };
    }
    onRefreshPublic?.();
    return result;
  }, [getIdToken, onRefreshPublic]);

  useEffect(() => {
    if (!isAdmin) {
      setAds([]);
      setAdsLoading(false);
      setBlogPosts([]);
      setBlogLoading(false);
      setSettingsOwnerId(null);
      setSavedSettings({ ...DEFAULT_SETTINGS });
      setSettings({ ...DEFAULT_SETTINGS });
      setSettingsDirty(false);
      setLastSyncedAt(null);
      setDiagnostics({ loading: false, data: null, error: '', clockDriftSec: null });
      return undefined;
    }

    setAdsLoading(true);
    setBlogLoading(true);
    const unsubAds = onSnapshot(
      collection(db, 'ads'),
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort(compareAds);
        setAds(rows);
        setAdsLoading(false);
        setLastSyncedAt(Date.now());
      },
      (err) => {
        setAdsLoading(false);
        flash('error', formatFirestoreError(err));
        logFirestoreError(err, OperationType.LIST, 'ads');
      }
    );

    const unsubBlog = onSnapshot(
      collection(db, 'blogPosts'),
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (Number(b.featured) - Number(a.featured)) || ((Number(b.publishedAt) || 0) - (Number(a.publishedAt) || 0)));
        setBlogPosts(rows);
        setBlogLoading(false);
        setLastSyncedAt(Date.now());
      },
      (err) => {
        setBlogLoading(false);
        logFirestoreError(err, OperationType.LIST, 'blogPosts');
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'global'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() || {};
          if (d.ownerId) setSettingsOwnerId(d.ownerId);
          const normalized = normalizeSettings(d);
          setSavedSettings(normalized);
          if (!settingsDirtyRef.current) {
            setSettings(normalized);
          }
        }
        setLastSyncedAt(Date.now());
      },
      (err) => {
        flash('error', formatFirestoreError(err));
        logFirestoreError(err, OperationType.GET, 'siteSettings/global');
      }
    );

    fetchDiagnostics();

    return () => {
      unsubAds();
      unsubBlog();
      unsubSettings();
    };
  }, [isAdmin, userKey, flash, fetchDiagnostics]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSettingsDirty(true);
  }, []);

  const applySettingsPreset = useCallback((presetValues) => {
    setSettings((prev) => ({ ...prev, ...presetValues }));
    setSettingsDirty(true);
  }, []);

  const discardSettingsChanges = useCallback(() => {
    setSettings(savedSettings);
    setSettingsDirty(false);
  }, [savedSettings]);

  const markSettingsSaved = useCallback((normalized) => {
    setSavedSettings(normalized);
    setSettings(normalized);
    setSettingsDirty(false);
  }, []);

  return {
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
  };
}
