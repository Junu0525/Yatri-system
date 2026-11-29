import fs from "node:fs";
import "dotenv/config";

const src = process.argv[2];
const target = process.env.DB_FILE || "moksha.db";
if (!src || !fs.existsSync(src)) { console.error("Usage: npm run restore -- <backup file>"); process.exit(1); }
if (fs.existsSync(target)) fs.copyFileSync(target, `${target}.before-restore`);
for (const ext of ["-wal", "-shm"]) fs.rmSync(target + ext, { force: true });
fs.copyFileSync(src, target);
console.log(`Restored ${src} -> ${target} (previous database saved as ${target}.before-restore). Start the server again.`);
