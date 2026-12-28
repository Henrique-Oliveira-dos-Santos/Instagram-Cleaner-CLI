import { normalizeUsername } from "../utils/username.js";

export function getSetting(db, key, fallback = null) {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row?.value ?? fallback;
}

export function setSetting(db, key, value) {
  db.prepare("INSERT INTO settings(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(key, String(value));
}

export function listProtectedUsernames(db) {
  return db.prepare("SELECT username FROM profiles WHERE manually_protected = 1").all().map((row) => row.username);
}

export function getProfileCounts(db) {
  return db.prepare(
    "SELECT username, followers_count AS followersCount, followers_count_source AS source, followers_count_checked_at AS checkedAt " +
    "FROM profiles WHERE followers_count IS NOT NULL"
  ).all();
}

export function setManualProtection(db, username, enabled, reason = "Protecao manual do usuario") {
  const normalized = normalizeUsername(username);
  if (!normalized) throw new TypeError("Nome de usuario invalido.");
  db.prepare(
    "INSERT INTO profiles(username, manually_protected, protection_reason) VALUES (?, ?, ?) " +
    "ON CONFLICT(username) DO UPDATE SET manually_protected = excluded.manually_protected, protection_reason = excluded.protection_reason, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
  ).run(normalized, enabled ? 1 : 0, enabled ? reason : null);
}

export function upsertFollowerCount(db, username, followersCount, source = "manual", checkedAt = new Date().toISOString()) {
  const normalized = normalizeUsername(username);
  if (!normalized) throw new TypeError("Nome de usuario invalido.");
  if (!Number.isSafeInteger(followersCount) || followersCount < 0) throw new TypeError("A contagem deve ser um inteiro nao negativo.");
  db.prepare(
    "INSERT INTO profiles(username, followers_count, followers_count_source, followers_count_checked_at) VALUES (?, ?, ?, ?) " +
    "ON CONFLICT(username) DO UPDATE SET followers_count = excluded.followers_count, followers_count_source = excluded.followers_count_source, followers_count_checked_at = excluded.followers_count_checked_at, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
  ).run(normalized, followersCount, source, checkedAt);
}

export function saveAnalysis(db, { accountUsername, sourceLabel, exportData, analysis, threshold }) {
  const account = normalizeUsername(accountUsername);
  if (!account) throw new TypeError("Informe um nome de usuario valido para a conta analisada.");

  db.exec("BEGIN IMMEDIATE;");
  try {
    db.prepare("INSERT OR IGNORE INTO accounts(username) VALUES (?)").run(account);
    const accountId = db.prepare("SELECT id FROM accounts WHERE username = ?").get(account).id;

    for (const row of exportData.profileCounts ?? []) {
      const username = normalizeUsername(row.username);
      if (!username || !Number.isSafeInteger(row.followersCount) || row.followersCount < 0) continue;
      db.prepare(
        "INSERT INTO profiles(username, followers_count, followers_count_source, followers_count_checked_at) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT(username) DO UPDATE SET followers_count = excluded.followers_count, followers_count_source = excluded.followers_count_source, followers_count_checked_at = excluded.followers_count_checked_at, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
      ).run(username, row.followersCount, row.source ?? "manual-file", row.checkedAt ?? new Date().toISOString());
    }

    const stats = analysis.stats;
    const runResult = db.prepare(
      "INSERT INTO analysis_runs(account_id, source_label, followers_total, following_total, mutual_total, non_followers_total, unknown_reciprocity_total, protected_total, candidates_total, incomplete_total, threshold_protected_total, threshold, follower_list_complete) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      accountId, sourceLabel, stats.followersTotal, stats.followingTotal, stats.mutualTotal,
      stats.nonFollowersTotal, stats.unknownReciprocityTotal, stats.protectedTotal, stats.candidatesTotal, stats.incompleteTotal,
      stats.thresholdProtectedTotal, threshold, exportData.followerListComplete ? 1 : 0
    );
    const runId = Number(runResult.lastInsertRowid);

    const insertResult = db.prepare(
      "INSERT INTO analysis_results(run_id, username, follows_you, followers_count, decision, reason, profile_url) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    const insertSnapshot = db.prepare(
      "INSERT OR IGNORE INTO relationship_snapshots(run_id, relation_type, username) VALUES (?, ?, ?)"
    );

    for (const result of analysis.results) {
      const followFlag = result.followsYou === null ? null : result.followsYou ? 1 : 0;
      insertResult.run(runId, result.username, followFlag, result.followersCount, result.decision, result.reason, result.profileUrl);
    }
    for (const username of exportData.followers) insertSnapshot.run(runId, "followers", username);
    for (const username of exportData.following) insertSnapshot.run(runId, "following", username);

    db.exec("COMMIT;");
    return runId;
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

export function getLatestRun(db, accountUsername = null) {
  if (accountUsername) {
    const username = normalizeUsername(accountUsername);
    return db.prepare(
      "SELECT r.*, a.username AS account_username FROM analysis_runs r JOIN accounts a ON a.id = r.account_id WHERE a.username = ? ORDER BY r.id DESC LIMIT 1"
    ).get(username);
  }
  return db.prepare(
    "SELECT r.*, a.username AS account_username FROM analysis_runs r JOIN accounts a ON a.id = r.account_id ORDER BY r.id DESC LIMIT 1"
  ).get();
}

export function getRunResults(db, runId, decision = null) {
  if (decision) {
    return db.prepare("SELECT * FROM analysis_results WHERE run_id = ? AND decision = ? ORDER BY username")
      .all(runId, decision);
  }
  return db.prepare("SELECT * FROM analysis_results WHERE run_id = ? ORDER BY username").all(runId);
}

export function getHistory(db, limit = 20) {
  return db.prepare(
    "SELECT r.*, a.username AS account_username FROM analysis_runs r JOIN accounts a ON a.id = r.account_id ORDER BY r.id DESC LIMIT ?"
  ).all(limit);
}

export function getLatestChanges(db, accountUsername = null) {
  const latest = getLatestRun(db, accountUsername);
  if (!latest) return null;
  const previous = db.prepare(
    "SELECT id FROM analysis_runs WHERE account_id = ? AND id < ? ORDER BY id DESC LIMIT 1"
  ).get(latest.account_id, latest.id);
  if (!previous) return { latestRunId: latest.id, previousRunId: null, followersAdded: [], followersRemoved: [], followingAdded: [], followingRemoved: [] };

  const diff = (relationType) => {
    const oldNames = new Set(db.prepare(
      "SELECT username FROM relationship_snapshots WHERE run_id = ? AND relation_type = ?"
    ).all(previous.id, relationType).map((row) => row.username));
    const newNames = new Set(db.prepare(
      "SELECT username FROM relationship_snapshots WHERE run_id = ? AND relation_type = ?"
    ).all(latest.id, relationType).map((row) => row.username));
    return {
      added: [...newNames].filter((name) => !oldNames.has(name)).sort(),
      removed: [...oldNames].filter((name) => !newNames.has(name)).sort()
    };
  };

  const followers = diff("followers");
  const following = diff("following");
  return {
    latestRunId: latest.id,
    previousRunId: previous.id,
    followersAdded: followers.added,
    followersRemoved: followers.removed,
    followingAdded: following.added,
    followingRemoved: following.removed
  };
}

export function addOperationLog(db, runId, username, operation, status, details = null) {
  db.prepare(
    "INSERT INTO operation_history(run_id, username, operation, status, details) VALUES (?, ?, ?, ?, ?)"
  ).run(runId, normalizeUsername(username), operation, status, details);
}
