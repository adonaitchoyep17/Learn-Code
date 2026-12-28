import { query } from "../config/db.js";

export async function replaceRecoveryCodes(userId, hashes) {
  await query("DELETE FROM user_recovery_codes WHERE user_id = ?", [userId]);
  for (const hash of hashes) {
    await query(
      "INSERT INTO user_recovery_codes (user_id, code_hash) VALUES (?, ?)",
      [userId, hash],
    );
  }
}

export async function consumeRecoveryCode(userId, codeHash) {
  const rows = await query(
    `SELECT id FROM user_recovery_codes
     WHERE user_id = ? AND code_hash = ? AND used_at IS NULL
     LIMIT 1`,
    [userId, codeHash],
  );
  if (!rows.length) return false;
  await query(
    "UPDATE user_recovery_codes SET used_at = CURRENT_TIMESTAMP WHERE id = ?",
    [rows[0].id],
  );
  return true;
}

export async function countUnusedRecoveryCodes(userId) {
  const rows = await query(
    `SELECT COUNT(*) AS total
     FROM user_recovery_codes
     WHERE user_id = ? AND used_at IS NULL`,
    [userId],
  );
  return Number(rows[0].total);
}

export async function deleteRecoveryCodes(userId) {
  await query("DELETE FROM user_recovery_codes WHERE user_id = ?", [userId]);
}
