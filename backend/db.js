import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "health_saathi.db");

// verbose() disabled for production security

export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening SQLite database:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Initialize Tables
export function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Topics table
      db.run(`
        CREATE TABLE IF NOT EXISTS topics (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          label_hi TEXT,
          label_te TEXT,
          icon TEXT
        )
      `);

      // Article Cache table
      db.run(`
        CREATE TABLE IF NOT EXISTS article_cache (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          topic TEXT NOT NULL,
          language TEXT NOT NULL,
          level TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(topic, language, level)
        )
      `);

      // Search History table
      db.run(`
        CREATE TABLE IF NOT EXISTS search_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          topic TEXT NOT NULL,
          language TEXT NOT NULL,
          level TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Bookmarks table
      db.run(`
        CREATE TABLE IF NOT EXISTS bookmarks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          topic TEXT NOT NULL,
          language TEXT NOT NULL,
          level TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(topic, language, level)
        )
      `, (err) => {
        if (err) {
          console.error("Error initializing tables:", err);
          reject(err);
        } else {
          console.log("SQLite database tables initialized successfully.");
          seedDefaultTopics().then(resolve).catch(reject);
        }
      });
    });
  });
}

// Seed Initial Topics if Empty
function seedDefaultTopics() {
  return new Promise((resolve, reject) => {
    const defaultTopics = [
      { id: "diabetes", label: "Diabetes", label_hi: "मधुमेह", label_te: "మధుమేహం", icon: "🩸" },
      { id: "blood-pressure", label: "Blood Pressure", label_hi: "रक्तचाप", label_te: "రక్తపోటు", icon: "❤️" },
      { id: "heart-health", label: "Heart Health", label_hi: "हृदय स्वास्थ्य", label_te: "గుండె ఆరోగ్యం", icon: "💓" },
      { id: "eye-care", label: "Eye Care", label_hi: "आँखों की देखभाल", label_te: "కంటి సంరక్షణ", icon: "👁️" },
      { id: "nutrition", label: "Nutrition", label_hi: "पोषण", label_te: "పోషణ", icon: "🥗" },
      { id: "hydration", label: "Hydration", label_hi: "जलयोजन", label_te: "నీటి తీసుకోవడం", icon: "💧" },
      { id: "sleep", label: "Sleep", label_hi: "नींद", label_te: "నిద్ర", icon: "😴" },
      { id: "mental-health", label: "Mental Health", label_hi: "मानसिक स्वास्थ्य", label_te: "మానసిక ఆరోగ్యం", icon: "🧠" }
    ];

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO topics (id, label, label_hi, label_te, icon)
      VALUES (?, ?, ?, ?, ?)
    `);

    db.serialize(() => {
      for (const t of defaultTopics) {
        stmt.run(t.id, t.label, t.label_hi, t.label_te, t.icon);
      }
      stmt.finalize((err) => {
        if (err) reject(err);
        else resolve(true);
      });
    });
  });
}

// DB Helper Methods
export function getCachedArticle(topic, language, level) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT content, created_at FROM article_cache WHERE LOWER(topic) = LOWER(?) AND language = ? AND level = ?`;
    db.get(sql, [topic.trim(), language, level], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function saveCachedArticle(topic, language, level, content) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO article_cache (topic, language, level, content)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(topic, language, level) DO UPDATE SET content = excluded.content, created_at = CURRENT_TIMESTAMP
    `;
    db.run(sql, [topic.trim(), language, level, content], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
}

export function recordSearchHistory(topic, language, level) {
  return new Promise((resolve, reject) => {
    const sql = `INSERT INTO search_history (topic, language, level) VALUES (?, ?, ?)`;
    db.run(sql, [topic.trim(), language, level], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
}

export function getAllTopics() {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM topics`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function getSearchHistory(limit = 10) {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM search_history ORDER BY created_at DESC LIMIT ?`, [limit], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function getBookmarks() {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM bookmarks ORDER BY created_at DESC`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function addBookmark(topic, language, level, content) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO bookmarks (topic, language, level, content)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(topic, language, level) DO UPDATE SET content = excluded.content
    `;
    db.run(sql, [topic.trim(), language, level, content], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
}

export function removeBookmark(id) {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM bookmarks WHERE id = ?`, [id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  });
}
