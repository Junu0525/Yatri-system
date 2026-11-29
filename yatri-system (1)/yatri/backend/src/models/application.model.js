import { db, nextCode } from "../db.js";
import { markAttached } from "../uploads.js";

export const hasPendingGuideApplication = (email) => !!db.prepare("SELECT 1 FROM guide_applications WHERE email=? AND status='Pending'").get(email);
export const hasPendingSiteApplication = (email) => !!db.prepare("SELECT 1 FROM site_applications WHERE email=? AND status='Pending'").get(email);

export const latestSiteApplication = (email) =>
  db.prepare("SELECT id,name,status,created FROM site_applications WHERE email=? ORDER BY rowid DESC LIMIT 1").get(email);

export function createGuideApplication(a, files) {
  const id = nextCode("guide_applications", "GA");
  db.transaction(() => {
    db.prepare("INSERT INTO guide_applications (id,name,kind,place,email,phone,langs,docs,about,doc_files) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(id, a.name, a.kind, a.place, a.email, a.phone, a.langs, a.docs, a.about, JSON.stringify(files.map((f) => f.id)));
    markAttached(files);
  })();
  return id;
}

export function createSiteApplication(a, files) {
  const id = nextCode("site_applications", "SA");
  db.transaction(() => {
    db.prepare("INSERT INTO site_applications (id,name,tradition,province,district,manager,email,phone,reg,about,doc_files) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run(id, a.name, a.tradition, a.province, a.district, a.manager, a.email, a.phone, a.reg, a.about, JSON.stringify(files.map((f) => f.id)));
    markAttached(files);
  })();
  return id;
}
