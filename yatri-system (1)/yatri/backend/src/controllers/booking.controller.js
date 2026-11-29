import { smsUser } from "../sms.js";
import { audit, notify, getSetting, isDate, queueRefund } from "../db.js";
import * as Bookings from "../models/booking.model.js";
import * as Catalog from "../models/catalog.model.js";
import * as Guides from "../models/guide.model.js";

const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"];

const out = (b) => ({
  refundStatus: b.refund_status || "", refundAmount: b.refund_amount || 0,
  id: b.id, userId: b.user_id, email: b.email, pilgrim: b.pilgrim, siteId: b.site_id, siteName: b.site_name,
  serviceId: b.service_id, service: b.service_name, date: b.date, people: b.people,
  offering: b.offering, guideFee: b.guide_fee, fee: b.fee, amount: b.amount, status: b.status,
  guide: b.guide_name || "", guideId: b.guide_id, guideStatus: b.guide_status,
  names: b.names, gotra: b.gotra, sankalpa: b.sankalpa, phone: b.phone,
  payment: b.payment_method, paymentStatus: b.payment_status, created: b.created,
});

export const list = (req, res) => res.json(Bookings.listFor(req.user).map(out));

export function getOne(req, res) {
  const b = Bookings.findFor(req.user, req.params.id);
  if (!b) return res.status(404).json({ error: "Booking not found." });
  res.json(out(b));
}

export function create(req, res) {
  if (getSetting("maintenance") === "1") return res.status(503).json({ error: "Bookings are paused for maintenance." });
  const { serviceId, date, names, gotra, sankalpa, phone, payment } = req.body;
  const people = Math.floor(Number(req.body.people));
  const svc = Catalog.findBookableService(serviceId);
  if (!svc) return res.status(400).json({ error: "Please choose a valid service." });
  if (!(people >= 1 && people <= 50)) return res.status(400).json({ error: "Number of pilgrims must be between 1 and 50." });
  if (!isDate(date) || date < new Date().toISOString().slice(0, 10)) return res.status(400).json({ error: "Choose a valid future date." });
  if (!names?.trim() || !phone?.trim()) return res.status(400).json({ error: "Pilgrim name(s) and phone are required." });
  if (Catalog.isClosed(svc.site_id, date)) return res.status(400).json({ error: "This site is closed on the selected date." });

  let guide = null;
  if (req.body.guideId) {
    guide = Guides.findAvailableGuide(req.body.guideId);
    if (!guide) return res.status(400).json({ error: "That guide is not available." });
  }
  const offering = svc.price * people;
  const guideFee = guide ? +getSetting("guideFee") : 0;
  const fee = Math.round((offering + guideFee) * (+getSetting("platformFee") / 100));
  const amount = offering + guideFee + fee;

  let id;
  try {
    id = Bookings.create({ userId: req.user.id, svc, date, people, offering, guideFee, fee, amount, guide, names, gotra, sankalpa, phone, payment });
  } catch (e) {
    if (e.http) return res.status(e.http).json({ error: e.message });
    throw e;
  }

  notify(null, "manager", `New booking request ${id} for ${svc.name}.`);
  notify(req.user.id, "pilgrim", `Booking ${id} submitted. Waiting for temple confirmation.`);
  if (guide) notify(guide.id, "guide", `New guide request ${id} for ${svc.name}.`);
  res.status(201).json(out(Bookings.findDetailed(id)));
}

export function updateStatus(req, res) {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status." });
  const b = Bookings.findFor(req.user, req.params.id);
  if (!b) return res.status(404).json({ error: "Booking not found." });
  const u = req.user;
  const staff = u.role === "admin" || u.role === "manager";
  if (u.role === "guide") return res.status(403).json({ error: "Guides respond via the guide-response endpoint." });
  if (u.role === "pilgrim" && !(status === "Cancelled" && ["Pending", "Confirmed"].includes(b.status))) return res.status(403).json({ error: "You can only cancel an upcoming booking." });
  if (staff && ["Completed", "Cancelled", "Rejected"].includes(b.status)) return res.status(400).json({ error: `Booking is already ${b.status}.` });
  Bookings.setStatus(b.id, status);
  notify(b.user_id, "pilgrim", `Your booking ${b.id} is now ${status}.`);
  if (["Cancelled", "Rejected"].includes(status)) queueRefund({ ...b, status });
  if (["Confirmed", "Rejected"].includes(status)) smsUser(b.user_id, `Your booking ${b.id} (${b.service_name}, ${b.date}) is ${status.toLowerCase()}.`);
  if (staff) audit(u.email, `Set booking ${b.id} to ${status}`);
  res.json(out(Bookings.findDetailed(b.id)));
}

export function guideResponse(req, res) {
  const { response } = req.body;
  if (!["Accepted", "Declined"].includes(response)) return res.status(400).json({ error: "Response must be Accepted or Declined." });
  const b = Bookings.findForGuide(req.params.id, req.user.id);
  if (!b) return res.status(404).json({ error: "Booking not found." });
  Bookings.setGuideStatus(b.id, response);
  notify(b.user_id, "pilgrim", `Your guide ${response.toLowerCase()} the request for booking ${b.id}.`);
  res.json({ ok: true });
}

export function paymentConfirm(req, res) {
  const b = Bookings.findOwn(req.params.id, req.user.id);
  if (!b) return res.status(404).json({ error: "Booking not found." });
  if (!["development", "test"].includes(process.env.NODE_ENV)) return res.status(501).json({ error: "Use POST /api/payments/initiate (eSewa or Khalti)." });
  Bookings.markPaid(b.id);
  res.json({ ok: true, note: "Dev mode: marked as paid without a gateway." });
}
