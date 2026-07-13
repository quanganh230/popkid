import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH    = path.join(__dirname, '../../data/survey.db');
const SCHEMA_SQL = path.join(__dirname, '../../data/schema.sql');

let db = null;

// ──────────────────────────────────────────────────────────────
// Public helpers
// ──────────────────────────────────────────────────────────────

export function getDB() {
  if (!db) throw new Error('DB not initialized');
  return db;
}

/** Initialize (or open) the SQLite database file. */
export async function initDB() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const data = fs.readFileSync(DB_PATH);
    db = new SQL.Database(data ? new Uint8Array(data) : undefined);
  } else {
    db = new SQL.Database();
    runSchema();
  }

  saveDB();
  console.log('✓ Database initialized');
}

/** Drop all tables and re-create from schema.sql. */
export function resetDB() {
  const tables = [
    'answers', 'responses', 'questions', 'surveys',
    'contest_participations', 'contests', 'faqs',
    'notifications', 'achievements', 'user_achievements',
    'comments', 'activity_logs', 'users',
  ];
  if (!db) { db = new (require('sql.js').default)(); }
  for (const t of tables) {
    try { db.run(`DROP TABLE IF EXISTS ${t}`); } catch { /* ignore */ }
  }
  runSchema();
  saveDB();
  console.log('✓ Database reset complete');
}

function runSchema() {
  if (!fs.existsSync(SCHEMA_SQL)) return;
  const sql = fs.readFileSync(SCHEMA_SQL, 'utf-8');
  const statements = sql
    .split(/;[\r\n]+/)
    .map(s => s.trim())
    .filter(Boolean);
  for (const stmt of statements) {
    try { db.run(stmt); } catch (e) { console.error('Schema error:', e.message); }
  }
}

/** Persist current in-memory DB to the file. */
export function saveDB() {
  if (!db) return;
  const data = Buffer.from(db.export());
  fs.writeFileSync(DB_PATH, data);
}

// ──────────────────────────────────────────────────────────────
// Query helpers — mirror sql.js prepared-statement API
// ──────────────────────────────────────────────────────────────

/** Execute a write query (INSERT / UPDATE / DELETE). */
export function run(sql, params = []) {
  db.run(sql, params);
  saveDB();
}

/** Execute a read query and return one row or null. */
export function get(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

/** Execute a read query and return all rows. */
export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

/** Execute an INSERT and return the auto-generated rowid. */
export function runAndGetId(sql, params = []) {
  db.run(sql, params);
  const result = db.exec('SELECT last_insert_rowid() as id');
  saveDB();
  return result[0]?.values[0]?.[0];
}
