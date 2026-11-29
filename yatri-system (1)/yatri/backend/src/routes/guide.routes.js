import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/guide.controller.js";

const r = Router();
r.get("/", c.list);
r.get("/me/profile", requireAuth("guide"), c.getMyProfile);
r.patch("/me/profile", requireAuth("guide"), c.updateMyProfile);
r.get("/me/messages", requireAuth("guide"), c.listMyMessages);
r.patch("/me/messages/:id", requireAuth("guide"), c.updateMyMessage);
r.get("/:id", c.getOne);
r.post("/:id/messages", c.contact);
r.post("/:id/reviews", requireAuth("pilgrim"), c.addReview);

export default r;
