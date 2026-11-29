import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/chat.controller.js";

// Pilgrims, guides and site managers (including a manager whose site is still waiting for approval) can chat.
const any = requireAuth("pilgrim", "guide", "manager", "applicant");
const r = Router();
r.get("/threads", any, c.listThreads);
r.get("/contacts", any, c.listContacts);
r.get("/unread", any, c.unread);
r.get("/with/:id", any, c.openThread);
r.post("/with/:id", any, c.send);

export default r;
