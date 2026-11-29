import { db, bookedPeople as bookedPeopleQuery } from "../db.js";

export const bookedPeople = bookedPeopleQuery;

export const listActiveSitesWithRatings = () => db.prepare(`SELECT s.*, ROUND(AVG(rv.rating),1) rating, COUNT(rv.id) reviews
  FROM sites s LEFT JOIN reviews rv ON rv.site_id=s.id WHERE s.active=1 GROUP BY s.id ORDER BY s.name`).all();
export const findActiveSite = (id) => db.prepare("SELECT * FROM sites WHERE id=? AND active=1").get(id);
export const findSite = (id) => db.prepare("SELECT * FROM sites WHERE id=?").get(id);
export const siteExists = (id) => !!db.prepare("SELECT 1 FROM sites WHERE id=?").get(id);
export const setSiteImage = (id, image) => db.prepare("UPDATE sites SET image=? WHERE id=?").run(image, id);
export const activeServicesOfSite = (siteId) => db.prepare("SELECT * FROM services WHERE site_id=? AND active=1").all(siteId);
export const reviewsOfSite = (siteId) => db.prepare(`SELECT rv.id, rv.rating, rv.text, rv.reply, rv.date, u.name author
  FROM reviews rv JOIN users u ON u.id=rv.user_id WHERE rv.site_id=? ORDER BY rv.date DESC`).all(siteId);
export const upcomingClosedDates = (siteId) => db.prepare("SELECT date, reason FROM closed_dates WHERE site_id=? AND date>=date('now')").all(siteId);
export const isClosed = (siteId, date) => !!db.prepare("SELECT 1 FROM closed_dates WHERE site_id=? AND date=?").get(siteId, date);
export const addClosedDate = (siteId, date, reason) => db.prepare("INSERT OR IGNORE INTO closed_dates (site_id,date,reason) VALUES (?,?,?)").run(siteId, date, reason);
export const removeClosedDate = (siteId, date) => db.prepare("DELETE FROM closed_dates WHERE site_id=? AND date=?").run(siteId, date);

export const profileRow = (siteId) => db.prepare("SELECT * FROM site_profiles WHERE site_id=?").get(siteId);
export const upsertProfile = (siteId, description, timings, rules, dharmashala, wheelchair) =>
  db.prepare(`INSERT INTO site_profiles (site_id,description,timings,rules,dharmashala,wheelchair) VALUES (?,?,?,?,?,?)
    ON CONFLICT(site_id) DO UPDATE SET description=excluded.description, timings=excluded.timings, rules=excluded.rules, dharmashala=excluded.dharmashala, wheelchair=excluded.wheelchair`)
    .run(siteId, description, timings, rules, dharmashala, wheelchair);

export const listServices = ({ all, siteId }) => {
  const where = [all ? "1=1" : "active=1"], args = [];
  if (siteId) { where.push("site_id=?"); args.push(siteId); }
  return db.prepare(`SELECT * FROM services WHERE ${where.join(" AND ")}`).all(...args);
};
export const findService = (id) => db.prepare("SELECT * FROM services WHERE id=?").get(id);
export const findBookableService = (id) => db.prepare("SELECT v.* FROM services v JOIN sites s ON s.id=v.site_id WHERE v.id=? AND v.active=1 AND s.active=1").get(id);
export const insertService = (id, siteId, name, type, price, duration, capacity) =>
  db.prepare("INSERT INTO services (id,site_id,name,type,price,duration,active,capacity) VALUES (?,?,?,?,?,?,1,?)").run(id, siteId, name, type, price, duration, capacity);
export const updateService = (id, { name, price, duration, active }, capacity) =>
  db.prepare("UPDATE services SET name=COALESCE(?,name), price=COALESCE(?,price), duration=COALESCE(?,duration), active=COALESCE(?,active), capacity=? WHERE id=?")
    .run(name ?? null, price ?? null, duration ?? null, active === undefined ? null : +!!active, capacity, id);

export const listContent = (kind) => db.prepare("SELECT id,title,sub FROM content_items WHERE kind=? ORDER BY sort, title").all(kind);

export const savedSiteIds = (userId) => db.prepare("SELECT site_id FROM saved_sites WHERE user_id=?").all(userId).map((x) => x.site_id);
export const saveSite = (userId, siteId) => db.prepare("INSERT OR IGNORE INTO saved_sites VALUES (?,?)").run(userId, siteId);
export const unsaveSite = (userId, siteId) => db.prepare("DELETE FROM saved_sites WHERE user_id=? AND site_id=?").run(userId, siteId);
