import { createApp } from "./app.js";
import { config } from "./config.js";
import { pool, ping } from "./db.js";
import { log } from "./logger.js";

const app = createApp();

try {
  await ping();
} catch (e) {
  log.error("database_unreachable", { error: e.message });
  process.exit(1);
}

const server = app.listen(config.port, "0.0.0.0", () => {
  log.info("api_started", {
    port: config.port,
    env: config.nodeEnv,
    client: app.locals.servingClient ? config.clientDist : false,
  });
});

async function shutdown(signal) {
  log.info("shutdown", { signal });
  server.close(async () => {
    try { await pool.end(); } catch { /* déjà fermé */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => log.error("unhandled_rejection", { error: String(err) }));
process.on("uncaughtException", (err) => {
  log.error("uncaught_exception", { error: err.message, stack: err.stack });
  process.exit(1);
});
