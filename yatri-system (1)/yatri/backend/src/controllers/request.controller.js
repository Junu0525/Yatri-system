import { notify, isDate } from "../db.js";
import * as Requests from "../models/request.model.js";

export function createTourRequest(req, res) {
  const t = req.body;
  if (!t.circuitId || !t.name?.trim() || !t.contact?.trim()) return res.status(400).json({ error: "Tour, name and contact are required." });
  if (!isDate(t.date) || t.date < new Date().toISOString().slice(0, 10)) return res.status(400).json({ error: "Choose a valid future travel date." });
  const travelers = Math.floor(Number(t.travelers) || 1);
  if (travelers < 1 || travelers > 100) return res.status(400).json({ error: "Travelers must be between 1 and 100." });
  for (const k of ["name", "contact", "circuit", "place", "duration", "transport", "email"]) if (t[k] != null) t[k] = String(t[k]).slice(0, 200);
  const id = Requests.createTourRequest(t, travelers, t.email || req.user?.email || null, req.user?.id ?? null);
  notify(null, "admin", `New tour request ${id}: ${t.circuit || t.circuitId}.`);
  res.status(201).json({ id });
}

export function createInquiry(req, res) {
  const q = req.body;
  if (!q.message?.trim() || !q.contact?.trim()) return res.status(400).json({ error: "Message and contact are required." });
  const id = Requests.createInquiry(q, q.email || req.user?.email || null, req.user?.id ?? null);
  notify(null, "admin", `New inquiry ${id}.`);
  res.status(201).json({ id });
}

export const myInquiries = (req, res) => res.json(Requests.inquiriesOf(req.user.id));
export const myTourRequests = (req, res) => res.json(Requests.tourRequestsOf(req.user.id));
