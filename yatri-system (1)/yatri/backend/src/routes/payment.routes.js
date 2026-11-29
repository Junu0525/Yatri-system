import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/payment.controller.js";

const r = Router();
r.post("/initiate", requireAuth("pilgrim"), c.initiate);
r.get("/esewa/callback", c.esewaCallback);
r.get("/esewa/failure", c.esewaFailure);
r.get("/khalti/callback", c.khaltiCallback);
r.post("/bookings/:id/verify", requireAuth("pilgrim", "admin"), c.verifyBooking);
r.get("/", requireAuth("admin"), c.listAll);

export default r;
