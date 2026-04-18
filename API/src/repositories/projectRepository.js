import pool from "../database.js";

export async function findAllByUser(user_id) {
  const [rows] = await pool.query(
    `SELECT p.* FROM projects p WHERE p.user_owner = ?
     UNION
     SELECT p.* FROM projects p
     JOIN project_members pm ON p.id = pm.project_id
     WHERE pm.user_id = ?
     ORDER BY created_at DESC`,
    [user_id, user_id],
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query(`SELECT * FROM projects WHERE id = ?`, [id]);
  return rows[0];
}

export async function createProject({ user_owner, name, description }) {
  const [result] = await pool.query(
    `INSERT INTO projects (user_owner, name, description) VALUES (?,?,?)`,
    [user_owner, name, description],
  );
  return result.insertId;
}

export async function updateProject(id, { name, description }) {
  const [result] = await pool.query(
    `UPDATE projects SET name = ?, description = ? WHERE id = ?`,
    [name, description, id],
  );
  return result.affectedRows;
}

export async function deleteProject(id) {
  const [result] = await pool.query(`DELETE FROM projects WHERE id = ?`, [id]);
  return result.affectedRows;
}
