import jwt from "jsonwebtoken";
import { env, assertJwtSecret } from "../config/env.js";

function signOptions(expiresIn) {
  return {
    expiresIn,
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  };
}

function verifyOptions() {
  return {
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  };
}

function assertServiceClaims(payload) {
  if (payload.iss !== env.jwtIssuer || payload.aud !== env.jwtAudience) {
    const error = new Error("Jeton émis pour un autre service.");
    error.name = "JsonWebTokenError";
    throw error;
  }
  if (payload.svc && payload.svc !== env.serviceId) {
    const error = new Error("Jeton émis pour un autre service.");
    error.name = "JsonWebTokenError";
    throw error;
  }
  return payload;
}

export function signAccessToken({ user, sessionId }) {
  assertJwtSecret();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      sid: sessionId,
      ver: user.tokenVersion ?? 0,
      typ: "access",
      svc: env.serviceId,
    },
    env.jwtSecret,
    signOptions(env.jwtExpiresIn),
  );
}

export function signTwoFactorToken(user) {
  assertJwtSecret();
  return jwt.sign(
    {
      sub: user.id,
      typ: "2fa",
      svc: env.serviceId,
    },
    env.jwtSecret,
    signOptions(env.twoFactorExpiresIn),
  );
}

export function verifyToken(token) {
  assertJwtSecret();
  const payload = jwt.verify(token, env.jwtSecret, verifyOptions());
  return assertServiceClaims(payload);
}
