const Database = require('better-sqlite3');

let db;

function createDb() {
  // BUG: Database is created fresh every call — no singleton
  db = new Database(':memory:');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'user'
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT,
      content TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      is_deleted INTEGER DEFAULT 0
    )
  `);

  // SECURITY: Seed with plaintext admin password
  db.prepare('INSERT OR IGNORE INTO users (username, password, email, role) VALUES (?, ?, ?, ?)')
    .run('admin', 'admin123', 'admin@example.com', 'admin');

  return db;
}

function getDb() {
  if (!db) createDb();
  return db;
}

module.exports = { createDb, getDb };
