import pool from "../database.js";

export async function addToBlacklist(token, expires_at) {
  await pool.query(
    "INSERT INTO token_blacklist (token, expires_at) VALUES (?, ?)",
    [token, expires_at],
  );
}

export async function isBlacklisted(token) {
  const [rows] = await pool.query(
    "SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW()",
    [token],
  );
  return rows.length > 0;
}

export async function cleanExpiredTokens() {
  await pool.query("DELETE FROM token_blacklist WHERE expires_at <= NOW()");
}
