import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const LEARNCODE_PORT = 4100;
const ACADEMIE_PORT = 4101;
const LEARNCODE_URL = `http://127.0.0.1:${LEARNCODE_PORT}`;
const ACADEMIE_URL = `http://127.0.0.1:${ACADEMIE_PORT}`;

const children = [];

function serviceEnv(service) {
  if (service === "learncode") {
    return {
      ...process.env,
      NODE_ENV: "test",
      SERVICE_ID: "learncode",
      PORT: String(LEARNCODE_PORT),
      FRONTEND_URL: "http://localhost:5173",
      JWT_SECRET: "test-jwt-secret-learncode",
      JWT_ISSUER: "learncode",
      JWT_AUDIENCE: "learncode-api",
      ENCRYPTION_KEY: "test-encryption-key-learncode",
      DB_HOST: process.env.DB_HOST || "127.0.0.1",
      DB_PORT: process.env.DB_PORT || "3306",
      DB_USER: "learncode",
      DB_PASSWORD: process.env.LEARNCODE_DB_PASSWORD || "change-me",
      DB_NAME: process.env.LEARNCODE_DB_NAME_TEST || "learncode_test",
      SEED_DATA_PATH: path.join(backendRoot, "learncode/seed/data.js"),
    };
  }

  return {
    ...process.env,
    NODE_ENV: "test",
    SERVICE_ID: "academie",
    PORT: String(ACADEMIE_PORT),
    FRONTEND_URL: "http://localhost:5174",
    ADMIN_FRONTEND_URL: "http://localhost:5175",
    JWT_SECRET: "test-jwt-secret-academie",
    JWT_ISSUER: "academie",
    JWT_AUDIENCE: "academie-api",
    ENCRYPTION_KEY: "test-encryption-key-academie",
    DB_HOST: process.env.DB_HOST || "127.0.0.1",
    DB_PORT: process.env.DB_PORT || "3306",
    DB_USER: "academie",
    DB_PASSWORD: process.env.ACADEMIE_DB_PASSWORD || "change-me",
    DB_NAME: process.env.ACADEMIE_DB_NAME_TEST || "learncode_academie_test",
    SEED_DATA_PATH: path.join(backendRoot, "academie/seed/data.js"),
  };
}

function runNode(cwd, script, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "./src/bootstrap-env.js", script], {
      cwd,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${script} a échoué (${code}): ${stderr}`));
    });
  });
}

async function waitForHealth(baseUrl, serviceId) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) {
        const body = await response.json();
        if (body.service === serviceId) return body;
      }
    } catch {
      // Le processus n'écoute pas encore.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`L'API ${serviceId} n'a pas répondu sur ${baseUrl}/api/health`);
}

function startService(service) {
  const cwd = path.join(backendRoot, service);
  const child = spawn(process.execPath, ["src/index.js"], {
    cwd,
    env: serviceEnv(service),
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.push(child);
  return child;
}

async function api(baseUrl, pathname, { method = "GET", token, body, origin } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) headers.Origin = origin;

  const response = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  return { status: response.status, body: payload, headers: response.headers };
}

function decodeJwt(token) {
  const payload = token.split(".")[1];
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
}

describe("isolation Learn & Code / Académie", () => {
  before(async () => {
    await runNode(
      path.join(backendRoot, "learncode"),
      "../shared/scripts/seed.js",
      serviceEnv("learncode"),
    );
    await runNode(
      path.join(backendRoot, "academie"),
      "../shared/scripts/seed.js",
      serviceEnv("academie"),
    );

    startService("learncode");
    startService("academie");
    await waitForHealth(LEARNCODE_URL, "learncode");
    await waitForHealth(ACADEMIE_URL, "academie");
  });

  after(async () => {
    for (const child of children) {
      child.kill("SIGTERM");
    }
  });

  it("expose un identifiant de service distinct sur /api/health", async () => {
    const learncode = await api(LEARNCODE_URL, "/api/health");
    const academie = await api(ACADEMIE_URL, "/api/health");
    assert.equal(learncode.body.service, "learncode");
    assert.equal(academie.body.service, "academie");
  });

  it("permet d'inscrire le même e-mail sur les deux services", async () => {
    const email = `partage-${Date.now()}@example.cm`;
    const password = "LearnCode1!";

    const learncode = await api(LEARNCODE_URL, "/api/auth/register", {
      method: "POST",
      body: { name: "Compte Learn", email, password },
    });
    const academie = await api(ACADEMIE_URL, "/api/auth/register", {
      method: "POST",
      body: { name: "Compte Académie", email, password, grade: "5e" },
    });

    assert.equal(learncode.status, 201);
    assert.equal(academie.status, 201);
    assert.equal(learncode.body.user.email, email);
    assert.equal(academie.body.user.email, email);
    assert.notEqual(learncode.body.token, academie.body.token);
  });

  it("refuse un compte Learn & Code sur l'API Académie et inversement", async () => {
    const learncodeLogin = await api(LEARNCODE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@learncode.cm", password: "LearnCode1!" },
    });
    const academieLogin = await api(ACADEMIE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@academie.learncode.cm", password: "Academie1!" },
    });
    assert.equal(learncodeLogin.status, 200);
    assert.equal(academieLogin.status, 200);

    const academieWithLearncodeAccount = await api(ACADEMIE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@learncode.cm", password: "LearnCode1!" },
    });
    const learncodeWithAcademieAccount = await api(LEARNCODE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@academie.learncode.cm", password: "Academie1!" },
    });
    assert.equal(academieWithLearncodeAccount.status, 401);
    assert.equal(learncodeWithAcademieAccount.status, 401);
  });

  it("émet des JWT avec iss/aud propres et les rejette en croisé", async () => {
    const learncodeLogin = await api(LEARNCODE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@learncode.cm", password: "LearnCode1!" },
    });
    const academieLogin = await api(ACADEMIE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@academie.learncode.cm", password: "Academie1!" },
    });

    const learncodeClaims = decodeJwt(learncodeLogin.body.token);
    const academieClaims = decodeJwt(academieLogin.body.token);
    assert.equal(learncodeClaims.iss, "learncode");
    assert.equal(learncodeClaims.aud, "learncode-api");
    assert.equal(learncodeClaims.svc, "learncode");
    assert.equal(academieClaims.iss, "academie");
    assert.equal(academieClaims.aud, "academie-api");
    assert.equal(academieClaims.svc, "academie");

    const academieRejectsLearncode = await api(ACADEMIE_URL, "/api/auth/me", {
      token: learncodeLogin.body.token,
    });
    const learncodeRejectsAcademie = await api(LEARNCODE_URL, "/api/auth/me", {
      token: academieLogin.body.token,
    });
    assert.equal(academieRejectsLearncode.status, 401);
    assert.equal(learncodeRejectsAcademie.status, 401);

    const learncodeMe = await api(LEARNCODE_URL, "/api/auth/me", {
      token: learncodeLogin.body.token,
    });
    const academieMe = await api(ACADEMIE_URL, "/api/auth/me", {
      token: academieLogin.body.token,
    });
    assert.equal(learncodeMe.status, 200);
    assert.equal(academieMe.status, 200);
  });

  it("isole les catalogues de cours", async () => {
    const learncodeCourses = await api(LEARNCODE_URL, "/api/courses?limit=50");
    const academieCourses = await api(ACADEMIE_URL, "/api/courses?limit=50");

    const learncodeSlugs = learncodeCourses.body.data.map((course) => course.slug);
    const academieSlugs = academieCourses.body.data.map((course) => course.slug);

    assert.ok(learncodeSlugs.includes("html-css-debuter"));
    assert.ok(learncodeSlugs.includes("python-premiers-pas"));
    assert.equal(learncodeSlugs.includes("3e-mathematiques"), false);

    const academieMaths = await api(ACADEMIE_URL, "/api/courses/3e-mathematiques");
    const academieFrench = await api(ACADEMIE_URL, "/api/courses/6e-francais");
    assert.equal(academieMaths.status, 200);
    assert.equal(academieFrench.status, 200);
    assert.equal(academieSlugs.includes("html-css-debuter"), false);

    const missingOnAcademie = await api(ACADEMIE_URL, "/api/courses/html-css-debuter");
    const missingOnLearncode = await api(LEARNCODE_URL, "/api/courses/3e-mathematiques");
    assert.equal(missingOnAcademie.status, 404);
    assert.equal(missingOnLearncode.status, 404);
  });

  it("isole la progression d'un élève", async () => {
    const learncodeLogin = await api(LEARNCODE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@learncode.cm", password: "LearnCode1!" },
    });
    const course = await api(LEARNCODE_URL, "/api/courses/html-css-debuter", {
      token: learncodeLogin.body.token,
    });
    const lessonId = course.body.lessons[0].id;
    const complete = await api(LEARNCODE_URL, `/api/lessons/${lessonId}/complete`, {
      method: "POST",
      token: learncodeLogin.body.token,
    });
    assert.equal(complete.status, 200);

    const learncodeProgress = await api(LEARNCODE_URL, "/api/me/progress", {
      token: learncodeLogin.body.token,
    });
    assert.ok(
      learncodeProgress.body.courses.some((item) => item.slug === "html-css-debuter"),
    );

    const academieLogin = await api(ACADEMIE_URL, "/api/auth/login", {
      method: "POST",
      body: { email: "eleve@academie.learncode.cm", password: "Academie1!" },
    });
    const academieProgress = await api(ACADEMIE_URL, "/api/me/progress", {
      token: academieLogin.body.token,
    });
    assert.equal(
      academieProgress.body.courses.some((item) => item.slug === "html-css-debuter"),
      false,
    );

    const stolenProgress = await api(ACADEMIE_URL, "/api/me/progress", {
      token: learncodeLogin.body.token,
    });
    assert.equal(stolenProgress.status, 401);
  });

  it("applique un CORS indépendant via FRONTEND_URL", async () => {
    const allowed = await api(LEARNCODE_URL, "/api/health", {
      origin: "http://localhost:5173",
    });
    const denied = await api(LEARNCODE_URL, "/api/health", {
      origin: "http://localhost:5174",
    });
    assert.equal(allowed.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(denied.headers.get("access-control-allow-origin"), null);

    const academieAllowed = await api(ACADEMIE_URL, "/api/health", {
      origin: "http://localhost:5174",
    });
    const academieDenied = await api(ACADEMIE_URL, "/api/health", {
      origin: "http://localhost:5173",
    });
    assert.equal(
      academieAllowed.headers.get("access-control-allow-origin"),
      "http://localhost:5174",
    );
    assert.equal(academieDenied.headers.get("access-control-allow-origin"), null);

    const academieAdmin = await api(ACADEMIE_URL, "/api/health", {
      origin: "http://localhost:5175",
    });
    assert.equal(academieAdmin.headers.get("access-control-allow-origin"), "http://localhost:5175");
  });
});
