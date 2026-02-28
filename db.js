const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const db = new Database(path.join(dataDir, "mission-control.db"));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    breed TEXT,
    age_years REAL,
    weight_lbs REAL,
    client_id INTEGER NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    duration_weeks INTEGER,
    price_cents INTEGER
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dog_id INTEGER NOT NULL,
    program_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    start_date TEXT NOT NULL,
    end_date TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (dog_id) REFERENCES dogs(id) ON DELETE CASCADE,
    FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enrollment_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    status TEXT NOT NULL DEFAULT 'scheduled',
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS revenue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enrollment_id INTEGER,
    amount_cents INTEGER NOT NULL,
    description TEXT,
    date TEXT NOT NULL DEFAULT (date('now')),
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE SET NULL
  );
`);

// Seed default programs if empty
const programCount = db.prepare("SELECT COUNT(*) as cnt FROM programs").get();
if (programCount.cnt === 0) {
  const insertProgram = db.prepare(
    "INSERT INTO programs (name, description, duration_weeks, price_cents) VALUES (?, ?, ?, ?)"
  );
  const seedPrograms = db.transaction(() => {
    insertProgram.run("Puppy Basics", "Foundation obedience for puppies under 6 months", 6, 45000);
    insertProgram.run("Basic Obedience", "Sit, stay, come, leash manners", 8, 60000);
    insertProgram.run("Advanced Obedience", "Off-leash reliability, distraction proofing", 10, 80000);
    insertProgram.run("Behavior Modification", "Aggression, anxiety, reactivity", 12, 120000);
    insertProgram.run("Board & Train", "Intensive in-facility training program", 4, 200000);
    insertProgram.run("Private Lesson (Single)", "One-off private training session", 1, 12500);
  });
  seedPrograms();
}

module.exports = db;
