const sqlite3 = require("sqlite3").verbose();

// Utilise la variable d'environnement DB_PATH ou fallback local
const dbPath = process.env.DB_PATH || "./safepass.db";

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database error:", err);
  } else {
    console.log("Database connected:", dbPath);
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    passwordHash TEXT,
    salt TEXT,
    encryptedPassword TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS passwords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    site TEXT,
    encryptedPassword TEXT,
    iv TEXT,
    tag TEXT
  )`);
});

module.exports = db;