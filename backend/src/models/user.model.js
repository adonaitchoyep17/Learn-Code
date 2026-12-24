import { query } from "../config/db.js";

export async function findUserByEmail(email) {
  const rows = await query(
    `SELECT id, name, email, password_hash, role, grade, created_at
     FROM users WHERE email = ? LIMIT 1`,
    [email],
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const rows = await query(
    `SELECT id, name, email, role, grade, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function createUser({ name, email, passwordHash, role = "student", grade = null }) {
  const result = await query(
    `INSERT INTO users (name, email, password_hash, role, grade)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, passwordHash, role, grade],
  );
  return findUserById(result.insertId);
}
