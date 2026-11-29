import { clean } from "../db.js";
import * as Itineraries from "../models/itinerary.model.js";

const out = (i) => ({ id: i.id, title: i.title, start: i.start || "", days: i.days, stops: JSON.parse(i.stops || "[]") });

export const list = (req, res) => res.json(Itineraries.listByUser(req.user.id).map(out));

export function create(req, res) {
  const title = clean(req.body.title, 150);
  if (!title) return res.status(400).json({ error: "A title is required." });
  const days = req.body.days == null || req.body.days === "" ? 1 : Math.floor(Number(req.body.days));
  if (!(days >= 1 && days <= 60)) return res.status(400).json({ error: "Days must be between 1 and 60." });
  const start = req.body.start || null;
  if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) return res.status(400).json({ error: "Start date must be YYYY-MM-DD." });
  const raw = Array.isArray(req.body.stops) ? req.body.stops : String(req.body.stops || "").split(",");
  const stops = raw.map((s) => clean(s, 80)).filter(Boolean).slice(0, 30);
  if (Itineraries.countByUser(req.user.id) >= 50) return res.status(400).json({ error: "You have reached the limit of 50 saved itineraries." });
  res.status(201).json(out(Itineraries.insert(req.user.id, title, start, days, stops)));
}

export function remove(req, res) {
  const x = Itineraries.remove(req.params.id, req.user.id);
  if (!x.changes) return res.status(404).json({ error: "Itinerary not found." });
  res.json({ ok: true });
}
