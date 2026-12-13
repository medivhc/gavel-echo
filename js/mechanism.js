/* gavel-echo · 机制判定（纯函数，可单测）
 * ACCEPTANCE A5/A7-A11、B7-B10 的判定逻辑与渲染解耦。
 */
(function (global) {
  "use strict";

  function unique(list) {
    const seen = {};
    return (list || []).filter(function (x) {
      if (seen[x]) return false;
      seen[x] = true;
      return true;
    });
  }

  function sameSet(a, b) {
    const x = unique(a).slice().sort();
    const y = unique(b).slice().sort();
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }

  /* 一轮选择是否命中 correct 集合；select 为应选数量。 */
  function judge(round, selected) {
    if (!round || !Array.isArray(round.correct)) return false;
    const want = round.select || round.correct.length || 1;
    if (!Array.isArray(selected) || selected.length !== want) return false;
    return sameSet(selected, round.correct);
  }

  /* B10：累计翻转票数，达到 votes 即成功。 */
  function addVotes(current, round) {
    return (current || 0) + ((round && round.votes) || 1);
  }

  /* A5：黑锁不可用证物强解；红锁必须出示正确证物。 */
  function judgeLock(lock, evidenceId) {
    if (!lock) return "none";
    if (lock.level === "black") return "black";
    if (!evidenceId) return "need_evidence";
    return lock.evidence && evidenceId === lock.evidence ? "open" : "wrong";
  }

  /* 证物或人物档案引用：profile:<id> 表示人物档案（B4）。 */
  function isProfileRef(ref) {
    return typeof ref === "string" && ref.indexOf("profile:") === 0;
  }

  function profileId(ref) {
    return isProfileRef(ref) ? ref.slice(8) : null;
  }

  const api = {
    judge: judge,
    addVotes: addVotes,
    judgeLock: judgeLock,
    isProfileRef: isProfileRef,
    profileId: profileId,
    sameSet: sameSet,
    unique: unique
  };

  global.Gavel = global.Gavel || {};
  global.Gavel.Mechanism = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
