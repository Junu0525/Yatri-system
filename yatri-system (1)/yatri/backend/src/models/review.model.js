import { db } from "../db.js";

export const completedVisits = (userId, siteId) => db.prepare("SELECT COUNT(*) n FROM bookings WHERE user_id=? AND site_id=? AND status='Completed'").get(userId, siteId).n;
export const reviewCount = (userId, siteId) => db.prepare("SELECT COUNT(*) n FROM reviews WHERE user_id=? AND site_id=?").get(userId, siteId).n;
export const insert = (userId, siteId, rating, text) => db.prepare("INSERT INTO reviews (user_id,site_id,rating,text) VALUES (?,?,?,?)").run(userId, siteId, rating, text);
export const listByUser = (userId) => db.prepare("SELECT id, site_id siteId, rating, text, reply, date FROM reviews WHERE user_id=? ORDER BY id DESC").all(userId);
export const removeOwn = (id, userId) => db.prepare("DELETE FROM reviews WHERE id=? AND user_id=?").run(id, userId);
export const findById = (id) => db.prepare("SELECT * FROM reviews WHERE id=?").get(id);
export const setReply = (id, reply) => db.prepare("UPDATE reviews SET reply=? WHERE id=?").run(reply, id);
