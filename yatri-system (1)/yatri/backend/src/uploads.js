import fs from "node:fs";
import path from "node:path";
import { db } from "./db.js";

export const uploadDir = () => path.resolve(process.env.UPLOAD_DIR || "uploads");
export const maxBytes = () => (+process.env.UPLOAD_MAX_MB || 5) * 1024 * 1024;

export function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", ext: "pdf" };
  return null;
}

export const safeName = (n) => path.basename(String(n || "file")).replace(/[\u0000-\u001f<>:"/\\|?*]/g, "_").trim().slice(0, 120) || "file";
export const fileUrl = (id) => `/api/uploads/${id}/file`;
export const fileInfo = (u) => ({ id: u.id, name: u.original_name, mime: u.mime, size: u.size, url: fileUrl(u.id) });

export function takeDocuments(ids) {
  if (ids === undefined || ids === null || ids === "") return [];
  if (!Array.isArray(ids) || ids.length > 5) throw Object.assign(new Error("Attach up to 5 files."), { http: 400 });
  const rows = [...new Set(ids.map(String))].map((id) => db.prepare("SELECT * FROM uploads WHERE id=?").get(id));
  if (rows.some((u) => !u || u.purpose !== "document" || u.attached)) throw Object.assign(new Error("One of the attached files is missing or already used. Please upload it again."), { http: 400 });
  return rows;
}
export const markAttached = (rows) => rows.forEach((u) => db.prepare("UPDATE uploads SET attached=1 WHERE id=?").run(u.id));
export const filesOf = (json) => {
  try { return JSON.parse(json || "[]").map((id) => db.prepare("SELECT * FROM uploads WHERE id=?").get(id)).filter(Boolean).map(fileInfo); } catch { return []; }
};

export function cleanupOrphans(hours = 24) {
  const rows = db.prepare("SELECT * FROM uploads WHERE attached=0 AND created < datetime('now', ?)").all(`-${hours} hours`);
  for (const u of rows) { fs.rmSync(path.join(uploadDir(), u.filename), { force: true }); db.prepare("DELETE FROM uploads WHERE id=?").run(u.id); }
  return rows.length;
}
export function startUploadCleanup() {
  setInterval(() => { try { const n = cleanupOrphans(24); if (n) console.log(`[uploads] removed ${n} unused file(s)`); } catch (e) { console.error("[uploads] cleanup failed:", e.message); } }, 6 * 3600 * 1000).unref();
}
