import { pingDatabase } from "../config/db.js";
import { env } from "../config/env.js";

export async function getHealth(_req, res) {
  const database = await pingDatabase();

  res.json({
    status: "ok",
    service: env.serviceId,
    database: database.ok ? "up" : "down",
  });
}
