import { db } from "../db.js";

export const findBooking = (id) => db.prepare("SELECT * FROM bookings WHERE id=?").get(id);
export const findOwnBookingWithUser = (bookingId, userId) =>
  db.prepare("SELECT b.*, u.name uname, u.email, u.phone uphone FROM bookings b JOIN users u ON u.id=b.user_id WHERE b.id=? AND b.user_id=?").get(bookingId, userId);
export const paymentStatusOf = (bookingId) => db.prepare("SELECT payment_status s FROM bookings WHERE id=?").get(bookingId).s;
export const setPaymentMethod = (bookingId, gateway) => db.prepare("UPDATE bookings SET payment_method=? WHERE id=?").run(gateway, bookingId);

export const insertAttempt = (bookingId, gateway, txnRef, amount) =>
  db.prepare("INSERT INTO payments (booking_id,gateway,txn_ref,amount) VALUES (?,?,?,?)").run(bookingId, gateway, txnRef, amount);
export const findAttempt = (gateway, txnRef) => db.prepare("SELECT * FROM payments WHERE gateway=? AND txn_ref=?").get(gateway, txnRef);
export const openAttemptsOf = (bookingId) => db.prepare("SELECT * FROM payments WHERE booking_id=? AND status='STARTED'").all(bookingId);
export const listRecent = () => db.prepare("SELECT id, booking_id bookingId, gateway, amount, status, gateway_ref gatewayRef, created_at createdAt FROM payments ORDER BY id DESC LIMIT 200").all();

export function recordSettlement(attempt, newStatus, gatewayRef, onPaid) {
  db.transaction(() => {
    db.prepare("UPDATE payments SET status=?, gateway_ref=?, updated_at=datetime('now') WHERE id=? AND status!='COMPLETE'").run(newStatus, gatewayRef, attempt.id);
    if (newStatus === "COMPLETE") {
      const b = findBooking(attempt.booking_id);
      db.prepare("UPDATE bookings SET payment_status='Paid', payment_method=? WHERE id=?").run(attempt.gateway, b.id);
      onPaid(b);
    }
  })();
}
