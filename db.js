const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const dbPath = path.join(dataDir, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      phone TEXT,
      role TEXT CHECK(role IN ('Student','Teacher')) DEFAULT 'Student',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = {
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      });
    });
  },
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  },
  async createUser({ full_name, email, password_hash, phone, role }) {
    const res = await this.run(
      'INSERT INTO users (full_name, email, password_hash, phone, role) VALUES (?,?,?,?,?)',
      [full_name, email, password_hash, phone || null, role || 'Student']
    );
    return this.getUserById(res.id);
  },
  getUserByEmail(email) {
    return this.get('SELECT * FROM users WHERE email = ?', [email]);
  },
  getUserById(id) {
    return this.get('SELECT * FROM users WHERE id = ?', [id]);
  }
};
