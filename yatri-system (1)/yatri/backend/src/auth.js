import jwt from "jsonwebtoken";
import { db } from "./db.js";

const devMode = ["development", "test"].includes(process.env.NODE_ENV);
if (!process.env.JWT_SECRET && !devMode) throw new Error("JWT_SECRET is required unless NODE_ENV is development or test");
const SECRET = process.env.JWT_SECRET || "dev-only-secret";

export const signToken = (user) => jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: "7d" });

export const publicUser = (u) => u && ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, status: u.status,
  country: u.country, siteId: u.site_id, langs: u.langs, bio: u.bio, available: !!u.available, joined: u.joined,
});

export function authenticate(req, _res, next) {
  const h = req.headers.authorization || "";
  if (h.startsWith("Bearer ")) {
    try {
      const { sub } = jwt.verify(h.slice(7), SECRET);
      const u = db.prepare("SELECT * FROM users WHERE id=?").get(sub);
      if (u && u.status === "Active") req.user = u;
    } catch { }
  }
  next();
}

export const requireAuth = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: "Please log in." });
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: "You do not have access to this." });
  // A site manager can sign up before any site exists. Until an admin approves their site, they can only
  // use routes that name "applicant" (apply for a site / check the application).
  if (roles.length && req.user.role === "manager" && !req.user.site_id && !roles.includes("applicant"))
    return res.status(403).json({ error: "Your site has not been approved yet. Submit your site details from your dashboard." });
  next();
};
