import { db } from "../db.js";

export function stats() {
  const one = (sql) => db.prepare(sql).get();
  return {
    users: one("SELECT COUNT(*) n FROM users").n,
    pilgrims: one("SELECT COUNT(*) n FROM users WHERE role='pilgrim'").n,
    bookings: one("SELECT COUNT(*) n FROM bookings").n,
    pending: one("SELECT COUNT(*) n FROM bookings WHERE status='Pending'").n,
    revenue: one("SELECT COALESCE(SUM(amount),0) n FROM bookings WHERE status IN ('Confirmed','Completed')").n,
    platformEarnings: one("SELECT COALESCE(SUM(fee),0) n FROM bookings WHERE status IN ('Confirmed','Completed')").n,
    sites: one("SELECT COUNT(*) n FROM sites WHERE active=1").n,
    pendingSiteApps: one("SELECT COUNT(*) n FROM site_applications WHERE status='Pending'").n,
    pendingGuideApps: one("SELECT COUNT(*) n FROM guide_applications WHERE status='Pending'").n,
    openReports: one("SELECT COUNT(*) n FROM reports WHERE status='Open'").n,
    pendingPayouts: one("SELECT COUNT(*) n FROM payouts WHERE status='Pending'").n,
    pendingRefunds: one("SELECT COUNT(*) n FROM bookings WHERE refund_status='Pending'").n,
  };
}
export const auditLog = () => db.prepare("SELECT id, actor, action, created_at time FROM audit_log ORDER BY id DESC LIMIT 200").all();

export const listTourRequests = () => db.prepare("SELECT * FROM tour_requests ORDER BY created DESC").all();
export const listInquiries = () => db.prepare("SELECT * FROM inquiries ORDER BY created DESC").all();
const STATUS_TABLES = new Set(["tour_requests", "inquiries"]);
export function setRecordStatus(table, id, status) {
  if (!STATUS_TABLES.has(table)) throw new Error(`Unsupported table ${table}`);
  return db.prepare(`UPDATE ${table} SET status=? WHERE id=?`).run(status, id);
}

export const upsertSetting = (key, value) =>
  db.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, value);

export const listGuideApplications = () => db.prepare("SELECT * FROM guide_applications ORDER BY created DESC, id DESC").all();
export const findPendingGuideApplication = (id) => db.prepare("SELECT * FROM guide_applications WHERE id=? AND status='Pending'").get(id);
export const markGuideApplication = (id, status, reviewer) =>
  db.prepare("UPDATE guide_applications SET status=?, reviewed_by=?, reviewed_at=datetime('now') WHERE id=?").run(status, reviewer, id);
export function approveGuide(a, existing, { type, tradition }, passwordHash) {
  let created = false;
  db.transaction(() => {
    let id = existing?.id;
    if (!id) { id = db.prepare("INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?, 'guide')").run(a.name, a.email, a.phone || null, passwordHash).lastInsertRowid; created = true; }
    else db.prepare("UPDATE users SET role='guide' WHERE id=?").run(id);
    db.prepare("UPDATE users SET langs=COALESCE(langs,?), bio=COALESCE(bio,?) WHERE id=?").run(a.langs, a.about, id);
    db.prepare(`INSERT OR IGNORE INTO guide_profiles (user_id,kind,badge,place,specialty,tradition,type,dakshina,availability) VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(id, a.kind, String(a.kind).toUpperCase(), a.place, a.about, tradition, type, "Set by guide", "Available Next Week");
  })();
  return created;
}

export const listSiteApplications = () => db.prepare(`SELECT *, district || ', ' || province location, created submitted FROM site_applications ORDER BY created DESC, id DESC`).all();
export const findPendingSiteApplication = (id) => db.prepare("SELECT * FROM site_applications WHERE id=? AND status='Pending'").get(id);
export const markSiteApplication = (id, status, siteId, reviewer) =>
  db.prepare("UPDATE site_applications SET status=?, site_id=?, reviewed_by=?, reviewed_at=datetime('now') WHERE id=?").run(status, siteId, reviewer, id);
export function approveSite(a, siteId, existing, passwordHash) {
  let created = false;
  db.transaction(() => {
    db.prepare("INSERT INTO sites (id,name,location,image) VALUES (?,?,?,?)").run(siteId, a.name, `${a.district}, ${a.province}`, "");
    db.prepare("INSERT INTO site_profiles (site_id,description) VALUES (?,?)").run(siteId, a.about || "");
    if (existing) db.prepare("UPDATE users SET role='manager', site_id=? WHERE id=?").run(siteId, existing.id);
    else { db.prepare("INSERT INTO users (name,email,phone,password_hash,role,site_id) VALUES (?,?,?,?, 'manager', ?)").run(a.manager, a.email, a.phone || null, passwordHash, siteId); created = true; }
  })();
  return created;
}

export const listReports = () => db.prepare("SELECT id,target_type targetType,target_id targetId,target,reason,reporter,status,created FROM reports ORDER BY (status='Open') DESC, created DESC, id DESC").all();
export const findOpenReport = (id) => db.prepare("SELECT * FROM reports WHERE id=? AND status='Open'").get(id);
export function closeReport(rep, status) {
  db.transaction(() => {
    if (status === "Removed" && rep.target_id) {
      const t = rep.target_type === "reply" ? "discussion_replies" : rep.target_type === "discussion" ? "discussions" : null;
      if (t) db.prepare(`UPDATE ${t} SET status='Removed' WHERE id=?`).run(rep.target_id);
    }
    db.prepare("UPDATE reports SET status=? WHERE id=?").run(status, rep.id);
  })();
}

export const listPayouts = () => db.prepare(`SELECT p.id,p.site_id siteId,s.name site,p.amount,p.status,p.date FROM payouts p JOIN sites s ON s.id=p.site_id ORDER BY (p.status='Pending') DESC, p.id DESC`).all();
export const processPayout = (id, status) => db.prepare("UPDATE payouts SET status=?, processed_at=datetime('now') WHERE id=? AND status='Pending'").run(status, id);

export const insertContent = (id, kind, title, sub, sort) => db.prepare("INSERT INTO content_items (id,kind,title,sub,sort) VALUES (?,?,?,?,?)").run(id, kind, title, sub, sort);
export const deleteContent = (id, kind) => db.prepare("DELETE FROM content_items WHERE id=? AND kind=?").run(id, kind);

export const insertSite = (id, name, location, image) => db.prepare("INSERT INTO sites (id,name,location,image) VALUES (?,?,?,?)").run(id, name, location, image);
export const updateSite = (id, { active, name, location, image }) =>
  db.prepare("UPDATE sites SET active=COALESCE(?,active), name=COALESCE(?,name), location=COALESCE(?,location), image=COALESCE(?,image) WHERE id=?")
    .run(active === undefined ? null : +!!active, name, location, image, id);
