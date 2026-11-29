import { db } from "../db.js";

export const listFor = (userId, role) => db.prepare(`SELECT id, text, read, created_at time FROM notifications
  WHERE user_id=? OR (user_id IS NULL AND role=?) ORDER BY id DESC LIMIT 100`).all(userId, role);
export const markAllRead = (userId, role) => db.prepare("UPDATE notifications SET read=1 WHERE user_id=? OR (user_id IS NULL AND role=?)").run(userId, role);
