import { env } from "../config/env.js";
import { createSession } from "../models/session.model.js";
import { randomId } from "../utils/crypto.js";
import { signAccessToken } from "../utils/jwt.js";
import { sessionExpiryDate } from "../utils/requestMeta.js";
import { toPublicUser } from "../utils/serialize.js";

export async function issueAuthSession(userRow, meta) {
  const sessionId = randomId();
  const expiresAt = sessionExpiryDate(env.jwtExpiresIn);
  await createSession({
    id: sessionId,
    userId: userRow.id,
    userAgent: meta.userAgent,
    ip: meta.ip,
    expiresAt,
  });

  const user = toPublicUser(userRow);
  const token = signAccessToken({
    user: { ...user, tokenVersion: Number(userRow.token_version ?? 0) },
    sessionId,
  });

  return { token, user, sessionId };
}
