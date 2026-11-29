import * as Users from "../models/user.model.js";
import * as Chat from "../models/chat.model.js";
import { db, notify } from "../db.js";

const MAX = 1000;
const siteOf = (u) => (u.site_id ? db.prepare("SELECT name FROM sites WHERE id=?").get(u.site_id)?.name || null : null);
const who = (u) => ({ id: u.id, name: u.name, role: u.role, site: siteOf(u) });
const target = (req) => { const u = Users.findById(+req.params.id); return u && u.role !== "admin" ? u : null; };

export const listThreads = (req, res) => res.json(Chat.threads(req.user.id));
export const listContacts = (req, res) => res.json(Chat.contacts(req.user, req.query.q));
export const unread = (req, res) => res.json({ unread: Chat.unreadCount(req.user.id) });

export function openThread(req, res) {
  const other = target(req); if (!other) return res.status(404).json({ error: "Person not found." });
  const has = Chat.hasThread(req.user.id, other.id), can = Chat.canMessage(req.user, other);
  if (!has && !can) return res.status(403).json({ error: "You cannot message this person." });
  res.json({ user: who(other), canSend: can, messages: Chat.thread(req.user.id, other.id) });
}

export function send(req, res) {
  const other = target(req); if (!other) return res.status(404).json({ error: "Person not found." });
  const body = String(req.body?.body ?? "").trim();
  if (!body) return res.status(400).json({ error: "Write a message first." });
  if (body.length > MAX) return res.status(400).json({ error: `Message is too long (max ${MAX} characters).` });
  if (!Chat.canMessage(req.user, other)) return res.status(403).json({ error: "You cannot message this person." });
  const firstUnread = Chat.unreadFrom(other.id, req.user.id) === 0; // one bell notice per burst, not per message
  const m = Chat.send(req.user.id, other.id, body);
  if (firstUnread) notify(other.id, other.role, `New message from ${req.user.name}.`);
  res.status(201).json(m);
}
