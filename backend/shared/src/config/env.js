function readNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readFlag(value) {
  return ["1", "true", "yes", "on"].includes(String(value || "").toLowerCase());
}

const SERVICE_DEFAULTS = {
  learncode: {
    port: 4000,
    frontendUrl: "http://localhost:5173",
    dbName: "learncode",
    dbUser: "learncode",
    jwtIssuer: "learncode",
    jwtAudience: "learncode-api",
    displayName: "Learn & Code",
    totpIssuer: "Learn & Code",
  },
  academie: {
    port: 4001,
    frontendUrl: "http://localhost:5174",
    dbName: "learncode_academie",
    dbUser: "academie",
    jwtIssuer: "academie",
    jwtAudience: "academie-api",
    displayName: "Académie Learn & Code",
    totpIssuer: "Académie Learn & Code",
  },
};

const serviceId = String(process.env.SERVICE_ID || "").trim();
const serviceDefaults = SERVICE_DEFAULTS[serviceId] || {
  port: 4000,
  frontendUrl: "http://localhost:5173",
  dbName: "learncode",
  dbUser: "learncode",
  jwtIssuer: "",
  jwtAudience: "",
  displayName: "API",
  totpIssuer: "Learn & Code",
};

const frontendUrl =
  process.env.FRONTEND_URL || process.env.CORS_ORIGIN || serviceDefaults.frontendUrl;
const adminFrontendUrl = String(process.env.ADMIN_FRONTEND_URL || "").replace(/\/$/, "");
const frontendUrls = [...new Set([frontendUrl, adminFrontendUrl].filter(Boolean))];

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

function readRetentionDays(value, fallback = 30) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(365, Math.max(1, Math.floor(parsed)));
}

const isVercel = Boolean(process.env.VERCEL);
const defaultConnectionLimit = isVercel || nodeEnv === "production" ? 2 : 10;

export const env = {
  nodeEnv,
  serviceId,
  displayName: serviceDefaults.displayName,
  totpIssuer: process.env.TOTP_ISSUER || serviceDefaults.totpIssuer,
  port: readNumber(process.env.PORT, serviceDefaults.port),
  frontendUrl,
  frontendUrls,
  corsOrigin: frontendUrl,
  jwtSecret: process.env.JWT_SECRET || "",
  jwtIssuer: process.env.JWT_ISSUER || serviceDefaults.jwtIssuer,
  jwtAudience: process.env.JWT_AUDIENCE || serviceDefaults.jwtAudience,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  twoFactorExpiresIn: process.env.TWO_FACTOR_EXPIRES_IN || "5m",
  encryptionKey: process.env.ENCRYPTION_KEY || "",
  authRateLimitWindowMs: readNumber(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  authRateLimitMax: readNumber(process.env.AUTH_RATE_LIMIT_MAX, 20),
  apiRateLimitWindowMs: readNumber(process.env.API_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  apiRateLimitMax: readNumber(process.env.API_RATE_LIMIT_MAX, 300),
  loginMaxFailures: readNumber(process.env.LOGIN_MAX_FAILURES, 5),
  loginLockMinutes: readNumber(process.env.LOGIN_LOCK_MINUTES, 15),
  loginEventRetentionDays: readRetentionDays(process.env.LOGIN_EVENT_RETENTION_DAYS, 30),
  trustProxy: process.env.TRUST_PROXY === "true",
  isVercel,
  netlifyProxySecret: process.env.NETLIFY_PROXY_SECRET || "",
  netlifySiteUrl: process.env.NETLIFY_SITE_URL || "",
  cronSecret: process.env.CRON_SECRET || "",
  allowDemoSeed: process.env.ALLOW_DEMO_SEED === "true",
  adminEmails: String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  chatMessageMaxLength: Math.min(500, Math.max(40, readNumber(process.env.CHAT_MESSAGE_MAX_LENGTH, 500))),
  chatRateLimitWindowMs: readNumber(process.env.CHAT_RATE_LIMIT_WINDOW_MS, 30_000),
  chatRateLimitMax: readNumber(process.env.CHAT_RATE_LIMIT_MAX, 8),
  seedDataPath: process.env.SEED_DATA_PATH || "",
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: readNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || serviceDefaults.dbUser,
    password: process.env.DB_PASSWORD || "",
    database:
      process.env.DB_NAME ||
      (nodeEnv === "production" ? "" : serviceDefaults.dbName),
    ssl: dbSslConfig(),
    allowPublicKeyRetrieval: nodeEnv !== "production",
    connectionLimit: Math.max(
      1,
      readNumber(process.env.DB_CONNECTION_LIMIT, defaultConnectionLimit),
    ),
  },
};

export function mysqlConnectionOptions({
  database = true,
  multipleStatements = false,
} = {}) {
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    ...(database ? { database: env.db.database } : {}),
    ssl: env.db.ssl,
    allowPublicKeyRetrieval: env.db.allowPublicKeyRetrieval,
    ...(multipleStatements ? { multipleStatements: true } : {}),
  };
}

const WEAK_SECRETS = new Set([
  "",
  "change-me",
  "change-me-jwt-secret-dev-only",
  "change-me-encryption-key-dev-only",
  "change-me-learncode-jwt-secret-dev-only",
  "change-me-learncode-encryption-key-dev-only",
  "change-me-academie-jwt-secret-dev-only",
  "change-me-academie-encryption-key-dev-only",
  "secret",
  "jwt-secret",
  "test-jwt-secret-learn-code",
  "test-encryption-key-learn-code",
  "test-jwt-secret-learncode",
  "test-encryption-key-learncode",
  "test-jwt-secret-academie",
  "test-encryption-key-academie",
]);

const PLACEHOLDER_SECRET = /change-me|changeme|example|dev-only|placeholder|learn-code|learncode|academie/i;

export function jwtSecretProblem(secret, currentNodeEnv = env.nodeEnv) {
  if (!secret) {
    return "JWT_SECRET est requis. Copie le fichier .env.example du service vers .env.";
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

export function serviceIdentityProblem(
  currentServiceId = env.serviceId,
  currentIssuer = env.jwtIssuer,
  currentAudience = env.jwtAudience,
) {
  if (!SERVICE_DEFAULTS[currentServiceId]) {
    return "SERVICE_ID doit valoir learncode ou academie.";
  }
  const expected = SERVICE_DEFAULTS[currentServiceId];
  if (currentIssuer !== expected.jwtIssuer) {
    return `JWT_ISSUER doit valoir ${expected.jwtIssuer} pour le service ${currentServiceId}.`;
  }
  if (currentAudience !== expected.jwtAudience) {
    return `JWT_AUDIENCE doit valoir ${expected.jwtAudience} pour le service ${currentServiceId}.`;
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
  const identityProblem = serviceIdentityProblem();
  if (identityProblem) {
    throw new Error(identityProblem);
  }
  const jwtProblem = jwtSecretProblem(env.jwtSecret, env.nodeEnv);
  if (jwtProblem) {
    throw new Error(jwtProblem);
  }
  const encryptionProblem = encryptionKeyProblem(env.encryptionKey, env.nodeEnv);
  if (encryptionProblem) {
    throw new Error(encryptionProblem);
  }
  if (env.netlifyProxySecret && env.netlifyProxySecret.length < 32) {
    throw new Error("NETLIFY_PROXY_SECRET trop court (32 caractères minimum).");
  }
  if (env.nodeEnv === "production" && env.cronSecret && env.cronSecret.length < 16) {
    throw new Error("CRON_SECRET trop court (16 caractères minimum).");
  }
  if (env.nodeEnv === "production" && !env.db.database) {
    throw new Error("DB_NAME est requis en production.");
  }
  if (env.nodeEnv === "production" && env.db.ssl == null) {
    throw new Error("TLS MySQL est obligatoire en production (DB_SSL=true).");
  }
}

export function isDemoSeedAllowed(currentNodeEnv = env.nodeEnv, allowDemoSeed = env.allowDemoSeed) {
  if (currentNodeEnv === "production" && !allowDemoSeed) {
    return false;
  }
  return true;
}

export { SERVICE_DEFAULTS };
