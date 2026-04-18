import pool from "../database.js";

export async function findAll() {
  const [rows] = await pool.query(
    "SELECT id, name, color, level FROM priorities ORDER BY level"
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query(
    "SELECT id, name, color, level FROM priorities WHERE id = ?",
    [id]
  );
  return rows[0];
}
