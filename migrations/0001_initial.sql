CREATE TABLE accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE analysis_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  source_label TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  followers_total INTEGER NOT NULL,
  following_total INTEGER NOT NULL,
  mutual_total INTEGER NOT NULL,
  non_followers_total INTEGER NOT NULL,
  unknown_reciprocity_total INTEGER NOT NULL DEFAULT 0,
  protected_total INTEGER NOT NULL,
  candidates_total INTEGER NOT NULL,
  incomplete_total INTEGER NOT NULL,
  threshold_protected_total INTEGER NOT NULL DEFAULT 0,
  threshold INTEGER NOT NULL CHECK (threshold >= 0),
  follower_list_complete INTEGER NOT NULL CHECK (follower_list_complete IN (0, 1))
);

CREATE TABLE profiles (
  username TEXT PRIMARY KEY COLLATE NOCASE,
  followers_count INTEGER CHECK (followers_count IS NULL OR followers_count >= 0),
  followers_count_source TEXT,
  followers_count_checked_at TEXT,
  manually_protected INTEGER NOT NULL DEFAULT 0 CHECK (manually_protected IN (0, 1)),
  protection_reason TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE analysis_results (
  run_id INTEGER NOT NULL REFERENCES analysis_runs(id) ON DELETE CASCADE,
  username TEXT NOT NULL COLLATE NOCASE,
  follows_you INTEGER CHECK (follows_you IS NULL OR follows_you IN (0, 1)),
  followers_count INTEGER,
  decision TEXT NOT NULL CHECK (decision IN ('keep', 'candidate', 'protected')),
  reason TEXT NOT NULL,
  profile_url TEXT NOT NULL,
  PRIMARY KEY (run_id, username)
);

CREATE TABLE relationship_snapshots (
  run_id INTEGER NOT NULL REFERENCES analysis_runs(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('followers', 'following')),
  username TEXT NOT NULL COLLATE NOCASE,
  PRIMARY KEY (run_id, relation_type, username)
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE operation_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER REFERENCES analysis_runs(id) ON DELETE SET NULL,
  username TEXT NOT NULL COLLATE NOCASE,
  operation TEXT NOT NULL,
  status TEXT NOT NULL,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO settings(key, value) VALUES
  ('follower_threshold', '10000'),
  ('page_size', '25'),
  ('confirm_operations', 'true');
