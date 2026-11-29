import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/application.controller.js";

const r = Router();
r.post("/guide", c.applyAsGuide);
// Listing a site is done by a logged-in Site Manager account, from the manager dashboard.
r.post("/site", requireAuth("manager", "applicant"), c.applyAsSite);
r.get("/site/mine", requireAuth("manager", "applicant"), c.mySiteApplication);

export default r;
