import * as Notifications from "../models/notification.model.js";

const noSite = (u) => u.role === "manager" && !u.site_id;
// Notifications are also broadcast to a whole role. A manager with no site must only see their own.
const roleOf = (u) => (noSite(u) ? "__own__" : u.role);
export const list = (req, res) => res.json(Notifications.listFor(req.user.id, roleOf(req.user)).map((n) => ({ ...n, read: !!n.read })));
export function readAll(req, res) { Notifications.markAllRead(req.user.id, roleOf(req.user)); res.json({ ok: true }); }
