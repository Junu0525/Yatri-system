import crypto from "node:crypto";

const prod = () => process.env.NODE_ENV === "production";

export const paymentConfig = () => ({
  frontend: process.env.FRONTEND_URL || (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",")[0].trim(),
  backend: (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 4000}`).replace(/\/$/, ""),
  esewa: {
    code: process.env.ESEWA_PRODUCT_CODE || (prod() ? "" : "EPAYTEST"),
    secret: process.env.ESEWA_SECRET || (prod() ? "" : "8gBm/:&EnhH.1/q"),
    formUrl: process.env.ESEWA_FORM_URL || (prod() ? "https://epay.esewa.com.np/api/epay/main/v2/form" : "https://rc-epay.esewa.com.np/api/epay/main/v2/form"),
    statusUrl: process.env.ESEWA_STATUS_URL || (prod() ? "https://epay.esewa.com.np/api/epay/transaction/status/" : "https://uat.esewa.com.np/api/epay/transaction/status/"),
  },
  khalti: { secret: process.env.KHALTI_SECRET || "", base: (process.env.KHALTI_URL || (prod() ? "https://khalti.com/api/v2" : "https://dev.khalti.com/api/v2")).replace(/\/$/, "") },
});
const cfg = paymentConfig;

export const paymentSummary = () => {
  const c = cfg();
  return {
    esewa: c.esewa.code && c.esewa.secret ? (c.esewa.statusUrl.includes("uat.") || c.esewa.formUrl.includes("rc-") ? "sandbox" : "live") : "off",
    khalti: c.khalti.secret ? (c.khalti.base.includes("dev.khalti") ? "sandbox" : "live") : "off",
  };
};

export const hmac = (message, secret) => crypto.createHmac("sha256", secret).update(message).digest("base64");
export const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
export const getJson = async (url, opts = {}) => {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(12000) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
};

async function checkEsewa(attempt) {
  const { esewa } = cfg();
  const q = new URLSearchParams({ product_code: esewa.code, total_amount: String(attempt.amount), transaction_uuid: attempt.txn_ref });
  const { ok, body } = await getJson(`${esewa.statusUrl}?${q}`);
  if (!ok) return { state: "PENDING" };
  const total = body.total_amount ?? body.totalAmount;
  const uuid = body.transaction_uuid ?? body.pid;
  const ref = body.ref_id ?? body.refId;
  if (body.status === "COMPLETE" && Number(total) === attempt.amount && (uuid == null || String(uuid) === attempt.txn_ref))
    return { state: "COMPLETE", gatewayRef: ref };
  if (["PENDING", "AMBIGUOUS"].includes(body.status)) return { state: "PENDING" };
  return { state: "FAILED" };
}
async function checkKhalti(attempt) {
  const { khalti } = cfg();
  const { ok, body } = await getJson(`${khalti.base}/epayment/lookup/`, {
    method: "POST", headers: { Authorization: `key ${khalti.secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ pidx: attempt.txn_ref }),
  });
  if (!ok) return { state: "PENDING" };
  if (body.status === "Completed" && Number(body.total_amount) === attempt.amount * 100)
    return { state: "COMPLETE", gatewayRef: body.transaction_id };
  if (["Pending", "Initiated"].includes(body.status)) return { state: "PENDING" };
  return { state: "FAILED" };
}
export const check = (a) => (a.gateway === "esewa" ? checkEsewa(a) : checkKhalti(a));
