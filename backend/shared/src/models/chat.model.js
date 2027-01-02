import { query } from "../config/db.js";

export async function listBannedWords() {
  const rows = await query("SELECT word FROM chat_banned_words ORDER BY word");
  return rows.map((row) => row.word);
}

export async function ensureRoom(grade, seriesKey) {
  await query(
    `INSERT INTO chat_rooms (grade, series_key) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE grade = VALUES(grade)`,
    [grade, seriesKey],
  );
  const rows = await query(
    "SELECT id, grade, series_key FROM chat_rooms WHERE grade = ? AND series_key = ? LIMIT 1",
    [grade, seriesKey],
  );
  return rows[0];
}

export async function countRecentSends(userId, windowMs) {
  const seconds = Math.max(1, Math.ceil(Number(windowMs) / 1000) || 1);
  const messages = await query(
    `SELECT COUNT(*) AS total FROM chat_messages
     WHERE sender_id = ? AND created_at >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL ${seconds} SECOND)`,
    [userId],
  );
  const blocked = await query(
    `SELECT COUNT(*) AS total FROM chat_moderation_log
     WHERE actor_id = ? AND action = 'filter_block'
       AND created_at >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL ${seconds} SECOND)`,
    [userId],
  );
  return Number(messages[0].total) + Number(blocked[0].total);
}

export async function insertMessage({ roomId = null, senderId, recipientId = null, body }) {
  const result = await query(
    `INSERT INTO chat_messages (room_id, sender_id, recipient_id, body)
     VALUES (?, ?, ?, ?)`,
    [roomId, senderId, recipientId, body],
  );
  return findMessageById(result.insertId);
}

export async function findMessageById(id) {
  const rows = await query(
    `SELECT m.id, m.room_id, m.sender_id, m.recipient_id, m.body, m.status, m.created_at,
            sender.name AS sender_name,
            room.grade AS room_grade, room.series_key AS room_series_key
     FROM chat_messages m
     INNER JOIN users sender ON sender.id = m.sender_id
     LEFT JOIN chat_rooms room ON room.id = m.room_id
     WHERE m.id = ?
     LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function listRoomMessages(roomId, sinceId) {
  return query(
    `SELECT m.id, m.room_id, m.sender_id, m.recipient_id, m.body, m.status, m.created_at,
            sender.name AS sender_name
     FROM chat_messages m
     INNER JOIN users sender ON sender.id = m.sender_id
     WHERE m.room_id = ? AND m.id > ? AND m.status <> 'deleted'
     ORDER BY m.id ASC
     LIMIT 100`,
    [roomId, sinceId],
  );
}

export async function listDirectMessages(userId, peerId, sinceId) {
  return query(
    `SELECT m.id, m.room_id, m.sender_id, m.recipient_id, m.body, m.status, m.created_at,
            sender.name AS sender_name
     FROM chat_messages m
     INNER JOIN users sender ON sender.id = m.sender_id
     WHERE m.room_id IS NULL
       AND m.id > ?
       AND m.status <> 'deleted'
       AND (
         (m.sender_id = ? AND m.recipient_id = ?)
         OR (m.sender_id = ? AND m.recipient_id = ?)
       )
     ORDER BY m.id ASC
     LIMIT 100`,
    [sinceId, userId, peerId, peerId, userId],
  );
}

export async function listClassmates(grade, series, exceptId) {
  return query(
    `SELECT id, name, grade, series
     FROM users
     WHERE role = 'student'
       AND suspended_at IS NULL
       AND grade = ?
       AND series <=> ?
       AND id <> ?
     ORDER BY name ASC, id ASC
     LIMIT 200`,
    [grade, series, exceptId],
  );
}

export async function findClassmate(userId, grade, series) {
  const rows = await query(
    `SELECT id, name, grade, series, role, suspended_at
     FROM users
     WHERE id = ? AND role = 'student' AND grade = ? AND series <=> ?
     LIMIT 1`,
    [userId, grade, series],
  );
  return rows[0] || null;
}

export async function isBlocked(blockerId, blockedId) {
  const rows = await query(
    "SELECT 1 AS ok FROM chat_blocks WHERE blocker_id = ? AND blocked_id = ? LIMIT 1",
    [blockerId, blockedId],
  );
  return rows.length > 0;
}

export async function listBlocks(blockerId) {
  return query(
    `SELECT b.blocked_id AS id, u.name
     FROM chat_blocks b
     INNER JOIN users u ON u.id = b.blocked_id
     WHERE b.blocker_id = ?
     ORDER BY b.created_at DESC`,
    [blockerId],
  );
}

export async function addBlock(blockerId, blockedId) {
  await query(
    "INSERT IGNORE INTO chat_blocks (blocker_id, blocked_id) VALUES (?, ?)",
    [blockerId, blockedId],
  );
}

export async function removeBlock(blockerId, blockedId) {
  await query("DELETE FROM chat_blocks WHERE blocker_id = ? AND blocked_id = ?", [
    blockerId,
    blockedId,
  ]);
}

export async function insertReport({ messageId, reporterId, reason }) {
  const result = await query(
    "INSERT INTO chat_reports (message_id, reporter_id, reason) VALUES (?, ?, ?)",
    [messageId, reporterId, reason],
  );
  return result.insertId;
}

export async function listOpenReports() {
  return query(
    `SELECT r.id, r.message_id, r.reason, r.status, r.created_at,
            m.body, m.status AS message_status, m.room_id, m.sender_id, m.recipient_id,
            sender.name AS sender_name, reporter.name AS reporter_name
     FROM chat_reports r
     INNER JOIN chat_messages m ON m.id = r.message_id
     INNER JOIN users sender ON sender.id = m.sender_id
     INNER JOIN users reporter ON reporter.id = r.reporter_id
     WHERE r.status = 'open'
     ORDER BY r.id DESC
     LIMIT 100`,
  );
}

export async function markReportsReviewed(messageId) {
  await query("UPDATE chat_reports SET status = 'reviewed' WHERE message_id = ?", [messageId]);
}

export async function setMessageStatus(id, status, { clearBody = false } = {}) {
  if (clearBody) {
    await query("UPDATE chat_messages SET status = ?, body = '' WHERE id = ?", [status, id]);
    return;
  }
  await query("UPDATE chat_messages SET status = ? WHERE id = ?", [status, id]);
}

export async function listSuspendedStudents() {
  return query(
    `SELECT id, name
     FROM users
     WHERE role = 'student' AND suspended_at IS NOT NULL
     ORDER BY suspended_at DESC, id DESC
     LIMIT 100`,
  );
}

export async function setSuspended(userId, suspended) {
  await query(
    "UPDATE users SET suspended_at = ? WHERE id = ?",
    [suspended ? new Date() : null, userId],
  );
}

export async function insertModerationLog({ actorId, action, targetType, targetId, detail }) {
  await query(
    `INSERT INTO chat_moderation_log (actor_id, action, target_type, target_id, detail)
     VALUES (?, ?, ?, ?, ?)`,
    [actorId ?? null, action, targetType, targetId ?? null, String(detail || "").slice(0, 255)],
  );
}

export async function listModerationLog() {
  return query(
    `SELECT l.id, l.action, l.target_type, l.target_id, l.detail, l.created_at,
            actor.name AS actor_name
     FROM chat_moderation_log l
     LEFT JOIN users actor ON actor.id = l.actor_id
     ORDER BY l.id DESC
     LIMIT 100`,
  );
}
