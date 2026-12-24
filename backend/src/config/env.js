import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

dotenv.config({ path: path.join(backendRoot, ".env") });

function readNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readFlag(value) {
  return ["1", "true", "yes", "on"].includes(String(value || "").toLowerCase());
}

const frontendUrl =
  process.env.FRONTEND_URL || process.env.CORS_ORIGIN || "http://localhost:5173";

const nodeEnv = process.env.NODE_ENV || "development";

function dbSslConfig() {
  const explicit = process.env.DB_SSL;
  const enabled =
    explicit == null || explicit === ""
      ? nodeEnv === "production"
      : readFlag(explicit);
  if (!enabled) return undefined;

  const ssl = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
  };
  if (process.env.DB_SSL_CA) {
    ssl.ca = process.env.DB_SSL_CA.replace(/\\n/g, "\n");
  }
  return ssl;
}

export const env = {
  nodeEnv,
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
  allowDemoSeed: process.env.ALLOW_DEMO_SEED === "true",
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: readNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || "learncode",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "learncode",
    ssl: dbSslConfig(),
    allowPublicKeyRetrieval: nodeEnv !== "production",
  },
};

const WEAK_SECRETS = new Set([
  "",
  "change-me",
  "change-me-jwt-secret-dev-only",
  "change-me-encryption-key-dev-only",
  "secret",
  "jwt-secret",
  "test-jwt-secret-learn-code",
  "test-encryption-key-learn-code",
]);

const PLACEHOLDER_SECRET = /change-me|changeme|example|dev-only|placeholder|learn-code/i;

export function jwtSecretProblem(secret, currentNodeEnv = env.nodeEnv) {
  if (!secret) {
    return "JWT_SECRET est requis. Copie backend/.env.example vers backend/.env.";
  }
  if (currentNodeEnv === "production") {
    if (secret.length < 32 || WEAK_SECRETS.has(secret) || PLACEHOLDER_SECRET.test(secret)) {
      return "JWT_SECRET trop faible pour la production.";
    }
  }
  return null;
}

export function encryptionKeyProblem(secret, currentNodeEnv = env.nodeEnv) {
  if (currentNodeEnv !== "production") return null;
  if (!secret || secret.length < 32 || WEAK_SECRETS.has(secret) || PLACEHOLDER_SECRET.test(secret)) {
    return "ENCRYPTION_KEY trop faible pour la production (32 caractères aléatoires minimum).";
  }
  return null;
}

export function assertJwtSecret() {
  const problem = jwtSecretProblem(env.jwtSecret, env.nodeEnv);
  if (problem) {
    throw new Error(problem);
  }
}

export function assertSecurityConfig() {
  const jwtProblem = jwtSecretProblem(env.jwtSecret, env.nodeEnv);
  if (jwtProblem) {
    throw new Error(jwtProblem);
  }
  const encryptionProblem = encryptionKeyProblem(env.encryptionKey, env.nodeEnv);
  if (encryptionProblem) {
    throw new Error(encryptionProblem);
  }
}

export function isDemoSeedAllowed(currentNodeEnv = env.nodeEnv, allowDemoSeed = env.allowDemoSeed) {
  if (currentNodeEnv === "production" && !allowDemoSeed) {
    return false;
  }
  return true;
}
