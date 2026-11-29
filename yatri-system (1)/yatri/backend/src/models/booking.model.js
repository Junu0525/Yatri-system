import { db, nextCode, bookedPeople } from "../db.js";

const BASE = `SELECT b.*, u.email, u.name pilgrim, s.name site_name, g.name guide_name
  FROM bookings b JOIN users u ON u.id=b.user_id JOIN sites s ON s.id=b.site_id LEFT JOIN users g ON g.id=b.guide_id`;

function scope(u) {
  if (u.role === "admin") return { where: "1=1", args: [] };
  if (u.role === "manager") return { where: "b.site_id=?", args: [u.site_id] };
  if (u.role === "guide") return { where: "b.guide_id=?", args: [u.id] };
  return { where: "b.user_id=?", args: [u.id] };
}

export function listFor(user) {
  const { where, args } = scope(user);
  return db.prepare(`${BASE} WHERE ${where} ORDER BY b.created DESC, b.id DESC`).all(...args);
}
export function findFor(user, id) {
  const { where, args } = scope(user);
  return db.prepare(`${BASE} WHERE b.id=? AND ${where}`).get(id, ...args);
}
export const findDetailed = (id) => db.prepare(`${BASE} WHERE b.id=?`).get(id);
export const findOwn = (id, userId) => db.prepare("SELECT * FROM bookings WHERE id=? AND user_id=?").get(id, userId);
export const findForGuide = (id, guideId) => db.prepare("SELECT * FROM bookings WHERE id=? AND guide_id=?").get(id, guideId);

export function create({ userId, svc, date, people, offering, guideFee, fee, amount, guide, names, gotra, sankalpa, phone, payment }) {
  return db.transaction(() => {
    if (svc.capacity != null) {
      const left = svc.capacity - bookedPeople(svc.id, date);
      if (people > left) throw Object.assign(new Error(left <= 0 ? "This service is fully booked on that date. Please choose another date." : `Only ${left} place(s) left on that date.`), { http: 409 });
    }
    const id = nextCode("bookings", "BK");
    db.prepare(`INSERT INTO bookings (id,user_id,site_id,service_id,service_name,date,people,offering,guide_fee,fee,amount,guide_id,guide_status,names,gotra,sankalpa,phone,payment_method)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(id, userId, svc.site_id, svc.id, svc.name, date, people, offering, guideFee, fee, amount, guide?.id ?? null, guide ? "Pending" : "", names, gotra || "", sankalpa || "", phone, payment || null);
    return id;
  })();
}

export const setStatus = (id, status) => db.prepare("UPDATE bookings SET status=? WHERE id=?").run(status, id);
export const setGuideStatus = (id, response) => db.prepare("UPDATE bookings SET guide_status=? WHERE id=?").run(response, id);
export const markPaid = (id) => db.prepare("UPDATE bookings SET payment_status='Paid' WHERE id=?").run(id);

export const findRaw = (id) => db.prepare("SELECT * FROM bookings WHERE id=?").get(id);

export function listRefunds(status) {
  const where = status ? "AND b.refund_status=?" : "";
  const args = status ? [status] : [];
  return db.prepare(`SELECT b.id bookingId, b.status bookingStatus, b.amount paid, b.refund_amount amount, b.refund_status status, b.refund_ref reference,
    b.refunded_at refundedAt, b.payment_method gateway, b.date, u.name pilgrim, u.email, s.name site
    FROM bookings b JOIN users u ON u.id=b.user_id JOIN sites s ON s.id=b.site_id
    WHERE b.refund_status!='' ${where} ORDER BY (b.refund_status='Pending') DESC, b.id DESC`).all(...args);
}
export const markRefunded = (id, amount, ref) =>
  db.prepare("UPDATE bookings SET refund_status='Refunded', refund_amount=?, refund_ref=?, refunded_at=datetime('now') WHERE id=?").run(amount, ref, id);
