import { env } from "../config/env.js";
import { purgeExpiredLoginEvents } from "../services/login-events.service.js";
import { errors } from "../utils/errors.js";

function readBearer(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string") return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export async function purgeLoginEvents(req, res) {
  const secret = env.cronSecret || process.env.CRON_SECRET || "";
  const token = readBearer(req);
  if (!secret || token !== secret) {
    throw errors.unauthorized("Authentification cron requise.");
  }

  const result = await purgeExpiredLoginEvents({ force: true });
  res.json({
    ok: true,
    deleted: result.deleted,
    retentionDays: result.retentionDays,
  });
}
