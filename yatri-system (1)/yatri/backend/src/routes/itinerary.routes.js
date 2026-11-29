import { Router } from "express";
import { requireAuth } from "../auth.js";
import * as c from "../controllers/itinerary.controller.js";

const r = Router();
r.use(requireAuth("pilgrim"));
r.get("/", c.list);
r.post("/", c.create);
r.delete("/:id", c.remove);

export default r;
