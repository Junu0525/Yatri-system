import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/booking.controller.js";

const r = Router();
r.get("/", requireAuth(), c.list);
r.get("/:id", requireAuth(), c.getOne);
r.post("/", requireAuth("pilgrim"), c.create);
r.patch("/:id/status", requireAuth(), c.updateStatus);
r.patch("/:id/guide-response", requireAuth("guide"), c.guideResponse);
r.post("/:id/payment-confirm", requireAuth("pilgrim"), c.paymentConfirm);

export default r;
