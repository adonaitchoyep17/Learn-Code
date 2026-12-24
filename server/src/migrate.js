import { readFileSync } from "node:fs";
import { q, pool } from "./db.js";
import { log } from "./logger.js";

await q(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
log.info("schema_ready");
await pool.end();
