import { clean, audit, notify } from "../db.js";
import { fileUrl } from "../uploads.js";
import * as Catalog from "../models/catalog.model.js";
import * as Uploads from "../models/upload.model.js";
import * as Manager from "../models/manager.model.js";

function site(req, res) {
  const id = req.user.role === "admin" ? req.query.siteId || req.body?.siteId : req.user.site_id;
  const s = id && Catalog.findSite(id);
  if (!s) { res.status(400).json({ error: req.user.role === "admin" ? "Pass ?siteId=" : "Your account is not linked to a site." }); return null; }
  return s;
}

const profile = (siteId) => {
  const p = Catalog.profileRow(siteId) || {};
  return { description: p.description ?? "", timings: p.timings ?? "05:00 – 21:00", rules: p.rules ?? "Modest attire. No photography inside the sanctum.", dharmashala: p.dharmashala == null ? true : !!p.dharmashala, wheelchair: !!p.wheelchair };
};
export function getProfile(req, res) { const s = site(req, res); if (s) res.json({ siteId: s.id, name: s.name, ...profile(s.id) }); }
export function updateProfile(req, res) {
  const s = site(req, res); if (!s) return;
  const b = req.body, cur = profile(s.id);
  Catalog.upsertProfile(s.id, clean(b.description ?? cur.description, 3000), clean(b.timings ?? cur.timings, 100), clean(b.rules ?? cur.rules, 1000),
    +!!(b.dharmashala ?? cur.dharmashala), +!!(b.wheelchair ?? cur.wheelchair));
  res.json({ siteId: s.id, ...profile(s.id) });
}

export function setSiteImage(req, res) {
  const s = site(req, res); if (!s) return;
  const u = Uploads.findImageById(String(req.body.uploadId || ""));
  if (!u || (req.user.role !== "admin" && u.user_id !== req.user.id)) return res.status(400).json({ error: "Upload the picture first, then send its uploadId." });
  const image = (process.env.BACKEND_URL || "").replace(/\/$/, "") + fileUrl(u.id);
  Catalog.setSiteImage(s.id, image);
  Uploads.markAttached(u.id);
  audit(req.user.email, `Changed the picture of ${s.name}`);
  res.json({ siteId: s.id, image });
}

export function listTeam(req, res) { const s = site(req, res); if (s) res.json(Manager.teamOfSite(s.id)); }
export function addTeamMember(req, res) {
  const s = site(req, res); if (!s) return;
  const name = clean(req.body.name, 100);
  if (!name) return res.status(400).json({ error: "Name is required." });
  res.status(201).json(Manager.addTeamMember(s.id, name, clean(req.body.role, 60) || "Priest", clean(req.body.phone, 30)));
}
export function removeTeamMember(req, res) {
  const s = site(req, res); if (!s) return;
  const x = Manager.removeTeamMember(req.params.id, s.id);
  if (!x.changes) return res.status(404).json({ error: "Team member not found." });
  res.json({ ok: true });
}

export function earnings(req, res) { const s = site(req, res); if (s) res.json(Manager.money(s.id)); }
export function listPayouts(req, res) { const s = site(req, res); if (s) res.json(Manager.payoutsOfSite(s.id)); }
export function requestPayout(req, res) {
  const s = site(req, res); if (!s) return;
  if (req.user.role !== "manager") return res.status(403).json({ error: "Only the site manager can request a payout." });
  const m = Manager.money(s.id);
  const amount = req.body.amount == null ? m.available : Math.floor(Number(req.body.amount));
  if (!(amount > 0) || amount > m.available) return res.status(400).json({ error: `You can request up to NPR ${m.available}.` });
  if (Manager.hasPendingPayout(s.id)) return res.status(409).json({ error: "You already have a payout waiting for approval." });
  const id = Manager.insertPayout(s.id, amount, req.user.id);
  notify(null, "admin", `Payout request of NPR ${amount} from ${s.name}.`);
  audit(req.user.email, `Requested payout ${amount} for ${s.id}`);
  res.status(201).json({ id, amount, status: "Pending" });
}
