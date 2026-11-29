import http from "node:http";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import fs from "node:fs";

const SECRET = "8gBm/:&EnhH.1/q";
const hmac = (m) => crypto.createHmac("sha256", SECRET).update(m).digest("base64");
let pass = 0, fail = 0;
const ok = (c, name) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + name); };

const esewaState = {}; const khaltiState = {};
let pidxN = 0;
const mock = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x"); let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    res.setHeader("Content-Type", "application/json");
    if (u.pathname === "/esewa/status") {
      const s = esewaState[u.searchParams.get("transaction_uuid")];
      if (s?.legacy) return res.end(JSON.stringify({ pid: u.searchParams.get("transaction_uuid"), scd: "EPAYTEST", totalAmount: s.total_amount, status: s.status, refId: s.ref_id }));
      return res.end(JSON.stringify(s ? { ...s, transaction_uuid: u.searchParams.get("transaction_uuid"), product_code: "EPAYTEST" } : { status: "NOT_FOUND" }));
    }
    if (u.pathname === "/khalti/epayment/initiate/") {
      if (req.headers.authorization !== "key test_secret") { res.statusCode = 401; return res.end("{}"); }
      const pidx = "PIDX" + ++pidxN; khaltiState[pidx] = { status: "Initiated" };
      return res.end(JSON.stringify({ pidx, payment_url: "https://test-pay.khalti.com/?pidx=" + pidx }));
    }
    if (u.pathname === "/khalti/epayment/lookup/") return res.end(JSON.stringify(khaltiState[JSON.parse(body).pidx] || { status: "Expired" }));
    res.statusCode = 404; res.end("{}");
  });
});
await new Promise((r) => mock.listen(4999, r));

const DB = "/tmp/pay-test.db"; fs.rmSync(DB, { force: true });
const env = { ...process.env, PORT: "4998", DB_FILE: DB, JWT_SECRET: "t", NODE_ENV: "development", BACKUP_EVERY_HOURS: "0", FRONTEND_URL: "http://fe.test", BACKEND_URL: "http://localhost:4998",
  ESEWA_STATUS_URL: "http://localhost:4999/esewa/status", KHALTI_URL: "http://localhost:4999/khalti", KHALTI_SECRET: "test_secret", ESEWA_SECRET: "", ESEWA_PRODUCT_CODE: "" };
await new Promise((r) => spawn("node", ["--no-warnings", "src/seed.js"], { env, stdio: "ignore" }).on("exit", r));
const srv = spawn("node", ["--no-warnings", "src/server.js"], { env, stdio: "inherit" });
await new Promise((r) => setTimeout(r, 1500));

const API = "http://localhost:4998/api";
const call = async (method, path, token, body) => {
  const res = await fetch(API + path, { method, redirect: "manual", headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) }, body: body && JSON.stringify(body) });
  const text = await res.text(); let json; try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, loc: res.headers.get("location") };
};
const login = async (id) => (await call("POST", "/auth/login", null, { id, password: "demo123" })).json.token;
const P = await login("pilgrim@demo.com"), M = await login("manager@demo.com"), A = await login("admin@demo.com");
const mkBooking = async (serviceId = "S2") => (await call("POST", "/bookings", P, { serviceId, date: "2027-03-01", people: 1, names: "Test", phone: "9800000001" })).json;
const status = async (id) => (await call("GET", "/bookings/" + id, P)).json.paymentStatus;
const eCb = (obj) => "/payments/esewa/callback?data=" + Buffer.from(typeof obj === "string" ? obj : JSON.stringify(obj)).toString("base64");
const signedCb = (b, txn, total, extra = {}) => {
  const f = { transaction_code: "000AWEO", status: "COMPLETE", total_amount: total, transaction_uuid: txn, product_code: "EPAYTEST", signed_field_names: "transaction_code,status,total_amount,transaction_uuid,product_code,signed_field_names", ...extra };
  const msg = f.signed_field_names.split(",").map((n) => `${n}=${f[n]}`).join(",");
  return { ...f, signature: hmac(msg) };
};

try {
  let b = await mkBooking();
  ok(b.amount === 525, "server priced booking at 525");
  let r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "esewa", amount: 1 });
  ok(r.status === 200 && r.json.fields.total_amount === "525", "eSewa initiate uses DB amount (ignores client amount=1)");
  const f = r.json.fields;
  ok(f.signature === hmac(`total_amount=525,transaction_uuid=${f.transaction_uuid},product_code=EPAYTEST`), "eSewa form signature correct");
  ok(f.success_url.endsWith("/api/payments/esewa/callback"), "eSewa success_url points at backend");
  const txn = f.transaction_uuid;

  r = await call("GET", "/payments/esewa/callback?data=garbage");
  ok(r.status === 303 && r.loc.includes("/payment/failed"), "garbage callback -> failed page");
  r = await call("GET", eCb({ ...signedCb(b, txn, "525.0"), signature: "AAAA" }));
  ok(r.loc.includes("/payment/failed") && (await status(b.id)) === "Unpaid", "forged signature rejected, booking stays Unpaid");
  r = await call("GET", eCb(signedCb(b, txn, "525.0")));
  ok(r.loc.includes("/payment/failed") && (await status(b.id)) === "Unpaid", "valid signature but eSewa status API says NOT_FOUND -> still Unpaid");
  esewaState[txn] = { status: "PENDING", total_amount: 525 };
  r = await call("GET", eCb(signedCb(b, txn, "525.0")));
  ok((await status(b.id)) === "Unpaid", "eSewa PENDING -> still Unpaid");
  esewaState[txn] = { status: "COMPLETE", total_amount: 100, ref_id: "R1" };
  r = await call("GET", eCb(signedCb(b, txn, "525.0")));
  ok((await status(b.id)) === "Unpaid", "eSewa says COMPLETE but amount 100 != 525 -> rejected");
  esewaState[txn] = { status: "COMPLETE", total_amount: 525.0, ref_id: "0001TS9" };
  r = await call("GET", eCb(signedCb(b, txn, "525.0")));
  ok(r.loc === `http://fe.test/payment/success?booking=${b.id}` && (await status(b.id)) === "Paid", "genuine eSewa payment -> Paid + success redirect (total_amount '525.0' as string handled)");
  r = await call("GET", eCb(signedCb(b, txn, "525.0")));
  ok(r.loc.includes("/payment/success"), "replayed callback is idempotent");
  const notes = (await call("GET", "/notifications", P)).json.filter((n) => n.text.includes(`Payment of NPR 525`) && n.text.includes(b.id));
  ok(notes.length === 1, "only ONE paid notification after replay");
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "esewa" });
  ok(r.status === 409, "cannot pay an already-paid booking twice");

  b = await mkBooking();
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "esewa" });
  const txn2 = r.json.fields.transaction_uuid;
  esewaState[txn2] = { legacy: true, status: "COMPLETE", total_amount: 525.0, ref_id: "0DAINTL" };
  await call("GET", eCb(signedCb(b, txn2, "525.0")));
  ok((await status(b.id)) === "Paid", "legacy eSewa status shape (pid/totalAmount/refId) also accepted");

  b = await mkBooking();
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "khalti" });
  ok(r.status === 200 && r.json.url.includes("pidx=PIDX"), "Khalti initiate returns payment_url");
  const pidx = new URL(r.json.url).searchParams.get("pidx");
  r = await call("GET", "/payments/khalti/callback?pidx=FAKE&status=Completed");
  ok(r.loc.includes("/payment/failed"), "Khalti callback with unknown pidx -> failed");
  r = await call("GET", `/payments/khalti/callback?pidx=${pidx}&status=Completed&total_amount=52500`);
  ok((await status(b.id)) === "Unpaid", "Khalti URL says Completed but lookup says Initiated -> Unpaid (unsigned URL not trusted)");
  khaltiState[pidx] = { status: "Completed", total_amount: 1000, transaction_id: "T1" };
  await call("GET", `/payments/khalti/callback?pidx=${pidx}`);
  ok((await status(b.id)) === "Unpaid", "Khalti Completed but wrong amount (paisa) -> Unpaid");
  khaltiState[pidx] = { status: "Completed", total_amount: 52500, transaction_id: "T1" };
  r = await call("GET", `/payments/khalti/callback?pidx=${pidx}`);
  ok(r.loc.includes("/payment/success") && (await status(b.id)) === "Paid", "genuine Khalti payment (52500 paisa) -> Paid");

  b = await mkBooking();
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "khalti" });
  const p2 = new URL(r.json.url).searchParams.get("pidx");
  khaltiState[p2] = { status: "Completed", total_amount: 52500, transaction_id: "T2" };
  r = await call("POST", `/payments/bookings/${b.id}/verify`, P);
  ok(r.json.paymentStatus === "Paid", "reconcile endpoint finds the payment after a lost redirect");

  b = await mkBooking();
  r = await call("POST", "/payments/initiate", M, { bookingId: b.id, gateway: "esewa" });
  ok(r.status === 403, "manager cannot start a pilgrim payment");
  r = await call("POST", "/payments/initiate", null, { bookingId: b.id, gateway: "esewa" });
  ok(r.status === 401, "anonymous cannot start a payment");
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "card" });
  ok(r.status === 400, "card method gives a clear error");
  r = await call("POST", "/payments/initiate", P, { bookingId: "BK-1004", gateway: "esewa" });
  ok(r.status === 404, "cannot pay someone else's booking");
  await call("PATCH", `/bookings/${b.id}/status`, P, { status: "Cancelled" });
  r = await call("POST", "/payments/initiate", P, { bookingId: b.id, gateway: "esewa" });
  ok(r.status === 409, "cancelled booking cannot be paid");
  r = await call("GET", "/payments", P); ok(r.status === 403, "pilgrim cannot list all payments");
  r = await call("GET", "/payments", A); ok(r.status === 200 && r.json.length >= 3, "admin can list payment attempts");
} finally {
  srv.kill(); mock.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
