import { notify, audit, queueRefund } from "../db.js";
import { smsUser } from "../sms.js";
import * as Payments from "../models/payment.model.js";

export function settle(attempt, result) {
  if (attempt.status === "COMPLETE") return "COMPLETE";
  if (result.state === "PENDING") return "STARTED";
  const newStatus = result.state === "COMPLETE" ? "COMPLETE" : "FAILED";
  Payments.recordSettlement(attempt, newStatus, result.gatewayRef ?? null, (b) => {
    notify(b.user_id, "pilgrim", `Payment of NPR ${attempt.amount.toLocaleString("en-US")} received for booking ${b.id}.`);
    notify(null, "manager", `Booking ${b.id} has been paid via ${attempt.gateway}.`);
    smsUser(b.user_id, `Payment of NPR ${attempt.amount.toLocaleString("en-US")} received for booking ${b.id}. Thank you.`);
    if (["Cancelled", "Rejected"].includes(b.status)) queueRefund(b);
    audit("system", `Payment ${attempt.gateway} COMPLETE for ${b.id} (ref ${result.gatewayRef || "n/a"})`);
  });
  return newStatus;
}
