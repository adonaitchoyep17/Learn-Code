import { query } from "../config/db.js";

export async function createSession({ id, userId, userAgent, ip, expiresAt }) {
  await query(
    `INSERT INTO auth_sessions (id, user_id, user_agent, ip, expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, userId, userAgent, ip, expiresAt],
  );
}

export async function findActiveSession(id, userId) {
  const rows = await query(
    `SELECT id, user_id, user_agent, ip, created_at, last_seen_at, expires_at, revoked_at
     FROM auth_sessions
     WHERE id = ? AND user_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP
     LIMIT 1`,
    [id, userId],
  );
  return rows[0] || null;
}

export async function touchSession(id) {
  await query(
    "UPDATE auth_sessions SET last_seen_at = CURRENT_TIMESTAMP WHERE id = ? AND revoked_at IS NULL",
    [id],
  );
}

export async function listSessions(userId) {
  return query(
    `SELECT id, user_agent, ip, created_at, last_seen_at, expires_at
     FROM auth_sessions
     WHERE user_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP
     ORDER BY last_seen_at DESC`,
    [userId],
  );
}

export async function revokeSession(id, userId) {
  const result = await query(
    `UPDATE auth_sessions
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ? AND revoked_at IS NULL`,
    [id, userId],
  );
  return result.affectedRows > 0;
}

export async function revokeOtherSessions(userId, currentSessionId) {
  await query(
    `UPDATE auth_sessions
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE user_id = ? AND id <> ? AND revoked_at IS NULL`,
    [userId, currentSessionId],
  );
}

export async function revokeAllSessions(userId) {
  await query(
    `UPDATE auth_sessions
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE user_id = ? AND revoked_at IS NULL`,
    [userId],
  );
}

export async function insertLoginEvent({ userId, email, success, ip, userAgent }) {
  await query(
    `INSERT INTO login_events (user_id, email, success, ip, user_agent)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, email, success ? 1 : 0, ip, userAgent],
  );
}

export async function deleteExpiredLoginEvents(retentionDays) {
  const days = Number(retentionDays);
  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Durée de rétention des journaux invalide.");
  }
  const result = await query(
    `DELETE FROM login_events
     WHERE created_at < DATE_SUB(CURRENT_TIMESTAMP, INTERVAL ${days} DAY)`,
  );
  return Number(result.affectedRows || 0);
}

export async function deleteLoginEventsForAccount({ userId, email }) {
  const result = await query(
    `DELETE FROM login_events
     WHERE user_id = ? OR email = ?`,
    [userId, email],
  );
  return Number(result.affectedRows || 0);
}

export async function listLoginEvents(userId, limit = 20) {
  return query(
    `SELECT id, success, ip, user_agent, created_at
     FROM login_events
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT ${Number(limit)}`,
    [userId],
  );
}
