import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/request.controller.js";

const r = Router();
r.post("/tour-requests", c.createTourRequest);
r.post("/inquiries", c.createInquiry);
r.get("/my/inquiries", requireAuth(), c.myInquiries);
r.get("/my/tour-requests", requireAuth(), c.myTourRequests);

export default r;
