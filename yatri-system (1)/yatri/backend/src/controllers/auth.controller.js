import bcrypt from "bcryptjs";
import crypto from "crypto";
import { audit } from "../db.js";
import { signToken, publicUser } from "../auth.js";
import { sendMail, smtpConfigured } from "../mailer.js";
import { emailLayout } from "../mail-template.js";
import { sendSms, smsConfigured, normalizePhone } from "../sms.js";
import * as Users from "../models/user.model.js";
import { issueOtp, checkOtp } from "../services/otp.service.js";

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");

export async function sendOtp(req, res) {
  const email = (req.body.email || "").trim().toLowerCase();
  const purpose = req.body.purpose === "reset" ? "reset" : "register";
  if (!isEmail(email)) return res.status(400).json({ error: "Enter a valid email." });
  const smsReset = purpose === "reset" && req.body.channel === "sms" && smsConfigured();
  const prod = process.env.NODE_ENV === "production";
  if (prod && !smtpConfigured() && !smsReset) return res.status(503).json({ error: "Email is not set up on this server yet, so we cannot send codes. Please contact the site owner." });
  const exists = Users.emailExists(email);
  if (purpose === "register" && exists) return res.status(409).json({ error: "An account with this email already exists." });
  const code = (purpose === "register" || exists) ? issueOtp(email, purpose) : null;
  const phone = purpose === "reset" && req.body.channel === "sms" && smsConfigured() ? Users.phoneOfEmail(email) : null;
  if (code && phone && normalizePhone(phone)) await sendSms(phone, `Digital Moksha Yatra: your password reset code is ${code}. It expires in 10 minutes.`);
  else if (code) {
    const signup = purpose === "register";
    const mail = await sendMail({
      to: email,
      subject: signup ? "Your Digital Moksha Yatra verification code" : "Reset your Digital Moksha Yatra password",
      text: `Namaste,\n\nYour ${signup ? "verification" : "password reset"} code is ${code}\n\nIt expires in 10 minutes. If you did not ask for it, you can ignore this email.\n\nDigital Moksha Yatra`,
      html: emailLayout({
        heading: signup ? "Verify your email" : "Reset your password",
        paragraphs: [signup ? "Namaste! Enter this code to finish creating your account." : "Namaste! Enter this code to choose a new password.", "The code expires in 10 minutes."],
        code,
        footer: "If you did not ask for this, you can safely ignore this email. Nobody can use the code without your email inbox.",
      }),
    });
    if (!mail.sent && smtpConfigured()) {
      console.error(`[auth] could not email a ${purpose} code to ${email}`);
      if (signup) return res.status(502).json({ error: "We could not send the email. Check the address and try again in a minute." });
    }
  }
  res.json({ ok: true, ...(!prod && !smtpConfigured() && code ? { devCode: code } : {}) });
}

export function register(req, res) {
  const { name, phone, password, otp, country } = req.body;
  const email = (req.body.email || "").trim().toLowerCase();
  if (!name?.trim() || !isEmail(email) || !password || password.length < 8) return res.status(400).json({ error: "Name, valid email and a password of at least 8 characters are required." });
  if (Users.emailExists(email)) return res.status(409).json({ error: "An account with this email already exists." });
  if (phone && Users.phoneExists(phone)) return res.status(409).json({ error: "This mobile number is already registered." });
  if (!checkOtp(email, "register", otp)) return res.status(400).json({ error: "Invalid or expired code." });
  const create = req.body.role === "manager" ? Users.createManager : Users.createPilgrim;
  const user = create({ name: name.trim(), email, phone: phone || null, passwordHash: bcrypt.hashSync(password, 10), country: country || null });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

export function login(req, res) {
  const id = (req.body.id || req.body.email || "").trim();
  const u = Users.findByEmailOrPhone(id);
  if (!u || !bcrypt.compareSync(req.body.password || "", u.password_hash)) return res.status(401).json({ error: "Incorrect email/mobile or password." });
  if (u.status === "Suspended") return res.status(403).json({ error: "This account is suspended. Contact support." });
  res.json({ token: signToken(u), user: publicUser(u) });
}

export function resetPassword(req, res) {
  const email = (req.body.email || "").trim().toLowerCase();
  if (!req.body.password || req.body.password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
  if (!checkOtp(email, "reset", req.body.otp)) return res.status(400).json({ error: "Invalid or expired code." });
  Users.setPasswordByEmail(email, bcrypt.hashSync(req.body.password, 10));
  res.json({ ok: true });
}

export const getMe = (req, res) => res.json({ user: publicUser(req.user) });

export function updateMe(req, res) {
  const { name, phone, country, langs, bio, available } = req.body;
  res.json({ user: publicUser(Users.updateProfile(req.user.id, { name, phone, country, langs, bio, available })) });
}

export function changePassword(req, res) {
  const { current, password } = req.body;
  if (!bcrypt.compareSync(current || "", req.user.password_hash)) return res.status(400).json({ error: "Current password is incorrect." });
  if (!password || password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
  Users.setPasswordById(req.user.id, bcrypt.hashSync(password, 10));
  audit(req.user.email, "Changed password");
  res.json({ ok: true });
}

export function deleteMe(req, res) {
  if (!bcrypt.compareSync(req.body?.password || "", req.user.password_hash)) return res.status(400).json({ error: "Password is incorrect." });
  const u = req.user;
  if (u.role === "manager" && u.site_id) return res.status(409).json({ error: "Your account manages a live site. Ask an admin to reassign or close the site first." });
  Users.closeAccount(u.id, `deleted-${u.id}@deleted.invalid`, bcrypt.hashSync(crypto.randomUUID(), 10));
  audit(u.email, "Deleted own account");
  res.json({ ok: true });
}
