import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/review.controller.js";

const r = Router();
r.post("/reviews", requireAuth("pilgrim"), c.create);
r.get("/my/reviews", requireAuth(), c.listMine);
r.delete("/reviews/:id", requireAuth("pilgrim"), c.remove);
r.patch("/reviews/:id/reply", requireAuth("manager", "admin"), c.reply);

export default r;
