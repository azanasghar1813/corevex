import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { recordEvent, getAnalyticsSummary } from './analytics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEMOS_ROOT = path.resolve(__dirname, '../demos');
const require = createRequire(import.meta.url);

dotenv.config({ path: path.join(__dirname, '.env') });

// Ensure required secrets exist before loading sub-apps that validate env with Zod
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'development-secret-key-do-not-use-in-prod') {
  process.env.JWT_SECRET = 'corevex-demo-hub-jwt-secret-key-2026-secure';
}

const PORT = Number(process.env.PORT) || 10000;
const PORTAL_PIN = process.env.PORTAL_PIN || 'corevex2026';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false,
  })
);
app.use(cors({ origin: '*', credentials: true }));
app.use(compression());

const backendStatus = new Map();

/**
 * Safely mounts an Express sub-app (CommonJS or ESM) under a base path.
 */
async function mountExpressBackend(slug, name, loader) {
  try {
    const subApp = await loader();
    app.use(`/${slug}`, (req, res, next) => {
      if (!req.path.endsWith('/health') && req.path !== '/services') {
        recordEvent(req, { eventType: 'api_hit', target: `/${slug}${req.path}`, label: name });
      }
      next();
    }, subApp);
    backendStatus.set(slug, { name, status: 'online', mountedAt: `/${slug}` });
    console.log(`✅ Mounted [${name}] -> /${slug}`);
  } catch (err) {
    backendStatus.set(slug, {
      name,
      status: 'error',
      error: err?.message || String(err),
      mountedAt: `/${slug}`,
    });
    console.error(`❌ Failed to mount [${name}]:`, err?.message || err);
  }
}

/**
 * Bridges Express requests to a Hono app's Web Standard fetch() handler.
 */
function createHonoBridge(honoApp, mountPrefix) {
  return async (req, res, next) => {
    try {
      const protocol = req.protocol || 'http';
      const host = req.get('host') || `localhost:${PORT}`;
      const strippedUrl = req.originalUrl.startsWith(mountPrefix)
        ? req.originalUrl.slice(mountPrefix.length) || '/'
        : req.url || '/';
      const targetUrl = new URL(strippedUrl, `${protocol}://${host}`);

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined) {
          headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
        }
      }

      const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
      let body;
      if (hasBody) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        body = Buffer.concat(chunks);
      }

      const webReq = new Request(targetUrl.toString(), {
        method: req.method,
        headers,
        body,
      });

      const webRes = await honoApp.fetch(webReq);
      res.status(webRes.status);
      webRes.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'transfer-encoding') {
          res.setHeader(key, value);
        }
      });
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.send(buf);
    } catch (err) {
      next(err);
    }
  };
}

async function initializeBackends() {
  // 1. Mian Mobiles (Corevex Mobiles POS) - CommonJS
  await mountExpressBackend('mian-mobiles', 'Corevex Mobiles POS', () =>
    require(path.join(DEMOS_ROOT, 'Mian_Mobiles/backend/src/server.js'))
  );

  // 2. Net Cafe (Corevex Net Zone) - CommonJS
  await mountExpressBackend('net-cafe', 'Corevex Net Zone', () =>
    require(path.join(DEMOS_ROOT, 'Net Cafe/backend/server.js'))
  );

  // 3. Ain Nawazish Hotel (Saffron & Ember POS) - ESM
  await mountExpressBackend('hotel', 'Saffron & Ember Hotel POS', async () => {
    const base = path.join(DEMOS_ROOT, 'ain-nawazish-hotel/backend/src');
    const { storageManager } = await import(pathToFileURL(path.join(base, 'utils/storageManager.js')).href);
    const { initDatabase } = await import(pathToFileURL(path.join(base, 'database/initDatabase.js')).href);
    const { configService } = await import(pathToFileURL(path.join(base, 'services/configService.js')).href);
    await storageManager.initializeStorage();
    await initDatabase();
    configService.initialize();
    const mod = await import(pathToFileURL(path.join(base, 'app.js')).href);
    return mod.default;
  });

  // 4. Friend's POS (Corevex Dine POS) - ESM
  await mountExpressBackend('friends-pos', 'Corevex Dine POS', async () => {
    const base = path.join(DEMOS_ROOT, "Friend's-POS/backend/src");
    const { storageManager } = await import(pathToFileURL(path.join(base, 'utils/storageManager.js')).href);
    const { initDatabase } = await import(pathToFileURL(path.join(base, 'database/initDatabase.js')).href);
    const { configService } = await import(pathToFileURL(path.join(base, 'services/configService.js')).href);
    await storageManager.initializeStorage();
    await initDatabase();
    configService.initialize();
    const mod = await import(pathToFileURL(path.join(base, 'app.js')).href);
    return mod.default;
  });

  // 5. Flame Crust -> Corevex Ember POS - ESM
  await mountExpressBackend('ember-pos', 'Corevex Ember POS', async () => {
    const base = path.join(DEMOS_ROOT, 'Flame-Crust-Software_realclient/backend/src');
    const { storageManager } = await import(pathToFileURL(path.join(base, 'utils/storageManager.js')).href);
    const { initDatabase } = await import(pathToFileURL(path.join(base, 'database/initDatabase.js')).href);
    const { configService } = await import(pathToFileURL(path.join(base, 'services/configService.js')).href);
    await storageManager.initializeStorage();
    await initDatabase();
    configService.initialize();
    const mod = await import(pathToFileURL(path.join(base, 'app.js')).href);
    return mod.default;
  });

  // 6. RideHisab (Hono + TypeScript + MongoDB) - ESM
  await mountExpressBackend('ridehisab', 'RideHisab Tracker', async () => {
    const distEntry = path.join(DEMOS_ROOT, 'RideHisab/backend/dist/index.js');
    const mod = await import(pathToFileURL(distEntry).href);
    return createHonoBridge(mod.default, '/ridehisab');
  });
}

// Mount static web demos when available
function mountStaticWebDemos() {
  const staticTargets = [
    { slug: 'fastfood', dir: path.join(DEMOS_ROOT, 'demo-fastfood-website') },
    { slug: 'aurelle', dir: path.join(DEMOS_ROOT, 'aurelle-website') },
    { slug: 'veloce', dir: path.join(DEMOS_ROOT, 'veloce-website') },
    { slug: 'aurelia', dir: path.join(DEMOS_ROOT, 'Aurelia-source') },
    { slug: 'forma', dir: path.join(DEMOS_ROOT, 'Forma-source') },
    { slug: 'crm', dir: path.join(DEMOS_ROOT, 'Corevex CRM/dist') },
    { slug: 'mian-mobiles', dir: path.join(DEMOS_ROOT, 'Mian_Mobiles/frontend/dist') },
    { slug: 'net-cafe', dir: path.join(DEMOS_ROOT, 'Net Cafe/frontend/dist') },
    { slug: 'hotel', dir: path.join(DEMOS_ROOT, 'ain-nawazish-hotel/frontend/dist') },
    { slug: 'friends-pos', dir: path.join(DEMOS_ROOT, "Friend's-POS/frontend/dist") },
    { slug: 'ember-pos', dir: path.join(DEMOS_ROOT, 'Flame-Crust-Software_realclient/frontend/dist') },
    { slug: 'ridehisab', dir: path.join(DEMOS_ROOT, 'RideHisab/frontend/dist') },
  ];

  const available = new Set();
  for (const target of staticTargets) {
    if (fs.existsSync(path.join(target.dir, 'index.html'))) {
      app.use(`/web/${target.slug}`, express.static(target.dir));
      available.add(target.slug);
    }
  }
  return available;
}

await initializeBackends();
const availableWebDemos = mountStaticWebDemos();

// Hub API routes (parsed JSON only for /api/* hub routes so sub-apps handle their own bodies)
const hubJson = express.json();
const pinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many PIN attempts. Please wait 15 minutes.' },
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'Corevex Unified Demo Hub',
    contact: '0342-7066034',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/demos', (req, res) => {
  const catalog = [
    {
      id: 'friends-pos',
      name: 'Corevex Dine POS',
      category: 'POS Systems',
      description: 'Full restaurant POS with table management, kitchen display, PWA mobile ordering & thermal receipt preview.',
      stack: ['React', 'Express', 'SQLite', 'PWA'],
      apiBase: '/friends-pos/api/v1',
      healthUrl: '/friends-pos/api/v1/health',
      webUrl: 'https://corevex-dine-pos.vercel.app',
      credentials: 'PIN: 1234 (Admin)',
      backend: backendStatus.get('friends-pos') || { status: 'offline' },
    },
    {
      id: 'hotel',
      name: 'Saffron & Ember Hotel POS',
      category: 'POS Systems',
      description: 'Hotel & fine-dining POS with multi-station kitchen routing, deals, PWA support & GST billing.',
      stack: ['React', 'Express', 'SQLite', 'PWA'],
      apiBase: '/hotel/api/v1',
      healthUrl: '/hotel/api/v1/health',
      webUrl: 'https://corevex-hotel-pos.vercel.app',
      credentials: 'PIN: 1234 (Admin)',
      backend: backendStatus.get('hotel') || { status: 'offline' },
    },
    {
      id: 'mian-mobiles',
      name: 'Corevex Mobiles POS',
      category: 'POS Systems',
      description: 'Mobile shop inventory & IMEI tracking POS with warranty, credit accounts & supplier ledger.',
      stack: ['React', 'Express', 'Better-SQLite3'],
      apiBase: '/mian-mobiles/api',
      healthUrl: '/mian-mobiles/api/health',
      webUrl: 'https://corevex-mobiles-pos.vercel.app',
      credentials: 'Admin: admin / admin123 (PIN: 1234)',
      backend: backendStatus.get('mian-mobiles') || { status: 'offline' },
    },
    {
      id: 'net-cafe',
      name: 'Corevex Net Zone',
      category: 'POS Systems',
      description: 'Gaming cafe & online services billing POS with customer ledger, cash register & receipt printing.',
      stack: ['React', 'Express', 'SQLite3'],
      apiBase: '/net-cafe/api',
      healthUrl: '/net-cafe/api/services',
      webUrl: 'https://corevex-net-cafe.vercel.app',
      credentials: 'Direct Access (Demo Mode)',
      backend: backendStatus.get('net-cafe') || { status: 'offline' },
    },
    {
      id: 'ember-pos',
      name: 'Corevex Ember POS',
      category: 'POS Systems',
      description: 'High-speed restaurant & pizza POS with deals, shift Z-reports, kitchen routing & PWA sync.',
      stack: ['React', 'Express', 'SQLite', 'PWA'],
      apiBase: '/ember-pos/api/v1',
      healthUrl: '/ember-pos/api/v1/health',
      webUrl: 'https://corevex-ember-pos.vercel.app',
      credentials: 'PIN: 1234 (Admin)',
      backend: backendStatus.get('ember-pos') || { status: 'offline' },
    },
    {
      id: 'aurelle',
      name: 'Aurelle Showcase Website',
      category: 'Web & Fast Food',
      description: 'Luxury brand landing page & interactive showcase website.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://aurelle-website-mocha.vercel.app',
      credentials: 'Public Website',
      backend: { status: 'online' },
    },
    {
      id: 'veloce',
      name: 'Veloce Showcase Website',
      category: 'Web & Fast Food',
      description: 'Modern performance-themed landing page & interactive showcase website.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://veloce-website-lime.vercel.app',
      credentials: 'Public Website',
      backend: { status: 'online' },
    },
    {
      id: 'aurelia',
      name: 'Aurelia Residences',
      category: 'Web & Fast Food',
      description: 'Luxury real-estate & architectural showcase website for Dubai Marina residences.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://corevex-aurelia.vercel.app',
      credentials: 'Public Website',
      backend: { status: 'online' },
    },
    {
      id: 'forma',
      name: 'Forma Furniture & Interiors',
      category: 'Web & Fast Food',
      description: 'Minimalist modern furniture & interior design studio showcase website.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://corevex-forma.vercel.app',
      credentials: 'Public Website',
      backend: { status: 'online' },
    },
    {
      id: 'fastfood',
      name: 'Corevex Bites (Fast Food)',
      category: 'Web & Fast Food',
      description: 'High-converting fast food ordering website with live cart, deals & WhatsApp order integration.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://demo-fastfood-website.vercel.app',
      credentials: 'Public Website',
      backend: { status: 'online' },
    },
    {
      id: 'crm',
      name: 'Corevex CRM',
      category: 'CRM & Desktop',
      description: 'Client, leads & pipeline CRM running SQLite in-browser (sql.js) & Electron desktop.',
      stack: ['React', 'Vite', 'sql.js', 'Electron'],
      apiBase: null,
      healthUrl: null,
      webUrl: 'https://corevex-crm.vercel.app',
      credentials: 'In-Browser Demo DB',
      backend: { status: 'online' },
    },
    {
      id: 'ridehisab',
      name: 'RideHisab',
      category: 'Mobile & PWA',
      description: 'Rider trip, fuel & expense tracker with Hono API, MongoDB sync & Android APK.',
      stack: ['Hono', 'TypeScript', 'MongoDB', 'Android'],
      apiBase: '/ridehisab/api',
      healthUrl: '/ridehisab/api/health',
      webUrl: 'https://corevex-ridehisab.vercel.app',
      credentials: 'Demo Mode',
      backend: backendStatus.get('ridehisab') || { status: 'offline' },
    },
    {
      id: 'fileup',
      name: 'FileUp Mobile App',
      category: 'Mobile & PWA',
      description: 'Cross-platform Flutter file transfer & utility mobile application.',
      stack: ['Flutter', 'Dart', 'Android'],
      apiBase: null,
      healthUrl: null,
      webUrl: null,
      credentials: 'Mobile APK',
      backend: { status: 'mobile-app' },
    },
  ];

  res.json({
    ok: true,
    company: 'Corevex Technologies',
    phone: '0342-7066034',
    totalDemos: catalog.length,
    demos: catalog,
  });
});

app.post('/api/track', hubJson, (req, res) => {
  const { eventType = 'page_view', target = '/', label = '' } = req.body || {};
  recordEvent(req, { eventType, target, label });
  res.json({ ok: true });
});

app.post('/api/admin/analytics', pinLimiter, hubJson, (req, res) => {
  const submitted = String(req.body?.pin || '');
  const a = Buffer.from(submitted);
  const b = Buffer.from(PORTAL_PIN);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!valid) {
    return res.status(401).json({ ok: false, error: 'Invalid admin PIN' });
  }
  return res.json({ ok: true, analytics: getAnalyticsSummary() });
});

app.post('/api/admin/verify', pinLimiter, hubJson, (req, res) => {
  const submitted = String(req.body?.pin || '');
  const a = Buffer.from(submitted);
  const b = Buffer.from(PORTAL_PIN);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!valid) {
    return res.status(401).json({ ok: false, error: 'Invalid admin PIN' });
  }
  return res.json({
    ok: true,
    message: 'Admin verified',
    env: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
  });
});

// Serve Corevex Demo Hub Portal UI with no-store on HTML so updates apply immediately without hard reload
app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  })
);
app.get('/', (req, res) => {
  recordEvent(req, { eventType: 'page_view', target: 'app.corevex.tech', label: 'Engine Console' });
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Corevex Unified Demo Hub running on http://localhost:${PORT}`);
  console.log(`📞 Support Contact: 0342-7066034`);
  console.log(`🩺 Health Check (UptimeRobot): http://localhost:${PORT}/api/health\n`);
});
