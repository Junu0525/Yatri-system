import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { uploadDir, sniff, safeName, fileInfo } from "../uploads.js";
import * as Uploads from "../models/upload.model.js";

export function uploadFile(req, res) {
  if (!req.file) return res.status(400).json({ error: "Choose a file to upload." });
  const purpose = req.body.purpose === "image" ? "image" : "document";
  if (purpose === "image" && !["manager", "admin"].includes(req.user?.role)) return res.status(403).json({ error: "Only a temple manager or admin can upload site pictures." });
  const kind = sniff(req.file.buffer);
  if (!kind || (purpose === "image" && !kind.mime.startsWith("image/"))) return res.status(415).json({ error: purpose === "image" ? "Pictures must be JPG, PNG or WebP." : "Only JPG, PNG, WebP or PDF files are allowed." });
  const id = crypto.randomBytes(16).toString("hex"), filename = `${id}.${kind.ext}`;
  fs.mkdirSync(uploadDir(), { recursive: true });
  fs.writeFileSync(path.join(uploadDir(), filename), req.file.buffer, { flag: "wx" });
  Uploads.insert({ id, filename, originalName: safeName(req.file.originalname), mime: kind.mime, size: req.file.size, purpose, userId: req.user?.id ?? null });
  res.status(201).json(fileInfo(Uploads.findById(id)));
}

export function getFile(req, res) {
  const u = Uploads.findById(req.params.id);
  if (!u) return res.status(404).json({ error: "File not found." });
  if (u.purpose === "document") {
    if (!req.user) return res.status(401).json({ error: "Please log in." });
    if (req.user.role !== "admin" && req.user.id !== u.user_id) return res.status(403).json({ error: "You do not have access to this file." });
  }
  const file = path.join(uploadDir(), u.filename);
  if (!fs.existsSync(file)) return res.status(404).json({ error: "File not found." });
  res.set({
    "Content-Type": u.mime, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(u.original_name)}`,
    "Cross-Origin-Resource-Policy": u.purpose === "image" ? "cross-origin" : "same-site",
    "Cache-Control": u.purpose === "image" ? "public, max-age=86400" : "private, no-store",
  });
  res.sendFile(file);
}

export function deleteFile(req, res) {
  const u = Uploads.findById(req.params.id);
  if (!u || (req.user.role !== "admin" && u.user_id !== req.user.id)) return res.status(404).json({ error: "File not found." });
  if (u.attached) return res.status(409).json({ error: "This file is already attached to an application." });
  fs.rmSync(path.join(uploadDir(), u.filename), { force: true });
  Uploads.remove(u.id);
  res.json({ ok: true });
}
