import { db } from "../db.js";

export const findById = (id) => db.prepare("SELECT * FROM users WHERE id=?").get(id);
export const findByEmail = (email) => db.prepare("SELECT * FROM users WHERE email=?").get(email);
export const emailExists = (email) => !!db.prepare("SELECT 1 FROM users WHERE email=?").get(email);
export const phoneExists = (phone) => !!db.prepare("SELECT 1 FROM users WHERE phone=?").get(phone);
export const findByEmailOrPhone = (id) => db.prepare("SELECT * FROM users WHERE email=? OR phone=?").get(id, id);
export const phoneOfEmail = (email) => db.prepare("SELECT phone FROM users WHERE email=?").get(email)?.phone;

export function createPilgrim({ name, email, phone, passwordHash, country }) {
  const info = db.prepare("INSERT INTO users (name,email,phone,password_hash,role,country) VALUES (?,?,?,?, 'pilgrim', ?)")
    .run(name, email, phone, passwordHash, country);
  return findById(info.lastInsertRowid);
}

export function createManager({ name, email, phone, passwordHash, country }) {
  const info = db.prepare("INSERT INTO users (name,email,phone,password_hash,role,country) VALUES (?,?,?,?, 'manager', ?)")
    .run(name, email, phone, passwordHash, country);
  return findById(info.lastInsertRowid);
}

export const setPasswordByEmail = (email, hash) => db.prepare("UPDATE users SET password_hash=? WHERE email=?").run(hash, email);
export const setPasswordById = (id, hash) => db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hash, id);

export function updateProfile(id, { name, phone, country, langs, bio, available }) {
  db.prepare(`UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), country=COALESCE(?,country),
    langs=COALESCE(?,langs), bio=COALESCE(?,bio), available=COALESCE(?,available) WHERE id=?`)
    .run(name ?? null, phone ?? null, country ?? null, langs ?? null, bio ?? null, available === undefined ? null : +!!available, id);
  return findById(id);
}

export function closeAccount(id, deletedEmail, randomPasswordHash) {
  db.transaction(() => {
    db.prepare("UPDATE users SET name='Deleted user', email=?, phone=NULL, password_hash=?, status='Suspended', country=NULL, bio=NULL WHERE id=?")
      .run(deletedEmail, randomPasswordHash, id);
    db.prepare("DELETE FROM saved_sites WHERE user_id=?").run(id);
    db.prepare("DELETE FROM itineraries WHERE user_id=?").run(id);
    db.prepare("DELETE FROM circle_members WHERE user_id=?").run(id);
    db.prepare("DELETE FROM notifications WHERE user_id=?").run(id);
    db.prepare("DELETE FROM chat_messages WHERE from_id=? OR to_id=?").run(id, id);
  })();
}

export const listAll = () => db.prepare("SELECT * FROM users ORDER BY id").all();
export const listByRole = (role) => db.prepare("SELECT * FROM users WHERE role=? ORDER BY id").all(role);
export const setStatus = (id, status) => db.prepare("UPDATE users SET status=? WHERE id=?").run(status, id);
export const setRole = (id, role, siteId) => db.prepare("UPDATE users SET role=?, site_id=? WHERE id=?").run(role, siteId, id);
