import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { SMTPServer } from "smtp-server";

let pass = 0, fail = 0;
const ok = (c, name) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + name); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rm = (f) => { for (const x of [f, f + "-wal", f + "-shm"]) fs.rmSync(x, { force: true }); };

const inbox = [];
const smtp = new SMTPServer({ authOptional: true, disabledCommands: ["STARTTLS"], onData(stream, session, cb) {
  let raw = ""; stream.on("data", (d) => (raw += d)); stream.on("end", () => { inbox.push({ to: session.envelope.rcptTo.map((r) => r.address), raw }); cb(); });
} });
await new Promise((r) => smtp.listen(2525, "127.0.0.1", r));
const flat = (m) => m.raw.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const lastMail = (to) => [...inbox].reverse().find((m) => m.to.includes(to));

const servers = [];
async function boot(port, extra) {
  const db = `/tmp/email-test-${port}.db`; rm(db);
  const env = { ...process.env, PORT: String(port), DB_FILE: db, JWT_SECRET: "t", BACKUP_EVERY_HOURS: "0", NODE_ENV: "development", CLIENT_ORIGIN: "http://localhost:5173",
    SMTP_HOST: "", SMTP_PORT: "", SMTP_USER: "", MAIL_FROM: "", ...extra };
  spawnSync("node", ["--no-warnings", "src/seed.js"], { env, stdio: "ignore" });
  servers.push(spawn("node", ["--no-warnings", "src/server.js"], { env, stdio: "ignore" }));
  await wait(1500);
  const call = async (method, path, token, body) => {
    const res = await fetch(`http://localhost:${port}/api${path}`, { method, headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) }, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  };
  return call;
}
const SMTP_OK = { SMTP_HOST: "127.0.0.1", SMTP_PORT: "2525", SMTP_SECURE: "false", MAIL_FROM: "Digital Moksha Yatra <hello@yatra.test>", FRONTEND_URL: "https://yatra.example.org" };

try {
  const a = await boot(4991, SMTP_OK);
  let r = await a("POST", "/auth/send-otp", null, { email: "sudikshya@example.com", purpose: "register" });
  ok(r.status === 200 && r.body.ok === true && !("devCode" in r.body), "with SMTP set, the sign-up code is NOT returned to the browser");
  await wait(300);
  const m1 = lastMail("sudikshya@example.com");
  ok(!!m1 && /Subject: Your Digital Moksha Yatra verification code/.test(m1.raw) && /From: .*hello@yatra\.test/.test(m1.raw), "sign-up email arrives with the right subject and sender");
  const code = (flat(m1).match(/code is (\d{6})/) || [])[1];
  ok(!!code && flat(m1).includes("<html") && flat(m1).includes(`letter-spacing:10px;color:#5f0a14">${code}<`), "email has a plain-text part and a styled HTML part showing the same code");
  r = await a("POST", "/auth/register", null, { name: "Sudikshya", email: "sudikshya@example.com", phone: "9801234567", password: "longpassword1", otp: code });
  ok(r.status === 201, "the emailed code creates the account");
  ok((await a("POST", "/auth/register", null, { name: "X", email: "sudikshya@example.com", password: "longpassword1", otp: code })).status === 409, "the code cannot be used twice");

  inbox.length = 0;
  r = await a("POST", "/auth/send-otp", null, { email: "sudikshya@example.com", purpose: "reset" });
  await wait(300);
  const m2 = lastMail("sudikshya@example.com"); const rcode = (flat(m2 || { raw: "" }).match(/code is (\d{6})/) || [])[1];
  ok(r.status === 200 && !("devCode" in r.body) && /Reset your Digital Moksha Yatra password/.test(m2?.raw || "") && rcode, "password-reset code is emailed too");
  ok((await a("POST", "/auth/reset-password", null, { email: "sudikshya@example.com", otp: rcode, password: "newpassword99" })).status === 200 && (await a("POST", "/auth/login", null, { id: "sudikshya@example.com", password: "newpassword99" })).status === 200, "reset code from the email really resets the password");
  inbox.length = 0;
  r = await a("POST", "/auth/send-otp", null, { email: "nobody@example.com", purpose: "reset" }); await wait(300);
  ok(r.status === 200 && inbox.length === 0, "reset for an unknown address: same reply, no email sent");

  const admin = (await a("POST", "/auth/login", null, { id: "admin@demo.com", password: "demo123" })).body.token;
  await a("POST", "/applications/guide", null, { name: "Pt. <script>alert(1)</script> Sharma", place: "Boudha", phone: "9811111111", langs: "Nepali", email: "newguide@example.com", kind: "Vedic Purohit" });
  const app = (await a("GET", "/admin/guide-applications", admin)).body.find((x) => x.email === "newguide@example.com");
  inbox.length = 0;
  r = await a("PATCH", `/admin/guide-applications/${app.id}`, admin, { status: "Approved" }); await wait(300);
  const m3 = lastMail("newguide@example.com"); const t3 = m3 ? flat(m3) : "";
  ok(r.status === 200 && /Your guide profile is approved/.test(m3?.raw || "") && t3.includes("https://yatra.example.org/forgot-password"), "approved guide gets an email with a link to set their password");
  const htmlPart = t3.slice(t3.indexOf("<!doctype html>"));
  ok(htmlPart.length > 100 && !/<script/i.test(htmlPart) && htmlPart.includes("&lt;script&gt;"), "a name typed with <script> is escaped in the HTML part of the email");
  const { emailLayout } = await import("../src/mail-template.js");
  const html = emailLayout({ heading: "<b>Hi</b>", paragraphs: ['"quoted" & <img src=x onerror=alert(1)>'], code: "<1>", button: { label: "Go", url: 'https://x.test/?a="b"' } });
  ok(!/<b>Hi|<img|<1>/.test(html) && html.includes("&lt;b&gt;Hi") && html.includes("&lt;img") && html.includes("&amp;") && html.includes("&quot;b&quot;"), "the email template escapes every value it is given");
  inbox.length = 0; await a("POST", "/auth/send-otp", null, { email: "mandir@example.com", purpose: "register" }); await wait(300);
  const mcode = (flat(lastMail("mandir@example.com") || { raw: "" }).match(/code is (\d{6})/) || [])[1];
  const mtok = (await a("POST", "/auth/register", null, { name: "Ram", email: "mandir@example.com", password: "longpassword1", otp: mcode, role: "manager" })).body.token;
  await a("POST", "/applications/site", mtok, { name: "Test Mandir", district: "Kaski", manager: "Ram", reg: "REG-1", phone: "9822222222", agree: true });
  const sapp = (await a("GET", "/admin/site-applications", admin)).body.find((x) => x.email === "mandir@example.com");
  inbox.length = 0; await a("PATCH", `/admin/site-applications/${sapp.id}`, admin, { status: "Approved" }); await wait(300);
  ok(flat(lastMail("mandir@example.com") || { raw: "" }).includes("https://yatra.example.org/login"), "approved temple manager (already has an account) gets a log-in link");

  const b = await boot(4992, { ...SMTP_OK, SMTP_PORT: "2599" });
  r = await b("POST", "/auth/send-otp", null, { email: "someone@example.com", purpose: "register" });
  ok(r.status === 502 && /could not send/i.test(r.body.error) && !("devCode" in r.body), "sign-up with a broken mail server: clear error, no code on screen");
  r = await b("POST", "/auth/send-otp", null, { email: "pilgrim@demo.com", purpose: "reset" });
  ok(r.status === 200 && !("devCode" in r.body), "reset with a broken mail server: generic reply, no code on screen (no account probing)");

  const c = await boot(4993, { NODE_ENV: "production" });
  r = await c("POST", "/auth/send-otp", null, { email: "someone@example.com", purpose: "register" });
  ok(r.status === 503 && /not set up/i.test(r.body.error) && !("devCode" in r.body), "production without SMTP: sign-up says email is not set up (no fake 'sent')");
  ok((await c("POST", "/auth/send-otp", null, { email: "pilgrim@demo.com", purpose: "reset" })).status === 503 && (await c("POST", "/auth/send-otp", null, { email: "ghost@x.com", purpose: "reset" })).status === 503, "production without SMTP: reset answers the same for every address");

  const d = await boot(4994, {});
  r = await d("POST", "/auth/send-otp", null, { email: "dev@example.com", purpose: "register" });
  ok(r.status === 200 && /^\d{6}$/.test(r.body.devCode), "development without SMTP: code is shown on screen (local testing only)");
} catch (e) { fail++; console.log("FAIL test crashed:", e); }
servers.forEach((s) => s.kill()); smtp.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
