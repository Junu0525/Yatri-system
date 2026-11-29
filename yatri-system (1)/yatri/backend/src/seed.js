import fs from "fs";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { db } from "./db.js";

const data = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url)));
const extra = JSON.parse(fs.readFileSync(new URL("./seed-extra.json", import.meta.url)));
const force = process.argv.includes("--force");

if (process.argv.includes("--production")) {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase(), password = process.env.ADMIN_PASSWORD || "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) { console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in the environment first."); process.exit(1); }
  if (db.prepare("SELECT COUNT(*) c FROM users").get().c > 0) { console.error("This database already has users. seed:prod only works on an empty database."); process.exit(1); }
  db.transaction(() => {
    data.sites.forEach((s) => db.prepare("INSERT OR IGNORE INTO sites (id,name,location,image) VALUES (?,?,?,?)").run(s.id, s.name, s.location, s.image));
    data.services.forEach((s) => db.prepare("INSERT OR IGNORE INTO services (id,site_id,name,type,price,duration,active) VALUES (?,?,?,?,?,?,?)").run(s.id, s.siteId, s.name, s.type, s.price, s.duration, s.active ? 1 : 0));
    for (const [kind, rows] of Object.entries(extra.content)) rows.forEach((c, i) => db.prepare("INSERT OR IGNORE INTO content_items (id,kind,title,sub,sort) VALUES (?,?,?,?,?)").run(c.id, kind, c.title, c.sub, i));
    db.prepare("INSERT INTO users (name,email,password_hash,role,status,joined) VALUES (?,?,?, 'admin', 'Active', date('now'))").run(process.env.ADMIN_NAME || "Administrator", email, bcrypt.hashSync(password, 10));
  })();
  console.log(`Production data ready. Admin login: ${email}. Prices of the sample services are placeholders: review them in the admin dashboard before launch.`);
  process.exit(0);
}

function seedV2() {
  const empty = (t) => db.prepare(`SELECT COUNT(*) c FROM ${t}`).get().c === 0;
  const uidOf = (email) => db.prepare("SELECT id FROM users WHERE email=?").get(email)?.id;
  const unusable = () => bcrypt.hashSync(crypto.randomUUID(), 10);
  db.transaction(() => {
    if (empty("guide_profiles")) {
      for (const g of extra.guides) {
        let id = uidOf(g.email);
        if (!id) id = db.prepare("INSERT INTO users (name,email,phone,password_hash,role,langs,bio) VALUES (?,?,?,?, 'guide', ?, ?)").run(g.name, g.email, g.phone, unusable(), g.langs, g.bio).lastInsertRowid;
        const p = g.p;
        db.prepare("INSERT OR IGNORE INTO guide_profiles (user_id,kind,badge,place,specialty,dakshina,tradition,region,type,language,escort,remote,availability) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
          .run(id, p.kind, p.badge, p.place, p.specialty, p.dakshina, p.tradition, p.region, p.type, p.language, p.escort, p.remote, p.availability);
      }
      for (const r of extra.guideReviews) { const g = uidOf(r.guide), u = uidOf(r.by); if (g && u) db.prepare("INSERT OR IGNORE INTO guide_reviews (guide_id,user_id,rating,text) VALUES (?,?,?,?)").run(g, u, r.rating, r.text); }
    }
    if (empty("guide_applications")) for (const a of extra.guideApps) db.prepare("INSERT INTO guide_applications (id,name,kind,place,email,phone,langs,docs,status) VALUES (?,?,?,?,?,?,?,?,?)").run(a.id, a.name, a.kind, a.place, a.email, a.phone, a.langs, a.docs, a.status);
    if (empty("site_applications")) for (const a of extra.siteApps) db.prepare("INSERT INTO site_applications (id,name,tradition,province,district,manager,email,phone,reg,created,status) VALUES (?,?,?,?,?,?,?,?,?,?,?)").run(a.id, a.name, a.tradition, a.province, a.district, a.manager, a.email, a.phone, a.reg, a.created, a.status);
    if (empty("team_members") && db.prepare("SELECT 1 FROM sites WHERE id='pashupatinath'").get()) for (const t of extra.team) db.prepare("INSERT INTO team_members (site_id,name,role,phone) VALUES ('pashupatinath',?,?,?)").run(t.name, t.role, t.phone);
    if (empty("content_items")) for (const [kind, rows] of Object.entries(extra.content)) rows.forEach((c, i) => db.prepare("INSERT INTO content_items (id,kind,title,sub,sort) VALUES (?,?,?,?,?)").run(c.id, kind, c.title, c.sub, i));
    if (empty("circles")) for (const c of extra.circles) db.prepare("INSERT INTO circles (id,name,topic,base_members) VALUES (?,?,?,?)").run(c.id, c.name, c.topic, c.base);
    if (empty("discussions")) for (const d of extra.discussions) {
      const id = db.prepare("INSERT INTO discussions (category,type,title,body,author_label,trending,action,base_votes) VALUES (?,?,?,?,?,?,?,?)")
        .run(d.category, d.type, d.title, d.body, d.author, d.trending || 0, d.action, d.votes).lastInsertRowid;
      (d.replies || []).forEach((r) => db.prepare("INSERT INTO discussion_replies (discussion_id,author_label,text) VALUES (?,?,?)").run(id, r.by, r.text));
    }
    if (empty("reports")) {
      const first = db.prepare("SELECT id FROM discussions ORDER BY id LIMIT 1").get();
      db.prepare("INSERT INTO reports (id,target_type,target_id,target,reason,reporter) VALUES ('R-1001','discussion',?,'Post: Cheap guaranteed puja, DM me','Commercial touting','Tenzin Choedon')").run(first?.id ?? null);
      db.prepare("INSERT INTO reports (id,target,reason,reporter) VALUES ('R-1002','Comment by user Vikram Patel','Disrespectful language','Anonymous')").run();
    }
    if (empty("itineraries") && uidOf("pilgrim@demo.com")) db.prepare("INSERT INTO itineraries (user_id,title,start,days,stops) VALUES (?,?,?,?,?)")
      .run(uidOf("pilgrim@demo.com"), "Kartik Purnima at Muktinath", "2026-12-18", 5, JSON.stringify(["Pokhara", "Jomsom", "Muktinath", "Kagbeni"]));
    db.prepare("UPDATE bookings SET payment_status='Paid' WHERE status IN ('Confirmed','Completed') AND payment_status='Unpaid' AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.booking_id=bookings.id)").run();
  })();
}

const already = db.prepare("SELECT COUNT(*) c FROM users").get().c;
if (already && !force) { seedV2(); console.log("Base data already seeded (use --force to reseed everything)."); process.exit(0); }

const tx = db.transaction(() => {
  if (process.argv.includes("--force")) {
    for (const t of ["payments","payouts","discussion_votes","discussion_replies","scholar_questions","discussions","circle_members","circles","reports","guide_messages","chat_messages","guide_reviews","guide_profiles","guide_applications","site_applications","content_items","team_members","site_profiles","itineraries","bookings","notifications","reviews","saved_sites","closed_dates","tour_requests","inquiries","services","sites","users","audit_log","otps"]) db.exec(`DELETE FROM ${t}`);
  }
  const insSite = db.prepare("INSERT INTO sites (id,name,location,image) VALUES (?,?,?,?)");
  data.sites.forEach((s) => insSite.run(s.id, s.name, s.location, s.image));

  const insSvc = db.prepare("INSERT INTO services (id,site_id,name,type,price,duration,active) VALUES (?,?,?,?,?,?,?)");
  data.services.forEach((s) => insSvc.run(s.id, s.siteId, s.name, s.type, s.price, s.duration, s.active ? 1 : 0));

  const hashDemo = bcrypt.hashSync("demo123", 10);
  const insUser = db.prepare(`INSERT INTO users (name,email,phone,password_hash,role,status,country,site_id,langs,bio,available,joined)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  const uid = {};
  data.users.forEach((u) => {
    const r = insUser.run(u.name, u.email, u.phone, u.password === "demo123" ? hashDemo : bcrypt.hashSync(u.password + "-unused", 10),
      u.role, u.status, u.country ?? null, u.siteId ?? null, u.langs ?? null, u.bio ?? null, u.available === false ? 0 : 1, u.joined);
    uid[u.email] = r.lastInsertRowid;
  });

  const findSvc = db.prepare("SELECT id FROM services WHERE site_id=? AND name=?");
  const insBk = db.prepare(`INSERT INTO bookings (id,user_id,site_id,service_id,service_name,date,people,amount,offering,status,guide_id,guide_status,created)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const guideId = uid["guide@demo.com"];
  data.bookings.forEach((b) => {
    const s = findSvc.get(b.siteId, b.service);
    if (!s) return;
    insBk.run(b.id, uid[b.email], b.siteId, s.id, b.service, b.date, b.people, b.amount, b.amount, b.status,
      b.guide ? guideId : null, b.guide ? "Pending" : "", b.created);
  });

  const insRv = db.prepare("INSERT INTO reviews (user_id,site_id,rating,text,reply,date) VALUES (?,?,?,?,?,?)");
  data.reviews.forEach((r) => insRv.run(uid[r.email], r.siteId, r.rating, r.text, r.reply, r.date));

  for (const [email, ids] of Object.entries(data.saved))
    ids.forEach((id) => db.prepare("INSERT OR IGNORE INTO saved_sites VALUES (?,?)").run(uid[email], id));

  const insN = db.prepare("INSERT INTO notifications (role,text,read) VALUES (?,?,?)");
  data.notifications.forEach((n) => insN.run(n.role, n.text, n.read ? 1 : 0));

  const insTr = db.prepare(`INSERT INTO tour_requests (id,circuit_id,circuit,place,date,travelers,duration,transport,name,contact,email,user_id,status,created)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  data.tourRequests.forEach((t) => insTr.run(t.id, t.circuitId, t.circuit, t.place, t.date, t.travelers, t.duration, t.transport, t.name, t.contact, t.email, uid[t.email] ?? null, t.status, t.created));
  const insIq = db.prepare("INSERT INTO inquiries (id,circuit_id,circuit,message,contact,email,user_id,status,created) VALUES (?,?,?,?,?,?,?,?,?)");
  data.inquiries.forEach((q) => insIq.run(q.id, q.circuitId, q.circuit, q.message, q.contact, q.email, uid[q.email] ?? null, q.status, q.created));
  data.audit.forEach((a) => db.prepare("INSERT INTO audit_log (actor,action,created_at) VALUES (?,?,?)").run(a.actor, a.action, a.time));
});
tx();
seedV2();
console.log("Seeded. Demo logins (password demo123): pilgrim@demo.com, manager@demo.com, guide@demo.com, admin@demo.com");
