import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { openDatabase } from "../src/database/database.js";
import { saveAnalysis, getLatestRun, getRunResults, setManualProtection, listProtectedUsernames } from "../src/database/store.js";
import { analyzeRelationships } from "../src/analyzer/analyze.js";

test("executa migration, salva analise e recupera resultados", async () => {
  const folder = await mkdtemp(join(process.cwd(), ".test-db-"));
  const path = join(folder, "test.sqlite");
  const db = openDatabase(path);
  try {
    setManualProtection(db, "guardado", true);
    assert.deepEqual(listProtectedUsernames(db), ["guardado"]);
    const exportData = {
      followers: ["mutuo"],
      following: ["mutuo", "candidato"],
      profileCounts: [{ username: "candidato", followersCount: 10000, source: "test" }],
      followerListComplete: true
    };
    const analysis = analyzeRelationships({
      followers: exportData.followers,
      following: exportData.following,
      profileCounts: exportData.profileCounts,
      protectedUsernames: listProtectedUsernames(db),
      threshold: 10000
    });
    const id = saveAnalysis(db, {
      accountUsername: "minha_conta",
      sourceLabel: "fixture",
      exportData,
      analysis,
      threshold: 10000
    });
    const run = getLatestRun(db);
    assert.equal(run.id, id);
    assert.equal(run.candidates_total, 1);
    assert.equal(getRunResults(db, id, "candidate")[0].username, "candidato");
  } finally {
    db.close();
    await rm(folder, { recursive: true, force: true });
  }
});
