import { db } from "../db.js";

export const teamOfSite = (siteId) => db.prepare("SELECT id,name,role,phone,status FROM team_members WHERE site_id=? ORDER BY id").all(siteId);
export function addTeamMember(siteId, name, role, phone) {
  const info = db.prepare("INSERT INTO team_members (site_id,name,role,phone) VALUES (?,?,?,?)").run(siteId, name, role, phone);
  return db.prepare("SELECT id,name,role,phone,status FROM team_members WHERE id=?").get(info.lastInsertRowid);
}
export const removeTeamMember = (id, siteId) => db.prepare("DELETE FROM team_members WHERE id=? AND site_id=?").run(id, siteId);

export function money(siteId) {
  const t = db.prepare(`SELECT COALESCE(SUM(offering),0) net, COALESCE(SUM(fee),0) platformFee, COALESCE(SUM(offering+fee),0) gross, COUNT(*) bookings
    FROM bookings WHERE site_id=? AND payment_status='Paid' AND status IN ('Confirmed','Completed')`).get(siteId);
  const byService = db.prepare(`SELECT service_name service, SUM(offering) amount FROM bookings
    WHERE site_id=? AND payment_status='Paid' AND status IN ('Confirmed','Completed') GROUP BY service_name ORDER BY amount DESC`).all(siteId);
  const taken = db.prepare("SELECT COALESCE(SUM(amount),0) n FROM payouts WHERE site_id=? AND status IN ('Pending','Paid')").get(siteId).n;
  return { ...t, requested: taken, available: Math.max(t.net - taken, 0), byService };
}

export const payoutsOfSite = (siteId) => db.prepare("SELECT id,date,amount,status FROM payouts WHERE site_id=? ORDER BY id DESC").all(siteId);
export const hasPendingPayout = (siteId) => !!db.prepare("SELECT 1 FROM payouts WHERE site_id=? AND status='Pending'").get(siteId);
export const insertPayout = (siteId, amount, requestedBy) => db.prepare("INSERT INTO payouts (site_id,amount,requested_by) VALUES (?,?,?)").run(siteId, amount, requestedBy).lastInsertRowid;
