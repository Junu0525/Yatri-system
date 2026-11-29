import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../auth.js";
import { maxBytes } from "../uploads.js";
import * as c from "../controllers/upload.controller.js";

const r = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxBytes(), files: 1, fields: 5 } });

const receiveFile = (req, res, next) => upload.single("file")(req, res, (err) => {
  if (!err) return next();
  if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: `File is too large. Maximum is ${Math.round(maxBytes() / 1048576)} MB.` });
  return res.status(400).json({ error: "Upload failed. Send one file in the 'file' field." });
});

r.post("/", receiveFile, c.uploadFile);
r.get("/:id/file", c.getFile);
r.delete("/:id", requireAuth("manager", "admin", "guide", "pilgrim"), c.deleteFile);

export default r;
