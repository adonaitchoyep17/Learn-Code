import jwt from "jsonwebtoken";
import { env, assertJwtSecret } from "../config/env.js";

export function signAccessToken({ user, sessionId }) {
  assertJwtSecret();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      sid: sessionId,
      ver: user.tokenVersion ?? 0,
      typ: "access",
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export function signTwoFactorToken(user) {
  assertJwtSecret();
  return jwt.sign(
    {
      sub: user.id,
      typ: "2fa",
    },
    env.jwtSecret,
    { expiresIn: env.twoFactorExpiresIn },
  );
}

export function verifyToken(token) {
  assertJwtSecret();
  return jwt.verify(token, env.jwtSecret);
}
