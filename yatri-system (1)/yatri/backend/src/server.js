import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { authenticate } from "./auth.js";
import auth from "./routes/auth.routes.js";
import catalog from "./routes/catalog.routes.js";
import bookings from "./routes/booking.routes.js";
import notifications from "./routes/notification.routes.js";
import reviews from "./routes/review.routes.js";
import requests from "./routes/request.routes.js";
import admin from "./routes/admin.routes.js";
import payments from "./routes/payment.routes.js";
import guides from "./routes/guide.routes.js";
import applications from "./routes/application.routes.js";
import community from "./routes/community.routes.js";
import manager from "./routes/manager.routes.js";
import itineraries from "./routes/itinerary.routes.js";
import uploads from "./routes/upload.routes.js";
import chat from "./routes/chat.routes.js";
import { startBackupSchedule } from "./backup.js";
import { startUploadCleanup } from "./uploads.js";
import { smsConfigured } from "./sms.js";
import { paymentSummary } from "./services/gateways.js";
import { migrationStatus } from "./db.js";

const app = express();
if (process.env.TRUST_PROXY) app.set("trust proxy", +process.env.TRUST_PROXY || process.env.TRUST_PROXY);
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Cross-Origin-Resource-Policy": "same-site" });
  next();
});
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(","), exposedHeaders: ["X-Total-Count", "X-Page", "X-Per-Page", "X-Truncated"] }));
app.use(express.json({ limit: "100kb" }));
app.use(authenticate);

const MAX_PER_PAGE = 200, MAX_UNPAGED = 1000;
app.use("/api", (req, res, next) => {
  if (req.method !== "GET") return next();
  const json = res.json.bind(res);
  res.json = (body) => {
    if (!Array.isArray(body)) return json(body);
    res.set("X-Total-Count", String(body.length));
    if (req.query.page !== undefined || req.query.limit !== undefined) {
      const per = Math.min(MAX_PER_PAGE, Math.max(1, parseInt(req.query.limit, 10) || 25)), page = Math.max(1, parseInt(req.query.page, 10) || 1);
      res.set({ "X-Page": String(page), "X-Per-Page": String(per) });
      return json(body.slice((page - 1) * per, page * per));
    }
    if (body.length > MAX_UNPAGED) { res.set("X-Truncated", "true"); return json(body.slice(0, MAX_UNPAGED)); }
    return json(body);
  };
  next();
});

const limit = (windowMin, max, msg) => rateLimit({ windowMs: windowMin * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
const tooMany = "Too many attempts. Please wait a few minutes and try again.";
if (process.env.NODE_ENV !== "test") {
  app.use("/api/auth/login", limit(15, 10, tooMany));
  app.use("/api/auth/send-otp", limit(10, 5, tooMany));
  app.use("/api/auth/register", limit(15, 10, tooMany));
  app.use("/api/auth/reset-password", limit(15, 10, tooMany));
  app.post(["/api/tour-requests", "/api/inquiries", "/api/applications/site", "/api/applications/guide"], limit(60, 10, "Too many requests. Please try again later."));
  app.post(/^\/api\/guides\/\d+\/messages$/, limit(60, 10, "Too many messages. Please try again later."));
  app.post(/^\/api\/messages\/with\/\d+$/, limit(10, 60, "You are sending messages too quickly. Please wait a little."));
  app.use("/api/uploads", limit(60, 20, "Too many uploads. Please try again later."));
  app.post("/api/community/*", limit(60, 40, "You are posting too fast. Please slow down."));
}

app.get("/api/health", (_req, res) => {
  let migrated = false;
  try { migrated = migrationStatus().every((m) => m.appliedAt); } catch { }
  res.json({ ok: migrated, features: { email: !!process.env.SMTP_HOST, sms: smsConfigured(), ...paymentSummary(), backups: process.env.BACKUP_EVERY_HOURS !== "0" } });
});
app.use("/api/auth", auth);
app.use("/api", catalog);
app.use("/api/bookings", bookings);
app.use("/api", notifications);
app.use("/api", reviews);
app.use("/api", requests);
app.use("/api/admin", admin);
app.use("/api/payments", payments);
app.use("/api/guides", guides);
app.use("/api/applications", applications);
app.use("/api/community", community);
app.use("/api/manager", manager);
app.use("/api/itineraries", itineraries);
app.use("/api/uploads", uploads);
app.use("/api/messages", chat);

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON in request body." });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Moksha Yatra API running on http://localhost:${port}`);
  if (process.env.NODE_ENV !== "test") { startBackupSchedule(); startUploadCleanup(); }
});
