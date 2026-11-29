import { db } from "../db.js";

export const findById = (id) => db.prepare("SELECT * FROM uploads WHERE id=?").get(id);
export const findImageById = (id) => db.prepare("SELECT * FROM uploads WHERE id=? AND purpose='image'").get(id);
export const insert = ({ id, filename, originalName, mime, size, purpose, userId }) =>
  db.prepare("INSERT INTO uploads (id,filename,original_name,mime,size,purpose,user_id) VALUES (?,?,?,?,?,?,?)").run(id, filename, originalName, mime, size, purpose, userId);
export const markAttached = (id) => db.prepare("UPDATE uploads SET attached=1 WHERE id=?").run(id);
export const remove = (id) => db.prepare("DELETE FROM uploads WHERE id=?").run(id);
