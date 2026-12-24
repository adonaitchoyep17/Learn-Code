import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = path.dirname(fileURLToPath(import.meta.url));
export const serverDir = path.resolve(srcDir, "..");
export const repoDir = path.resolve(serverDir, "..");

dotenv.config({ path: path.join(serverDir, ".env") });

const PLACEHOLDERS = /change-moi|changeme|change-me|example-secret|example|jwt_secret|password123|dev-only|placeholder|learn-code/i;

const WEAK_SECRETS = new Set([
  "",
  "change-me",
  "change-moi",
  "secret",
  "jwt-secret",
  "jwt_secret",
]);

function env(name, fallback = "") {
  const v = process.env[name];
  return v == null || v === "" ? fallback : v;
}

function bool(name, fallback) {
  const v = env(name);
  if (!v) return fallback;
  return ["1", "true", "yes", "on"].includes(v.toLowerCase());
}

function int(name, fallback, min, max) {
  const n = Number(env(name, String(fallback)));
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${name} invalide (${min}–${max})`);
  return n;
}

function parseOrigins(raw) {
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function distinctCharCount(secret) {
  return new Set(String(secret || "")).size;
}

export function isLowEntropySecret(secret) {
  const value = String(secret || "");
  if (!value) return true;
  if ([...value].every((ch) => ch === value[0])) return true;
  return distinctCharCount(value) < 10;
}

export function secretProblem(name, secret, currentNodeEnv = process.env.NODE_ENV || "development") {
  if (!secret) {
    return `${name} manquant ou trop court (32 caractères minimum)`;
  }
  if (secret.length < 32) {
    return `${name} manquant ou trop court (32 caractères minimum)`;
  }
  if (currentNodeEnv === "production") {
    if (
      WEAK_SECRETS.has(secret) ||
      PLACEHOLDERS.test(secret) ||
      secret.toLowerCase().includes("learn-code") ||
      isLowEntropySecret(secret)
    ) {
      return `${name} trop faible pour la production.`;
    }
  }
  return null;
}

export function encryptionKeyProblem(
  secret,
  jwtSecret,
  currentNodeEnv = process.env.NODE_ENV || "development",
) {
  if (!secret) return null;
  const problem = secretProblem("ENCRYPTION_KEY", secret, currentNodeEnv);
  if (problem) return problem;
  if (jwtSecret && secret === jwtSecret) {
    return "ENCRYPTION_KEY doit être distincte de JWT_SECRET.";
  }
  return null;
}

export function isDemoSeedAllowed(
  currentNodeEnv = process.env.NODE_ENV || "development",
  allowDemoSeed = process.env.ALLOW_DEMO_SEED === "true",
) {
  if (currentNodeEnv === "production" && !allowDemoSeed) return false;
  return true;
}

export function assertSecurityConfig({
  nodeEnv = process.env.NODE_ENV || "development",
  jwtSecret = process.env.JWT_SECRET || "",
  encryptionKey = process.env.ENCRYPTION_KEY || "",
} = {}) {
  const jwtIssue = secretProblem("JWT_SECRET", jwtSecret, nodeEnv);
  if (jwtIssue) throw new Error(jwtIssue);
  const encryptionIssue = encryptionKeyProblem(encryptionKey, jwtSecret, nodeEnv);
  if (encryptionIssue) throw new Error(encryptionIssue);
}

const nodeEnv = env("NODE_ENV", "development");
const isProd = nodeEnv === "production";

const jwtSecret = env("JWT_SECRET");
const encryptionKey = env("ENCRYPTION_KEY");
assertSecurityConfig({ nodeEnv, jwtSecret, encryptionKey });

const databaseUrl = env("DATABASE_URL");
if (!databaseUrl) throw new Error("DATABASE_URL manquant (voir server/.env.example)");
if (isProd && PLACEHOLDERS.test(databaseUrl)) throw new Error("DATABASE_URL contient encore un mot de passe d'exemple");

const clientOrigins = parseOrigins(env("CLIENT_ORIGIN", isProd ? "" : "http://localhost:5173,http://127.0.0.1:5173"));
if (isProd && clientOrigins.length === 0) throw new Error("CLIENT_ORIGIN manquant en production");

const cookieSameSite = env("COOKIE_SAMESITE", "lax").toLowerCase();
if (!["lax", "strict", "none"].includes(cookieSameSite)) throw new Error("COOKIE_SAMESITE doit être lax, strict ou none");
const cookieSecure = bool("COOKIE_SECURE", isProd || cookieSameSite === "none");
if (cookieSameSite === "none" && !cookieSecure) throw new Error("COOKIE_SAMESITE=none exige COOKIE_SECURE=true");

export const config = {
  nodeEnv,
  isProd,
  port: int("PORT", 4000, 1, 65535),
  databaseUrl,
  jwtSecret,
  encryptionKey,
  jwtExpiresIn: env("JWT_EXPIRES_IN", "7d"),
  jwtIssuer: "learn-and-code",
  jwtAudience: "learn-and-code-web",
  clientOrigins,
  trustProxy: bool("TRUST_PROXY", false),
  allowDemoSeed: process.env.ALLOW_DEMO_SEED === "true",
  serveClient: bool("SERVE_CLIENT", isProd),
  clientDist: env("CLIENT_DIST", path.join(repoDir, "client", "dist")),
  cookieName: "lc_session",
  cookieSecure,
  cookieSameSite,
  cookieDomain: env("COOKIE_DOMAIN") || undefined,
  sessionMaxAgeMs: int("SESSION_DAYS", 7, 1, 30) * 24 * 60 * 60 * 1000,
  pgPoolMax: int("PG_POOL_MAX", 10, 1, 50),
  pgSsl: env("PGSSLMODE", env("DATABASE_SSL", "auto")).toLowerCase(),
  pgSslRejectUnauthorized: bool("DB_SSL_REJECT_UNAUTHORIZED", true),
  logRequests: bool("LOG_REQUESTS", true),
};
