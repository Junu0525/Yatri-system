import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/catalog.controller.js";

const r = Router();
r.get("/sites", c.listSites);
r.get("/sites/:id", c.getSite);
r.get("/services", c.listServices);
r.get("/content/:kind", c.listContent);
r.get("/settings/public", c.publicSettings);
r.get("/services/:id/availability", c.availability);
r.post("/services", requireAuth("manager", "admin"), c.createService);
r.patch("/services/:id", requireAuth("manager", "admin"), c.updateService);
r.post("/sites/:id/closed-dates", requireAuth("manager", "admin"), c.addClosedDate);
r.delete("/sites/:id/closed-dates/:date", requireAuth("manager", "admin"), c.removeClosedDate);
r.get("/saved", requireAuth(), c.listSaved);
r.put("/saved/:siteId", requireAuth(), c.saveSite);
r.delete("/saved/:siteId", requireAuth(), c.unsaveSite);

export default r;
