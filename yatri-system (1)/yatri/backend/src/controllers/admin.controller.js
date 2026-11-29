import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { audit, notify, getSetting, clean } from "../db.js";
import { publicUser } from "../auth.js";
import { sendMail } from "../mailer.js";
import { emailLayout } from "../mail-template.js";
import { filesOf } from "../uploads.js";
import { smsUser } from "../sms.js";
import * as Users from "../models/user.model.js";
import * as Admin from "../models/admin.model.js";
import * as Catalog from "../models/catalog.model.js";
import * as Bookings from "../models/booking.model.js";

const appUrl = (p) => `${(process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "")}${p}`;
const withFiles = (rows) => rows.map(({ doc_files, ...a }) => ({ ...a, files: filesOf(doc_files) }));
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "site";
const randomHash = () => bcrypt.hashSync(crypto.randomUUID(), 10);
const CONTENT_KINDS = { circuits: "circuit", faqs: "faq" };
const KIND = { "Vedic Purohit": ["Purohit", "Hindu"], "Monastic Lama": ["Lama", "Buddhist"], "Mountain Escort": ["Sherpa", "Mountain"], Scholar: ["Scholar", "Hindu"], "Spiritual Guide": ["Purohit", "Hindu"] };

export const listUsers = (req, res) => res.json((req.query.role ? Users.listByRole(req.query.role) : Users.listAll()).map(publicUser));

export function setUserStatus(req, res) {
  const { status } = req.body;
  if (!["Active", "Suspended"].includes(status)) return res.status(400).json({ error: "Invalid status." });
  const u = Users.findById(req.params.id);
  if (!u) return res.status(404).json({ error: "User not found." });
  if (u.id === req.user.id) return res.status(400).json({ error: "You cannot suspend yourself." });
  Users.setStatus(u.id, status);
  audit(req.user.email, `${status === "Suspended" ? "Suspended" : "Reactivated"} user ${u.email}`);
  res.json({ ok: true });
}

export function setUserRole(req, res) {
  const { role, siteId } = req.body;
  if (!["pilgrim", "manager", "guide", "admin"].includes(role)) return res.status(400).json({ error: "Invalid role." });
  const target = Users.findById(req.params.id);
  if (!target) return res.status(404).json({ error: "User not found." });
  if (+req.params.id === req.user.id && role !== "admin") return res.status(400).json({ error: "You cannot remove your own admin role." });
  if (role === "manager" && !(typeof siteId === "string" && Catalog.siteExists(siteId))) return res.status(400).json({ error: "A manager needs a valid siteId." });
  Users.setRole(req.params.id, role, role === "manager" ? siteId || null : null);
  audit(req.user.email, `Changed role of user ${req.params.id} to ${role}`);
  res.json({ ok: true });
}

export const stats = (_req, res) => res.json(Admin.stats());
export const auditLog = (_req, res) => res.json(Admin.auditLog());
export const listTourRequests = (_req, res) => res.json(Admin.listTourRequests());
export const listInquiries = (_req, res) => res.json(Admin.listInquiries());

const setStatus = (table, allowed) => (req, res) => {
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: `Status must be one of: ${allowed.join(", ")}.` });
  const x = Admin.setRecordStatus(table, req.params.id, req.body.status);
  if (!x.changes) return res.status(404).json({ error: "Not found." });
  audit(req.user.email, `Marked ${req.params.id} as ${req.body.status}`);
  res.json({ ok: true });
};
export const setTourRequestStatus = setStatus("tour_requests", ["New", "Contacted", "Quoted", "Confirmed", "Closed"]);
export const setInquiryStatus = setStatus("inquiries", ["New", "Replied", "Closed"]);

export function updateSettings(req, res) {
  const { platformFee, maintenance, guideFee } = req.body;
  if (platformFee !== undefined) { if (!(platformFee >= 0 && platformFee <= 30)) return res.status(400).json({ error: "Platform fee must be 0 to 30." }); Admin.upsertSetting("platformFee", String(platformFee)); }
  if (guideFee !== undefined) Admin.upsertSetting("guideFee", String(Math.max(0, Math.round(guideFee))));
  if (maintenance !== undefined) Admin.upsertSetting("maintenance", maintenance ? "1" : "0");
  audit(req.user.email, "Updated platform settings");
  res.json({ platformFee: +getSetting("platformFee"), guideFee: +getSetting("guideFee"), maintenance: getSetting("maintenance") === "1" });
}

export const listGuideApplications = (_req, res) => res.json(withFiles(Admin.listGuideApplications()));
export const listSiteApplications = (_req, res) => res.json(withFiles(Admin.listSiteApplications()));

const decision = (req, res) => {
  const d = req.body.status;
  if (!["Approved", "Rejected"].includes(d)) { res.status(400).json({ error: "Status must be Approved or Rejected." }); return null; }
  return d;
};

export async function decideGuideApplication(req, res) {
  const d = decision(req, res); if (!d) return;
  const a = Admin.findPendingGuideApplication(req.params.id);
  if (!a) return res.status(404).json({ error: "Application not found or already decided." });
  let created = false;
  if (d === "Approved") {
    const existing = Users.findByEmail(a.email);
    if (existing && !["pilgrim", "guide"].includes(existing.role)) return res.status(409).json({ error: `${a.email} already has a ${existing.role} account.` });
    const [type, tradition] = KIND[a.kind] || KIND["Spiritual Guide"];
    created = Admin.approveGuide(a, existing, { type, tradition }, randomHash());
  }
  Admin.markGuideApplication(a.id, d, req.user.email);
  audit(req.user.email, `${d} guide ${a.name}`);
  {
    const yes = d === "Approved";
    const text = yes
      ? `Namaste ${a.name}, your guide profile is now live.${created ? ` Set your password here: ${appUrl("/forgot-password")} (use this email address).` : ` Log in again to open your Guide dashboard: ${appUrl("/login")}`}`
      : `Namaste ${a.name}, we could not verify your guide application at this time. You may apply again with additional documents.`;
    await sendMail({ to: a.email, subject: yes ? "Your guide profile is approved" : "Your guide application", text,
      html: emailLayout({ heading: yes ? "You are approved as a guide" : "About your guide application",
        paragraphs: yes ? [`Namaste ${a.name}, your guide profile is now live.`, created ? "Choose a password to open your Guide dashboard. Use this email address when asked." : "Log in again to open your Guide dashboard."]
          : [`Namaste ${a.name}, we could not verify your guide application at this time.`, "You are welcome to apply again with additional documents."],
        button: yes ? { label: created ? "Set your password" : "Log in", url: appUrl(created ? "/forgot-password" : "/login") } : undefined }) });
  }
  res.json({ ok: true });
}

export async function decideSiteApplication(req, res) {
  const d = decision(req, res); if (!d) return;
  const a = Admin.findPendingSiteApplication(req.params.id);
  if (!a) return res.status(404).json({ error: "Application not found or already decided." });
  let siteId = null, created = false;
  if (d === "Approved") {
    const existing = Users.findByEmail(a.email);
    if (existing && !(existing.role === "pilgrim" || (existing.role === "manager" && !existing.site_id))) return res.status(409).json({ error: `${a.email} already has a ${existing.role} account. Ask the applicant to use a different email.` });
    const base = slug(a.name); let n = 1;
    siteId = base;
    while (Catalog.siteExists(siteId)) siteId = `${base}-${++n}`;
    created = Admin.approveSite(a, siteId, existing, randomHash());
  }
  Admin.markSiteApplication(a.id, d, siteId, req.user.email);
  audit(req.user.email, `${d} site ${a.name}`);
  {
    const yes = d === "Approved";
    const applicant = Users.findByEmail(a.email);
    if (applicant) notify(applicant.id, applicant.role, yes ? `Your site ${a.name} was approved. Reload this page to open your full dashboard.` : `Your site application for ${a.name} could not be verified. Please check your registration details and apply again.`);
    const text = yes
      ? `Namaste ${a.manager}, ${a.name} has been approved and listed.${created ? ` Set your password here: ${appUrl("/forgot-password")} (use this email address).` : ` Log in again to open your Site Manager dashboard: ${appUrl("/login")}`}`
      : `Namaste ${a.manager}, we could not verify the registration details for ${a.name}. Please reply with your Guthi / trust registration papers and apply again.`;
    await sendMail({ to: a.email, subject: yes ? `${a.name} is now listed` : "Your site application", text,
      html: emailLayout({ heading: yes ? `${a.name} is now listed` : "About your site application",
        paragraphs: yes ? [`Namaste ${a.manager}, ${a.name} has been approved and listed.`, created ? "Choose a password to open your Site Manager dashboard. Use this email address when asked." : "Log in again to open your Site Manager dashboard."]
          : [`Namaste ${a.manager}, we could not verify the registration details for ${a.name}.`, "Please send your Guthi / trust registration papers and apply again."],
        button: yes ? { label: created ? "Set your password" : "Log in", url: appUrl(created ? "/forgot-password" : "/login") } : undefined }) });
  }
  res.json({ ok: true, siteId });
}

export const listReports = (_req, res) => res.json(Admin.listReports());
export function decideReport(req, res) {
  const { status } = req.body;
  if (!["Removed", "Dismissed"].includes(status)) return res.status(400).json({ error: "Status must be Removed or Dismissed." });
  const rep = Admin.findOpenReport(req.params.id);
  if (!rep) return res.status(404).json({ error: "Report not found or already closed." });
  Admin.closeReport(rep, status);
  audit(req.user.email, `${status} report ${rep.id}`);
  res.json({ ok: true });
}

export const listRefunds = (req, res) => res.json(Bookings.listRefunds(req.query.status));
export function markRefunded(req, res) {
  const b = Bookings.findRaw(req.params.bookingId);
  if (!b || !b.refund_status) return res.status(404).json({ error: "No refund for this booking." });
  if (b.refund_status !== "Pending") return res.status(409).json({ error: "This refund is already processed." });
  const amount = req.body.amount === undefined ? b.refund_amount : Math.round(Number(req.body.amount));
  if (!(amount >= 1 && amount <= b.amount)) return res.status(400).json({ error: `Refund amount must be between 1 and ${b.amount}.` });
  const ref = clean(req.body.reference, 100);
  if (!ref) return res.status(400).json({ error: "Enter the gateway refund reference so the refund can be traced." });
  Bookings.markRefunded(b.id, amount, ref);
  notify(b.user_id, "pilgrim", `Your refund of NPR ${amount.toLocaleString("en-US")} for booking ${b.id} has been sent (ref ${ref}).`);
  smsUser(b.user_id, `Your refund of NPR ${amount.toLocaleString("en-US")} for booking ${b.id} has been sent.`);
  audit(req.user.email, `Refunded NPR ${amount} for booking ${b.id} (ref ${ref})`);
  res.json({ ok: true });
}

export const listPayouts = (_req, res) => res.json(Admin.listPayouts());
export function decidePayout(req, res) {
  if (!["Paid", "Rejected"].includes(req.body.status)) return res.status(400).json({ error: "Status must be Paid or Rejected." });
  const x = Admin.processPayout(req.params.id, req.body.status);
  if (!x.changes) return res.status(404).json({ error: "Payout not found or already processed." });
  audit(req.user.email, `Marked payout ${req.params.id} as ${req.body.status}`);
  res.json({ ok: true });
}

export function addContent(req, res) {
  const kind = CONTENT_KINDS[req.params.kind];
  if (!kind) return res.status(400).json({ error: "Kind must be circuits or faqs." });
  const title = clean(req.body.title, 200);
  if (!title) return res.status(400).json({ error: "Title is required." });
  const id = `${kind[0]}${Date.now().toString(36)}`;
  Admin.insertContent(id, kind, title, clean(req.body.sub, 300), Date.now() % 1e9);
  audit(req.user.email, `Added ${kind} entry ${title}`);
  res.status(201).json({ id, title, sub: clean(req.body.sub, 300) });
}
export function removeContent(req, res) {
  const x = Admin.deleteContent(req.params.id, CONTENT_KINDS[req.params.kind] || "");
  if (!x.changes) return res.status(404).json({ error: "Entry not found." });
  audit(req.user.email, `Removed ${req.params.kind} entry ${req.params.id}`);
  res.json({ ok: true });
}

export function addSite(req, res) {
  const name = clean(req.body.name, 150), location = clean(req.body.location, 150);
  if (!name || !location) return res.status(400).json({ error: "Name and location are required." });
  let id = slug(req.body.id || name), n = 1; const base = id;
  while (Catalog.siteExists(id)) id = `${base}-${++n}`;
  Admin.insertSite(id, name, location, clean(req.body.image, 300) || "");
  audit(req.user.email, `Added site ${name}`);
  res.status(201).json({ id });
}
export function updateSite(req, res) {
  const { active, name, location, image } = req.body;
  const x = Admin.updateSite(req.params.id, { active, name: clean(name, 150), location: clean(location, 150), image: clean(image, 300) });
  if (!x.changes) return res.status(404).json({ error: "Site not found." });
  audit(req.user.email, `Updated site ${req.params.id}`);
  res.json({ ok: true });
}
