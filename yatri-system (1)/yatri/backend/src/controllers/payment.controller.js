import crypto from "node:crypto";
import * as Payments from "../models/payment.model.js";
import { paymentConfig as cfg, hmac, safeEq, getJson, check } from "../services/gateways.js";
import { settle } from "../services/payment.service.js";

const go = (res, path) => res.redirect(303, cfg().frontend + path);
const failedPath = (b) => `/payment/failed?booking=${b.id}&site=${b.site_id}&service=${b.service_id}`;
const okPath = (b) => `/payment/success?booking=${b.id}`;

export async function initiate(req, res) {
  const { bookingId, gateway } = req.body;
  if (gateway === "card") return res.status(400).json({ error: "Card payments are not available yet. Please choose eSewa or Khalti." });
  if (!["esewa", "khalti"].includes(gateway)) return res.status(400).json({ error: "Choose eSewa or Khalti." });
  const b = Payments.findOwnBookingWithUser(bookingId, req.user.id);
  if (!b) return res.status(404).json({ error: "Booking not found." });
  if (b.payment_status === "Paid") return res.status(409).json({ error: "This booking is already paid." });
  if (!["Pending", "Confirmed"].includes(b.status)) return res.status(409).json({ error: `A ${b.status.toLowerCase()} booking cannot be paid.` });

  const c = cfg();
  const amount = b.amount;
  const suffix = crypto.randomBytes(4).toString("hex");

  if (gateway === "esewa") {
    if (!c.esewa.secret || !c.esewa.code) return res.status(503).json({ error: "eSewa is not configured on the server." });
    const txn = `${b.id}-${suffix}`;
    Payments.insertAttempt(b.id, "esewa", txn, amount);
    Payments.setPaymentMethod(b.id, "esewa");
    const signed = "total_amount,transaction_uuid,product_code";
    const fields = {
      amount: String(amount), tax_amount: "0", total_amount: String(amount), transaction_uuid: txn, product_code: c.esewa.code,
      product_service_charge: "0", product_delivery_charge: "0",
      success_url: `${c.backend}/api/payments/esewa/callback`, failure_url: `${c.backend}/api/payments/esewa/failure?booking=${b.id}`,
      signed_field_names: signed,
    };
    fields.signature = hmac(`total_amount=${fields.total_amount},transaction_uuid=${fields.transaction_uuid},product_code=${fields.product_code}`, c.esewa.secret);
    return res.json({ gateway, method: "POST", url: c.esewa.formUrl, fields });
  }

  if (!c.khalti.secret) return res.status(503).json({ error: "Khalti is not configured on the server." });
  if (amount * 100 < 1000) return res.status(400).json({ error: "Khalti requires a minimum of NPR 10." });
  const init = await getJson(`${c.khalti.base}/epayment/initiate/`, {
    method: "POST", headers: { Authorization: `key ${c.khalti.secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      return_url: `${c.backend}/api/payments/khalti/callback`, website_url: c.frontend, amount: amount * 100,
      purchase_order_id: `${b.id}-${suffix}`, purchase_order_name: b.service_name.slice(0, 100),
      customer_info: { name: b.uname, email: b.email, phone: b.uphone || b.phone },
    }),
  }).catch(() => null);
  if (!init?.ok || !init.body.pidx || !init.body.payment_url) return res.status(502).json({ error: "Khalti could not start the payment. Please try again." });
  Payments.insertAttempt(b.id, "khalti", init.body.pidx, amount);
  Payments.setPaymentMethod(b.id, "khalti");
  res.json({ gateway, method: "GET", url: init.body.payment_url });
}

const rawField = (text, name) => { const m = new RegExp(`"${name}"\\s*:\\s*("([^"]*)"|[^,}\\s]+)`).exec(text); return m ? (m[2] ?? m[1]) : undefined; };

export async function esewaCallback(req, res) {
  const { esewa } = cfg();
  let text, data;
  try { text = Buffer.from(String(req.query.data || ""), "base64").toString("utf8"); data = JSON.parse(text); } catch { return go(res, "/payment/failed"); }
  const names = String(data.signed_field_names || "").split(",").filter(Boolean);
  const required = ["transaction_uuid", "product_code", "total_amount", "status"];
  if (!required.every((n) => names.includes(n)) || !data.signature) return go(res, "/payment/failed");
  const message = names.map((n) => `${n}=${rawField(text, n)}`).join(",");
  if (!esewa.secret || !safeEq(hmac(message, esewa.secret), data.signature)) return go(res, "/payment/failed");

  const attempt = Payments.findAttempt("esewa", String(data.transaction_uuid));
  if (!attempt || data.product_code !== esewa.code) return go(res, "/payment/failed");
  const b = Payments.findBooking(attempt.booking_id);
  const result = await check(attempt).catch(() => ({ state: "PENDING" }));
  const final = settle(attempt, result);
  return go(res, final === "COMPLETE" ? okPath(b) : failedPath(b));
}
export function esewaFailure(req, res) {
  const b = Payments.findBooking(String(req.query.booking || ""));
  go(res, b ? failedPath(b) : "/payment/failed");
}

export async function khaltiCallback(req, res) {
  const attempt = Payments.findAttempt("khalti", String(req.query.pidx || ""));
  if (!attempt) return go(res, "/payment/failed");
  const b = Payments.findBooking(attempt.booking_id);
  const result = await check(attempt).catch(() => ({ state: "PENDING" }));
  const final = settle(attempt, result);
  return go(res, final === "COMPLETE" ? okPath(b) : failedPath(b));
}

export async function verifyBooking(req, res) {
  const b = Payments.findBooking(req.params.id);
  if (!b || (req.user.role === "pilgrim" && b.user_id !== req.user.id)) return res.status(404).json({ error: "Booking not found." });
  for (const a of Payments.openAttemptsOf(b.id)) {
    settle(a, await check(a).catch(() => ({ state: "PENDING" })));
  }
  res.json({ bookingId: b.id, paymentStatus: Payments.paymentStatusOf(b.id) });
}

export const listAll = (_req, res) => res.json(Payments.listRecent());
