import { db } from "../db.js";

export const listByUser = (userId) => db.prepare("SELECT * FROM itineraries WHERE user_id=? ORDER BY id DESC").all(userId);
export const countByUser = (userId) => db.prepare("SELECT COUNT(*) c FROM itineraries WHERE user_id=?").get(userId).c;
export const findById = (id) => db.prepare("SELECT * FROM itineraries WHERE id=?").get(id);
export function insert(userId, title, start, days, stops) {
  const info = db.prepare("INSERT INTO itineraries (user_id,title,start,days,stops) VALUES (?,?,?,?,?)").run(userId, title, start, days, JSON.stringify(stops));
  return findById(info.lastInsertRowid);
}
export const remove = (id, userId) => db.prepare("DELETE FROM itineraries WHERE id=? AND user_id=?").run(id, userId);
