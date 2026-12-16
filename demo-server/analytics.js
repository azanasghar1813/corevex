import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'analytics.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day TEXT NOT NULL,
    visitor_hash TEXT NOT NULL,
    event_type TEXT NOT NULL,
    target TEXT NOT NULL,
    label TEXT,
    device TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_analytics_day ON analytics_events(day);
  CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);
`);

const insertStmt = db.prepare(`
  INSERT INTO analytics_events (day, visitor_hash, event_type, target, label, device)
  VALUES (?, ?, ?, ?, ?, ?)
`);

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getDeviceType(ua = '') {
  return /mobile|android|iphone|ipad|ipod/i.test(ua) ? 'Mobile' : 'Desktop';
}

function makeVisitorHash(req, day) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  const ua = req.headers['user-agent'] || '';
  return crypto.createHash('sha256').update(`${ip}|${ua}|${day}`).digest('hex').slice(0, 16);
}

export function recordEvent(req, { eventType = 'page_view', target = '/', label = '' } = {}) {
  try {
    const day = getTodayKey();
    const visitorHash = makeVisitorHash(req, day);
    const device = getDeviceType(req.headers['user-agent'] || '');
    insertStmt.run(
      day,
      visitorHash,
      String(eventType).slice(0, 32),
      String(target).slice(0, 120),
      String(label || '').slice(0, 120),
      device
    );
  } catch {
    // Non-blocking analytics
  }
}

export function getAnalyticsSummary() {
  const today = getTodayKey();

  const summaryFor = (whereSql, params = []) => {
    const row = db
      .prepare(
        `SELECT
          COUNT(*) AS totalEvents,
          COUNT(DISTINCT visitor_hash) AS uniqueVisitors,
          SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS pageViews,
          SUM(CASE WHEN event_type = 'demo_open' THEN 1 ELSE 0 END) AS demoClicks,
          SUM(CASE WHEN event_type = 'api_hit' THEN 1 ELSE 0 END) AS apiHits
        FROM analytics_events ${whereSql}`
      )
      .get(...params);
    return {
      totalEvents: row?.totalEvents || 0,
      uniqueVisitors: row?.uniqueVisitors || 0,
      pageViews: row?.pageViews || 0,
      demoClicks: row?.demoClicks || 0,
      apiHits: row?.apiHits || 0,
    };
  };

  const daily = db
    .prepare(
      `SELECT
        day,
        COUNT(DISTINCT visitor_hash) AS uniqueVisitors,
        SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS pageViews,
        SUM(CASE WHEN event_type = 'demo_open' THEN 1 ELSE 0 END) AS demoClicks,
        SUM(CASE WHEN event_type = 'api_hit' THEN 1 ELSE 0 END) AS apiHits
      FROM analytics_events
      GROUP BY day
      ORDER BY day DESC
      LIMIT 14`
    )
    .all();

  const topDemos = db
    .prepare(
      `SELECT target, COALESCE(NULLIF(label, ''), target) AS label, COUNT(*) AS clicks
       FROM analytics_events
       WHERE event_type = 'demo_open'
       GROUP BY target
       ORDER BY clicks DESC
       LIMIT 10`
    )
    .all();

  const topApis = db
    .prepare(
      `SELECT target, COUNT(*) AS hits
       FROM analytics_events
       WHERE event_type = 'api_hit'
       GROUP BY target
       ORDER BY hits DESC
       LIMIT 10`
    )
    .all();

  const devices = db
    .prepare(
      `SELECT device, COUNT(DISTINCT visitor_hash) AS visitors
       FROM analytics_events
       GROUP BY device`
    )
    .all();

  const recent = db
    .prepare(
      `SELECT event_type, target, label, device, created_at
       FROM analytics_events
       ORDER BY id DESC
       LIMIT 20`
    )
    .all();

  return {
    todayKey: today,
    today: summaryFor('WHERE day = ?', [today]),
    total: summaryFor(''),
    daily,
    topDemos,
    topApis,
    devices,
    recent,
  };
}
