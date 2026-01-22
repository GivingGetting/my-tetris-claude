import initSqlJs from 'sql.js'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const DB_PATH = join(__dirname, 'tetris.db')

let db = null

async function initDatabase() {
  const SQL = await initSqlJs()

  // Load existing database or create new one
  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  // Initialize tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      score INTEGER NOT NULL,
      lines INTEGER NOT NULL,
      level INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS login_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      login_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      logout_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `)

  db.run(`CREATE INDEX IF NOT EXISTS idx_games_user_id ON games(user_id)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_games_played_at ON games(played_at)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_login_records_user_id ON login_records(user_id)`)

  saveDatabase()
  return db
}

function saveDatabase() {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    writeFileSync(DB_PATH, buffer)
  }
}

// Helper functions to match better-sqlite3 API
function prepare(sql) {
  return {
    run(...params) {
      db.run(sql, params)
      saveDatabase()
      const result = db.exec('SELECT last_insert_rowid() as id')
      return { lastInsertRowid: result.length > 0 ? result[0].values[0][0] : 0 }
    },
    get(...params) {
      const stmt = db.prepare(sql)
      stmt.bind(params)
      if (stmt.step()) {
        const row = stmt.getAsObject()
        stmt.free()
        return row
      }
      stmt.free()
      return undefined
    },
    all(...params) {
      const stmt = db.prepare(sql)
      stmt.bind(params)
      const rows = []
      while (stmt.step()) {
        rows.push(stmt.getAsObject())
      }
      stmt.free()
      return rows
    }
  }
}

// Create a database wrapper
const dbWrapper = {
  prepare,
  run(sql) {
    db.run(sql)
    saveDatabase()
  },
  exec(sql) {
    db.exec(sql)
    saveDatabase()
  }
}

export { initDatabase, dbWrapper as default }
