import { db } from "../db.js";

const iso = (s) => (s ? s.replace(" ", "T") + "Z" : null);
const active = (u) => !!u && u.status === "Active" && u.role !== "admin";

export const hasThread = (a, b) =>
  !!db.prepare("SELECT 1 FROM chat_messages WHERE (from_id=? AND to_id=?) OR (from_id=? AND to_id=?) LIMIT 1").get(a, b, b, a);

// Who may START a conversation with whom (replying inside an existing thread is always allowed).
//   pilgrim -> guide, listed site manager
//   guide   -> listed site manager, pilgrims who booked that guide
//   manager -> guides, pilgrims who booked at the manager's site
export function canMessage(me, other) {
  if (!active(me) || !active(other) || me.id === other.id) return false;
  if (hasThread(me.id, other.id)) return true;
  if (other.role === "manager" && !other.site_id) return false;
  switch (`${me.role}>${other.role}`) {
    case "pilgrim>guide": case "pilgrim>manager": case "guide>manager": case "manager>guide": return true;
    case "guide>pilgrim": return !!db.prepare("SELECT 1 FROM bookings WHERE guide_id=? AND user_id=? LIMIT 1").get(me.id, other.id);
    case "manager>pilgrim": return !!me.site_id && !!db.prepare("SELECT 1 FROM bookings WHERE site_id=? AND user_id=? LIMIT 1").get(me.site_id, other.id);
    default: return false;
  }
}

const base = "SELECT u.id,u.name,u.role,s.name AS site FROM users u LEFT JOIN sites s ON s.id=u.site_id WHERE u.status='Active' AND u.id<>? AND u.name LIKE ?";
export function contacts(me, q) {
  const like = `%${String(q || "").trim()}%`;
  const guides = () => db.prepare(base + " AND u.role='guide' ORDER BY u.name LIMIT 50").all(me.id, like);
  const managers = () => db.prepare(base + " AND u.role='manager' AND u.site_id IS NOT NULL ORDER BY s.name LIMIT 50").all(me.id, like);
  const pilgrims = (col, val) => db.prepare(
    `SELECT DISTINCT u.id,u.name,u.role,NULL AS site FROM users u JOIN bookings b ON b.user_id=u.id
     WHERE b.${col}=? AND u.status='Active' AND u.id<>? AND u.name LIKE ? ORDER BY u.name LIMIT 50`).all(val, me.id, like);
  if (me.role === "pilgrim") return [...guides(), ...managers()];
  if (me.role === "guide") return [...managers(), ...pilgrims("guide_id", me.id)];
  if (me.role === "manager") return [...guides(), ...(me.site_id ? pilgrims("site_id", me.site_id) : [])];
  return [];
}

export function threads(me) {
  return db.prepare(`
    SELECT u.id,u.name,u.role,s.name AS site,
      (SELECT body FROM chat_messages m WHERE (m.from_id=u.id AND m.to_id=?) OR (m.from_id=? AND m.to_id=u.id) ORDER BY m.id DESC LIMIT 1) AS last_body,
      (SELECT MAX(m.id) FROM chat_messages m WHERE (m.from_id=u.id AND m.to_id=?) OR (m.from_id=? AND m.to_id=u.id)) AS last_id,
      (SELECT created_at FROM chat_messages m WHERE (m.from_id=u.id AND m.to_id=?) OR (m.from_id=? AND m.to_id=u.id) ORDER BY m.id DESC LIMIT 1) AS last_at,
      (SELECT COUNT(*) FROM chat_messages m WHERE m.from_id=u.id AND m.to_id=? AND m.read=0) AS unread
    FROM users u LEFT JOIN sites s ON s.id=u.site_id
    WHERE u.id IN (SELECT to_id FROM chat_messages WHERE from_id=? UNION SELECT from_id FROM chat_messages WHERE to_id=?)
    ORDER BY last_id DESC LIMIT 100`).all(me, me, me, me, me, me, me, me, me)
    .map((r) => ({ id: r.id, name: r.name, role: r.role, site: r.site, last: r.last_body, at: iso(r.last_at), unread: r.unread }));
}

export function thread(me, other) {
  db.prepare("UPDATE chat_messages SET read=1 WHERE from_id=? AND to_id=? AND read=0").run(other, me);
  return db.prepare(
    `SELECT id,from_id,body,created_at FROM chat_messages WHERE (from_id=? AND to_id=?) OR (from_id=? AND to_id=?)
     ORDER BY id DESC LIMIT 300`).all(me, other, other, me).reverse()
    .map((m) => ({ id: m.id, mine: m.from_id === me, body: m.body, at: iso(m.created_at) }));
}

export const unreadFrom = (to, from) => db.prepare("SELECT COUNT(*) n FROM chat_messages WHERE from_id=? AND to_id=? AND read=0").get(from, to).n;
export const unreadCount = (me) => db.prepare("SELECT COUNT(*) n FROM chat_messages WHERE to_id=? AND read=0").get(me).n;

export function send(from, to, body) {
  const id = db.prepare("INSERT INTO chat_messages (from_id,to_id,body) VALUES (?,?,?)").run(from, to, body).lastInsertRowid;
  const m = db.prepare("SELECT id,body,created_at FROM chat_messages WHERE id=?").get(id);
  return { id: m.id, mine: true, body: m.body, at: iso(m.created_at) };
}
