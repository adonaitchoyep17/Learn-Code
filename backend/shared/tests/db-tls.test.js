import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sharedRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function runProductionConnectionCheck(extraEnv) {
  return spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { env, mysqlConnectionOptions } from "./src/config/env.js";
       const options = mysqlConnectionOptions();
       console.log(JSON.stringify({
         database: env.db.database,
         ssl: env.db.ssl,
         optionDatabase: options.database,
         optionSsl: options.ssl,
         allowPublicKeyRetrieval: options.allowPublicKeyRetrieval,
       }));`,
    ],
    {
      cwd: sharedRoot,
      encoding: "utf8",
      env: {
        ...process.env,
        NODE_ENV: "production",
        SERVICE_ID: "academie",
        JWT_ISSUER: "academie",
        JWT_AUDIENCE: "academie-api",
        JWT_SECRET: "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5",
        ENCRYPTION_KEY: "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo",
        DB_HOST: "mysql.seemi.example",
        DB_USER: "seemi-user",
        DB_PASSWORD: "secret",
        DB_NAME: "mysqldb",
        DB_SSL: "",
        DB_SSL_REJECT_UNAUTHORIZED: "true",
        DB_SSL_CA: "",
        ...extraEnv,
      },
    },
  );
}

describe("connexion MySQL production", () => {
  it("active TLS et utilise DB_NAME sans nom de base en dur", () => {
    const result = runProductionConnectionCheck();
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.database, "mysqldb");
    assert.equal(payload.optionDatabase, "mysqldb");
    assert.equal(payload.ssl.rejectUnauthorized, true);
    assert.equal(payload.optionSsl.rejectUnauthorized, true);
    assert.equal(payload.ssl.ca, undefined);
    assert.equal(payload.allowPublicKeyRetrieval, false);
  });

  it("refuse la production sans DB_NAME", () => {
    const result = spawnSync(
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
          NODE_ENV: "production",
          SERVICE_ID: "academie",
          JWT_ISSUER: "academie",
          JWT_AUDIENCE: "academie-api",
          JWT_SECRET: "k7Qm2pLx9vNw4tHs8yRb1cFd6uAe3jZo5",
          ENCRYPTION_KEY: "p3Nc8wYt1qLm6vHs9kRb2dFa7uXe4jZo",
          DB_NAME: "",
        },
      },
    );
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /DB_NAME est requis en production/);
  });
});
