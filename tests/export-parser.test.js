import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadInstagramExport } from "../src/instagram/export-parser.js";

test("importa partes JSON, remove duplicados e detecta lacunas", async () => {
  const root = await mkdtemp(join(tmpdir(), "ig-cleaner-"));
  const folder = join(root, "connections", "followers_and_following");
  await mkdir(folder, { recursive: true });
  const rel = (username) => [{ string_list_data: [{ value: username, href: "https://www.instagram.com/" + username + "/" }] }];
  try {
    await writeFile(join(folder, "followers_1.json"), JSON.stringify(rel("alice")));
    await writeFile(join(folder, "followers_3.json"), JSON.stringify(rel("bob")));
    await writeFile(join(folder, "following.json"), JSON.stringify({ relationships_following: rel("carol") }));
    await writeFile(join(folder, "profile_counts.json"), JSON.stringify({ carol: 10000 }));
    const result = await loadInstagramExport(root);
    assert.deepEqual(result.followers, ["alice", "bob"]);
    assert.deepEqual(result.following, ["carol"]);
    assert.deepEqual(result.missingFollowerParts, [2]);
    assert.equal(result.followerListComplete, false);
    assert.deepEqual(result.missingFollowerParts, [2]);
    assert.equal(result.profileCounts[0].followersCount, 10000);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("falha claramente quando nao ha arquivo followers", async () => {
  const root = await mkdtemp(join(tmpdir(), "ig-cleaner-"));
  try {
    await assert.rejects(() => loadInstagramExport(root), /Nenhum followers/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
