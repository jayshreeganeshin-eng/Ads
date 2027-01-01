import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { isAuthorizedAdminEmail } from '../shared/adminAuth.js';
import {
  FORMAT_META,
  VALID_FORMATS,
  buildRoundRobinQueue,
  compareAds,
  isValidHttpUrl,
  resolveFormat
} from '../shared/adFormats.js';
import {
  BUILTIN_BLOG_POSTS,
  mergeBlogPosts
} from '../shared/blogData.js';
import { DEFAULT_SETTINGS, SITE_CONFIG, normalizeSettings } from '../shared/siteConfig.js';

const CACHE_TTL_MS = 5_000;
const ERROR_BACKOFF_MS = 30_000;
const MISSING_ADC_BACKOFF_MS = 5 * 60_000;

export function createSnapshotStore(rootDir) {
  let firebaseConfig = {};
  try {
    firebaseConfig = JSON.parse(
      fs.readFileSync(path.join(rootDir, 'firebase-applet-config.json'), 'utf8')
    );
  } catch {
    // Env vars can supply projectId and firestoreDatabaseId in containerized deploys
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || firebaseConfig.projectId || '';
  const firestoreDatabaseId =
    process.env.FIRESTORE_DATABASE_ID || firebaseConfig.firestoreDatabaseId || '';

  let adminApp = null;
  let db = null;
  let adminAuth = null;

  if (projectId) {
    try {
      adminApp = getApps().length ? getApps()[0] : initializeApp({ projectId });
      adminAuth = getAuth(adminApp);
      if (firestoreDatabaseId) {
        db = getFirestore(adminApp, firestoreDatabaseId);
      }
    } catch (err) {
      console.warn('Firebase Admin unavailable:', err.message);
    }
  } else {
    console.warn('Firebase projectId not configured (running without Firestore backend cache).');
  }

  let publicCache = {
    fetchedAt: 0,
    lastErrorAt: 0,
    errorBackoffMs: ERROR_BACKOFF_MS,
    lastError: null,
    etag: null,
    payload: null
  };
  let inflightSnapshot = null;

  function computeAggregates(ads) {
    const formatCounts = { all: 0 };
    Object.keys(FORMAT_META).forEach((k) => {
      formatCounts[k] = 0;
    });
    const categoryCounts = {};

    for (const ad of ads) {
      const cat = ad.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      for (const link of ad.links || []) {
        const fmt = resolveFormat(link).format;
        formatCounts[fmt] = (formatCounts[fmt] || 0) + 1;
        formatCounts.all += 1;
      }
    }
    return { formatCounts, categoryCounts };
  }

  function makeEtag(payload) {
    const basis = JSON.stringify({
      lm: payload.lastModified,
      c: payload.totalActiveAds,
      l: payload.totalStackedLinks,
      b: payload.totalPublishedPosts,
      bm: payload.blogLastModified,
      s: payload.settings
    });
    return `"${crypto.createHash('sha1').update(basis).digest('hex').slice(0, 16)}"`;
  }

  async function loadSnapshotFromFirestore() {
    const now = Date.now();
    let ads = [];
    let rawBlogPosts = [];
    let settings = { ...DEFAULT_SETTINGS };
    let settingsUpdatedAt = 0;
    let readOk = !db;
    let readError = null;
    let nextBackoff = ERROR_BACKOFF_MS;

    if (db) {
      try {
        const [adsSnap, settingsSnap, blogSnap] = await Promise.all([
          db
            .collection('ads')
            .where('isPublic', '==', true)
            .where('status', '==', 'active')
            .limit(300)
            .get(),
          db.collection('siteSettings').doc('global').get(),
          db
            .collection('blogPosts')
            .limit(200)
            .get()
            .catch((blogErr) => {
              console.warn('Firestore blogPosts read failed (using built-in posts):', blogErr.message);
              return null;
            })
        ]);
        readOk = true;

        if (settingsSnap.exists) {
          const rawSettings = settingsSnap.data() || {};
          settingsUpdatedAt = Number(rawSettings.updatedAt) || 0;
          settings = normalizeSettings(rawSettings);
        }

        if (blogSnap) {
          rawBlogPosts = blogSnap.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() || {})
          }));
        }

        ads = adsSnap.docs
          .map((docSnap) => {
            const d = docSnap.data() || {};
            const links = Array.isArray(d.links)
              ? d.links
                  .filter((l) => l && typeof l.url === 'string' && isValidHttpUrl(l.url))
                  .map((l) => ({
                    label: String(l.label || settings.ctaDefaultLabel || 'Visit Link').trim().slice(0, 120) || 'Visit Link',
                    url: String(l.url).trim().slice(0, 2048),
                    format: VALID_FORMATS.includes(String(l.format || 'auto')) ? String(l.format || 'auto') : 'auto',
                    size: l.size ? String(l.size).trim().slice(0, 40) : ''
                  }))
              : [];
            return {
              id: docSnap.id,
              title: typeof d.title === 'string' ? d.title : '',
              paragraph: typeof d.paragraph === 'string' ? d.paragraph : '',
              category: typeof d.category === 'string' ? d.category : 'General',
              links,
              activeIndex: Number.isInteger(d.activeIndex)
                ? Math.max(0, Math.min(d.activeIndex, Math.max(0, links.length - 1)))
                : 0,
              cycleCount: Number(d.cycleCount) || 0,
              priority: Number(d.priority) || 0,
              createdAt: Number(d.createdAt) || 0,
              updatedAt: Number(d.updatedAt) || 0
            };
          })
          .filter((a) => a.links.length > 0)
          .sort(compareAds)
          .slice(0, settings.maxAdsPerPage || 300);
      } catch (err) {
        readError = err.message;
        if (/Could not load the default credentials/i.test(readError) && !process.env.K_SERVICE) {
          nextBackoff = MISSING_ADC_BACKOFF_MS;
        }
        if (publicCache.lastError !== readError) {
          console.warn('Firestore public snapshot read failed:', err.message);
        }
        publicCache.lastErrorAt = now;
        publicCache.errorBackoffMs = nextBackoff;
        publicCache.lastError = err.message;
        if (publicCache.payload) {
          return publicCache.payload;
        }
      }
    }

    const blogPosts = mergeBlogPosts(rawBlogPosts, BUILTIN_BLOG_POSTS, { includeDrafts: false });
    const maxBlogUpdatedAt = blogPosts.reduce((max, p) => Math.max(max, Number(p.updatedAt) || 0), 0);
    const totalStackedLinks = ads.reduce((sum, a) => sum + a.links.length, 0);
    const { formatCounts, categoryCounts } = computeAggregates(ads);
    const maxAdUpdatedAt = ads.reduce((max, a) => Math.max(max, Number(a.updatedAt) || 0), 0);
    const lastModifiedMs = Math.max(settingsUpdatedAt, maxAdUpdatedAt);

    const payload = {
      site: settings.siteName,
      botsAllowed: true,
      autoOrganized: true,
      rotationMode: settings.rotationMode,
      autoCycleSeconds: settings.autoCycleSeconds,
      globalPointer: settings.globalPointer,
      settings,
      totalActiveAds: ads.length,
      totalStackedLinks,
      totalPublishedPosts: blogPosts.length,
      blogLastModified: maxBlogUpdatedAt > 0 ? new Date(maxBlogUpdatedAt).toISOString() : null,
      formatCounts,
      categoryCounts,
      cyclePattern: SITE_CONFIG.cyclePatternAscii,
      lastModified: lastModifiedMs > 0 ? new Date(lastModifiedMs).toISOString() : null,
      updatedAt: new Date(lastModifiedMs > 0 ? lastModifiedMs : now).toISOString(),
      ads,
      blogPosts,
      combinedRoundRobinQueue: buildRoundRobinQueue(ads, settings.globalPointer)
    };

    const etag = makeEtag(payload);
    if (readOk) {
      publicCache = { fetchedAt: now, lastErrorAt: 0, errorBackoffMs: ERROR_BACKOFF_MS, lastError: null, etag, payload };
    } else {
      publicCache = { ...publicCache, lastErrorAt: now, errorBackoffMs: nextBackoff, lastError: readError, etag, payload };
    }
    return payload;
  }

  async function fetchPublicSnapshot({ force = false } = {}) {
    const now = Date.now();
    if (!force && publicCache.payload && now - publicCache.fetchedAt < CACHE_TTL_MS) {
      return publicCache.payload;
    }
    const backoff = publicCache.errorBackoffMs || ERROR_BACKOFF_MS;
    if (!force && publicCache.payload && publicCache.lastErrorAt && now - publicCache.lastErrorAt < backoff) {
      return publicCache.payload;
    }
    if (!inflightSnapshot) {
      inflightSnapshot = loadSnapshotFromFirestore().finally(() => {
        inflightSnapshot = null;
      });
    }
    return inflightSnapshot;
  }

  function invalidateCache() {
    publicCache.fetchedAt = 0;
    publicCache.lastErrorAt = 0;
    publicCache.etag = null;
  }

  async function verifyAdminRequest(req) {
    if (!adminAuth) {
      return { ok: false, status: 503, error: 'Firebase Admin Auth is not configured on this server.' };
    }
    const header = String(req.get('authorization') || '');
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return { ok: false, status: 401, error: 'Missing Bearer authorization token.' };
    }
    try {
      const decoded = await adminAuth.verifyIdToken(match[1].trim());
      if (!isAuthorizedAdminEmail(decoded.email, decoded.email_verified)) {
        return { ok: false, status: 403, error: 'Forbidden: verified admin account required.' };
      }
      return { ok: true, user: { uid: decoded.uid, email: decoded.email } };
    } catch {
      return { ok: false, status: 401, error: 'Invalid or expired authentication token.' };
    }
  }

  return {
    fetchPublicSnapshot,
    invalidateCache,
    verifyAdminRequest,
    getEtag: () => publicCache.etag,
    getMeta: () => ({
      dbConfigured: Boolean(db),
      dbConnected: Boolean(db) && !publicCache.lastError,
      authConfigured: Boolean(adminAuth),
      projectConfigured: Boolean(projectId),
      databaseConfigured: Boolean(firestoreDatabaseId),
      cacheAgeMs: publicCache.payload && publicCache.fetchedAt ? Date.now() - publicCache.fetchedAt : null,
      cacheTtlMs: CACHE_TTL_MS,
      lastError: publicCache.lastError,
      totalActiveAds: publicCache.payload?.totalActiveAds ?? null,
      totalStackedLinks: publicCache.payload?.totalStackedLinks ?? null
    })
  };
}
