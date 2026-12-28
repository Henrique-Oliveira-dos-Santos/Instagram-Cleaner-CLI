import test from "node:test";
import assert from "node:assert/strict";
import { resultsToCsv } from "../src/reports/csv.js";

test("exporta CSV e protege campos que poderiam virar formula", () => {
  const csv = resultsToCsv([{
    username: "=CMD()",
    profile_url: "https://www.instagram.com/test/",
    follows_you: 0,
    followers_count: null,
    decision: "candidate",
    reason: "not_mutual"
  }]);
  assert.match(csv, /'=CMD\(\)/);
  assert.match(csv, /profile_url/);
});
