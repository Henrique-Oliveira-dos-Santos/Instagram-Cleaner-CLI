import test from "node:test";
import assert from "node:assert/strict";
import { normalizeUsername, profileUrl } from "../src/utils/username.js";

test("normaliza nomes de usuario, @ e URL oficial", () => {
  assert.equal(normalizeUsername("@Henrique_01"), "henrique_01");
  assert.equal(normalizeUsername("https://www.instagram.com/Test.User/"), "test.user");
  assert.equal(normalizeUsername("invalid username"), null);
  assert.equal(normalizeUsername("https://example.com/test"), null);
  assert.equal(profileUrl("@Test"), "https://www.instagram.com/test/");
});
