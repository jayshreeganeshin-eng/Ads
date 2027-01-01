import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  FORMAT_META,
  VALID_FORMATS,
  buildRoundRobinQueue,
  filterAdsCollection
} from './shared/adFormats.js';
import { FORMAT_SPECS } from './shared/researchData.js';
import { SITE_CONFIG } from './shared/siteConfig.js';
import {
  COMPANIES_PAYLOAD,
  RESEARCH_PAYLOAD,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildMetaPayload,
  buildRobotsTxt,
  buildSitemapXml,
  getBaseUrl,
  renderRouteHtml
} from './server/feeds.js';
import { createSnapshotStore } from './server/snapshotStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STARTED_AT = Date.now();
const COMPRESSIBLE_RE = /^(?:text\/|application\/(?:json|xml|javascript|manifest\+json)|image\/svg\+xml)/i;

function compressionMiddleware(req, res, next) {
  if (req.method === 'HEAD' || !/\bgzip\b/i.test(String(req.get('accept-encoding') || ''))) {
    next();
    return;
  }
  const origSend = res.send.bind(res);
  res.send = (body) => {
    if (
      res.headersSent ||
      res.getHeader('Content-Encoding') ||
      body === undefined ||
      body === null
    ) {
      return origSend(body);
    }
    const contentType = String(res.getHeader('Content-Type') || '');
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
    if (buf.length < 1024 || (contentType && !COMPRESSIBLE_RE.test(contentType))) {
      return origSend(body);
    }
    try {
      const gzipped = zlib.gzipSync(buf, { level: 6 });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(gzipped.length));
      res.vary('Accept-Encoding');
      const existingEtag = res.getHeader('ETag');
      if (typeof existingEtag === 'string' && !existingEtag.startsWith('W/')) {
        res.setHeader('ETag', `W/${existingEtag}`);
      }
      return origSend(gzipped);
    } catch {
      return origSend(body);
    }
  };
  next();
}

export function createApp({ rootDir = __dirname } = {}) {
  const store = createSnapshotStore(rootDir);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Bot-Policy', 'all-bots-and-ai-agents-allowed-permanently');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; frame-ancestors 'self'");

    if (req.method === 'OPTIONS' && req.path.startsWith('/api/public/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, If-None-Match');
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(compressionMiddleware);

  const openCors = (res, maxAge = 30) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Cache-Control', `public, max-age=${maxAge}, stale-while-revalidate=${maxAge * 2}`);
  };

  // Public filtered & paginated live ads feed
  app.get('/api/public/ads.json', async (req, res) => {
    openCors(res, 15);
    try {
      const data = await store.fetchPublicSnapshot();
      const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 60) : '';
      const rawFormat = typeof req.query.format === 'string' ? req.query.format.trim().toLowerCase().slice(0, 20) : '';
      const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
      const hasFilters = Boolean((rawCategory && rawCategory !== 'All') || (rawFormat && rawFormat !== 'all') || rawQuery);

      const rawLimit = req.query.limit !== undefined ? Number.parseInt(String(req.query.limit), 10) : null;
      const limitParam =
        rawLimit !== null && Number.isFinite(rawLimit) ? Math.min(300, Math.max(1, rawLimit)) : null;
      const rawOffset = req.query.offset !== undefined ? Number.parseInt(String(req.query.offset), 10) : 0;
      const offsetParam = Number.isFinite(rawOffset) ? Math.max(0, rawOffset) : 0;

      if (!hasFilters && limitParam === null && offsetParam === 0) {
        const etag = store.getEtag();
        if (etag) {
          res.setHeader('ETag', etag);
          const inmHeader = String(req.get('if-none-match') || '');
          const matched = inmHeader
            .split(',')
            .some((token) => {
              const t = token.trim();
              return t === '*' || t.replace(/^W\//i, '') === etag;
            });
          if (matched) {
            res.status(304).end();
            return;
          }
        }
        res.json(data);
        return;
      }

      const matching = hasFilters
        ? filterAdsCollection(data.ads, {
            category: rawCategory || 'All',
            format: rawFormat || 'all',
            q: rawQuery
          })
        : data.ads;
      const slice = matching.slice(offsetParam, limitParam !== null ? offsetParam + limitParam : undefined);

      res.json({
        ...data,
        filters: {
          category: rawCategory || 'All',
          format: rawFormat || 'all',
          q: rawQuery
        },
        pagination: {
          offset: offsetParam,
          limit: limitParam ?? matching.length,
          returned: slice.length,
          total: data.ads.length,
          totalMatching: matching.length,
          hasMore: offsetParam + slice.length < matching.length
        },
        ads: slice,
        combinedRoundRobinQueue: buildRoundRobinQueue(slice, data.globalPointer)
      });
    } catch (err) {
      console.error('/api/public/ads.json failed:', err.message);
      res.status(503).json({ error: 'Public ads feed temporarily unavailable' });
    }
  });

  // Single ad lookup
  app.get('/api/public/ads/:id.json', async (req, res) => {
    openCors(res, 15);
    try {
      const id = String(req.params.id || '').trim();
      const data = await store.fetchPublicSnapshot();
      const found = data.ads.find((a) => a.id === id);
      if (!found) {
        res.status(404).json({ error: 'Ad not found' });
        return;
      }
      res.json({ site: data.site, updatedAt: data.updatedAt, ad: found });
    } catch (err) {
      console.error('/api/public/ads/:id.json failed:', err.message);
      res.status(503).json({ error: 'Public ad lookup temporarily unavailable' });
    }
  });

  app.get('/api/public/research.json', (_req, res) => {
    openCors(res, 300);
    res.json(RESEARCH_PAYLOAD);
  });

  app.get('/api/public/companies.json', (_req, res) => {
    openCors(res, 300);
    res.json(COMPANIES_PAYLOAD);
  });

  app.get('/api/public/formats.json', (_req, res) => {
    openCors(res, 300);
    res.json({
      validFormats: VALID_FORMATS,
      formats: FORMAT_META,
      specs: FORMAT_SPECS
    });
  });

  app.get('/api/public/meta.json', async (req, res) => {
    openCors(res, 60);
    try {
      const base = getBaseUrl(req);
      const snap = await store.fetchPublicSnapshot();
      res.json(buildMetaPayload(base, snap));
    } catch (err) {
      console.error('/api/public/meta.json failed:', err.message);
      res.status(503).json({ error: 'Metadata feed temporarily unavailable' });
    }
  });

  // Authenticated Admin APIs (verified Firebase ID token for the single owner account)
  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  app.post('/api/admin/cache/invalidate', async (req, res) => {
    const authCheck = await store.verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    try {
      store.invalidateCache();
      const snap = await store.fetchPublicSnapshot({ force: true });
      res.json({
        ok: true,
        invalidatedAt: new Date().toISOString(),
        serverTimeMs: Date.now(),
        totalActiveAds: snap.totalActiveAds,
        totalStackedLinks: snap.totalStackedLinks
      });
    } catch (err) {
      console.error('/api/admin/cache/invalidate failed:', err.message);
      res.status(503).json({ error: 'Cache invalidated, but snapshot reload failed.' });
    }
  });

  app.get('/api/admin/diagnostics', async (req, res) => {
    const authCheck = await store.verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    const meta = store.getMeta();
    res.json({
      ok: true,
      serverTimeMs: Date.now(),
      uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
      nodeVersion: process.version,
      verifiedAdmin: authCheck.user.email,
      ...meta
    });
  });

  app.get('/robots.txt', (req, res) => {
    openCors(res, 3600);
    res.type('text/plain').send(buildRobotsTxt(getBaseUrl(req)));
  });

  app.get('/sitemap.xml', (req, res) => {
    openCors(res, 3600);
    res.type('application/xml').send(buildSitemapXml(getBaseUrl(req)));
  });

  app.get('/llms.txt', async (req, res) => {
    openCors(res, 300);
    try {
      const snap = await store.fetchPublicSnapshot();
      res.type('text/plain').send(buildLlmsTxt(getBaseUrl(req), snap));
    } catch (err) {
      console.error('/llms.txt failed:', err.message);
      res.status(503).type('text/plain').send('Temporarily unavailable');
    }
  });

  app.get('/llms-full.txt', async (req, res) => {
    openCors(res, 300);
    try {
      const snap = await store.fetchPublicSnapshot();
      res.type('text/plain').send(buildLlmsFullTxt(getBaseUrl(req), snap));
    } catch (err) {
      console.error('/llms-full.txt failed:', err.message);
      res.status(503).type('text/plain').send('Temporarily unavailable');
    }
  });

  app.get('/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const meta = store.getMeta();
    res.json({
      ok: true,
      dbConnected: meta.dbConnected,
      uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
      serverTimeMs: Date.now(),
      cacheAgeMs: meta.cacheAgeMs,
      totalActiveAds: meta.totalActiveAds
    });
  });

  // Redirect legacy research & companies aliases cleanly to canonical paths
  for (const alias of SITE_CONFIG.researchAliases) {
    app.get(alias, (_req, res) => {
      res.redirect(301, '/researches');
    });
  }
  for (const alias of SITE_CONFIG.companiesAliases || []) {
    app.get(alias, (_req, res) => {
      res.redirect(301, '/companies');
    });
  }

  app.use('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  const distDir = path.join(rootDir, 'dist');
  let baseIndexHtml = null;
  if (fs.existsSync(distDir)) {
    try {
      baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    } catch {
      baseIndexHtml = null;
    }

    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true
      })
    );

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d'
      })
    );
  }

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (!baseIndexHtml) {
      res.status(200).send('Run `npm run build` to build the frontend bundle.');
      return;
    }
    const clean = (req.path || '/').replace(/\/+$/, '') || '/';
    const known =
      clean === '/' ||
      clean === '/researches' ||
      clean === '/companies' ||
      clean === '/about' ||
      clean === '/admin';
    res.setHeader('Cache-Control', clean === '/admin' ? 'no-store' : 'no-cache');
    res.status(known ? 200 : 404).type('html').send(renderRouteHtml(baseIndexHtml, clean, getBaseUrl(req)));
  });

  return app;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const PORT = Number(process.env.PORT || 8080);
  const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
  const app = createApp();
  const server = app.listen(PORT, HOST, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Server failed to start:', err.message);
    process.exit(1);
  });

  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 5000).unref();
    });
  }
}
