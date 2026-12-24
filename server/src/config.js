import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = path.dirname(fileURLToPath(import.meta.url));
export const serverDir = path.resolve(srcDir, "..");
export const repoDir = path.resolve(serverDir, "..");

dotenv.config({ path: path.join(serverDir, ".env") });

const PLACEHOLDERS = /change-moi|changeme|example-secret|jwt_secret|password123/i;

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

const nodeEnv = env("NODE_ENV", "development");
const isProd = nodeEnv === "production";

const jwtSecret = env("JWT_SECRET");
if (jwtSecret.length < 32) throw new Error("JWT_SECRET manquant ou trop court (32 caractères minimum)");
if (isProd && (PLACEHOLDERS.test(jwtSecret) || jwtSecret.length < 48))
  throw new Error("JWT_SECRET trop faible pour la production (48 caractères aléatoires minimum)");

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
  jwtExpiresIn: env("JWT_EXPIRES_IN", "7d"),
  jwtIssuer: "learn-and-code",
  jwtAudience: "learn-and-code-web",
  clientOrigins,
  trustProxy: bool("TRUST_PROXY", isProd),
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
