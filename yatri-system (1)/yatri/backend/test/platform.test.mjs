import { spawn, spawnSync } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

let pass = 0, fail = 0;
const ok = (c, name) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + name); };
const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DB = "/tmp/platform-test.db", UP = "/tmp/platform-uploads", BK = "/tmp/platform-backups";
for (const f of [DB, DB + "-wal", DB + "-shm"]) rm(f); rm(UP); rm(BK);

const sms = [];
const smsSrv = http.createServer((req, res) => { let b = ""; req.on("data", (d) => (b += d)); req.on("end", () => { sms.push({ auth: req.headers.authorization, ...JSON.parse(b) }); res.end("{}"); }); });
await new Promise((r) => smsSrv.listen(4981, r));

const env = { ...process.env, PORT: "4995", DB_FILE: DB, JWT_SECRET: "t", NODE_ENV: "test", CLIENT_ORIGIN: "http://localhost:5173", UPLOAD_DIR: UP, UPLOAD_MAX_MB: "1", BACKUP_DIR: BK,
  SMS_PROVIDER: "webhook", SMS_WEBHOOK_URL: "http://localhost:4981/sms", SMS_WEBHOOK_TOKEN: "tok123" };
const run = (args, e = {}) => spawnSync("node", ["--no-warnings", ...args], { env: { ...env, ...e }, encoding: "utf8" });
run(["src/seed.js"]);
const srv = spawn("node", ["--no-warnings", "src/server.js"], { env, stdio: "ignore" });
await wait(1500);

const API = "http://localhost:4995/api";
const call = async (method, path, token, body) => {
  const res = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) }, body: body && JSON.stringify(body) });
  const raw = await res.arrayBuffer();
  let json = {}; try { json = JSON.parse(Buffer.from(raw).toString()); } catch {}
  return { status: res.status, body: json, headers: res.headers, raw: Buffer.from(raw) };
};
const up = async (token, bytes, name, purpose) => {
  const f = new FormData(); f.append("file", new Blob([bytes]), name); if (purpose) f.append("purpose", purpose);
  const res = await fetch(API + "/uploads", { method: "POST", headers: token ? { Authorization: "Bearer " + token } : {}, body: f });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};
const login = async (id) => (await call("POST", "/auth/login", null, { id, password: "demo123" })).body.token;
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]);

try {
  const [pilgrim, manager, admin] = await Promise.all(["pilgrim@demo.com", "manager@demo.com", "admin@demo.com"].map(login));

  let r = await call("GET", "/health");
  ok(r.body.ok === true && r.body.features.sms === true && r.body.features.esewa === "sandbox" && r.body.features.khalti === "off", "health reports migrations done and which features are on");
  ok(!JSON.stringify(r.body).includes("tok123"), "health never leaks secrets");

  r = await up(null, PDF, "../../etc/passwd.pdf"); const docId = r.body.id;
  ok(r.status === 201 && r.body.mime === "application/pdf" && !r.body.name.includes("/"), "anyone can upload a PDF document (path stripped from its name)");
  ok((await up(null, Buffer.from("just some text, not a pdf at all"), "fake.pdf")).status === 415, "a text file renamed .pdf is refused (checked by content)");
  ok((await up(null, Buffer.from("<html><script>alert(1)</script></html>"), "x.png")).status === 415, "html renamed .png is refused");
  ok((await up(null, Buffer.concat([PDF, Buffer.alloc(1.2 * 1048576)]), "big.pdf")).status === 413, "file over the size limit -> 413");
  ok((await up(null, PNG, "logo.png", "image")).status === 403, "anonymous cannot upload a site picture");
  ok((await up(pilgrim, PNG, "logo.png", "image")).status === 403, "pilgrim cannot upload a site picture");
  ok((await up(manager, PDF, "doc.pdf", "image")).status === 415, "a PDF is not accepted as a site picture");
  const img = await up(manager, PNG, "temple.png", "image"); ok(img.status === 201 && img.body.mime === "image/png", "manager uploads a PNG site picture");
  r = await call("GET", img.body.url.replace("/api", "")); ok(r.status === 200 && r.headers.get("content-type") === "image/png" && r.headers.get("x-content-type-options") === "nosniff", "site pictures are public and sent with nosniff");
  r = await call("GET", `/uploads/${docId}/file`); ok(r.status === 401, "a private document needs login");
  r = await call("GET", `/uploads/${docId}/file`, manager); ok(r.status === 403, "another user cannot read a private document");
  r = await call("GET", `/uploads/${docId}/file`, admin); ok(r.status === 200 && r.headers.get("content-type") === "application/pdf" && r.raw.subarray(0, 5).toString() === "%PDF-", "admin can read the private document");
  ok((await call("GET", "/uploads/" + "0".repeat(32) + "/file", admin)).status === 404, "unknown file -> 404");
  ok(fs.readdirSync(UP).every((f) => /^[0-9a-f]{32}\.(pdf|png|jpg|webp)$/.test(f)), "files are stored under random names");

  const guideApp = { name: "Pt. Test Guide", place: "Pashupatinath", phone: "9811111111", langs: "Nepali", email: "pt.test@example.com", kind: "Vedic Purohit" };
  r = await call("POST", "/applications/guide", null, { ...guideApp, files: ["f".repeat(32)] }); ok(r.status === 400, "application with an unknown file id is refused");
  r = await call("POST", "/applications/guide", null, { ...guideApp, files: [img.body.id] }); ok(r.status === 400, "a public picture cannot be attached as a document");
  r = await call("POST", "/applications/guide", null, { ...guideApp, files: [1, 2, 3, 4, 5, 6] }); ok(r.status === 400, "more than 5 files refused");
  r = await call("POST", "/applications/guide", null, { ...guideApp, files: [docId] }); ok(r.status === 201, "guide application with an attached document");
  r = await call("GET", "/admin/guide-applications", admin);
  const mine = r.body.find((a) => a.email === "pt.test@example.com");
  ok(mine && mine.files.length === 1 && mine.files[0].id === docId && mine.files[0].url.endsWith("/file") && !("doc_files" in mine), "admin sees the attached file on the application");
  r = await call("POST", "/applications/guide", null, { ...guideApp, email: "pt.two@example.com", files: [docId] }); ok(r.status === 400, "a file cannot be attached to two applications");
  const doc2 = (await up(null, PDF, "reg.pdf")).body.id;
  const mOtp = await call("POST", "/auth/send-otp", null, { email: "mandir@example.com", purpose: "register" });
  const mtok = (await call("POST", "/auth/register", null, { name: "Ram", email: "mandir@example.com", password: "longpassword1", otp: mOtp.body.devCode, role: "manager" })).body.token;
  r = await call("POST", "/applications/site", mtok, { name: "Test Mandir", district: "Kaski", manager: "Ram", reg: "REG-1", phone: "9822222222", agree: true, files: [doc2] });
  ok(r.status === 201 && (await call("GET", "/admin/site-applications", admin)).body.find((a) => a.email === "mandir@example.com")?.files.length === 1, "site application keeps its registration file too");
  r = await call("PUT", "/manager/site-image", manager, { uploadId: img.body.id }); ok(r.status === 200 && r.body.image.endsWith(`/api/uploads/${img.body.id}/file`), "manager sets the site picture from an upload");
  ok((await call("GET", "/sites")).body.find((s) => s.id === r.body.siteId).image.endsWith("/file"), "the public site list shows the new picture");
  ok((await call("PUT", "/manager/site-image", manager, { uploadId: docId })).status === 400, "a document cannot become the site picture");
  const mine2 = (await up(pilgrim, PDF, "mine.pdf")).body.id;
  ok((await call("DELETE", `/uploads/${mine2}`, pilgrim)).status === 200, "uploader removes their own unused file");
  ok((await call("DELETE", `/uploads/${docId}`, admin)).status === 409, "an attached file cannot be deleted");

  const old = (await up(null, PDF, "abandoned.pdf")).body.id;
  const raw = new DatabaseSync(DB); raw.prepare("UPDATE uploads SET created=datetime('now','-3 days') WHERE id=?").run(old); raw.close();
  const cl = run(["-e", "import('./src/uploads.js').then(m=>console.log('removed='+m.cleanupOrphans(24)))"]);
  ok(/removed=1/.test(cl.stdout) && (await call("GET", `/uploads/${old}/file`, admin)).status === 404, "abandoned uploads older than 24h are cleaned up");
  ok((await call("GET", `/uploads/${docId}/file`, admin)).status === 200, "attached documents are not cleaned up");

  const all = (await call("GET", "/admin/users", admin)); const total = all.body.length;
  ok(total >= 8 && all.headers.get("x-total-count") === String(total) && !all.headers.get("x-page"), "no paging params: full list plus X-Total-Count");
  const p1 = await call("GET", "/admin/users?page=1&limit=3", admin), p2 = await call("GET", "/admin/users?page=2&limit=3", admin);
  ok(p1.body.length === 3 && p2.body.length === 3 && p1.body[0].id !== p2.body[0].id && p1.headers.get("x-total-count") === String(total) && p1.headers.get("x-per-page") === "3", "page and limit return slices with the total in a header");
  ok((await call("GET", "/admin/users?limit=99999", admin)).headers.get("x-per-page") === "200", "page size is capped at 200");
  ok((await call("GET", `/admin/users?page=${Math.ceil(total / 3) + 5}&limit=3`, admin)).body.length === 0, "a page past the end is empty, not an error");
  ok(Array.isArray((await call("GET", "/bookings?page=1&limit=2", pilgrim)).body), "booking lists paginate too");

  const me = (await call("GET", "/auth/me", pilgrim)).body.user;
  const siteId = (await call("GET", "/auth/me", manager)).body.user.siteId;
  const date = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
  const svc = (await call("GET", `/sites/${siteId}/services`)).body[0] || (await call("GET", "/services?siteId=" + siteId)).body[0];
  const bk = await call("POST", "/bookings", pilgrim, { serviceId: svc.id, date, people: 1, names: "T", phone: me.phone });
  sms.length = 0;
  ok((await call("PATCH", `/bookings/${bk.body.id}/status`, manager, { status: "Confirmed" })).status === 200, "manager confirms a booking");
  await wait(400);
  ok(sms.length === 1 && sms[0].to === me.phone.replace(/\D/g, "").slice(-10) && /confirmed/.test(sms[0].text) && sms[0].text.includes(bk.body.id) && sms[0].auth === "Bearer tok123", "pilgrim gets an SMS (to the normalised number, with the webhook token)");
  await call("POST", `/bookings/${bk.body.id}/payment-confirm`, pilgrim);
  sms.length = 0;
  await call("PATCH", `/bookings/${bk.body.id}/status`, pilgrim, { status: "Cancelled" });
  ok((await call("PATCH", `/admin/refunds/${bk.body.id}`, admin, { reference: "RF-9" })).status === 200, "admin records the refund");
  await wait(400);
  ok(sms.some((m) => /refund of NPR/.test(m.text)), "pilgrim is texted when the refund is sent");

  sms.length = 0;
  r = await call("POST", "/auth/send-otp", null, { email: "pilgrim@demo.com", purpose: "reset", channel: "sms" });
  await wait(300);
  ok(r.status === 200 && sms.length === 1 && sms[0].text.includes(r.body.devCode), "password reset code can come by SMS");
  sms.length = 0;
  r = await call("POST", "/auth/send-otp", null, { email: "nobody@nowhere.com", purpose: "reset", channel: "sms" }); await wait(300);
  ok(r.status === 200 && sms.length === 0, "same reply and no SMS for an unknown account (no account probing)");
  r = await call("POST", "/auth/send-otp", null, { email: "newperson@x.com", purpose: "register" }); const code = r.body.devCode;
  r = await call("POST", "/auth/register", null, { name: "New Person", email: "newperson@x.com", password: "longpassword1", phone: "+977 98-12345678", otp: code });
  const np = r.body.token; sms.length = 0;
  const bk2 = await call("POST", "/bookings", np, { serviceId: svc.id, date, people: 1, names: "N", phone: "9812345678" });
  await call("PATCH", `/bookings/${bk2.body.id}/status`, manager, { status: "Confirmed" }); await wait(400);
  ok(sms.length === 1 && sms[0].to === "9812345678", "phone written as +977 98-12345678 is normalised before sending");
  r = await call("POST", "/auth/send-otp", null, { email: "intl@x.com", purpose: "register" });
  const np2 = (await call("POST", "/auth/register", null, { name: "Intl", email: "intl@x.com", password: "longpassword1", phone: "+14155550123", otp: r.body.devCode })).body.token; sms.length = 0;
  const bk3 = await call("POST", "/bookings", np2, { serviceId: svc.id, date, people: 1, names: "I", phone: "+14155550123" });
  await call("PATCH", `/bookings/${bk3.body.id}/status`, manager, { status: "Confirmed" }); await wait(400);
  ok(bk3.status === 201 && sms.length === 0, "foreign numbers are not texted unless SMS_ALLOW_INTL=1");
  smsSrv.close();
  const down = await call("PATCH", `/bookings/${(await call("POST", "/bookings", pilgrim, { serviceId: svc.id, date, people: 1, names: "T", phone: me.phone })).body.id}/status`, manager, { status: "Confirmed" });
  ok(down.status === 200, "a dead SMS gateway never breaks a booking");

  const usersList = (await call("GET", "/admin/users", admin)).body, tgt = usersList.find((u) => u.email === "pilgrim@demo.com"), adm = usersList.find((u) => u.email === "admin@demo.com");
  ok((await call("PATCH", `/admin/users/${tgt.id}/role`, admin, { role: "manager" })).status === 400, "manager role without a temple -> 400 (not a server error)");
  ok((await call("PATCH", `/admin/users/${tgt.id}/role`, admin, { role: "manager", siteId: 42 })).status === 400, "manager role with a bad temple id -> 400");
  ok((await call("PATCH", `/admin/users/${tgt.id}/role`, admin, { role: "boss" })).status === 400, "unknown role -> 400");
  ok((await call("PATCH", `/admin/users/${adm.id}/role`, admin, { role: "pilgrim" })).status === 400, "admin cannot demote themselves");
  const gid = (await call("GET", "/auth/me", await login("guide@demo.com"))).body.user.id, gtok = await login("guide@demo.com");
  await call("POST", `/guides/${gid}/messages`, null, { name: "Asha", email: "asha@example.com", message: "Hello" });
  const msg = (await call("GET", "/guides/me/messages", gtok)).body.find((x) => x.email === "asha@example.com");
  ok(msg?.status === "New" && (await call("PATCH", `/guides/me/messages/${msg.id}`, gtok, { status: "Replied" })).status === 200, "guide inbox: message arrives as New and can be marked Replied");
  ok((await call("PATCH", `/guides/me/messages/${msg.id}`, gtok, { status: "Weird" })).status === 400 && (await call("GET", "/guides/me/messages", pilgrim)).status === 403, "guide inbox rejects bad statuses and non-guides");

  r = run(["src/migrate.js"]); ok(/applied\s+v5/.test(r.stdout) && !/PENDING/.test(r.stdout), "npm run migrate lists every migration as applied");
  rm(BK); const b1 = run(["src/backup.js"], { BACKUP_KEEP: "2" }); await wait(20); run(["src/backup.js"], { BACKUP_KEEP: "2" }); await wait(20); run(["src/backup.js"], { BACKUP_KEEP: "2" });
  const files = fs.readdirSync(BK).filter((f) => f.startsWith("moksha-"));
  ok(b1.status === 0 && files.length === 2, "backups keep only the newest BACKUP_KEEP copies");
  const copy = new DatabaseSync(`${BK}/${files[0]}`); ok(copy.prepare("SELECT COUNT(*) c FROM users").get().c >= 8 && copy.prepare("PRAGMA integrity_check").get().integrity_check === "ok", "a backup opens as a healthy database with the data in it"); copy.close();

  const OLD = "/tmp/platform-old.db"; for (const f of [OLD, OLD + "-wal", OLD + "-shm"]) rm(f); rm(BK);
  run(["src/seed.js"], { DB_FILE: OLD });
  const od = new DatabaseSync(OLD);
  od.exec("DROP TABLE uploads; ALTER TABLE guide_applications DROP COLUMN doc_files; ALTER TABLE site_applications DROP COLUMN doc_files; DELETE FROM schema_migrations WHERE version>=5;"); od.close();
  r = run(["src/migrate.js"], { DB_FILE: OLD });
  ok(/migration 5/.test(r.stdout) && fs.readdirSync(BK).some((f) => f.startsWith("pre-migrate-")), "an out-of-date database is backed up, then migrated");
  const od2 = new DatabaseSync(OLD); ok(od2.prepare("SELECT COUNT(*) c FROM users").get().c >= 8 && od2.prepare("PRAGMA table_info(guide_applications)").all().some((c) => c.name === "doc_files"), "migration keeps existing data and adds the new column"); od2.close();

  const PROD = "/tmp/platform-prod.db"; for (const f of [PROD, PROD + "-wal", PROD + "-shm"]) rm(f);
  ok(run(["src/seed.js", "--production"], { DB_FILE: PROD, ADMIN_EMAIL: "owner@temple.org", ADMIN_PASSWORD: "short" }).status === 1, "seed:prod refuses a weak admin password");
  r = run(["src/seed.js", "--production"], { DB_FILE: PROD, ADMIN_EMAIL: "owner@temple.org", ADMIN_PASSWORD: "a-long-secret-1" });
  const pd = new DatabaseSync(PROD); const q = (s) => pd.prepare(s).get().c;
  ok(r.status === 0 && q("SELECT COUNT(*) c FROM users") === 1 && q("SELECT COUNT(*) c FROM sites") === 8 && q("SELECT COUNT(*) c FROM bookings") === 0 && q("SELECT COUNT(*) c FROM discussions") === 0 && q("SELECT COUNT(*) c FROM guide_profiles") === 0, "seed:prod gives 8 shrines and one admin, with no demo bookings, guides or discussions"); pd.close();
  ok(run(["src/seed.js", "--production"], { DB_FILE: PROD, ADMIN_EMAIL: "o2@temple.org", ADMIN_PASSWORD: "a-long-secret-1" }).status === 1, "seed:prod refuses a database that already has users");
  ok((await call("POST", "/auth/login", null, { id: "owner@temple.org", password: "a-long-secret-1" })).status === 401, "(control) the test server does not know the prod admin");

  const DEMO = "/tmp/platform-demo.db"; for (const f of [DEMO, DEMO + "-wal", DEMO + "-shm"]) rm(f);
  run(["src/seed.js"], { DB_FILE: DEMO });
  const dd = new DatabaseSync(DEMO);
  dd.exec("INSERT INTO users (name,email,password_hash,role) VALUES ('Real','real@gmail.com','x','pilgrim')");
  dd.exec("INSERT INTO reviews (user_id,site_id,rating,text,date) SELECT id,'pashupatinath',5,'real review','2026-11-01' FROM users WHERE email='real@gmail.com'"); dd.close();
  const dry = run(["src/purge-demo.js"], { DB_FILE: DEMO });
  const dc = new DatabaseSync(DEMO); ok(/DRY RUN/.test(dry.stdout) && dc.prepare("SELECT COUNT(*) c FROM users").get().c === 14, "purge-demo without --yes changes nothing"); dc.close();
  run(["src/purge-demo.js", "--yes"], { DB_FILE: DEMO });
  const de = new DatabaseSync(DEMO); const qd = (s) => de.prepare(s).get().c;
  ok(qd("SELECT COUNT(*) c FROM users") === 1 && qd("SELECT COUNT(*) c FROM reviews WHERE text='real review'") === 1 && qd("SELECT COUNT(*) c FROM bookings") === 0 && qd("SELECT COUNT(*) c FROM sites") === 8 && de.prepare("PRAGMA foreign_key_check").all().length === 0, "purge-demo removes demo users and their data, keeps real users, reviews and the shrine catalogue");
  de.close();

  const goodEnv = { NODE_ENV: "production", DB_FILE: PROD, JWT_SECRET: "x".repeat(10) + "Qk8s7dLz0pW3vN6aB9cE2fH5jM1rT4yU", CLIENT_ORIGIN: "https://yatra.example.org", FRONTEND_URL: "https://yatra.example.org", BACKEND_URL: "https://api.example.org", TRUST_PROXY: "1",
    SMTP_HOST: "smtp.example.org", MAIL_FROM: "Yatra <hello@example.org>", ESEWA_PRODUCT_CODE: "LIVEMERCH", ESEWA_SECRET: "livesecret", KHALTI_SECRET: "live_secret_key_abc", SMS_PROVIDER: "webhook", SMS_WEBHOOK_URL: "http://x", BACKUP_DIR: BK };
  r = run(["src/check-config.js"], goodEnv); ok(r.status === 0 && /eSewa mode: live/.test(r.stdout) && /Khalti mode: live/.test(r.stdout), "go-live check passes on a clean production setup (gateways seen as live)");
  r = run(["src/check-config.js"], { ...goodEnv, DB_FILE: DEMO }); ok(!/public password demo123/.test(r.stdout) && !/demo account \S+@demo/.test(r.stdout), "go-live check no longer complains once demo accounts are purged");
  const risky = "/tmp/platform-risky.db"; for (const f of [risky, risky + "-wal", risky + "-shm"]) rm(f); run(["src/seed.js"], { DB_FILE: risky });
  r = run(["src/check-config.js"], { ...goodEnv, DB_FILE: risky }); ok(r.status === 1 && /public password demo123/.test(r.stdout), "go-live check FAILS while demo accounts with the public password exist");
  r = run(["src/check-config.js"], { ...goodEnv, JWT_SECRET: "change-me-to-a-long-random-string" }); ok(r.status === 1 && /JWT_SECRET/.test(r.stdout), "go-live check fails on a placeholder JWT secret");
  r = run(["src/check-config.js"], { ...goodEnv, ESEWA_PRODUCT_CODE: "", ESEWA_SECRET: "", KHALTI_SECRET: "", SMTP_HOST: "" }); ok(r.status === 1 && /SMTP is not set/.test(r.stdout), "go-live check fails when email is not configured");
} catch (e) { fail++; console.log("FAIL test crashed:", e); }
srv.kill(); smsSrv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
