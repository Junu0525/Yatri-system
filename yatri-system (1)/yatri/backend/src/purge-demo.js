import fs from "node:fs";
import path from "node:path";
import { db, backupTo } from "./db.js";

const data = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url)));
const extra = JSON.parse(fs.readFileSync(new URL("./seed-extra.json", import.meta.url)));
const yes = process.argv.includes("--yes"), keepCommunity = process.argv.includes("--keep-community");

const emails = [...new Set([...data.users.map((u) => u.email), ...extra.guides.map((g) => g.email)].map((e) => e.toLowerCase()))];
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((r) => r.name);
const pkOf = (t) => db.prepare(`PRAGMA table_info(${t})`).all().find((c) => c.pk)?.name || "rowid";
const marks = (a) => a.map(() => "?").join(",");
const counts = {};

function purge(table, where, args, label = table) {
  const pk = pkOf(table);
  const ids = db.prepare(`SELECT ${pk} v FROM ${table} WHERE ${where}`).all(...args).map((r) => r.v);
  if (!ids.length) return;
  for (const child of tables) for (const fk of db.prepare(`PRAGMA foreign_key_list(${child})`).all())
    if (fk.table === table && !["CASCADE", "SET NULL"].includes(fk.on_delete)) purge(child, `${fk.from} IN (${marks(ids)})`, ids);
  db.prepare(`DELETE FROM ${table} WHERE ${pk} IN (${marks(ids)})`).run(...ids);
  counts[label] = (counts[label] || 0) + ids.length;
}

function run() {
  purge("users", `lower(email) IN (${marks(emails)})`, emails);
  const ga = [...data.guideApps.map((a) => [a.id, null]), ...extra.guideApps.map((a) => [a.id, a.email.toLowerCase()])];
  for (const [id, em] of ga) purge("guide_applications", em ? "id=? AND lower(email)=?" : "id=? AND NOT EXISTS (SELECT 1 FROM users u WHERE lower(u.email)=lower(guide_applications.email))", em ? [id, em] : [id]);
  const sa = [...data.siteApps.map((a) => [a.id, null]), ...extra.siteApps.map((a) => [a.id, a.email.toLowerCase()])];
  for (const [id, em] of sa) purge("site_applications", em ? "id=? AND lower(email)=?" : "id=? AND status='Pending' AND created IS NOT NULL AND email LIKE '%example%'", em ? [id, em] : [id]);
  data.reports.forEach((x) => purge("reports", "id=?", [x.id]));
  data.tourRequests.forEach((x) => purge("tour_requests", "id=?", [x.id]));
  data.inquiries.forEach((x) => purge("inquiries", "id=?", [x.id]));
  data.team.concat(extra.team).forEach((t) => purge("team_members", "name=?", [t.name]));
  data.notifications.forEach((n) => purge("notifications", "text=?", [n.text]));
  data.audit.forEach((a) => purge("audit_log", "action=?", [a.action]));
  if (!keepCommunity) {
    extra.discussions.forEach((d) => purge("discussions", "title=?", [d.title]));
    extra.circles.forEach((c) => purge("circles", "id=?", [c.id]));
  }
  db.prepare("UPDATE circles SET base_members=0").run();
  db.prepare("UPDATE discussions SET base_votes=0").run();
}

if (!yes) {
  db.exec("BEGIN"); try { run(); } finally { db.exec("ROLLBACK"); }
  console.log("DRY RUN. Would delete:\n" + (Object.entries(counts).map(([k, v]) => `  ${String(v).padStart(4)}  ${k}`).join("\n") || "  nothing: no demo data found"));
  console.log("\nAlso resets fake circle member counts and discussion votes to 0.\nRun again with --yes to apply (a backup is made first).");
} else {
  const dir = process.env.BACKUP_DIR || "backups"; fs.mkdirSync(dir, { recursive: true });
  const file = backupTo(path.join(dir, `pre-purge-${new Date().toISOString().replace(/[:.]/g, "-")}.db`));
  db.transaction(run)();
  console.log(`Backup: ${file}\nDeleted:\n` + (Object.entries(counts).map(([k, v]) => `  ${String(v).padStart(4)}  ${k}`).join("\n") || "  nothing"));
  console.log("\nNow make sure a real admin exists, and log in with it before the demo admin is gone.");
}
