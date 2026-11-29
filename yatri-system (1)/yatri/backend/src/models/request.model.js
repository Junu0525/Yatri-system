import { db, nextCode } from "../db.js";

export function createTourRequest(t, travelers, email, userId) {
  const id = nextCode("tour_requests", "TR");
  db.prepare(`INSERT INTO tour_requests (id,circuit_id,circuit,place,date,travelers,duration,transport,name,contact,email,user_id)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, t.circuitId, t.circuit || "", t.place || "", t.date, travelers, t.duration || "", t.transport || "", t.name, t.contact, email, userId);
  return id;
}
export function createInquiry(q, email, userId) {
  const id = nextCode("inquiries", "IQ");
  db.prepare("INSERT INTO inquiries (id,circuit_id,circuit,message,contact,email,user_id) VALUES (?,?,?,?,?,?,?)")
    .run(id, q.circuitId || null, q.circuit || "", q.message.slice(0, 2000), q.contact, email, userId);
  return id;
}
export const inquiriesOf = (userId) => db.prepare("SELECT * FROM inquiries WHERE user_id=? ORDER BY created DESC, id DESC").all(userId);
export const tourRequestsOf = (userId) => db.prepare("SELECT * FROM tour_requests WHERE user_id=? ORDER BY created DESC").all(userId);
