import pool from "../database.js";

export async function findByEmail(email) {
  const [rows] = await pool.query(`SELECT * FROM users WHERE email = ?`, [email]);
  return rows[0];
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT * FROM users WHERE id = ?`, [id]);
  return rows[0];
}

export async function createUser({ name, email, password_hash }) {
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)`,
    [name, email, password_hash],
  );
  return result.insertId;
}

export async function saveVerificationCode(id, code, expiresAt) {
  await pool.query(
    `UPDATE users SET verification_code = ?, verification_expires_at = ? WHERE id = ?`,
    [code, expiresAt, id],
  );
}

export async function markUserVerified(id) {
  await pool.query(
    `UPDATE users SET verified = 1, verification_code = NULL, verification_expires_at = NULL WHERE id = ?`,
    [id],
  );
}

export async function deleteUser(id) {
  const [result] = await pool.query(`DELETE FROM users WHERE id = ?`, [id]);
  return result.affectedRows;
}
