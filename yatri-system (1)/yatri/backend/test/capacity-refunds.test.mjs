import { spawn } from "node:child_process";
import fs from "node:fs";

let pass = 0, fail = 0;
const ok = (c, name) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + name); };

const DB = "/tmp/cap-refund-test.db"; for (const f of [DB, DB + "-wal", DB + "-shm"]) fs.rmSync(f, { force: true });
const env = { ...process.env, PORT: "4996", DB_FILE: DB, JWT_SECRET: "t", NODE_ENV: "test", CLIENT_ORIGIN: "http://localhost:5173" };
await new Promise((r) => spawn("node", ["--no-warnings", "src/seed.js"], { env, stdio: "ignore" }).on("exit", r));
const srv = spawn("node", ["--no-warnings", "src/server.js"], { env, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1500));

const API = "http://localhost:4996/api";
const call = async (method, path, token, body) => {
  const res = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) }, body: body && JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};
const login = async (id) => (await call("POST", "/auth/login", null, { id, password: "demo123" })).body.token;

try {
  const [pilgrim, manager, admin] = await Promise.all(["pilgrim@demo.com", "manager@demo.com", "admin@demo.com"].map(login));
  const siteId = (await call("GET", "/auth/me", manager)).body.user.siteId;
  const date = new Date(Date.now() + 12 * 864e5).toISOString().slice(0, 10);
  const book = (serviceId, people = 1, d = date) => call("POST", "/bookings", pilgrim, { serviceId, date: d, people, names: "Test Pilgrim", phone: "9800000000" });

  ok((await call("POST", "/services", manager, { siteId, name: "Bad cap", type: "Puja", price: 100, capacity: 0 })).status === 400, "capacity 0 rejected");
  ok((await call("POST", "/services", manager, { siteId, name: "Bad cap", type: "Puja", price: 100, capacity: "abc" })).status === 400, "non-numeric capacity rejected");
  let r = await call("POST", "/services", manager, { siteId, name: "Limited Puja", type: "Puja", price: 500, capacity: 3 });
  ok(r.status === 201 && r.body.capacity === 3, "manager creates a service with capacity 3");
  const svc = r.body.id;
  r = await call("GET", `/services/${svc}/availability?date=${date}`); ok(r.status === 200 && r.body.remaining === 3 && r.body.booked === 0, "availability: 3 places free");
  ok((await call("GET", `/services/${svc}/availability?date=2026-13-45`)).status === 400, "availability rejects an impossible date");
  const b1 = await book(svc, 2); ok(b1.status === 201, "book 2 of 3 places");
  ok((await call("GET", `/services/${svc}/availability?date=${date}`)).body.remaining === 1, "1 place left after booking 2");
  r = await book(svc, 2); ok(r.status === 409 && /Only 1/.test(r.body.error), "booking 2 more is refused (only 1 left)");
  ok((await book(svc, 1)).status === 201, "last place can be booked");
  r = await book(svc, 1); ok(r.status === 409 && /fully booked/.test(r.body.error), "fully booked date is refused");
  ok((await book(svc, 3, new Date(Date.now() + 13 * 864e5).toISOString().slice(0, 10))).status === 201, "capacity is per day: another date is free");
  ok((await call("PATCH", `/bookings/${b1.body.id}/status`, pilgrim, { status: "Cancelled" })).status === 200, "pilgrim cancels the 2-person booking");
  ok((await call("GET", `/services/${svc}/availability?date=${date}`)).body.remaining === 2, "cancelled booking frees its places");
  ok((await call("PATCH", `/services/${svc}`, manager, { capacity: 0 })).status === 400, "editing capacity to 0 rejected");
  r = await call("PATCH", `/services/${svc}`, manager, { capacity: null }); ok(r.status === 200 && r.body.capacity === null, "manager removes the limit");
  ok((await call("GET", `/services/${svc}/availability?date=${date}`)).body.remaining === null, "unlimited service reports remaining = null");
  ok((await book(svc, 10)).status === 201, "unlimited service accepts a big group");

  const svc2 = (await call("POST", "/services", manager, { siteId, name: "Refund test", type: "Puja", price: 1000 })).body.id;
  const unpaid = await book(svc2, 1);
  r = await call("PATCH", `/bookings/${unpaid.body.id}/status`, pilgrim, { status: "Cancelled" });
  ok(r.status === 200 && r.body.refundStatus === "", "cancelling an UNPAID booking creates no refund");

  const paid = await book(svc2, 2);
  ok((await call("POST", `/bookings/${paid.body.id}/payment-confirm`, pilgrim)).status === 200, "(test) mark booking paid");
  r = await call("PATCH", `/bookings/${paid.body.id}/status`, pilgrim, { status: "Cancelled" });
  ok(r.body.refundStatus === "Pending" && r.body.refundAmount === paid.body.amount, "cancelling a PAID booking queues a full refund");
  r = await call("GET", "/admin/refunds", admin); ok(r.status === 200 && r.body.some((x) => x.bookingId === paid.body.id && x.status === "Pending"), "admin sees the pending refund");
  ok((await call("GET", "/admin/stats", admin)).body.pendingRefunds === 1, "admin stats count pending refunds");
  ok((await call("GET", "/admin/refunds", manager)).status === 403, "manager cannot list refunds");
  ok((await call("PATCH", `/admin/refunds/${paid.body.id}`, manager, { reference: "x" })).status === 403, "manager cannot process refunds");
  ok((await call("PATCH", `/admin/refunds/${paid.body.id}`, admin, {})).status === 400, "refund needs a gateway reference");
  ok((await call("PATCH", `/admin/refunds/${paid.body.id}`, admin, { reference: "RF1", amount: paid.body.amount + 1 })).status === 400, "refund cannot exceed what was paid");
  ok((await call("PATCH", `/admin/refunds/${paid.body.id}`, admin, { reference: "RF1", amount: 1000 })).status === 200, "admin marks a partial refund as sent");
  r = await call("GET", `/bookings/${paid.body.id}`, pilgrim); ok(r.body.refundStatus === "Refunded" && r.body.refundAmount === 1000, "pilgrim sees the refund as Refunded");
  ok((await call("PATCH", `/admin/refunds/${paid.body.id}`, admin, { reference: "RF2" })).status === 409, "refund cannot be processed twice");
  ok((await call("GET", "/notifications", pilgrim)).body.some((n) => /refund of NPR 1,000/.test(n.text)), "pilgrim is notified when the refund is sent");
  ok((await call("PATCH", "/admin/refunds/BK-0000", admin, { reference: "x" })).status === 404, "unknown refund -> 404");

  const paid2 = await book(svc2, 1);
  await call("POST", `/bookings/${paid2.body.id}/payment-confirm`, pilgrim);
  r = await call("PATCH", `/bookings/${paid2.body.id}/status`, manager, { status: "Rejected" });
  ok(r.body.refundStatus === "Pending", "temple rejecting a paid booking also queues a refund");
  ok((await call("GET", "/admin/refunds?status=Pending", admin)).body.length === 1, "refund list can be filtered by status");
} catch (e) { fail++; console.log("FAIL test crashed:", e); }
srv.kill();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
