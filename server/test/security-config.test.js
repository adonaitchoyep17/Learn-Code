import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5";
process.env.DATABASE_URL = "postgres://learncode:test@127.0.0.1:5432/learncode_test";
process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.LOG_REQUESTS = "false";

const {
  encryptionKeyProblem,
  isDemoSeedAllowed,
  isLowEntropySecret,
  secretProblem,
} = await import("../src/config.js");
const { sslConfig } = await import("../src/db.js");
const { getClientIp } = await import("../src/http.js");

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const strongJwt = "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5";
const strongEnc = "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo";

function runAssert(extraEnv) {
  return spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { assertSecurityConfig } from "./src/config.js";
       try {
         assertSecurityConfig();
         console.log("ok");
       } catch (error) {
         console.error(error.message);
         process.exit(1);
       }`,
    ],
    {
      cwd: serverRoot,
      encoding: "utf8",
      env: {
        ...process.env,
        DATABASE_URL: "postgres://learncode:test@127.0.0.1:5432/learncode",
        CLIENT_ORIGIN: "http://localhost:5173",
        ...extraEnv,
      },
    },
  );
}

describe("validation des secrets", () => {
  it("accepte un secret local hors production", () => {
    assert.equal(secretProblem("JWT_SECRET", "t".repeat(32), "development"), null);
  });

  it("refuse un secret manquant ou trop court", () => {
    assert.match(secretProblem("JWT_SECRET", "", "production"), /trop court/);
    assert.match(secretProblem("JWT_SECRET", "court-mais-pas-exemple", "production"), /trop court/);
  });

  it("refuse les valeurs d'exemple, learn-code et la faible entropie en production", () => {
    assert.equal(
      secretProblem("JWT_SECRET", "change-me-jwt-secret-dev-only-32chars", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
    assert.equal(
      secretProblem("JWT_SECRET", "xxxxlearn-codexxxxlearn-codexxxx12", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
    assert.equal(secretProblem("JWT_SECRET", "a".repeat(48), "production"), "JWT_SECRET trop faible pour la production.");
    assert.equal(
      secretProblem("JWT_SECRET", "abcabcabcabcabcabcabcabcabcabcab", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
    assert.equal(isLowEntropySecret("a".repeat(48)), true);
    assert.equal(isLowEntropySecret(strongJwt), false);
  });

  it("accepte un secret long et aléatoire en production", () => {
    assert.equal(secretProblem("JWT_SECRET", strongJwt, "production"), null);
  });

  it("contrôle ENCRYPTION_KEY seulement si elle est définie, et exige une valeur distincte", () => {
    assert.equal(encryptionKeyProblem("", strongJwt, "production"), null);
    assert.match(
      encryptionKeyProblem("change-me-encryption-key-dev-only", strongJwt, "production"),
      /ENCRYPTION_KEY/,
    );
    assert.equal(
      encryptionKeyProblem(strongJwt, strongJwt, "production"),
      "ENCRYPTION_KEY doit être distincte de JWT_SECRET.",
    );
    assert.equal(encryptionKeyProblem(strongEnc, strongJwt, "production"), null);
  });

  it("empêche le démarrage production avec un secret d'exemple", () => {
    const refused = runAssert({
      NODE_ENV: "production",
      JWT_SECRET: "change-me-jwt-secret-dev-only-32chars",
      CLIENT_ORIGIN: "https://learn-code-app-opal.vercel.app",
    });
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /JWT_SECRET trop faible/);

    const accepted = runAssert({
      NODE_ENV: "production",
      JWT_SECRET: strongJwt,
      ENCRYPTION_KEY: strongEnc,
      CLIENT_ORIGIN: "https://learn-code-app-opal.vercel.app",
    });
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(accepted.stdout, /ok/);
  });
});

describe("seed de démonstration", () => {
  it("autorise le seed hors production", () => {
    assert.equal(isDemoSeedAllowed("development", false), true);
    assert.equal(isDemoSeedAllowed("test", false), true);
  });

  it("bloque le seed en production sans ALLOW_DEMO_SEED", () => {
    assert.equal(isDemoSeedAllowed("production", false), false);
    assert.equal(isDemoSeedAllowed("production", true), true);
  });
});

describe("TLS PostgreSQL", () => {
  it("active TLS en production même sans sslmode", () => {
    const ssl = sslConfig({
      mode: "auto",
      databaseUrl: "postgres://learncode:x@ep-example.neon.tech/learncode",
      isProd: true,
      rejectUnauthorized: true,
    });
    assert.equal(Boolean(ssl), true);
  });

  it("conserve sslmode=require déjà présent dans DATABASE_URL", () => {
    const ssl = sslConfig({
      mode: "auto",
      databaseUrl: "postgres://learncode:x@ep-example.neon.tech/learncode?sslmode=require",
      isProd: true,
      rejectUnauthorized: true,
    });
    assert.deepEqual(ssl, { rejectUnauthorized: false });
  });

  it("n'impose pas TLS en local hors production", () => {
    const ssl = sslConfig({
      mode: "auto",
      databaseUrl: "postgres://learncode:x@127.0.0.1:5432/learncode",
      isProd: false,
      rejectUnauthorized: true,
    });
    assert.equal(ssl, false);
  });
});

describe("adresse IP journalisée", () => {
  it("ignore X-Forwarded-For si trust proxy est faux", () => {
    const req = {
      headers: { "x-forwarded-for": "203.0.113.10" },
      socket: { remoteAddress: "127.0.0.1" },
    };
    assert.equal(getClientIp(req, false), "127.0.0.1");
  });

  it("lit X-Forwarded-For seulement si trust proxy est vrai", () => {
    const req = {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
      socket: { remoteAddress: "127.0.0.1" },
    };
    assert.equal(getClientIp(req, true), "203.0.113.10");
  });
});
