import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/admin.controller.js";

const r = Router();
r.use(requireAuth("admin"));

r.get("/users", c.listUsers);
r.patch("/users/:id/status", c.setUserStatus);
r.patch("/users/:id/role", c.setUserRole);

r.get("/stats", c.stats);
r.get("/audit", c.auditLog);
r.get("/tour-requests", c.listTourRequests);
r.get("/inquiries", c.listInquiries);
r.patch("/tour-requests/:id", c.setTourRequestStatus);
r.patch("/inquiries/:id", c.setInquiryStatus);
r.patch("/settings", c.updateSettings);

r.get("/guide-applications", c.listGuideApplications);
r.get("/site-applications", c.listSiteApplications);
r.patch("/guide-applications/:id", c.decideGuideApplication);
r.patch("/site-applications/:id", c.decideSiteApplication);

r.get("/reports", c.listReports);
r.patch("/reports/:id", c.decideReport);

r.get("/refunds", c.listRefunds);
r.patch("/refunds/:bookingId", c.markRefunded);

r.get("/payouts", c.listPayouts);
r.patch("/payouts/:id", c.decidePayout);

r.post("/content/:kind", c.addContent);
r.delete("/content/:kind/:id", c.removeContent);
r.post("/sites", c.addSite);
r.patch("/sites/:id", c.updateSite);

export default r;
