import test from "node:test";
import assert from "node:assert/strict";
import { analyzeRelationships } from "../src/analyzer/analyze.js";

test("compara listas, remove duplicados e aplica as regras", () => {
  const result = analyzeRelationships({
    followers: ["@mutuo", "mutuo"],
    following: ["mutuo", "pequeno", "grande", "sem_dado"],
    profileCounts: [
      { username: "pequeno", followersCount: 10000 },
      { username: "grande", followersCount: 10001 }
    ],
    threshold: 10000
  });

  assert.equal(result.stats.followersTotal, 1);
  assert.equal(result.stats.followingTotal, 4);
  assert.equal(result.stats.mutualTotal, 1);
  assert.equal(result.stats.nonFollowersTotal, 3);
  assert.equal(result.stats.candidatesTotal, 1);
  assert.equal(result.stats.protectedTotal, 2);
  assert.equal(result.results.find((row) => row.username === "mutuo").decision, "keep");
  assert.equal(result.results.find((row) => row.username === "pequeno").decision, "candidate");
  assert.equal(result.results.find((row) => row.username === "grande").decision, "protected");
  assert.equal(result.results.find((row) => row.username === "sem_dado").decision, "protected");
});

test("contagem explicitamente nula nao vira zero", () => {
  const result = analyzeRelationships({
    followers: [],
    following: ["sem_contagem"],
    profileCounts: [{ username: "sem_contagem", followersCount: null }],
    followerListComplete: true
  });
  assert.equal(result.results[0].followersCount, null);
  assert.equal(result.results[0].decision, "protected");
});

test("nao marca como nao-reciproco quem pode estar em parte ausente", () => {
  const result = analyzeRelationships({
    followers: ["mutuo"],
    following: ["mutuo", "talvez"],
    followerListComplete: false
  });
  assert.equal(result.results.find((row) => row.username === "talvez").followsYou, null);
  assert.equal(result.results.find((row) => row.username === "talvez").decision, "protected");
  assert.equal(result.stats.nonFollowersTotal, 0);
  assert.equal(result.stats.unknownReciprocityTotal, 1);
});
