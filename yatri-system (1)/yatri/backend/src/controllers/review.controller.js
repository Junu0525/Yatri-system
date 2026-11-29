import * as Reviews from "../models/review.model.js";
import * as Catalog from "../models/catalog.model.js";

export function create(req, res) {
  const { siteId, text } = req.body;
  const rating = Math.floor(Number(req.body.rating));
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: "Rating must be 1 to 5." });
  if (!siteId || !Catalog.siteExists(siteId)) return res.status(400).json({ error: "Unknown site." });
  const done = Reviews.completedVisits(req.user.id, siteId);
  if (!done) return res.status(403).json({ error: "You can review a site after completing a visit there." });
  if (Reviews.reviewCount(req.user.id, siteId) >= done) return res.status(409).json({ error: "You have already reviewed this site for your completed visit." });
  Reviews.insert(req.user.id, siteId, rating, (text || "").slice(0, 1000));
  res.status(201).json({ ok: true });
}
export const listMine = (req, res) => res.json(Reviews.listByUser(req.user.id));
export function remove(req, res) {
  const x = Reviews.removeOwn(req.params.id, req.user.id);
  if (!x.changes) return res.status(404).json({ error: "Review not found." });
  res.json({ ok: true });
}
export function reply(req, res) {
  const rv = Reviews.findById(req.params.id);
  if (!rv) return res.status(404).json({ error: "Review not found." });
  if (req.user.role === "manager" && req.user.site_id !== rv.site_id) return res.status(403).json({ error: "Not your site." });
  Reviews.setReply(rv.id, (req.body.reply || "").slice(0, 1000));
  res.json({ ok: true });
}
