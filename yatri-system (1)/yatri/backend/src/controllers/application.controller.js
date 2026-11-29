import { clean, notify } from "../db.js";
import { takeDocuments } from "../uploads.js";
import * as Applications from "../models/application.model.js";

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");
const GUIDE_KINDS = ["Vedic Purohit", "Monastic Lama", "Mountain Escort", "Scholar", "Spiritual Guide"];
const TRADITIONS = ["Hindu", "Buddhist", "Kirat", "Other"];
const PROVINCES = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"];

export function applyAsGuide(req, res) {
  const b = req.body, email = clean(b.email, 150)?.toLowerCase();
  const name = clean(b.name, 100), place = clean(b.place, 150), phone = clean(b.phone, 30), langs = clean(b.langs, 200);
  if (!name || !place || !phone || !langs || !isEmail(email)) return res.status(400).json({ error: "Name, home shrine, languages, mobile and a valid email are required." });
  const kind = GUIDE_KINDS.includes(b.kind) ? b.kind : "Spiritual Guide";
  if (Applications.hasPendingGuideApplication(email))
    return res.status(409).json({ error: "An application for this email is already waiting for review." });
  let files; try { files = takeDocuments(b.files); } catch (e) { return res.status(e.http || 500).json({ error: e.message }); }
  const id = Applications.createGuideApplication({
    name, kind, place, email, phone, langs,
    docs: clean(b.docs, 300) || (files.length ? `${files.length} file(s) attached` : "Not provided"),
    about: clean(b.about, 2000),
  }, files);
  notify(null, "admin", `New guide application ${id}: ${name}.`);
  res.status(201).json({ id });
}

export function mySiteApplication(req, res) {
  res.json(Applications.latestSiteApplication(req.user.email) || null);
}

export function applyAsSite(req, res) {
  if (req.user.site_id) return res.status(409).json({ error: "Your account is already linked to a site." });
  const b = req.body, email = req.user.email.toLowerCase();
  const name = clean(b.name, 150), district = clean(b.district, 100), manager = clean(b.manager, 100), reg = clean(b.reg, 100), phone = clean(b.phone, 30);
  if (!name || !district || !manager || !reg || !phone || !isEmail(email)) return res.status(400).json({ error: "Site name, district, contact person, registration no., mobile and a valid email are required." });
  if (!b.agree) return res.status(400).json({ error: "Please confirm you are authorised to apply and accept the Terms." });
  if (Applications.hasPendingSiteApplication(email))
    return res.status(409).json({ error: "An application for this email is already waiting for review." });
  let files; try { files = takeDocuments(b.files); } catch (e) { return res.status(e.http || 500).json({ error: e.message }); }
  const id = Applications.createSiteApplication({
    name, tradition: TRADITIONS.includes(b.tradition) ? b.tradition : "Other", province: PROVINCES.includes(b.province) ? b.province : "Bagmati",
    district, manager, email, phone, reg, about: clean(b.about, 2000),
  }, files);
  notify(null, "admin", `New site application ${id}: ${name}.`);
  res.status(201).json({ id });
}
