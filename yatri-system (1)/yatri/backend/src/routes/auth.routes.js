import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/auth.controller.js";

const r = Router();
r.post("/send-otp", c.sendOtp);
r.post("/register", c.register);
r.post("/login", c.login);
r.post("/reset-password", c.resetPassword);
r.get("/me", requireAuth(), c.getMe);
r.patch("/me", requireAuth(), c.updateMe);
r.post("/change-password", requireAuth(), c.changePassword);
r.delete("/me", requireAuth("pilgrim", "guide", "manager", "applicant"), c.deleteMe);


export default r;
