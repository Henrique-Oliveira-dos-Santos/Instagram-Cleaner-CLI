import { openDatabase } from "./database/database.js";
import { runMenu } from "./cli/menu.js";

let db;
try {
  db = openDatabase();
  await runMenu(db);
} catch (error) {
  console.error("Nao foi possivel iniciar o Instagram Cleaner CLI:", error.message);
  process.exitCode = 1;
} finally {
  db?.close();
}
