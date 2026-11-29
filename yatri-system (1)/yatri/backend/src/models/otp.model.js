import { db } from "../db.js";

export const invalidateAll = (email, purpose) => db.prepare("UPDATE otps SET used=1 WHERE email=? AND purpose=?").run(email, purpose);
export const insert = (email, purpose, codeHash, expiresAt) =>
  db.prepare("INSERT INTO otps (email,purpose,code_hash,expires_at) VALUES (?,?,?,?)").run(email, purpose, codeHash, expiresAt);
export const latestUnused = (email, purpose) =>
  db.prepare("SELECT * FROM otps WHERE email=? AND purpose=? AND used=0 ORDER BY id DESC LIMIT 1").get(email, purpose);
export const addAttempt = (id) => db.prepare("UPDATE otps SET attempts=attempts+1 WHERE id=?").run(id);
export const markUsed = (id) => db.prepare("UPDATE otps SET used=1 WHERE id=?").run(id);
