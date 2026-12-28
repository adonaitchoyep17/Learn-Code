import { closePool } from "../src/config/db.js";
import { purgeExpiredLoginEvents } from "../src/services/login-events.service.js";

purgeExpiredLoginEvents({ force: true })
  .then((result) => {
    console.log(
      `Purge des journaux terminée : ${result.deleted} ligne(s) de plus de ${result.retentionDays} jour(s).`,
    );
  })
  .catch((error) => {
    console.error("Échec de la purge des journaux :", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
