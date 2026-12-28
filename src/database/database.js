import { DatabaseSync } from "node:sqlite";
import { chmodSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const migrationsDirectory = join(projectRoot, "migrations");

export function getDataDirectory() {
  return process.env.IG_CLEANER_DATA_DIR
    ? resolve(process.env.IG_CLEANER_DATA_DIR)
    : join(homedir(), ".instagram-cleaner");
}

export function openDatabase(databasePath = join(getDataDirectory(), "instagram-cleaner.sqlite")) {
  mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(databasePath);
  try {
    chmodSync(databasePath, 0o600);
  } catch {
    // Alguns sistemas Android/Windows podem limitar chmod; o diretorio continua privado.
  }
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')));");

  const migrations = readdirSync(migrationsDirectory)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const name of migrations) {
    const applied = db.prepare("SELECT name FROM schema_migrations WHERE name = ?").get(name);
    if (applied) continue;
    const sql = readFileSync(join(migrationsDirectory, name), "utf8");
    db.exec("BEGIN IMMEDIATE;");
    try {
      db.exec(sql);
      db.prepare("INSERT INTO schema_migrations(name) VALUES (?)").run(name);
      db.exec("COMMIT;");
    } catch (error) {
      db.exec("ROLLBACK;");
      db.close();
      throw error;
    }
  }
  return db;
}
