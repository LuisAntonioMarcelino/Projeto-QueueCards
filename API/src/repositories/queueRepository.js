import pool from "../database.js";

export async function findAllByProject(project_id) {
  const [rows] = await pool.query(
    "SELECT * FROM queues WHERE project_id = ? ORDER BY position",
    [project_id],
  );
  return rows;
}

export async function getLastPosition(project_id) {
  const [rows] = await pool.query(
    "SELECT MAX(position) as maxPosition FROM queues WHERE project_id = ?",
    [project_id],
  );
  return rows[0].maxPosition;
}

export async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM queues WHERE id = ?", [id]);
  return rows[0];
}

export async function createQueue({ project_id, name, position }) {
  const [result] = await pool.query(
    "INSERT INTO queues (project_id, name, position) VALUES (?, ?, ?)",
    [project_id, name, position],
  );
  return result.insertId;
}

export async function updateQueue(id, { name }) {
  const [result] = await pool.query("UPDATE queues SET name = ? WHERE id = ?", [
    name,
    id,
  ]);
  return result.affectedRows;
}

export async function deleteQueue(id) {
  const [result] = await pool.query("DELETE FROM queues WHERE id = ?", [id]);
  return result.affectedRows;
}

// Acesso de escrita: dono ou membro com role 'writer'
export async function verifyQueueOwner(queue_id, user_id) {
  const [rows] = await pool.query(
    `SELECT q.id FROM queues q
     JOIN projects p ON q.project_id = p.id
     WHERE q.id = ? AND (
       p.user_owner = ? OR
       EXISTS (
         SELECT 1 FROM project_members pm
         WHERE pm.project_id = p.id AND pm.user_id = ? AND pm.role = 'writer'
       )
     )`,
    [queue_id, user_id, user_id],
  );
  return rows[0];
}

// Acesso de leitura: dono, writer ou reader
export async function verifyQueueAccess(queue_id, user_id) {
  const [rows] = await pool.query(
    `SELECT q.id FROM queues q
     JOIN projects p ON q.project_id = p.id
     WHERE q.id = ? AND (
       p.user_owner = ? OR
       EXISTS (
         SELECT 1 FROM project_members pm
         WHERE pm.project_id = p.id AND pm.user_id = ?
       )
     )`,
    [queue_id, user_id, user_id],
  );
  return rows[0];
}
