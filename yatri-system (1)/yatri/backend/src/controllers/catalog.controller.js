import { audit, getSetting, isDate } from "../db.js";
import * as Catalog from "../models/catalog.model.js";

const svc = (s) => ({ id: s.id, siteId: s.site_id, name: s.name, type: s.type, price: s.price, duration: s.duration, active: !!s.active, capacity: s.capacity ?? null });
const parseCap = (v) => (v === null || v === "" ? null : Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 100000 ? Number(v) : undefined);
const canManage = (u, siteId) => u.role === "admin" || (u.role === "manager" && u.site_id === siteId);

export const listSites = (_req, res) =>
  res.json(Catalog.listActiveSitesWithRatings().map((s) => ({ id: s.id, name: s.name, location: s.location, image: s.image, rating: s.rating, reviews: s.reviews })));

export function getSite(req, res) {
  const s = Catalog.findActiveSite(req.params.id);
  if (!s) return res.status(404).json({ error: "Site not found." });
  const services = Catalog.activeServicesOfSite(s.id).map(svc);
  const reviews = Catalog.reviewsOfSite(s.id);
  const closedDates = Catalog.upcomingClosedDates(s.id);
  const p = Catalog.profileRow(s.id);
  const profile = { description: p?.description ?? "", timings: p?.timings ?? "05:00 – 21:00", rules: p?.rules ?? "Modest attire. No photography inside the sanctum.", dharmashala: p ? !!p.dharmashala : true, wheelchair: p ? !!p.wheelchair : false };
  res.json({ ...s, active: !!s.active, services, reviews, closedDates, profile });
}

export function listServices(req, res) {
  const u = req.user;
  const all = req.query.all === "1" && u && (u.role === "admin" || (u.role === "manager" && u.site_id));
  const siteId = req.query.siteId || (all && u.role === "manager" ? u.site_id : null);
  res.json(Catalog.listServices({ all, siteId }).map(svc));
}

export function listContent(req, res) {
  const kind = { circuits: "circuit", faqs: "faq" }[req.params.kind];
  if (!kind) return res.status(404).json({ error: "Not found." });
  res.json(Catalog.listContent(kind));
}

export const publicSettings = (_req, res) =>
  res.json({ platformFee: +getSetting("platformFee"), guideFee: +getSetting("guideFee"), currency: getSetting("currency"), maintenance: getSetting("maintenance") === "1" });

export function availability(req, res) {
  const s = Catalog.findBookableService(req.params.id);
  if (!s) return res.status(404).json({ error: "Service not found." });
  if (!isDate(req.query.date)) return res.status(400).json({ error: "date must be YYYY-MM-DD." });
  const closed = Catalog.isClosed(s.site_id, req.query.date);
  const booked = Catalog.bookedPeople(s.id, req.query.date);
  res.json({ serviceId: s.id, date: req.query.date, closed, capacity: s.capacity ?? null, booked, remaining: s.capacity == null ? null : Math.max(0, s.capacity - booked) });
}

export function createService(req, res) {
  const { siteId, name, type, price, duration } = req.body;
  if (!siteId || !name || !type || !(price >= 0)) return res.status(400).json({ error: "siteId, name, type and price are required." });
  if (!canManage(req.user, siteId)) return res.status(403).json({ error: "You can only manage your own site." });
  if (!Catalog.siteExists(siteId)) return res.status(400).json({ error: "Unknown site." });
  if (!Number.isFinite(Number(price))) return res.status(400).json({ error: "Price must be a number." });
  const cap = req.body.capacity === undefined ? null : parseCap(req.body.capacity);
  if (cap === undefined) return res.status(400).json({ error: "Capacity must be a whole number of pilgrims per day, or empty for no limit." });
  const id = "S" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  Catalog.insertService(id, siteId, name, type, Math.round(price), duration || "", cap);
  audit(req.user.email, `Added service ${name} at ${siteId}`);
  res.status(201).json(svc(Catalog.findService(id)));
}

export function updateService(req, res) {
  const s = Catalog.findService(req.params.id);
  if (!s) return res.status(404).json({ error: "Service not found." });
  if (!canManage(req.user, s.site_id)) return res.status(403).json({ error: "You can only manage your own site." });
  const { name, price, duration, active } = req.body;
  let cap = s.capacity ?? null;
  if (req.body.capacity !== undefined) {
    cap = parseCap(req.body.capacity);
    if (cap === undefined) return res.status(400).json({ error: "Capacity must be a whole number of pilgrims per day, or empty for no limit." });
  }
  Catalog.updateService(s.id, { name, price, duration, active }, cap);
  res.json(svc(Catalog.findService(s.id)));
}

export function addClosedDate(req, res) {
  if (!canManage(req.user, req.params.id)) return res.status(403).json({ error: "You can only manage your own site." });
  if (!isDate(req.body.date)) return res.status(400).json({ error: "Date must be YYYY-MM-DD." });
  Catalog.addClosedDate(req.params.id, req.body.date, req.body.reason || "");
  res.status(201).json({ ok: true });
}
export function removeClosedDate(req, res) {
  if (!canManage(req.user, req.params.id)) return res.status(403).json({ error: "You can only manage your own site." });
  Catalog.removeClosedDate(req.params.id, req.params.date);
  res.json({ ok: true });
}

export const listSaved = (req, res) => res.json(Catalog.savedSiteIds(req.user.id));
export function saveSite(req, res) { Catalog.saveSite(req.user.id, req.params.siteId); res.json({ ok: true }); }
export function unsaveSite(req, res) { Catalog.unsaveSite(req.user.id, req.params.siteId); res.json({ ok: true }); }
