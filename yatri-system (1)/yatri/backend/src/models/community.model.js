import { db, nextCode } from "../db.js";

const LIST = `SELECT d.*, COALESCE(u.name, d.author_label, 'Pilgrim') author,
    d.base_votes + (SELECT COUNT(*) FROM discussion_votes v WHERE v.discussion_id=d.id) votes,
    (SELECT COUNT(*) FROM discussion_replies x WHERE x.discussion_id=d.id AND x.status='Active') replies,
    EXISTS (SELECT 1 FROM discussion_votes v WHERE v.discussion_id=d.id AND v.user_id=?) voted
  FROM discussions d LEFT JOIN users u ON u.id=d.user_id`;

export function searchDiscussions({ viewerId, type, trending, category, q }) {
  const where = ["d.status='Active'"], args = [viewerId];
  if (type) { where.push("d.type=?"); args.push(type); }
  if (trending) where.push("(d.type='trending' OR d.trending=1)");
  if (category) { where.push("d.category LIKE ?"); args.push(`%${String(category).slice(0, 60)}%`); }
  if (q) { where.push("(d.title || ' ' || d.body || ' ' || d.category) LIKE ?"); args.push(`%${String(q).slice(0, 80)}%`); }
  return db.prepare(`${LIST} WHERE ${where.join(" AND ")} ORDER BY d.updated_at DESC, d.id DESC LIMIT 100`).all(...args);
}
export const findCard = (viewerId, id) => db.prepare(`${LIST} WHERE d.id=? AND d.status='Active'`).get(viewerId, id);
export const findCardAny = (viewerId, id) => db.prepare(`${LIST} WHERE d.id=?`).get(viewerId, id);
export const repliesOf = (discussionId) => db.prepare(`SELECT x.id, x.text, x.created_at createdAt, COALESCE(u.name, x.author_label, 'Pilgrim') author, u.role
  FROM discussion_replies x LEFT JOIN users u ON u.id=x.user_id WHERE x.discussion_id=? AND x.status='Active' ORDER BY x.id`).all(discussionId);
export function createDiscussion(category, type, title, body, userId) {
  return db.prepare("INSERT INTO discussions (category,type,title,body,user_id) VALUES (?,?,?,?,?)").run(category, type, title, body, userId).lastInsertRowid;
}
export const findActiveDiscussion = (id) => db.prepare("SELECT * FROM discussions WHERE id=? AND status='Active'").get(id);
export const findDiscussion = (id) => db.prepare("SELECT * FROM discussions WHERE id=?").get(id);
export const removeDiscussion = (id) => db.prepare("UPDATE discussions SET status='Removed' WHERE id=?").run(id);

export function addReply(discussionId, userId, text) {
  const id = db.prepare("INSERT INTO discussion_replies (discussion_id,user_id,text) VALUES (?,?,?)").run(discussionId, userId, text).lastInsertRowid;
  db.prepare("UPDATE discussions SET updated_at=datetime('now') WHERE id=?").run(discussionId);
  return id;
}
export const findReply = (id) => db.prepare("SELECT * FROM discussion_replies WHERE id=?").get(id);
export const findActiveReplyWithAuthor = (id) => db.prepare(`SELECT x.*, COALESCE(u.name, x.author_label, 'a user') who FROM discussion_replies x LEFT JOIN users u ON u.id=x.user_id WHERE x.id=? AND x.status='Active'`).get(id);
export const removeReply = (id) => db.prepare("UPDATE discussion_replies SET status='Removed' WHERE id=?").run(id);

export function toggleVote(discussionId, userId) {
  const had = db.prepare("DELETE FROM discussion_votes WHERE discussion_id=? AND user_id=?").run(discussionId, userId).changes;
  if (!had) db.prepare("INSERT INTO discussion_votes VALUES (?,?)").run(discussionId, userId);
  return !had;
}

export const hasOpenReport = (type, targetId, reporterId) => !!db.prepare("SELECT 1 FROM reports WHERE target_type=? AND target_id=? AND reporter_id=? AND status='Open'").get(type, targetId, reporterId);
export function createReport(type, targetId, label, reason, reporterId, reporterName) {
  const id = nextCode("reports", "R");
  db.prepare("INSERT INTO reports (id,target_type,target_id,target,reason,reporter_id,reporter) VALUES (?,?,?,?,?,?,?)").run(id, type, targetId, label, reason, reporterId, reporterName);
  return id;
}

export const listCircles = (viewerId) => db.prepare(`SELECT c.*, c.base_members + (SELECT COUNT(*) FROM circle_members m WHERE m.circle_id=c.id) members,
  EXISTS (SELECT 1 FROM circle_members m WHERE m.circle_id=c.id AND m.user_id=?) joined FROM circles c ORDER BY c.name`).all(viewerId);
export const circleExists = (id) => !!db.prepare("SELECT 1 FROM circles WHERE id=?").get(id);
export const joinCircle = (circleId, userId) => db.prepare("INSERT OR IGNORE INTO circle_members VALUES (?,?)").run(circleId, userId);
export const leaveCircle = (circleId, userId) => db.prepare("DELETE FROM circle_members WHERE circle_id=? AND user_id=?").run(circleId, userId);

export const addScholarQuestion = (userId, question) => db.prepare("INSERT INTO scholar_questions (user_id,question) VALUES (?,?)").run(userId, question).lastInsertRowid;
export const scholarQuestionsOf = (userId) => db.prepare("SELECT id,question,status,answer,discussion_id discussionId,created_at createdAt FROM scholar_questions WHERE user_id=? ORDER BY id DESC").all(userId);
export const scholarQuestionsByStatus = (status) => db.prepare(`SELECT q.id,q.question,q.status,q.created_at createdAt,u.name asker FROM scholar_questions q JOIN users u ON u.id=q.user_id
  WHERE q.status=? ORDER BY q.id`).all(status);
export const findOpenScholarQuestion = (id) => db.prepare("SELECT * FROM scholar_questions WHERE id=? AND status='Open'").get(id);
export function answerScholarQuestion(q, answer, answeredBy) {
  return db.transaction(() => {
    const d = db.prepare("INSERT INTO discussions (category,type,title,body,user_id,action) VALUES ('Ask a Scholar','qa',?,?,?,'Read Answers')")
      .run(q.question.slice(0, 200), q.question, q.user_id).lastInsertRowid;
    db.prepare("INSERT INTO discussion_replies (discussion_id,user_id,text) VALUES (?,?,?)").run(d, answeredBy, answer);
    db.prepare("UPDATE scholar_questions SET status='Answered', answer=?, answered_by=?, discussion_id=? WHERE id=?").run(answer, answeredBy, d, q.id);
    return d;
  })();
}
