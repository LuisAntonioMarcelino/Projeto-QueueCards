import pool from "../database.js";

export async function findMembersByProject(project_id) {
  const [rows] = await pool.query(
    `SELECT pm.user_id, pm.role, u.name, u.email
     FROM project_members pm
     JOIN users u ON pm.user_id = u.id
     WHERE pm.project_id = ?
     ORDER BY pm.joined_at`,
    [project_id]
  );
  return rows;
}

export async function findMember(project_id, user_id) {
  const [rows] = await pool.query(
    `SELECT * FROM project_members WHERE project_id = ? AND user_id = ?`,
    [project_id, user_id]
  );
  return rows[0];
}

export async function addMember(project_id, user_id, role) {
  await pool.query(
    `INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)`,
    [project_id, user_id, role]
  );
}

export async function updateMemberRole(project_id, user_id, role) {
  await pool.query(
    `UPDATE project_members SET role = ? WHERE project_id = ? AND user_id = ?`,
    [role, project_id, user_id]
  );
}

export async function removeMember(project_id, user_id) {
  await pool.query(
    `DELETE FROM project_members WHERE project_id = ? AND user_id = ?`,
    [project_id, user_id]
  );
}

// Retorna o papel do usuário no projeto (owner, writer, reader ou null)
export async function getUserRole(project_id, user_id) {
  const [ownerRows] = await pool.query(
    `SELECT id FROM projects WHERE id = ? AND user_owner = ?`,
    [project_id, user_id]
  );
  if (ownerRows.length > 0) return "owner";

  const [memberRows] = await pool.query(
    `SELECT role FROM project_members WHERE project_id = ? AND user_id = ?`,
    [project_id, user_id]
  );
  return memberRows[0]?.role || null;
}
