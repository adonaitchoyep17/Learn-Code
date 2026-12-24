import { pingDatabase } from "../config/db.js";

export async function getHealth(_req, res) {
  const database = await pingDatabase();

  res.json({
    status: "ok",
    service: "learn-code-api",
    database: database.ok ? "up" : "down",
  });
}
