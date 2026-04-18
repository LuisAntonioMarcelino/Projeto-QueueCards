import pool from "../database.js";

const CARD_SELECT = `
  SELECT
    c.id, c.queue_id, c.title, c.description, c.position, c.created_at,
    p.id   AS priority_id,
    p.name AS priority_name,
    p.color AS priority_color,
    p.level AS priority_level
  FROM cards c
  LEFT JOIN priorities p ON c.priority_id = p.id
`;

export async function findAllByQueue(queue_id) {
  const [rows] = await pool.query(
    `${CARD_SELECT} WHERE c.queue_id = ? ORDER BY c.position`,
    [queue_id],
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query(
    `${CARD_SELECT} WHERE c.id = ?`,
    [id],
  );
  return rows[0];
}

export async function getLastPosition(queue_id) {
  const [rows] = await pool.query(
    "SELECT MAX(position) as maxPosition FROM cards WHERE queue_id = ?",
    [queue_id],
  );
  return rows[0].maxPosition;
}

export async function createCard({ queue_id, title, description, priority_id, position }) {
  const [result] = await pool.query(
    "INSERT INTO cards (queue_id, title, description, priority_id, position) VALUES (?, ?, ?, ?, ?)",
    [queue_id, title, description, priority_id ?? null, position],
  );
  return result.insertId;
}

export async function updateCard(id, { title, description, priority_id }) {
  const [result] = await pool.query(
    "UPDATE cards SET title = ?, description = ?, priority_id = ? WHERE id = ?",
    [title, description, priority_id ?? null, id],
  );
  return result.affectedRows;
}

export async function deleteCard(id) {
  const [result] = await pool.query("DELETE FROM cards WHERE id = ?", [id]);
  return result.affectedRows;
}

export async function findByIdWithOwner(id) {
  const [rows] = await pool.query(
    `SELECT c.* FROM cards c
     JOIN queues q ON c.queue_id = q.id
     JOIN projects p ON q.project_id = p.id
     WHERE c.id = ?`,
    [id],
  );
  return rows[0];
}

// Acesso de leitura: dono, writer ou reader
export async function verifyCardAccess(id, user_id) {
  const [rows] = await pool.query(
    `SELECT c.id FROM cards c
     JOIN queues q ON c.queue_id = q.id
     JOIN projects p ON q.project_id = p.id
     WHERE c.id = ? AND (
       p.user_owner = ? OR
       EXISTS (
         SELECT 1 FROM project_members pm
         WHERE pm.project_id = p.id AND pm.user_id = ?
       )
     )`,
    [id, user_id, user_id],
  );
  return rows[0];
}

// Acesso de escrita: dono ou writer
export async function verifyCardOwner(id, user_id) {
  const [rows] = await pool.query(
    `SELECT c.id FROM cards c
     JOIN queues q ON c.queue_id = q.id
     JOIN projects p ON q.project_id = p.id
     WHERE c.id = ? AND (
       p.user_owner = ? OR
       EXISTS (
         SELECT 1 FROM project_members pm
         WHERE pm.project_id = p.id AND pm.user_id = ? AND pm.role = 'writer'
       )
     )`,
    [id, user_id, user_id],
  );
  return rows[0];
}

export async function moveCard(id, { queue_id, position }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[card]] = await conn.query(
      "SELECT queue_id, position FROM cards WHERE id = ?",
      [id],
    );
    if (!card) throw new Error("Card não encontrado!");

    const { queue_id: old_queue_id, position: old_position } = card;

    await conn.query(
      "UPDATE cards SET position = position - 1 WHERE queue_id = ? AND position > ? AND id != ?",
      [old_queue_id, old_position, id],
    );

    await conn.query(
      "UPDATE cards SET position = position + 1 WHERE queue_id = ? AND position >= ?",
      [queue_id, position],
    );

    await conn.query(
      "UPDATE cards SET queue_id = ?, position = ? WHERE id = ?",
      [queue_id, position, id],
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
