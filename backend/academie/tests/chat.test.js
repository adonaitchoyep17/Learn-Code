import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, loginAs, startTestServer, stopTestServer } from "../../shared/tests/helpers.js";

async function registerStudent({ name, email, grade, series }) {
  const result = await api("/api/auth/register", {
    method: "POST",
    body: { name, email, password: "Academie1!", grade, series },
  });
  assert.equal(result.status, 201);
  return result.body;
}

describe("chat élèves", () => {
  before(async () => {
    await startTestServer();
  });

  after(async () => {
    await stopTestServer();
  });

  it("ouvre le salon de la classe, filtre les messages et modère", async () => {
    const stamp = Date.now();
    const alice = await registerStudent({
      name: "Alice Martin",
      email: `alice-${stamp}@academie.learncode.cm`,
      grade: "2nde",
      series: "c",
    });
    const bob = await registerStudent({
      name: "Bob Durand",
      email: `bob-${stamp}@academie.learncode.cm`,
      grade: "2nde",
      series: "c",
    });
    const other = await registerStudent({
      name: "Chloe Petit",
      email: `chloe-${stamp}@academie.learncode.cm`,
      grade: "2nde",
      series: "a",
    });

    const anonymous = await api("/api/chat/room");
    assert.equal(anonymous.status, 401);

    const room = await api("/api/chat/room", { token: alice.token });
    assert.equal(room.status, 200);
    assert.equal(room.body.room.label, "2nde C");
    assert.ok(room.body.rules.length >= 3);
    assert.equal(room.body.pollMs, 4000);

    const sent = await api("/api/chat/room/messages", {
      method: "POST",
      token: alice.token,
      body: { body: "Bonjour la classe" },
    });
    assert.equal(sent.status, 201);
    assert.equal(sent.body.message.author.displayName, "Alice M.");
    assert.equal(sent.body.message.author.email, undefined);
    assert.equal(JSON.stringify(sent.body).includes("@"), false);

    const link = await api("/api/chat/room/messages", {
      method: "POST",
      token: alice.token,
      body: { body: "voir https://exemple.test" },
    });
    assert.equal(link.status, 400);

    const banned = await api("/api/chat/room/messages", {
      method: "POST",
      token: bob.token,
      body: { body: "tu es un connard" },
    });
    assert.equal(banned.status, 400);

    const tooLong = await api("/api/chat/room/messages", {
      method: "POST",
      token: bob.token,
      body: { body: "a".repeat(501) },
    });
    assert.equal(tooLong.status, 400);

    const outsider = await api("/api/chat/room/messages", { token: other.token });
    assert.equal(outsider.status, 200);
    assert.equal(outsider.body.data.some((item) => item.body === "Bonjour la classe"), false);

    const cross = await api(`/api/chat/dm/${other.user.id}/messages`, {
      method: "POST",
      token: alice.token,
      body: { body: "Salut" },
    });
    assert.equal(cross.status, 404);

    const dm = await api(`/api/chat/dm/${bob.user.id}/messages`, {
      method: "POST",
      token: alice.token,
      body: { body: "On révise les maths ?" },
    });
    assert.equal(dm.status, 201);

    const blocked = await api("/api/chat/blocks", {
      method: "POST",
      token: bob.token,
      body: { userId: alice.user.id },
    });
    assert.equal(blocked.status, 201);
    const refused = await api(`/api/chat/dm/${bob.user.id}/messages`, {
      method: "POST",
      token: alice.token,
      body: { body: "Tu es là ?" },
    });
    assert.equal(refused.status, 403);

    const report = await api(`/api/chat/messages/${sent.body.message.id}/report`, {
      method: "POST",
      token: bob.token,
      body: { reason: "Message déplacé" },
    });
    assert.equal(report.status, 201);

    const studentAdmin = await api("/api/admin/chat/reports", { token: alice.token });
    assert.equal(studentAdmin.status, 403);

    const admin = await loginAs("admin@academie.learncode.cm", "Academie1!");
    const reports = await api("/api/admin/chat/reports", { token: admin.token });
    assert.equal(reports.status, 200);
    assert.ok(reports.body.data.some((item) => item.message.id === sent.body.message.id));
    assert.equal(JSON.stringify(reports.body).includes("alice-"), false);

    const hidden = await api(`/api/admin/chat/messages/${sent.body.message.id}/hide`, {
      method: "POST",
      token: admin.token,
    });
    assert.equal(hidden.status, 200);

    const afterHide = await api("/api/chat/room/messages?since=0", { token: bob.token });
    const hiddenMessage = afterHide.body.data.find((item) => item.id === sent.body.message.id);
    assert.equal(hiddenMessage.hidden, true);
    assert.equal(hiddenMessage.body, "Message masqué par la modération.");

    const suspended = await api(`/api/admin/chat/users/${bob.user.id}/suspend`, {
      method: "POST",
      token: admin.token,
    });
    assert.equal(suspended.status, 200);
    const bobAgain = await api("/api/chat/room", { token: bob.token });
    assert.equal(bobAgain.status, 403);

    const suspendedList = await api("/api/admin/chat/suspended", { token: admin.token });
    assert.equal(suspendedList.status, 200);
    assert.ok(suspendedList.body.data.some((item) => item.id === bob.user.id));
    assert.equal(JSON.stringify(suspendedList.body).includes("@"), false);

    const restored = await api(`/api/admin/chat/users/${bob.user.id}/unsuspend`, {
      method: "POST",
      token: admin.token,
    });
    assert.equal(restored.status, 200);

    const log = await api("/api/admin/chat/log", { token: admin.token });
    assert.equal(log.status, 200);
    assert.ok(log.body.data.some((item) => item.action === "hide_message"));
    assert.ok(log.body.data.some((item) => item.action === "suspend_user"));
    assert.ok(log.body.data.some((item) => item.action === "unsuspend_user"));
    assert.ok(log.body.data.some((item) => item.action === "filter_block"));
  });
});
