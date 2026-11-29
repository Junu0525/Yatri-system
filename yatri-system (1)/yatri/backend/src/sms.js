import { db } from "./db.js";

const provider = () => (process.env.SMS_PROVIDER || "").trim().toLowerCase();
export const smsConfigured = () => {
  const p = provider();
  if (p === "sparrow") return !!(process.env.SMS_TOKEN && process.env.SMS_FROM);
  if (p === "aakash") return !!process.env.SMS_TOKEN;
  if (p === "webhook") return !!process.env.SMS_WEBHOOK_URL;
  return false;
};

export function normalizePhone(phone) {
  const d = String(phone || "").replace(/[\s()-]/g, "");
  const m = d.match(/^(?:\+?977)?(9[78]\d{8})$/);
  if (m) return m[1];
  if (process.env.SMS_ALLOW_INTL === "1" && /^\+\d{8,15}$/.test(d)) return d;
  return null;
}

const form = (o) => new URLSearchParams(o).toString();
const post = async (url, headers, body) => {
  const res = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(10000) });
  return { ok: res.ok, json: await res.json().catch(() => ({})) };
};

export async function sendSms(phone, text) {
  const to = normalizePhone(phone);
  if (!to) return { sent: false, reason: "no valid number" };
  const msg = String(text).slice(0, 300);
  if (!smsConfigured()) {
    if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") console.log(`[SMS → ${to}] ${msg}`);
    return { sent: false, reason: "SMS not configured" };
  }
  try {
    const p = provider();
    let ok = false;
    if (p === "sparrow") {
      const r = await post(process.env.SMS_URL || "https://api.sparrowsms.com/v2/sms/", { "Content-Type": "application/x-www-form-urlencoded" },
        form({ token: process.env.SMS_TOKEN, from: process.env.SMS_FROM, to, text: msg }));
      ok = r.ok && (r.json.response_code === 200 || r.json.response_code === "200");
    } else if (p === "aakash") {
      const r = await post(process.env.SMS_URL || "https://sms.aakashsms.com/sms/v3/send/", { "Content-Type": "application/x-www-form-urlencoded" },
        form({ auth_token: process.env.SMS_TOKEN, to, text: msg }));
      ok = r.ok && r.json.error === false;
    } else if (p === "webhook") {
      const r = await post(process.env.SMS_WEBHOOK_URL, { "Content-Type": "application/json", ...(process.env.SMS_WEBHOOK_TOKEN && { Authorization: "Bearer " + process.env.SMS_WEBHOOK_TOKEN }) }, JSON.stringify({ to, text: msg }));
      ok = r.ok;
    }
    if (!ok) console.error("[sms] provider rejected the message");
    return { sent: ok };
  } catch (e) { console.error("[sms] send failed:", e.message); return { sent: false, error: e.message }; }
}

export function smsUser(userId, text) {
  const u = db.prepare("SELECT phone FROM users WHERE id=?").get(userId);
  if (!u?.phone) return Promise.resolve({ sent: false });
  return sendSms(u.phone, `Digital Moksha Yatra: ${text}`).catch(() => ({ sent: false }));
}
