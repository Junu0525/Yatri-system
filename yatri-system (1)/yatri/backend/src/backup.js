import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { backupTo } from "./db.js";

const dir = () => process.env.BACKUP_DIR || "backups";
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
const list = () => (fs.existsSync(dir()) ? fs.readdirSync(dir()).filter((f) => /^moksha-.*\.db$/.test(f)).sort() : []);

export function runBackup() {
  fs.mkdirSync(dir(), { recursive: true });
  const file = backupTo(path.join(dir(), `moksha-${stamp()}.db`));
  const keep = Math.max(1, +(process.env.BACKUP_KEEP || 14));
  const all = list();
  for (const old of all.slice(0, Math.max(0, all.length - keep))) fs.rmSync(path.join(dir(), old), { force: true });
  return file;
}

export function startBackupSchedule() {
  const hours = process.env.BACKUP_EVERY_HOURS === undefined || process.env.BACKUP_EVERY_HOURS === "" ? 24 : +process.env.BACKUP_EVERY_HOURS;
  if (!(hours > 0)) return;
  const ms = hours * 3600 * 1000;
  const newest = list().at(-1);
  const age = newest ? Date.now() - fs.statSync(path.join(dir(), newest)).mtimeMs : Infinity;
  const tick = () => { try { console.log("[backup] saved", runBackup()); } catch (e) { console.error("[backup] failed:", e.message); } };
  setTimeout(() => { tick(); setInterval(tick, ms).unref(); }, Math.max(1000, ms - Math.min(age, ms))).unref();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log("Backup saved:", runBackup());
