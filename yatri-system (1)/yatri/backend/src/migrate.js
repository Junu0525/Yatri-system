import { migrationStatus, migrate } from "./db.js";
migrate();
for (const m of migrationStatus()) console.log(`${m.appliedAt ? "applied " : "PENDING "} v${m.version}  ${m.name}${m.appliedAt ? "  (" + m.appliedAt + ")" : ""}`);
