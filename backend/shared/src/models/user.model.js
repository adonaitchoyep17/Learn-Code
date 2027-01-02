import { query } from "../config/db.js";

const USER_AUTH_COLUMNS = `
  id, name, email, password_hash, role, grade, series, created_at, updated_at,
  totp_enabled, totp_secret_enc, totp_pending_secret_enc, token_version,
  failed_login_count, locked_until, password_changed_at, last_login_at, suspended_at
`;

const USER_PUBLIC_COLUMNS = `
  id, name, email, role, grade, series, created_at, updated_at,
  totp_enabled, password_changed_at, last_login_at, token_version, suspended_at
`;

export async function findUserByEmail(email) {
  const rows = await query(
    `SELECT ${USER_AUTH_COLUMNS} FROM users WHERE email = ? LIMIT 1`,
    [email],
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const rows = await query(
    `SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function findAuthUserById(id) {
  const rows = await query(
    `SELECT ${USER_AUTH_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function createUser({ name, email, passwordHash, role = "student", grade = null, series = null }) {
  const result = await query(
    `INSERT INTO users (name, email, password_hash, role, grade, series, password_changed_at)
     VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [name, email, passwordHash, role, grade, series],
  );
  return findUserById(result.insertId);
}

export async function updateUserProfile(id, { name, grade, series }) {
  await query(
    `UPDATE users SET name = ?, grade = ?, series = ? WHERE id = ?`,
    [name, grade, series ?? null, id],
  );
  return findUserById(id);
}

export async function updatePassword(id, passwordHash) {
  await query(
    `UPDATE users
     SET password_hash = ?, password_changed_at = CURRENT_TIMESTAMP,
         token_version = token_version + 1, failed_login_count = 0, locked_until = NULL
     WHERE id = ?`,
    [passwordHash, id],
  );
}

export async function recordFailedLogin(id, { maxFailures, lockMinutes }) {
  await query(
    `UPDATE users
     SET failed_login_count = failed_login_count + 1,
         locked_until = CASE
           WHEN failed_login_count + 1 >= ? THEN DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? MINUTE)
           ELSE locked_until
         END
     WHERE id = ?`,
    [maxFailures, lockMinutes, id],
  );
}

export async function recordSuccessfulLogin(id) {
  await query(
    `UPDATE users
     SET failed_login_count = 0, locked_until = NULL, last_login_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [id],
  );
}

export async function savePendingTotpSecret(id, encryptedSecret) {
  await query(
    "UPDATE users SET totp_pending_secret_enc = ? WHERE id = ?",
    [encryptedSecret, id],
  );
}

export async function enableTotp(id, encryptedSecret) {
  await query(
    `UPDATE users
     SET totp_enabled = 1, totp_secret_enc = ?, totp_pending_secret_enc = NULL
     WHERE id = ?`,
    [encryptedSecret, id],
  );
}

export async function disableTotp(id) {
  await query(
    `UPDATE users
     SET totp_enabled = 0, totp_secret_enc = NULL, totp_pending_secret_enc = NULL,
         token_version = token_version + 1
     WHERE id = ?`,
    [id],
  );
}

export async function bumpTokenVersion(id) {
  await query("UPDATE users SET token_version = token_version + 1 WHERE id = ?", [id]);
}

export async function deleteUserById(id) {
  const result = await query("DELETE FROM users WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
