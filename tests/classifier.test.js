import test from "node:test";
import assert from "node:assert/strict";
import { classifyProfile } from "../src/classifier/classify-profile.js";

test("mantem perfis que seguem de volta, independentemente da contagem", () => {
  assert.deepEqual(classifyProfile({ followsYou: true, followersCount: 2, threshold: 10000 }),
    { decision: "keep", reason: "mutual_follow" });
});

test("protege quem tem mais que o limite", () => {
  assert.equal(classifyProfile({ followsYou: false, followersCount: 10001 }).decision, "protected");
  assert.equal(classifyProfile({ followsYou: false, followersCount: 10001 }).reason, "above_threshold");
});

test("10.000 e candidato; 9.999 tambem", () => {
  assert.equal(classifyProfile({ followsYou: false, followersCount: 10000 }).decision, "candidate");
  assert.equal(classifyProfile({ followsYou: false, followersCount: 9999 }).decision, "candidate");
});

test("protege informacao desconhecida e exportacao incompleta", () => {
  assert.equal(classifyProfile({ followsYou: false, followersCount: null }).decision, "protected");
  assert.equal(classifyProfile({ followsYou: null, followersCount: 100 }).decision, "protected");
  assert.equal(classifyProfile({ followsYou: false, followersCount: 100, followerListComplete: false }).decision, "protected");
});

test("protecao manual prevalece", () => {
  assert.equal(classifyProfile({ followsYou: false, followersCount: 10, manuallyProtected: true }).decision, "protected");
});

test("rejeita limite invalido", () => {
  assert.throws(() => classifyProfile({ followsYou: false, followersCount: 1, threshold: -1 }), /inteiro nao negativo/);
});
