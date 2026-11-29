import "dotenv/config";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { db, migrationStatus } from "./db.js";
import { paymentConfig, paymentSummary } from "./services/gateways.js";
import { sendMail } from "./mailer.js";
import { sendSms, smsConfigured } from "./sms.js";

const args = process.argv.slice(2), has = (f) => args.includes(f), val = (f) => args[args.indexOf(f) + 1];
const online = has("--online"), prod = process.env.NODE_ENV === "production";
let fails = 0, warns = 0;
const out = (level, msg) => { if (level === "FAIL") fails++; if (level === "WARN") warns++; console.log(`${{ OK: "  OK  ", WARN: " WARN ", FAIL: " FAIL " }[level]} ${msg}`); };
const need = (cond, ok, bad, level = "FAIL") => out(cond ? "OK" : level, cond ? ok : bad);
const local = (u) => /localhost|127\.0\.0\.1/.test(u || "");
const head = (t) => console.log(`\n${t}`);
const probe = async (url, opts) => { try { const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(10000) }); return { status: r.status, body: await r.text() }; } catch (e) { return { error: e.cause?.code || e.message }; } };

head(`Environment (${process.env.NODE_ENV || "NODE_ENV not set"})`);
need(prod, "NODE_ENV=production", "NODE_ENV is not 'production' (fine for testing, required for launch)", "WARN");
const sec = process.env.JWT_SECRET || "";
need(sec.length >= 32 && !/change-me|dev-only|secret$/i.test(sec), "JWT_SECRET is long and not a placeholder", "JWT_SECRET must be at least 32 random characters (run: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\")");
for (const k of ["CLIENT_ORIGIN", "FRONTEND_URL", "BACKEND_URL"]) { const v = process.env[k]; need(prod ? v && !local(v) && v.startsWith("https://") : true, `${k} ok`, `${k}=${v || "(empty)"} must be your public https:// address`, prod ? "FAIL" : "WARN"); }
need(!prod || !!process.env.TRUST_PROXY, "TRUST_PROXY set", "TRUST_PROXY is empty: behind nginx/Render/Railway set it to 1 so rate limits see real visitor IPs", "WARN");

head("Database");
const mig = migrationStatus(); need(mig.every((m) => m.appliedAt), `all ${mig.length} migrations applied`, "migrations pending: run npm run migrate");
const demo = db.prepare("SELECT email, password_hash FROM users WHERE email LIKE '%@demo.com'").all();
if (!demo.length) out("OK", "no demo accounts");
for (const u of demo) out(bcrypt.compareSync("demo123", u.password_hash) ? "FAIL" : "WARN", `demo account ${u.email} exists${bcrypt.compareSync("demo123", u.password_hash) ? " with the public password demo123. Anyone can log in" : ""}: run npm run purge-demo`);
need(db.prepare("SELECT COUNT(*) c FROM users WHERE role='admin' AND email NOT LIKE '%@demo.com'").get().c > 0, "a real admin account exists", "no real admin account: run npm run seed:prod (empty database) or create one before purging demo data", "WARN");
const bdir = process.env.BACKUP_DIR || "backups", backups = fs.existsSync(bdir) ? fs.readdirSync(bdir).filter((f) => f.startsWith("moksha-")).sort() : [];
need(process.env.BACKUP_EVERY_HOURS !== "0", `automatic backups every ${process.env.BACKUP_EVERY_HOURS || 24} h into ${bdir}/`, "automatic backups are turned off (BACKUP_EVERY_HOURS=0)", "WARN");
out(backups.length ? "OK" : "WARN", backups.length ? `${backups.length} backup(s), newest ${backups.at(-1)}` : "no backup yet: run npm run backup. Also copy backups OFF this server");
try { fs.mkdirSync(process.env.UPLOAD_DIR || "uploads", { recursive: true }); fs.accessSync(process.env.UPLOAD_DIR || "uploads", fs.constants.W_OK); out("OK", `uploads folder is writable (${process.env.UPLOAD_DIR || "uploads"}/)`); } catch { out("FAIL", "uploads folder is not writable"); }

head("Payments");
const c = paymentConfig(), sum = paymentSummary();
if (sum.esewa === "off") out(prod ? "WARN" : "OK", "eSewa is off (needs ESEWA_PRODUCT_CODE + ESEWA_SECRET in production)");
else {
  out(sum.esewa === "live" ? "OK" : prod ? "FAIL" : "WARN", `eSewa mode: ${sum.esewa}`);
  need(!prod || (c.esewa.code !== "EPAYTEST" && !/8gBm/.test(c.esewa.secret)), "eSewa uses your own merchant code/secret", "eSewa is using the PUBLIC SANDBOX credentials in production");
}
if (sum.khalti === "off") out(prod ? "WARN" : "OK", "Khalti is off (needs KHALTI_SECRET)");
else out(sum.khalti === "live" ? "OK" : prod ? "FAIL" : "WARN", `Khalti mode: ${sum.khalti}`);
if (online) {
  if (sum.esewa !== "off") { const r = await probe(`${c.esewa.statusUrl}?product_code=${encodeURIComponent(c.esewa.code)}&total_amount=100&transaction_uuid=check-config`); out(r.error ? "FAIL" : "OK", r.error ? `eSewa status API unreachable (${r.error})` : `eSewa status API reachable (HTTP ${r.status})`); }
  if (sum.khalti !== "off") { const r = await probe(`${c.khalti.base}/epayment/lookup/`, { method: "POST", headers: { Authorization: `Key ${c.khalti.secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ pidx: "check-config" }) }); out(r.error ? "FAIL" : r.status === 401 ? "FAIL" : "OK", r.error ? `Khalti unreachable (${r.error})` : r.status === 401 ? "Khalti rejected the secret key (HTTP 401): check KHALTI_SECRET matches the mode" : `Khalti reachable and the key was accepted (HTTP ${r.status})`); }
} else console.log("      (add --online to contact the gateways)");
out("WARN", "Real money has to be proven once: make a small sandbox payment on each gateway, then a real one of NPR 10 after going live, and refund it");
out("WARN", "Card payments are not built in. Pilgrims pay through eSewa or Khalti. Ask each gateway whether cards are enabled on your merchant account");

head("Messages");
need(!!process.env.SMTP_HOST, `email via ${process.env.SMTP_HOST || ""}`, "SMTP is not set: sign-up and password-reset codes only print in the server log, so nobody can register", prod ? "FAIL" : "WARN");
need(!!process.env.MAIL_FROM && !/yourdomain|localhost/.test(process.env.MAIL_FROM), "MAIL_FROM set", "MAIL_FROM is empty or still the placeholder", prod ? "WARN" : "WARN");
if (online && process.env.SMTP_HOST) { try { const nm = (await import("nodemailer")).default; await nm.createTransport({ host: process.env.SMTP_HOST, port: +(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === "true", auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined }).verify(); out("OK", "SMTP login works"); } catch (e) { out("FAIL", `SMTP login failed: ${e.message}`); } }
if (has("--email")) { const r = await sendMail({ to: val("--email"), subject: "Digital Moksha Yatra test email", text: "If you can read this, email works." }); out(r.sent ? "OK" : "FAIL", r.sent ? `test email sent to ${val("--email")}` : `test email NOT sent ${r.error || "(SMTP not configured)"}`); }
need(smsConfigured(), `SMS provider: ${process.env.SMS_PROVIDER}`, "SMS is off (booking/reset texts are skipped). Set SMS_PROVIDER=sparrow|aakash|webhook", "WARN");
if (has("--sms")) { const r = await sendSms(val("--sms"), "Digital Moksha Yatra test message."); out(r.sent ? "OK" : "FAIL", r.sent ? `test SMS sent to ${val("--sms")}` : `test SMS NOT sent (${r.reason || r.error || "provider error"})`); }

console.log(`\n${fails ? "NOT READY" : "No blocking problems"}: ${fails} fail, ${warns} warnings.`);
process.exit(fails ? 1 : 0);
