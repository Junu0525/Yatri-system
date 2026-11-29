import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/community.controller.js";

const r = Router();
r.get("/discussions", c.listDiscussions);
r.get("/discussions/:id", c.getDiscussion);
r.post("/discussions", requireAuth(), c.createDiscussion);
r.post("/discussions/:id/replies", requireAuth(), c.addReply);
r.post("/discussions/:id/vote", requireAuth(), c.vote);
r.delete("/discussions/:id", requireAuth(), c.removeDiscussion);
r.delete("/replies/:id", requireAuth(), c.removeReply);
r.post("/discussions/:id/report", requireAuth(), c.reportDiscussion);
r.post("/replies/:id/report", requireAuth(), c.reportReply);
r.get("/circles", c.listCircles);
r.post("/circles/:id/join", requireAuth(), c.joinCircle);
r.delete("/circles/:id/join", requireAuth(), c.leaveCircle);
r.post("/scholar-questions", requireAuth(), c.askScholar);
r.get("/scholar-questions/mine", requireAuth(), c.myScholarQuestions);
r.get("/scholar-questions", requireAuth("guide", "admin"), c.listScholarQuestions);
r.patch("/scholar-questions/:id/answer", requireAuth("guide", "admin"), c.answerScholar);

export default r;
