import { DatabaseSync } from "node:sqlite";
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const raw = new DatabaseSync(process.env.DB_FILE || "moksha.db");
raw.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

export const db = {
  prepare: (sql) => raw.prepare(sql),
  exec: (sql) => raw.exec(sql),
  transaction: (fn) => (...args) => {
    raw.exec("BEGIN");
    try { const result = fn(...args); raw.exec("COMMIT"); return result; }
    catch (e) { raw.exec("ROLLBACK"); throw e; }
  },
};

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'pilgrim' CHECK (role IN ('pilgrim','manager','guide','admin')),
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Suspended')),
  country TEXT, site_id TEXT, langs TEXT, bio TEXT, available INTEGER DEFAULT 1,
  joined TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, location TEXT, image TEXT
);
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES sites(id),
  name TEXT NOT NULL, type TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  duration TEXT, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  site_id TEXT NOT NULL REFERENCES sites(id),
  service_id TEXT NOT NULL REFERENCES services(id),
  service_name TEXT NOT NULL,
  date TEXT NOT NULL, people INTEGER NOT NULL DEFAULT 1,
  offering INTEGER NOT NULL DEFAULT 0, guide_fee INTEGER NOT NULL DEFAULT 0,
  fee INTEGER NOT NULL DEFAULT 0, amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Confirmed','Completed','Cancelled','Rejected')),
  guide_id INTEGER REFERENCES users(id), guide_status TEXT DEFAULT '',
  names TEXT, gotra TEXT, sankalpa TEXT, phone TEXT,
  payment_method TEXT, payment_status TEXT NOT NULL DEFAULT 'Unpaid',
  created TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  role TEXT, text TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  site_id TEXT NOT NULL REFERENCES sites(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT, reply TEXT DEFAULT '', date TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS saved_sites (
  user_id INTEGER NOT NULL REFERENCES users(id),
  site_id TEXT NOT NULL REFERENCES sites(id),
  PRIMARY KEY (user_id, site_id)
);
CREATE TABLE IF NOT EXISTS closed_dates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL REFERENCES sites(id), date TEXT NOT NULL, reason TEXT,
  UNIQUE (site_id, date)
);
CREATE TABLE IF NOT EXISTS tour_requests (
  id TEXT PRIMARY KEY, circuit_id TEXT NOT NULL, circuit TEXT, place TEXT,
  date TEXT, travelers INTEGER, duration TEXT, transport TEXT,
  name TEXT NOT NULL, contact TEXT NOT NULL, email TEXT,
  user_id INTEGER REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'New', created TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY, circuit_id TEXT, circuit TEXT, message TEXT NOT NULL,
  contact TEXT NOT NULL, email TEXT, user_id INTEGER REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'New', created TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS otps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL COLLATE NOCASE, purpose TEXT NOT NULL,
  code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT, action TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id TEXT NOT NULL REFERENCES bookings(id),
  gateway TEXT NOT NULL CHECK (gateway IN ('esewa','khalti')),
  txn_ref TEXT NOT NULL UNIQUE,            -- eSewa transaction_uuid, or Khalti pidx
  amount INTEGER NOT NULL,                 -- NPR, copied from the booking when the attempt starts
  status TEXT NOT NULL DEFAULT 'STARTED',  -- STARTED | COMPLETE | FAILED
  gateway_ref TEXT,                        -- eSewa ref_id / Khalti transaction_id
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);

CREATE TABLE IF NOT EXISTS guide_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  kind TEXT, badge TEXT, place TEXT, specialty TEXT, dakshina TEXT,
  tradition TEXT, region TEXT, type TEXT, language TEXT,
  escort INTEGER NOT NULL DEFAULT 0, remote INTEGER NOT NULL DEFAULT 0,
  availability TEXT NOT NULL DEFAULT 'Available Tomorrow'
);
CREATE TABLE IF NOT EXISTS guide_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guide_id INTEGER NOT NULL REFERENCES users(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT, date TEXT NOT NULL DEFAULT (date('now')),
  UNIQUE (guide_id, user_id)
);
CREATE TABLE IF NOT EXISTS guide_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guide_id INTEGER NOT NULL REFERENCES users(id),
  user_id INTEGER REFERENCES users(id),
  name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New', created TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS guide_applications (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT, place TEXT, email TEXT NOT NULL COLLATE NOCASE,
  phone TEXT, langs TEXT, docs TEXT, about TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
  created TEXT NOT NULL DEFAULT (date('now')), reviewed_by TEXT, reviewed_at TEXT
);
CREATE TABLE IF NOT EXISTS site_applications (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, tradition TEXT, province TEXT, district TEXT,
  manager TEXT, email TEXT NOT NULL COLLATE NOCASE, phone TEXT, reg TEXT, about TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
  created TEXT NOT NULL DEFAULT (date('now')), reviewed_by TEXT, reviewed_at TEXT, site_id TEXT
);
CREATE TABLE IF NOT EXISTS discussions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'trending' CHECK (type IN ('trending','qa','companions')),
  title TEXT NOT NULL, body TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id), author_label TEXT,
  trending INTEGER NOT NULL DEFAULT 0, action TEXT, base_votes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Removed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS discussion_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  discussion_id INTEGER NOT NULL REFERENCES discussions(id),
  user_id INTEGER REFERENCES users(id), author_label TEXT,
  text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Removed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS discussion_votes (
  discussion_id INTEGER NOT NULL REFERENCES discussions(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (discussion_id, user_id)
);
CREATE TABLE IF NOT EXISTS circles (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, topic TEXT, base_members INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS circle_members (
  circle_id TEXT NOT NULL REFERENCES circles(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (circle_id, user_id)
);
CREATE TABLE IF NOT EXISTS scholar_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id), question TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Answered')),
  answer TEXT, answered_by INTEGER REFERENCES users(id), discussion_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  target_type TEXT CHECK (target_type IN ('discussion','reply')), target_id INTEGER,
  target TEXT NOT NULL, reason TEXT NOT NULL,
  reporter_id INTEGER REFERENCES users(id), reporter TEXT,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Removed','Dismissed')),
  created TEXT NOT NULL DEFAULT (date('now'))
);
CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('circuit','faq')),
  title TEXT NOT NULL, sub TEXT, sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS team_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT, site_id TEXT NOT NULL REFERENCES sites(id),
  name TEXT NOT NULL, role TEXT, phone TEXT, status TEXT NOT NULL DEFAULT 'Active'
);
CREATE TABLE IF NOT EXISTS site_profiles (
  site_id TEXT PRIMARY KEY REFERENCES sites(id),
  description TEXT DEFAULT '', timings TEXT DEFAULT '05:00 – 21:00',
  rules TEXT DEFAULT 'Modest attire. No photography inside the sanctum.',
  dharmashala INTEGER NOT NULL DEFAULT 1, wheelchair INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS itineraries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL, start TEXT, days INTEGER NOT NULL DEFAULT 1, stops TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS payouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, site_id TEXT NOT NULL REFERENCES sites(id),
  amount INTEGER NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Paid','Rejected')),
  requested_by INTEGER REFERENCES users(id),
  date TEXT NOT NULL DEFAULT (date('now')), processed_at TEXT
);
CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, from_id INTEGER NOT NULL, to_id INTEGER NOT NULL,
  body TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_chat_to ON chat_messages (to_id, read);
CREATE INDEX IF NOT EXISTS idx_chat_pair ON chat_messages (from_id, to_id);
INSERT OR IGNORE INTO settings (key, value) VALUES ('platformFee','5'),('maintenance','0'),('currency','NPR'),('guideFee','1500');
`);

export const getSetting = (k) => db.prepare("SELECT value FROM settings WHERE key=?").get(k)?.value;
export const audit = (actor, action) => db.prepare("INSERT INTO audit_log (actor, action) VALUES (?,?)").run(actor, action);
export const notify = (userId, role, text) =>
  db.prepare("INSERT INTO notifications (user_id, role, text) VALUES (?,?,?)").run(userId ?? null, role ?? null, text);

db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL DEFAULT (datetime('now')))");
const cols = (t) => db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
const addColumn = (t, c, def) => { if (!cols(t).includes(c)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${def}`); };

export const MIGRATIONS = [
  { version: 1, name: "baseline tables", up() {} },
  { version: 2, name: "sites.active", up: () => addColumn("sites", "active", "INTEGER NOT NULL DEFAULT 1") },
  { version: 3, name: "services.capacity (max pilgrims per day, NULL = unlimited)", up: () => addColumn("services", "capacity", "INTEGER") },
  { version: 4, name: "booking refund columns", up() {
    addColumn("bookings", "refund_status", "TEXT NOT NULL DEFAULT ''");
    addColumn("bookings", "refund_amount", "INTEGER NOT NULL DEFAULT 0");
    addColumn("bookings", "refund_ref", "TEXT");
    addColumn("bookings", "refunded_at", "TEXT");
  } },
  { version: 5, name: "uploads table + application document files", up() {
    db.exec(`CREATE TABLE IF NOT EXISTS uploads (
      id TEXT PRIMARY KEY, filename TEXT NOT NULL, original_name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'document' CHECK (purpose IN ('document','image')),
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, attached INTEGER NOT NULL DEFAULT 0,
      created TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
    addColumn("guide_applications", "doc_files", "TEXT");
    addColumn("site_applications", "doc_files", "TEXT");
  } },
];

export const migrationStatus = () => {
  const done = new Map(db.prepare("SELECT version, applied_at FROM schema_migrations").all().map((r) => [r.version, r.applied_at]));
  return MIGRATIONS.map((m) => ({ version: m.version, name: m.name, appliedAt: done.get(m.version) || null }));
};

export const backupTo = (file) => { db.exec(`VACUUM INTO '${String(file).replace(/'/g, "''")}'`); return file; };

export function migrate() {
  const pending = migrationStatus().filter((m) => !m.appliedAt);
  if (!pending.length) return [];
  const hasData = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get() && db.prepare("SELECT COUNT(*) c FROM users").get().c > 0;
  const alreadyMigrated = db.prepare("SELECT COUNT(*) c FROM schema_migrations").get().c > 0;
  if (hasData && alreadyMigrated && process.env.BACKUP_BEFORE_MIGRATE !== "0" && (process.env.DB_FILE || "moksha.db") !== ":memory:") {
    const dir = process.env.BACKUP_DIR || "backups"; fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `pre-migrate-${new Date().toISOString().replace(/[:.]/g, "-")}.db`);
    backupTo(f); console.log(`[db] backed up to ${f} before migrating`);
  }
  for (const m of MIGRATIONS.filter((x) => pending.some((p) => p.version === x.version))) {
    db.transaction(() => { m.up(); db.prepare("INSERT INTO schema_migrations (version, name) VALUES (?,?)").run(m.version, m.name); })();
    console.log(`[db] migration ${m.version}: ${m.name}`);
  }
  return pending;
}
migrate();

export const queueRefund = (b) => {
  const x = db.prepare("UPDATE bookings SET refund_status='Pending', refund_amount=amount WHERE id=? AND payment_status='Paid' AND refund_status=''").run(b.id);
  if (!x.changes) return false;
  notify(b.user_id, "pilgrim", `Booking ${b.id} is ${b.status.toLowerCase()}. Your refund of NPR ${Number(b.amount).toLocaleString("en-US")} has been queued.`);
  notify(null, "admin", `Refund needed for booking ${b.id} (NPR ${Number(b.amount).toLocaleString("en-US")}).`);
  return true;
};
export const bookedPeople = (serviceId, date) =>
  db.prepare("SELECT COALESCE(SUM(people),0) n FROM bookings WHERE service_id=? AND date=? AND status IN ('Pending','Confirmed','Completed')").get(serviceId, date).n;
export const clean = (v, max = 200) => (v == null ? null : String(v).trim().slice(0, max));
export const today = () => new Date().toISOString().slice(0, 10);
export const nextCode = (table, prefix, start = 1001) => {
  const rows = db.prepare(`SELECT id FROM ${table} WHERE id LIKE ?`).all(prefix + "-%");
  const max = rows.reduce((m, r) => Math.max(m, parseInt(String(r.id).slice(prefix.length + 1), 10) || 0), start - 1);
  return `${prefix}-${max + 1}`;
};
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(new Date(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
