const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../data/jobs.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeTables();
  }
});

function initializeTables() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT,
        description TEXT,
        salary_min INTEGER,
        salary_max INTEGER,
        url TEXT,
        source TEXT,
        external_id TEXT UNIQUE,
        date_posted TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        applied BOOLEAN DEFAULT 0,
        saved BOOLEAN DEFAULT 0,
        user_rating INTEGER,
        user_feedback TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS preferences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        keywords TEXT,
        location TEXT,
        salary_min INTEGER,
        salary_max INTEGER,
        remote_ok BOOLEAN DEFAULT 0,
        full_time BOOLEAN DEFAULT 1,
        part_time BOOLEAN DEFAULT 0,
        contract BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        query TEXT,
        results_count INTEGER,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
}

module.exports = db;