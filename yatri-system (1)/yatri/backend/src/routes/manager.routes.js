import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/manager.controller.js";

const r = Router();
r.use(requireAuth("manager", "admin"));
r.get("/profile", c.getProfile);
r.put("/profile", c.updateProfile);
r.put("/site-image", c.setSiteImage);
r.get("/team", c.listTeam);
r.post("/team", c.addTeamMember);
r.delete("/team/:id", c.removeTeamMember);
r.get("/earnings", c.earnings);
r.get("/payouts", c.listPayouts);
r.post("/payouts", c.requestPayout);

export default r;
