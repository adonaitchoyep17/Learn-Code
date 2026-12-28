import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  encryptionKeyProblem,
  isDemoSeedAllowed,
  jwtSecretProblem,
  serviceIdentityProblem,
} from "../src/config/env.js";

const sharedRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function runAssertSecurityConfig(extraEnv) {
  return spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { assertSecurityConfig } from "./src/config/env.js";
       try {
         assertSecurityConfig();
         console.log("ok");
       } catch (error) {
         console.error(error.message);
         process.exit(1);
       }`,
    ],
    {
      cwd: sharedRoot,
      encoding: "utf8",
      env: {
        ...process.env,
        ...extraEnv,
      },
    },
  );
}

describe("validation JWT_SECRET", () => {
  it("accepte la valeur d'exemple hors production", () => {
    assert.equal(jwtSecretProblem("change-me-learncode-jwt-secret-dev-only", "development"), null);
    assert.equal(jwtSecretProblem("test-jwt-secret-learncode", "test"), null);
    assert.equal(jwtSecretProblem("test-jwt-secret-academie", "test"), null);
  });

  it("refuse un secret vide", () => {
    assert.match(jwtSecretProblem("", "development"), /JWT_SECRET est requis/);
    assert.match(jwtSecretProblem("", "production"), /JWT_SECRET est requis/);
  });

  it("refuse la valeur d'exemple et les secrets trop courts en production", () => {
    assert.equal(
      jwtSecretProblem("change-me-learncode-jwt-secret-dev-only", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
    assert.equal(
      jwtSecretProblem("court-mais-pas-exemple", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
    assert.equal(
      jwtSecretProblem("ceci-est-un-secret-change-me-encore-plus-long", "production"),
      "JWT_SECRET trop faible pour la production.",
    );
  });

  it("accepte un secret long et aléatoire en production", () => {
    assert.equal(
      jwtSecretProblem("k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5", "production"),
      null,
    );
  });

  it("refuse ENCRYPTION_KEY d'exemple en production", () => {
    assert.match(
      encryptionKeyProblem("change-me-learncode-encryption-key-dev-only", "production"),
      /ENCRYPTION_KEY trop faible/,
    );
    assert.equal(
      encryptionKeyProblem("p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo", "production"),
      null,
    );
  });

  it("empêche le démarrage production avec le secret d'exemple", () => {
    const refused = runAssertSecurityConfig({
      NODE_ENV: "production",
      JWT_SECRET: "change-me-learncode-jwt-secret-dev-only",
      ENCRYPTION_KEY: "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo",
    });
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /JWT_SECRET trop faible/);

    const accepted = runAssertSecurityConfig({
      NODE_ENV: "production",
      JWT_SECRET: "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5",
      ENCRYPTION_KEY: "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo",
    });
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(accepted.stdout, /ok/);
  });
});

describe("identité de service", () => {
  it("exige SERVICE_ID, JWT_ISSUER et JWT_AUDIENCE cohérents", () => {
    assert.equal(serviceIdentityProblem("learncode", "learncode", "learncode-api"), null);
    assert.equal(serviceIdentityProblem("academie", "academie", "academie-api"), null);
    assert.match(serviceIdentityProblem("", "learncode", "learncode-api"), /SERVICE_ID/);
    assert.match(
      serviceIdentityProblem("learncode", "academie", "learncode-api"),
      /JWT_ISSUER/,
    );
    assert.match(
      serviceIdentityProblem("academie", "academie", "learncode-api"),
      /JWT_AUDIENCE/,
    );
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
