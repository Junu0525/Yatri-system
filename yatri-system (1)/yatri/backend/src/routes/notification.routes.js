import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/notification.controller.js";

const r = Router();
r.get("/notifications", requireAuth(), c.list);
r.patch("/notifications/read-all", requireAuth(), c.readAll);

export default r;
