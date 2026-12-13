/* 纯逻辑单测：node tests/mechanism.test.js */
const assert = require("assert");
const M = require("../js/mechanism.js");

let n = 0;
function t(name, fn) { fn(); n++; console.log("  ok  " + name); }

t("judge 命中且数量正确", function () {
  const round = { correct: ["a", "b"], select: 2 };
  assert.strictEqual(M.judge(round, ["b", "a"]), true);
  assert.strictEqual(M.judge(round, ["a"]), false);
  assert.strictEqual(M.judge(round, ["a", "b", "c"]), false);
  assert.strictEqual(M.judge(round, ["a", "c"]), false);
});

t("judge 去重", function () {
  const round = { correct: ["a"], select: 1 };
  assert.strictEqual(M.judge(round, ["a", "a"]), false);
});

t("addVotes 累计", function () {
  assert.strictEqual(M.addVotes(0, { votes: 2 }), 2);
  assert.strictEqual(M.addVotes(2, undefined), 3);
});

t("红锁：正确证物开，错误证物失败", function () {
  const lock = { level: "red", evidence: "ev1" };
  assert.strictEqual(M.judgeLock(lock, "ev1"), "open");
  assert.strictEqual(M.judgeLock(lock, "ev2"), "wrong");
  assert.strictEqual(M.judgeLock(lock, null), "need_evidence");
});

t("黑锁：不可强解", function () {
  assert.strictEqual(M.judgeLock({ level: "black" }, "ev1"), "black");
});

t("人物档案引用", function () {
  assert.strictEqual(M.isProfileRef("profile:xiaoke"), true);
  assert.strictEqual(M.profileId("profile:xiaoke"), "xiaoke");
  assert.strictEqual(M.isProfileRef("ev1"), false);
});

console.log("mechanism tests: " + n + " passed");
