import { clean, notify } from "../db.js";
import * as Guides from "../models/guide.model.js";

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");

const out = (g) => ({
  id: g.id, name: g.name, place: g.place, badge: g.badge, kind: g.kind, specialty: g.specialty,
  languages: g.langs, dakshina: g.dakshina, bio: g.bio,
  availability: g.available ? g.availability : "Currently unavailable", available: !!g.available,
  rating: g.rating == null ? null : g.rating.toFixed(2), reviews: g.reviews,
  tradition: g.tradition, region: g.region, type: g.type, language: g.language,
  escort: !!g.escort, remote: !!g.remote,
});

export const list = (req, res) => res.json(Guides.search(req.query).map(out));

export function getMyProfile(req, res) {
  const g = Guides.findProfile(req.user.id);
  res.json(g ? out(g) : { id: req.user.id, name: req.user.name, bio: req.user.bio, languages: req.user.langs, available: !!req.user.available });
}
export function updateMyProfile(req, res) {
  const b = req.body, id = req.user.id;
  Guides.updateProfile(id, {
    bio: clean(b.bio, 2000), langs: clean(b.langs ?? b.languages, 200), available: b.available === undefined ? null : +!!b.available,
    specialty: clean(b.specialty, 500), dakshina: clean(b.dakshina, 100), place: clean(b.place, 150), availability: clean(b.availability, 60),
    escort: b.escort === undefined ? null : +!!b.escort, remote: b.remote === undefined ? null : +!!b.remote,
    tradition: clean(b.tradition, 40), region: clean(b.region, 40), type: clean(b.type, 40), language: clean(b.language, 40),
  });
  res.json(out(Guides.findProfile(id)));
}
export const listMyMessages = (req, res) => res.json(Guides.messagesOf(req.user.id));
export function updateMyMessage(req, res) {
  if (!["New", "Replied", "Closed"].includes(req.body.status)) return res.status(400).json({ error: "Invalid status." });
  const x = Guides.setMessageStatus(req.params.id, req.user.id, req.body.status);
  if (!x.changes) return res.status(404).json({ error: "Message not found." });
  res.json({ ok: true });
}

export function getOne(req, res) {
  const g = Guides.findPublic(req.params.id);
  if (!g) return res.status(404).json({ error: "Guide not found." });
  res.json({ ...out(g), reviewList: Guides.reviewsOf(g.id) });
}

export function contact(req, res) {
  const g = Guides.activeGuideExists(req.params.id);
  if (!g) return res.status(404).json({ error: "Guide not found." });
  const name = clean(req.body.name || req.user?.name, 100), email = clean(req.body.email || req.user?.email, 150), message = clean(req.body.message, 2000);
  if (!name || !isEmail(email) || !message) return res.status(400).json({ error: "Name, a valid email and a message are required." });
  Guides.addMessage(g.id, req.user?.id ?? null, name, email, clean(req.body.phone, 30), message);
  notify(g.id, "guide", `New message from ${name}.`);
  res.status(201).json({ ok: true });
}

export function addReview(req, res) {
  const rating = Math.floor(Number(req.body.rating));
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: "Rating must be 1 to 5." });
  if (!Guides.hasCompletedAcceptedBooking(req.user.id, req.params.id)) return res.status(403).json({ error: "You can review a guide after completing a booking with them." });
  try {
    Guides.addReview(req.params.id, req.user.id, rating, clean(req.body.text, 1000));
  } catch { return res.status(409).json({ error: "You have already reviewed this guide." }); }
  notify(+req.params.id, "guide", `You received a ${rating}-star review.`);
  res.status(201).json({ ok: true });
}
