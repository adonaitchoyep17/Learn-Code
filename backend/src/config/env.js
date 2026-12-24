import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

dotenv.config({ path: path.join(backendRoot, ".env") });

function readNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const frontendUrl =
  process.env.FRONTEND_URL || process.env.CORS_ORIGIN || "http://localhost:5173";

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: readNumber(process.env.PORT, 3000),
  frontendUrl,
  corsOrigin: frontendUrl,
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  twoFactorExpiresIn: process.env.TWO_FACTOR_EXPIRES_IN || "5m",
  encryptionKey: process.env.ENCRYPTION_KEY || "",
  authRateLimitWindowMs: readNumber(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  authRateLimitMax: readNumber(process.env.AUTH_RATE_LIMIT_MAX, 20),
  apiRateLimitWindowMs: readNumber(process.env.API_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  apiRateLimitMax: readNumber(process.env.API_RATE_LIMIT_MAX, 300),
  loginMaxFailures: readNumber(process.env.LOGIN_MAX_FAILURES, 5),
  loginLockMinutes: readNumber(process.env.LOGIN_LOCK_MINUTES, 15),
  trustProxy: process.env.TRUST_PROXY === "true",
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: readNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || "learncode",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "learncode",
  },
};

const WEAK_SECRETS = new Set([
  "",
  "change-me",
  "change-me-jwt-secret-dev-only",
  "secret",
  "jwt-secret",
]);

export function assertJwtSecret() {
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET est requis. Copie backend/.env.example vers backend/.env.");
  }
}

export function assertSecurityConfig() {
  assertJwtSecret();
  if (env.nodeEnv === "production") {
    if (env.jwtSecret.length < 32 || WEAK_SECRETS.has(env.jwtSecret)) {
      throw new Error("JWT_SECRET trop faible pour la production.");
    }
    if (!env.encryptionKey || env.encryptionKey.length < 32) {
      throw new Error("ENCRYPTION_KEY (32 caractères minimum) est requis en production.");
    }
  }
}
