import { createApp } from "./app.js";
import { env, assertSecurityConfig } from "./config/env.js";
import { pingDatabase } from "./config/db.js";
import { maybePurgeExpiredLoginEvents } from "./services/login-events.service.js";

export function startServer() {
  assertSecurityConfig();

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`API ${env.displayName} (${env.serviceId}) démarrée sur http://localhost:${env.port}`);
  });

  pingDatabase().then((result) => {
    if (result.ok) {
      console.log("MySQL : connexion établie");
      maybePurgeExpiredLoginEvents();
    } else {
      console.warn(`MySQL : indisponible (${result.error}). L'API continue de répondre.`);
    }
  });

  function shutdown(signal) {
    console.log(`Arrêt demandé (${signal})`);
    server.close(() => process.exit(0));
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  return server;
}
