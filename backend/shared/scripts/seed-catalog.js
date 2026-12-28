import { closePool } from "../src/config/db.js";
import { seedCatalog } from "./seed.js";

seedCatalog()
  .catch((error) => {
    console.error("Échec du chargement du catalogue :", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
