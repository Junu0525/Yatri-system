import crypto from "crypto";
import * as Otps from "../models/otp.model.js";

const OTP_TTL_MS = 10 * 60 * 1000;
const hash = (c) => crypto.createHash("sha256").update(c).digest("hex");

export function issueOtp(email, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  Otps.invalidateAll(email, purpose);
  Otps.insert(email, purpose, hash(code), Date.now() + OTP_TTL_MS);
  return code;
}

export function checkOtp(email, purpose, code) {
  const row = Otps.latestUnused(email, purpose);
  if (!row || row.expires_at < Date.now() || row.attempts >= 5) return false;
  Otps.addAttempt(row.id);
  if (row.code_hash !== hash(String(code))) return false;
  Otps.markUsed(row.id);
  return true;
}
