import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { pingDatabase } from "./config/db.js";

if (!env.jwtSecret) {
  console.warn("JWT_SECRET manquant : les routes d'authentification échoueront.");
}

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`API Learn & Code démarrée sur http://localhost:${env.port}`);
});

pingDatabase().then((result) => {
  if (result.ok) {
    console.log("MySQL : connexion établie");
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
