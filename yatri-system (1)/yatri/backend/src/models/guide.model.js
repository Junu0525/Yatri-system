import { db } from "../db.js";

const BASE = `SELECT u.id, u.name, u.langs, u.bio, u.available, p.*,
    (SELECT ROUND(AVG(rating),2) FROM guide_reviews WHERE guide_id=u.id) rating,
    (SELECT COUNT(*) FROM guide_reviews WHERE guide_id=u.id) reviews
  FROM users u JOIN guide_profiles p ON p.user_id=u.id`;

export function search({ tradition, region, type, language, q, available, escort, remote }) {
  const where = ["u.role='guide'", "u.status='Active'"], args = [];
  const eq = (col, v) => { if (v) { where.push(`p.${col}=?`); args.push(v); } };
  eq("tradition", tradition); eq("region", region); eq("type", type); eq("language", language);
  if (available === "1") where.push("u.available=1");
  if (escort === "1") where.push("p.escort=1");
  if (remote === "1") where.push("p.remote=1");
  if (q) { where.push("(u.name || ' ' || COALESCE(p.place,'') || ' ' || COALESCE(p.specialty,'') || ' ' || COALESCE(u.langs,'')) LIKE ?"); args.push(`%${String(q).slice(0, 80)}%`); }
  return db.prepare(`${BASE} WHERE ${where.join(" AND ")} ORDER BY u.name`).all(...args);
}
export const findProfile = (userId) => db.prepare(`${BASE} WHERE u.id=?`).get(userId);
export const findPublic = (id) => db.prepare(`${BASE} WHERE u.id=? AND u.role='guide' AND u.status='Active'`).get(id);
export const findAvailableGuide = (id) => db.prepare("SELECT * FROM users WHERE id=? AND role='guide' AND status='Active' AND available=1").get(id);
export const activeGuideExists = (id) => db.prepare("SELECT id FROM users WHERE id=? AND role='guide' AND status='Active'").get(id);

export function updateProfile(id, { bio, langs, available, specialty, dakshina, place, availability, escort, remote, tradition, region, type, language }) {
  db.transaction(() => {
    db.prepare("UPDATE users SET bio=COALESCE(?,bio), langs=COALESCE(?,langs), available=COALESCE(?,available) WHERE id=?").run(bio, langs, available, id);
    db.prepare("INSERT OR IGNORE INTO guide_profiles (user_id) VALUES (?)").run(id);
    db.prepare(`UPDATE guide_profiles SET specialty=COALESCE(?,specialty), dakshina=COALESCE(?,dakshina), place=COALESCE(?,place),
      availability=COALESCE(?,availability), escort=COALESCE(?,escort), remote=COALESCE(?,remote),
      tradition=COALESCE(?,tradition), region=COALESCE(?,region), type=COALESCE(?,type), language=COALESCE(?,language) WHERE user_id=?`)
      .run(specialty, dakshina, place, availability, escort, remote, tradition, region, type, language, id);
  })();
}

export const messagesOf = (guideId) => db.prepare("SELECT id,name,email,phone,message,status,created FROM guide_messages WHERE guide_id=? ORDER BY id DESC LIMIT 200").all(guideId);
export const setMessageStatus = (id, guideId, status) => db.prepare("UPDATE guide_messages SET status=? WHERE id=? AND guide_id=?").run(status, id, guideId);
export const addMessage = (guideId, userId, name, email, phone, message) =>
  db.prepare("INSERT INTO guide_messages (guide_id,user_id,name,email,phone,message) VALUES (?,?,?,?,?,?)").run(guideId, userId, name, email, phone, message);

export const reviewsOf = (guideId) => db.prepare(`SELECT gr.id, gr.rating, gr.text, gr.date, u.name author FROM guide_reviews gr
  JOIN users u ON u.id=gr.user_id WHERE gr.guide_id=? ORDER BY gr.id DESC LIMIT 50`).all(guideId);
export const hasCompletedAcceptedBooking = (userId, guideId) =>
  !!db.prepare("SELECT 1 FROM bookings WHERE user_id=? AND guide_id=? AND status='Completed' AND guide_status='Accepted'").get(userId, guideId);
export const addReview = (guideId, userId, rating, text) =>
  db.prepare("INSERT INTO guide_reviews (guide_id,user_id,rating,text) VALUES (?,?,?,?)").run(guideId, userId, rating, text);
