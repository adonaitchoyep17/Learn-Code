import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { query } from "../src/config/db.js";
import {
  purgeExpiredLoginEvents,
  resetLoginEventPurgeState,
} from "../src/services/login-events.service.js";
import { api, startTestServer, stopTestServer } from "./helpers.js";
import { fixtures } from "./fixtures.js";

describe("confidentialité des comptes élèves", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("n'enregistre pas une IP falsifiée dans le journal de connexion", async () => {
    const email = `ip-${Date.now()}@${fixtures.emailDomain}`;
    const register = await api("/api/auth/register", {
      method: "POST",
      headers: {
        "X-Forwarded-For": "203.0.113.77",
        "X-Nf-Client-Connection-Ip": "198.51.100.77",
      },
      body: {
        name: "Élève IP",
        email,
        password: fixtures.password,
        grade: fixtures.registerGrade,
      },
    });
    assert.equal(register.status, 201);

    const rows = await query(
      "SELECT ip FROM login_events WHERE email = ? ORDER BY id DESC LIMIT 1",
      [email],
    );
    assert.equal(rows.length, 1);
    assert.notEqual(rows[0].ip, "203.0.113.77");
    assert.notEqual(rows[0].ip, "198.51.100.77");
    assert.ok(["127.0.0.1", "::1"].includes(rows[0].ip));
  });

  it("purge les journaux plus anciens que la durée de rétention", async () => {
    resetLoginEventPurgeState();
    await query(
      `INSERT INTO login_events (user_id, email, success, ip, user_agent, created_at)
       VALUES (NULL, ?, 0, '127.0.0.1', 'retention-test', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 40 DAY))`,
      [`vieux-${Date.now()}@${fixtures.emailDomain}`],
    );
    await query(
      `INSERT INTO login_events (user_id, email, success, ip, user_agent, created_at)
       VALUES (NULL, ?, 1, '127.0.0.1', 'retention-test', CURRENT_TIMESTAMP)`,
      [`recent-${Date.now()}@${fixtures.emailDomain}`],
    );

    const beforeOld = await query(
      "SELECT COUNT(*) AS total FROM login_events WHERE user_agent = 'retention-test' AND created_at < DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 DAY)",
    );
    assert.ok(Number(beforeOld[0].total) >= 1);

    const result = await purgeExpiredLoginEvents({ force: true });
    assert.equal(result.retentionDays, 30);
    assert.ok(result.deleted >= 1);

    const afterOld = await query(
      "SELECT COUNT(*) AS total FROM login_events WHERE user_agent = 'retention-test' AND created_at < DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 DAY)",
    );
    const afterRecent = await query(
      "SELECT COUNT(*) AS total FROM login_events WHERE user_agent = 'retention-test' AND created_at >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 DAY)",
    );
    assert.equal(Number(afterOld[0].total), 0);
    assert.ok(Number(afterRecent[0].total) >= 1);
  });

  it("refuse la purge cron sans secret", async () => {
    const result = await api("/api/internal/cron/purge-login-events");
    assert.equal(result.status, 401);
  });

  it("supprime le compte, les sessions, la progression, les quiz, les codes et les journaux", async () => {
    const email = `suppr-${Date.now()}@${fixtures.emailDomain}`;
    const register = await api("/api/auth/register", {
      method: "POST",
      body: {
        name: "Élève à supprimer",
        email,
        password: fixtures.password,
        grade: fixtures.registerGrade,
      },
    });
    assert.equal(register.status, 201);
    const token = register.body.token;
    const userId = register.body.user.id;

    const course = await api(`/api/courses/${fixtures.courseSlug}`, { token });
    assert.equal(course.status, 200);
    const lessonId = course.body.lessons[0].id;
    const viewed = await api(`/api/lessons/${lessonId}`, { token });
    assert.equal(viewed.status, 200);
    const completed = await api(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      token,
    });
    assert.equal(completed.status, 200);

    const quizLesson = course.body.lessons.find((lesson) => lesson.hasQuiz) || course.body.lessons[1];
    if (quizLesson) {
      const quiz = await api(`/api/lessons/${quizLesson.id}/quiz`, { token });
      if (quiz.status === 200) {
        await api(`/api/quizzes/${quiz.body.quiz.id}/submit`, {
          method: "POST",
          token,
          body: {
            answers: quiz.body.quiz.questions.map((question) => ({
              questionId: question.id,
              choiceId: question.choices[0].id,
            })),
          },
        });
      }
    }

    const setup = await api("/api/me/2fa/setup", { method: "POST", token });
    assert.equal(setup.status, 200);

    const denied = await api("/api/me/account", {
      method: "DELETE",
      token,
      body: { password: "MauvaisPass1" },
    });
    assert.equal(denied.status, 401);

    const missing = await api("/api/me/account", {
      method: "DELETE",
      token,
      body: {},
    });
    assert.equal(missing.status, 400);

    const anonymous = await api("/api/me/account", {
      method: "DELETE",
      body: { password: fixtures.password },
    });
    assert.equal(anonymous.status, 401);

    const deleted = await api("/api/me/account", {
      method: "DELETE",
      token,
      body: { password: fixtures.password },
    });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.ok, true);

    const users = await query("SELECT id FROM users WHERE id = ?", [userId]);
    const sessions = await query("SELECT id FROM auth_sessions WHERE user_id = ?", [userId]);
    const progress = await query("SELECT lesson_id FROM lesson_progress WHERE user_id = ?", [userId]);
    const attempts = await query("SELECT id FROM quiz_attempts WHERE user_id = ?", [userId]);
    const recovery = await query("SELECT id FROM user_recovery_codes WHERE user_id = ?", [userId]);
    const events = await query(
      "SELECT id FROM login_events WHERE user_id = ? OR email = ?",
      [userId, email],
    );

    assert.equal(users.length, 0);
    assert.equal(sessions.length, 0);
    assert.equal(progress.length, 0);
    assert.equal(attempts.length, 0);
    assert.equal(recovery.length, 0);
    assert.equal(events.length, 0);

    const login = await api("/api/auth/login", {
      method: "POST",
      body: { email, password: fixtures.password },
    });
    assert.equal(login.status, 401);
  });
});
