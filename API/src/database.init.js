import pool from "./database.js";

async function columnExists(pool, table, column) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column],
  );
  return rows[0].count > 0;
}

async function runMigrations(pool) {
  if (!(await columnExists(pool, "users", "verified"))) {
    await pool.query(
      `ALTER TABLE users ADD COLUMN verified TINYINT(1) NOT NULL DEFAULT 0 AFTER password_hash`,
    );
  }
  if (!(await columnExists(pool, "users", "verification_code"))) {
    await pool.query(
      `ALTER TABLE users ADD COLUMN verification_code VARCHAR(6) NULL AFTER verified`,
    );
  }
  if (!(await columnExists(pool, "users", "verification_expires_at"))) {
    await pool.query(
      `ALTER TABLE users ADD COLUMN verification_expires_at DATETIME NULL AFTER verification_code`,
    );
  }

  if (!(await columnExists(pool, "cards", "priority_id"))) {
    await pool.query(
      `ALTER TABLE cards ADD COLUMN priority_id INT NULL AFTER description`,
    );
    await pool.query(
      `ALTER TABLE cards ADD CONSTRAINT fk_cards_priority FOREIGN KEY (priority_id) REFERENCES priorities(id) ON DELETE SET NULL`,
    );
  }

  // Migrar ENUM de project_members.role para writer/reader
  const [enumRows] = await pool.query(
    `SELECT COLUMN_TYPE FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'project_members' AND COLUMN_NAME = 'role'`,
  );
  if (enumRows.length > 0 && !enumRows[0].COLUMN_TYPE.includes("'writer'")) {
    await pool.query(
      `ALTER TABLE project_members MODIFY COLUMN role ENUM('writer', 'reader') NOT NULL DEFAULT 'reader'`,
    );
  }
}

export async function serverValidateDataBase() {
  try {
    await pool.query(`CREATE DATABASE IF NOT EXISTS queuecards`);
    await pool.query(`USE queuecards`);
    await pool.query(`SET GLOBAL event_scheduler = ON`);

    await pool.query(`
      CREATE EVENT IF NOT EXISTS clean_token_blacklist
      ON SCHEDULE EVERY 1 DAY
      STARTS (TIMESTAMP(CURRENT_DATE) + INTERVAL 3 HOUR)
      DO
        DELETE FROM token_blacklist WHERE expires_at <= NOW()
`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS token_blacklist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        token VARCHAR(512) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_token (token),
        INDEX idx_expires_at (expires_at)
      )
`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        verified TINYINT(1) NOT NULL DEFAULT 0,
        verification_code VARCHAR(6) NULL,
        verification_expires_at DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_owner INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_owner) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS project_members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_id INT NOT NULL,
        user_id INT NOT NULL,
        role ENUM('admin', 'member', 'viewer') NOT NULL DEFAULT 'member',
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_membership (project_id, user_id),
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS queues (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        position INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS priorities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        color VARCHAR(7) NOT NULL,
        level INT NOT NULL UNIQUE
      )
    `);

    const priorities = [
      { name: "Baixo", color: "#36B37E", level: 1 },
      { name: "Médio", color: "#FF991F", level: 2 },
      { name: "Alta", color: "#FF5630", level: 3 },
      { name: "Crítico", color: "#DE350B", level: 4 },
    ];
    for (const p of priorities) {
      await pool.query(
        `INSERT IGNORE INTO priorities (name, color, level) VALUES (?, ?, ?)`,
        [p.name, p.color, p.level],
      );
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS cards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        queue_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        priority_id INT NULL,
        position INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (queue_id) REFERENCES queues(id) ON DELETE CASCADE,
        FOREIGN KEY (priority_id) REFERENCES priorities(id) ON DELETE SET NULL
      )
    `);

    await runMigrations(pool);

    console.log("[DB] Banco de dados validado com sucesso!");
  } catch (err) {
    console.error(`[DB] Erro ao validar banco de dados: ${err.message}`);
    process.exit(1);
  }
}
