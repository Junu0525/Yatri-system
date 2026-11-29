import { clean, notify } from "../db.js";
import * as Community from "../models/community.model.js";

const TYPES = ["trending", "qa", "companions"];
const card = (d) => ({
  id: d.id, category: d.category, type: d.type, trending: !!d.trending, title: d.title, body: d.body,
  author: d.author, votes: d.votes, replies: d.replies, voted: !!d.voted, action: d.action || "Join Conversation",
  createdAt: d.created_at, updatedAt: d.updated_at,
});
const uid = (req) => req.user?.id ?? 0;

export function listDiscussions(req, res) {
  res.json(Community.searchDiscussions({
    viewerId: uid(req), type: TYPES.includes(req.query.type) ? req.query.type : null,
    trending: req.query.trending === "1", category: req.query.category, q: req.query.q,
  }).map(card));
}

export function getDiscussion(req, res) {
  const d = Community.findCard(uid(req), req.params.id);
  if (!d) return res.status(404).json({ error: "Discussion not found." });
  res.json({ ...card(d), replyList: Community.repliesOf(d.id) });
}

export function createDiscussion(req, res) {
  const title = clean(req.body.title, 200), body = clean(req.body.body, 3000);
  if (!title || !body) return res.status(400).json({ error: "A title and some text are required." });
  const type = TYPES.includes(req.body.type) ? req.body.type : "trending";
  const id = Community.createDiscussion(clean(req.body.category, 60) || "Community Discussion", type, title, body, req.user.id);
  res.status(201).json(card(Community.findCardAny(req.user.id, id)));
}

export function addReply(req, res) {
  const d = Community.findActiveDiscussion(req.params.id);
  if (!d) return res.status(404).json({ error: "Discussion not found." });
  const text = clean(req.body.text, 2000);
  if (!text) return res.status(400).json({ error: "Write something first." });
  const id = Community.addReply(d.id, req.user.id, text);
  if (d.user_id && d.user_id !== req.user.id) notify(d.user_id, null, `New reply on your discussion: ${d.title.slice(0, 60)}`);
  res.status(201).json({ id, text, author: req.user.name });
}

export function vote(req, res) {
  const d = Community.findActiveDiscussion(req.params.id);
  if (!d) return res.status(404).json({ error: "Discussion not found." });
  const voted = Community.toggleVote(d.id, req.user.id);
  res.json({ voted, votes: Community.findCardAny(req.user.id, d.id).votes });
}

export function removeDiscussion(req, res) {
  const d = Community.findDiscussion(req.params.id);
  if (!d) return res.status(404).json({ error: "Discussion not found." });
  if (req.user.role !== "admin" && d.user_id !== req.user.id) return res.status(403).json({ error: "You can only remove your own posts." });
  Community.removeDiscussion(d.id);
  res.json({ ok: true });
}
export function removeReply(req, res) {
  const x = Community.findReply(req.params.id);
  if (!x) return res.status(404).json({ error: "Reply not found." });
  if (req.user.role !== "admin" && x.user_id !== req.user.id) return res.status(403).json({ error: "You can only remove your own replies." });
  Community.removeReply(x.id);
  res.json({ ok: true });
}

function report(req, res, type, row, label) {
  const reason = clean(req.body.reason, 200);
  if (!reason) return res.status(400).json({ error: "Please tell us why you are reporting this." });
  if (Community.hasOpenReport(type, row.id, req.user.id)) return res.status(409).json({ error: "You have already reported this." });
  const id = Community.createReport(type, row.id, label, reason, req.user.id, req.user.name);
  notify(null, "admin", `A community ${type} was reported.`);
  res.status(201).json({ id });
}
export function reportDiscussion(req, res) {
  const d = Community.findActiveDiscussion(req.params.id);
  if (!d) return res.status(404).json({ error: "Discussion not found." });
  report(req, res, "discussion", d, `Post: ${d.title.slice(0, 80)}`);
}
export function reportReply(req, res) {
  const x = Community.findActiveReplyWithAuthor(req.params.id);
  if (!x) return res.status(404).json({ error: "Reply not found." });
  report(req, res, "reply", x, `Comment by ${x.who}`);
}

export const listCircles = (req, res) =>
  res.json(Community.listCircles(uid(req)).map((c) => ({ id: c.id, name: c.name, topic: c.topic, members: c.members, joined: !!c.joined })));
export function joinCircle(req, res) {
  if (!Community.circleExists(req.params.id)) return res.status(404).json({ error: "Circle not found." });
  Community.joinCircle(req.params.id, req.user.id); res.json({ ok: true });
}
export function leaveCircle(req, res) { Community.leaveCircle(req.params.id, req.user.id); res.json({ ok: true }); }

export function askScholar(req, res) {
  const question = clean(req.body.question, 1500);
  if (!question) return res.status(400).json({ error: "Please type your question." });
  const id = Community.addScholarQuestion(req.user.id, question);
  notify(null, "guide", "A pilgrim asked a new question for the scholars.");
  res.status(201).json({ id });
}
export const myScholarQuestions = (req, res) => res.json(Community.scholarQuestionsOf(req.user.id));
export const listScholarQuestions = (req, res) => res.json(Community.scholarQuestionsByStatus(req.query.status === "Answered" ? "Answered" : "Open"));
export function answerScholar(req, res) {
  const q = Community.findOpenScholarQuestion(req.params.id);
  if (!q) return res.status(404).json({ error: "Question not found or already answered." });
  const answer = clean(req.body.answer, 3000);
  if (!answer) return res.status(400).json({ error: "Write an answer first." });
  const discussionId = Community.answerScholarQuestion(q, answer, req.user.id);
  notify(q.user_id, null, "A scholar answered your question.");
  res.json({ ok: true, discussionId });
}
