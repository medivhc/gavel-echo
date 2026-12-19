/* gavel-echo · 场景状态机
 * 状态：标题 / 场景步进 / 选项 / 调查 / 证言询问 / 判决 / 结局
 * 纯 async 流程：每个交互步 await UI，令牌（token）负责读档/返回标题时中断旧流程。
 */
(function (global) {
  "use strict";

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  class Game {
    constructor(story, ui, sound) {
      this.story = story;
      this.ui = ui;
      this.sound = sound;
      this.maxHealth = 5;
      this.token = 0;
      this.active = false;
      this.crossState = null;
      this.resumeCross = null;

      this.charMap = {};
      this.bgMap = {};
      this.evMap = {};
      this.sceneMap = {};
      this.turnaboutMap = {};
      (story.characters || []).forEach((c) => { this.charMap[c.id] = c; });
      (story.backgrounds || []).forEach((b) => { this.bgMap[b.id] = b; });
      (story.evidence || []).forEach((e) => { this.evMap[e.id] = e; });
      (story.scenes || []).forEach((s) => { this.sceneMap[s.id] = s; });
      (story.turnabouts || []).forEach((t) => { this.turnaboutMap[t.id] = t; });

      this.resetState();
    }

    resetState() {
      this.flags = {};
      this.inventory = [];
      this.profiles = [];
      this.health = this.maxHealth;
      this.wrongStreak = 0;
      this.consulted = {};
      this.discovered = {};
      this.sceneId = null;
      this.stepIndex = 0;
      this.crossState = null;
      this.resumeCross = null;
      this.investState = null;
      this.resumeInvest = null;
    }

    char(id) { return this.charMap[id] || null; }

    sceneTitle(id) {
      const s = this.sceneMap[id];
      return s ? (s.title || s.id) : (id || "未知场景");
    }

    ownedEvidence() {
      return this.inventory.map((id) => this.evMap[id]).filter(Boolean);
    }

    ownedProfiles() {
      return this.profiles.map((id) => this.charMap[id]).filter(Boolean);
    }

    hasPresentable(ref) {
      if (global.Gavel.Mechanism.isProfileRef(ref)) {
        return this.profiles.indexOf(global.Gavel.Mechanism.profileId(ref)) >= 0;
      }
      const id = ref.indexOf("evidence:") === 0 ? ref.slice(9) : ref;
      return this.inventory.indexOf(id) >= 0;
    }

    chapterLabel() {
      const m = this.story.meta || {};
      return m.subtitle || ("第 " + (m.chapter || 1) + " 章");
    }

    /* ---------------------------------------------------------------- 生命周期 */
    newGame() {
      this.token++;
      this.resetState();
      this.active = true;
      this.ui.hideTitle();
      this.ui.hideEnding();
      this.ui.closeModal();
      this.ui.showHud(true);
      this.ui.setHealth(this.health, this.maxHealth);
      this.ui.setChapter(this.chapterLabel());
      this.sound.init();
      const start = (this.story.meta && this.story.meta.start) || (this.story.scenes[0] && this.story.scenes[0].id);
      this.playScene(start, 0);
    }

    continueGame() {
      const save = global.Gavel.Save.latest();
      if (!save) { this.newGame(); return; }
      this.loadSave(save);
    }

    loadSave(save) {
      if (!save || !save.sceneId || !this.sceneMap[save.sceneId]) {
        this.ui.toast("存档损坏或场景不存在，已开始新游戏。");
        this.newGame();
        return;
      }
      if (save.storyId && save.storyId !== this.story.meta.id) {
        this.ui.toast("存档属于其他剧本，无法读取。");
        return;
      }
      this.token++;
      this.resetState();
      this.active = true;
      this.flags = Object.assign({}, save.flags || {});
      this.inventory = (save.evidence || []).slice();
      this.profiles = (save.profiles || []).slice();
      this.health = typeof save.health === "number" ? save.health : this.maxHealth;
      this.wrongStreak = 0;
      this.consulted = {};
      this.discovered = Object.assign({}, save.discovered || {});
      this.resumeCross = save.cross || null;
      this.resumeInvest = save.invest || null;

      this.ui.hideTitle();
      this.ui.hideEnding();
      this.ui.closeModal();
      this.ui.showHud(true);
      this.ui.setChapter(this.chapterLabel());
      this.ui.setHealth(this.health, this.maxHealth);
      this.sound.init();
      this.sound.play("load");
      this.playScene(save.sceneId, save.stepIndex || 0);
    }

    showTitle() {
      this.token++;
      this.active = false;
      this.ui.showTitle(global.Gavel.Save.latest());
    }

    /* ---------------------------------------------------------------- 存档 */
    snapshot() {
      return {
        version: 1,
        storyId: this.story.meta.id,
        sceneId: this.sceneId,
        stepIndex: this.stepIndex,
        flags: Object.assign({}, this.flags),
        evidence: this.inventory.slice(),
        profiles: this.profiles.slice(),
        health: this.health,
        discovered: Object.assign({}, this.discovered),
        cross: this.crossState || null,
        invest: this.investState || null
      };
    }

    autoSave() {
      if (!this.active || !this.sceneId) return;
      global.Gavel.Save.saveAuto(this.snapshot());
    }

    quickSave() {
      if (!this.active || !this.sceneId) {
        this.ui.toast("现在无法存档。");
        return;
      }
      global.Gavel.Save.saveManual(this.snapshot());
      this.sound.play("save");
      this.ui.toast("已存档：" + this.sceneTitle(this.sceneId));
    }

    openRecord() {
      if (this.story) this.ui.openEvidence("browse");
    }

    async openMenu() {
      const action = await this.ui.menu();
      if (action === "title") this.showTitle();
    }

    /* ---------------------------------------------------------------- 场景 */
    async playScene(sceneId, startIndex) {
      const scene = this.sceneMap[sceneId];
      if (!scene) {
        this.ui.fail("剧本错误：场景不存在 " + sceneId);
        return;
      }
      const token = ++this.token;
      this.sceneId = sceneId;
      this.stepIndex = startIndex || 0;

      this.ui.hideTitle();
      this.ui.hideEnding();
      this.ui.closeModal();
      this.ui.showHud(true);
      this.ui.setChapter(this.chapterLabel());
      this.ui.setScene(scene.title || scene.id);
      this.ui.setDay(scene.day, scene.location);
      this.ui.showSceneChip((this.story.meta.chapter ? "第 " + this.story.meta.chapter + " 章 · " : "") + (scene.title || scene.id));
      if (scene.background) this.ui.setBackground(this.bgMap[scene.background]);

      this.autoSave();
      await this.runSteps(scene.steps || [], this.stepIndex, token, true);
    }

    async runSteps(steps, start, token, track) {
      for (let i = start || 0; i < steps.length; i++) {
        if (token !== this.token) return "aborted";
        if (track) {
          this.stepIndex = i;
          this.autoSave();
        }
        const res = await this.exec(steps[i], token);
        if (res === "goto" || res === "end" || res === "aborted") return res;
      }
      return null;
    }

    async exec(step, token) {
      if (!step) return null;
      if (step.whenFlag && !this.flags[step.whenFlag]) return null;
      if (step.unlessFlag && this.flags[step.unlessFlag]) return null;

      switch (step.type) {
        case "narration": {
          await this.ui.narration(step.text, step.style);
          return null;
        }
        case "dialogue": {
          const char = this.char(step.speaker);
          await this.ui.say(step, char);
          return null;
        }
        case "add_evidence": {
          this.giveEvidence(step.evidence, step.quiet);
          return null;
        }
        case "add_profile": {
          this.giveProfile(step.profile, step.quiet);
          return null;
        }
        case "set_flag": {
          this.flags[step.flag] = step.value !== false;
          this.autoSave();
          return null;
        }
        case "choice": {
          const options = (step.options || []).filter((o) => {
            if (o.requiresFlag && !this.flags[o.requiresFlag]) return false;
            if (o.requiresEvidence && !this.hasPresentable(o.requiresEvidence)) return false;
            return true;
          });
          if (!options.length) return null;
          let opt = null;
          let idx = 0;
          while (true) {
            idx = await this.ui.choice(step.prompt, options);
            if (token !== this.token) return "aborted";
            opt = options[idx] || options[0];
            if (opt.correct === false && (step.penalty || 0) > 0) {
              await this.choicePenalty(step, opt);
              if (this.health <= 0) {
                const action = await this.ui.gameOver();
                if (action === "retry") {
                  this.health = step.health || this.maxHealth;
                  this.ui.setHealth(this.health, this.maxHealth);
                  continue;
                }
                this.showTitle();
                return "aborted";
              }
              continue;
            }
            break;
          }
          if (opt.setFlag) this.flags[opt.setFlag] = true;
          if (opt.steps && opt.steps.length) {
            const r = await this.runSteps(opt.steps, 0, token, false);
            if (r) return r;
          }
          if (opt.goto) {
            await this.playScene(opt.goto, 0);
            return "goto";
          }
          return null;
        }
        case "mechanism": {
          if (step.kind === "psyche_lock") return await this.runPsycheLock(step, token);
          return await this.runMechanism(step, token);
        }
        case "travel": {
          return await this.runTravel(step, token);
        }
        case "topics": {
          return await this.runTopics(step, token);
        }
        case "ask_evidence": {
          return await this.runAskEvidence(step, token);
        }
        case "gate": {
          return await this.runGate(step, token);
        }
        case "update_testimony": {
          this.applyTestimonyUpdate(step);
          return null;
        }
        case "prosecutor": {
          if (step.evidence) this.giveEvidence(step.evidence);
          if (step.profile) this.giveProfile(step.profile);
          const pros = this.char(step.speaker) || this.char("prosecutor") || this.char("bailu");
          await this.ui.say({ type: "dialogue", speaker: pros ? pros.id : "", emotion: "smug", text: step.text }, pros);
          if (step.add && this.liveTestimony) {
            this.applyTestimonyUpdate({ add: step.add, reopenRules: step.reopen, message: "检方追加证言！请重新检查证词。" });
          }
          return null;
        }
        case "breakdown": {
          const who = this.char(step.speaker);
          await this.ui.breakdown(who);
          await this.ui.say({ type: "dialogue", speaker: step.speaker, emotion: "shock", text: step.text }, who);
          return null;
        }
        case "investigation": {
          const spots = step.spots || [];
          const key = step.id || (this.sceneId + ":" + this.stepIndex + ":" + (step.prompt || ""));
          let examined = {};
          if (this.resumeInvest && this.resumeInvest.key === key && this.resumeInvest.examined) {
            examined = Object.assign({}, this.resumeInvest.examined);
          }
          this.resumeInvest = null;
          this.investState = { key: key, examined: examined };
          while (true) {
            if (token !== this.token) return "aborted";
            const action = await this.ui.investigation(step, examined);
            if (token !== this.token) return "aborted";
            if (action.type === "exit") break;
            const spot = spots.find((s) => s.id === action.id);
            if (!spot) continue;
            const r = await this.runSteps(spot.steps || [], 0, token, false);
            if (r) {
              this.investState = null;
              return r;
            }
            examined[spot.id] = true;
            this.investState = { key: key, examined: examined };
            this.autoSave();
          }
          this.investState = null;
          return null;
        }
        case "testimony": {
          const r = await this.runTestimony(step, token);
          return r;
        }
        case "goto": {
          await this.playScene(step.scene, 0);
          return "goto";
        }
        case "verdict": {
          await this.ui.verdict(step);
          return null;
        }
        case "end": {
          this.autoSave();
          this.ui.showEnding(step, {
            turnabouts: Object.keys(this.discovered).length,
            totalTurnabouts: (this.story.turnabouts || []).length,
            evidence: this.inventory.length,
            health: this.health,
            maxHealth: this.maxHealth
          });
          return "end";
        }
        case "fx": {
          await this.ui.fx(step.effect, step.text);
          await sleep(step.effect === "gavel" ? 450 : 220);
          return null;
        }
        default:
          return null;
      }
    }

    /* ---------------------------------------------------------------- 机制 */
    async choicePenalty(step, opt) {
      const cost = step.penalty || 1;
      this.health = Math.max(0, this.health - cost);
      this.ui.setHealth(this.health, this.maxHealth);
      this.sound.play("wrong");
      this.sound.play("damage");
      this.ui.flash("red");
      this.ui.shake();
      this.autoSave();
      const judge = this.char("judge") || this.char("yansi");
      await this.ui.say(
        { type: "dialogue", speaker: judge ? judge.id : "", emotion: "angry", text: "辩护人。" + (opt.wrongText || "这个答案与证据不符。") },
        judge
      );
      this.ui.toast("惩罚值 -" + cost + "。剩余 " + this.health + " 点。");
    }

    async runMechanism(step, token) {
      const rounds = step.rounds || [];
      const M = global.Gavel.Mechanism;
      let resume = null;
      if (this.resumeCross && this.resumeCross.phase === "mechanism" && this.resumeCross.id === step.id) {
        resume = this.resumeCross;
      }
      this.resumeCross = null;
      let roundIndex = resume ? (resume.roundIndex || 0) : 0;
      let votes = resume ? (resume.votes || 0) : 0;
      let pendingSuccess = !!(resume && typeof resume.successFor === "number" && resume.successFor === roundIndex);
      const needVotes = step.votes || 6;

      while (roundIndex < rounds.length) {
        if (token !== this.token) return "aborted";
        const round = rounds[roundIndex];
        this.crossState = {
          phase: "mechanism",
          id: step.id,
          roundIndex: roundIndex,
          votes: votes,
          solved: [],
          health: this.health
        };
        if (pendingSuccess) this.crossState.successFor = roundIndex;
        this.autoSave();

        if (!pendingSuccess) {
          this.ui.showSceneChip("机制 · " + mechanismLabel(step.kind) + " " + (roundIndex + 1) + "/" + rounds.length);

          const action = await this.ui.mechanism(step, round, {
            roundIndex: roundIndex,
            total: rounds.length,
            votes: votes,
            needVotes: needVotes
          });
          if (token !== this.token) return "aborted";
          if (!action || action.type === "abort") return "aborted";

          if (!M.judge(round, action.ids)) {
            const dead = await this.mechanismPenalty(step, round);
            if (dead === "title") return "aborted";
            if (dead === "retry") {
              roundIndex = 0;
              votes = 0;
              this.health = step.health || this.maxHealth;
              this.ui.setHealth(this.health, this.maxHealth);
              continue;
            }
            continue;
          }

          this.wrongStreak = 0;
          this.sound.play(step.kind === "perception" ? "perceive" : "point");
          votes = M.addVotes(votes, round);
          this.crossState.votes = votes;
          // 先记录“本轮已答对、待播成功演出”，避免演出中存档后重开本轮重复计票/跳过后续轮次。
          this.crossState.successFor = roundIndex;
          pendingSuccess = true;
          this.autoSave();
        }

        const r = await this.runSteps(round.success || [], 0, token, false);
        if (r) return r;
        pendingSuccess = false;
        roundIndex++;
        if (this.crossState) {
          this.crossState.successFor = null;
          this.crossState.roundIndex = roundIndex;
        }
        this.autoSave();
        if (step.kind === "final_debate" && votes >= needVotes) break;
      }

      this.crossState = null;
      this.autoSave();
      return await this.runSteps(step.success || [], 0, token, false);
    }

    async mechanismPenalty(step, round) {
      this.wrongStreak++;
      const hint = step.consult || round.hint;
      if (this.wrongStreak >= 2 && !this.consulted[step.id] && hint) {
        this.consulted[step.id] = true;
        await this.ui.consult(hint);
        return "continue";
      }
      const cost = step.penalty == null ? 1 : step.penalty;
      this.health = Math.max(0, this.health - cost);
      this.ui.setHealth(this.health, this.maxHealth);
      this.sound.play("damage");
      this.ui.flash("red");
      this.ui.shake();
      this.autoSave();
      this.ui.toast((round.failText || "不对，再想想。") + " 惩罚值 -" + cost + "。");
      if (this.health <= 0) {
        const action = await this.ui.gameOver();
        if (action === "retry") return "retry";
        this.showTitle();
        return "title";
      }
      return "continue";
    }

    async runPsycheLock(step, token) {
      const M = global.Gavel.Mechanism;
      const locks = step.locks || [];
      const opened = {};
      while (true) {
        if (token !== this.token) return "aborted";
        const pending = locks.filter(function (l) { return l.level === "red" && !opened[l.id]; });
        if (!pending.length) break;
        const action = await this.ui.psycheLock(step, { opened: opened });
        if (token !== this.token) return "aborted";
        if (!action || action.type === "abort") return "aborted";
        const lock = locks.find(function (l) { return l.id === action.id; });
        if (!lock) continue;
        const result = M.judgeLock(lock, action.evidence);
        if (result === "black") {
          await this.ui.consult("黑锁不是刻意隐瞒，而是连本人都没意识到的秘密。证物打不开，只能靠对话与真相。");
          continue;
        }
        if (result === "open") {
          opened[lock.id] = true;
          this.sound.play("lock_break");
          this.ui.flash("gold");
          this.wrongStreak = 0;
          const r = await this.runSteps(lock.success || [], 0, token, false);
          if (r) return r;
          continue;
        }
        const dead = await this.mechanismPenalty(step, { hint: lock.hint, failText: "这把锁不认这件证物。" });
        if (dead === "title") return "aborted";
        if (dead === "retry") {
          this.health = step.health || this.maxHealth;
          this.ui.setHealth(this.health, this.maxHealth);
          opened = {};
        }
      }
      return await this.runSteps(step.success || [], 0, token, false);
    }

    /* ---------------------------------------------------------------- 调查/移动 */
    missingFor(obj) {
      const missing = [];
      const arr = (v) => (Array.isArray(v) ? v : (v ? [v] : []));
      arr(obj.requiresEvidence).forEach((id) => {
        if (!this.hasPresentable("evidence:" + id) && !this.hasPresentable(id)) {
          const ev = this.evMap[id];
          missing.push("证物「" + (ev ? ev.name : id) + "」");
        }
      });
      arr(obj.requiresProfiles).forEach((id) => {
        if (this.profiles.indexOf(id) < 0) {
          const ch = this.char(id);
          missing.push("人物「" + (ch ? ch.name : id) + "」");
        }
      });
      arr(obj.requiresFlags).forEach((id) => {
        if (!this.flags[id]) missing.push("进度「" + id + "」");
      });
      if (obj.requiresFlag && !this.flags[obj.requiresFlag]) missing.push("进度「" + obj.requiresFlag + "」");
      if (obj.requiresProfile && this.profiles.indexOf(obj.requiresProfile) < 0) {
        const ch = this.char(obj.requiresProfile);
        missing.push("人物「" + (ch ? ch.name : obj.requiresProfile) + "」");
      }
      return missing;
    }

    giveEvidence(id, quiet) {
      const ev = this.evMap[id];
      if (!ev || this.inventory.indexOf(id) >= 0) return false;
      this.inventory.push(id);
      this.sound.play("evidence");
      this.ui.newEvidence(ev);
      if (!quiet) this.ui.toast("获得证物：" + ev.name);
      this.autoSave();
      return true;
    }

    giveProfile(id, quiet) {
      const ch = this.char(id);
      if (!ch || this.profiles.indexOf(id) >= 0) return false;
      this.profiles.push(id);
      this.sound.play("evidence");
      this.ui.newEvidence({ name: ch.name, tags: ["profile"], id: id });
      if (!quiet) this.ui.toast("人物档案：" + ch.name);
      this.autoSave();
      return true;
    }

    async runTravel(step, token) {
      while (true) {
        if (token !== this.token) return "aborted";
        const action = await this.ui.travel(step, this);
        if (!action || action.type === "abort") return null;
        const loc = (step.locations || []).find((l) => l.id === action.id);
        if (!loc || this.missingFor(loc).length) continue;
        this.ui.hideModal && this.ui.hideModal();
        const r = await this.runSteps(loc.steps || [], 0, token, false);
        if (r) return r;
        if (loc.scene) {
          await this.playScene(loc.scene, 0);
          return "goto";
        }
      }
    }

    async runTopics(step, token) {
      const done = {};
      while (true) {
        if (token !== this.token) return "aborted";
        const action = await this.ui.topics(step, this, done);
        if (!action || action.type === "abort") return null;
        const topic = (step.topics || []).find((t) => t.id === action.id);
        if (!topic || this.missingFor(topic).length) continue;
        if (topic.once) done[topic.id] = true;
        const r = await this.runSteps(topic.steps || [], 0, token, false);
        if (r) return r;
      }
    }

    async runAskEvidence(step, token) {
      await this.ui.narration(step.prompt);
      if (token !== this.token) return "aborted";
      let answered = false;
      while (true) {
        const ref = await this.ui.openEvidence("present");
        if (token !== this.token) return "aborted";
        if (!ref) break;
        const key = ref.indexOf("profile:") === 0 ? ref : "evidence:" + ref;
        const ans = (step.answers || []).find((a) => a.ref === key);
        if (ans) {
          const r = await this.runSteps(ans.steps || [], 0, token, false);
          if (r) return r;
          answered = true;
          if (step.once !== false) break;
        } else {
          this.ui.flash("red");
          this.ui.shake();
          this.sound.play("damage");
          if (step.penalty) {
            this.health = Math.max(0, this.health - step.penalty);
            this.ui.setHealth(this.health, this.maxHealth);
            if (this.health <= 0) {
              const action = await this.ui.gameOver();
              if (action === "retry") {
                this.health = this.maxHealth;
                this.ui.setHealth(this.health, this.maxHealth);
                continue;
              }
              this.showTitle();
              return "aborted";
            }
          }
          await this.ui.narration(step.wrongText || "这件东西似乎说明不了什么。");
        }
      }
      return answered ? null : null;
    }

    async runGate(step, token) {
      const missing = this.missingFor(step);
      if (!missing.length) return null;
      await this.ui.gate(missing, step.text);
      if (token !== this.token) return "aborted";
      if (step.fallback && this.sceneMap[step.fallback]) {
        await this.playScene(step.fallback, 0);
        return "goto";
      }
      return null;
    }

    applyTestimonyUpdate(step) {
      const live = this.liveTestimony;
      if (!live) {
        this.ui.toast("当前不在证言中，证词更新被忽略。");
        return;
      }
      (step.add || []).forEach((a) => {
        const found = live.statements.find((st) => st.id === a.id);
        if (found) found.text = a.text;
        else live.statements.push({ id: a.id, text: a.text, speaker: a.speaker || live.speaker, witness: a.witness });
      });
      (step.replace || []).forEach((a) => {
        const found = live.statements.find((st) => st.id === a.id);
        if (found) {
          found.text = a.text;
          if (a.speaker) found.speaker = a.speaker;
        }
      });
      (step.remove || []).forEach((id) => {
        live.statements = live.statements.filter((st) => st.id !== id);
      });
      (step.rules || []).forEach((r) => { live.rules.push(JSON.parse(JSON.stringify(r))); });
      if (step.reopenRules && this.crossState) {
        const recheck = step.recheck || [];
        const resolved = new Set(this.crossState.resolved || []);
        live.rules.forEach((r, i) => {
          if (recheck.indexOf(r.statement) >= 0) resolved.delete(i);
        });
        this.crossState.resolved = Array.from(resolved);
      }
      if (this.crossState) {
        this.crossState.updated = true;
        this.crossState.recheck = step.recheck || [];
        this.crossState.live = { statements: live.statements, rules: live.rules, witnesses: live.witnesses, speaker: live.speaker };
      }
      if (step.message) this.ui.toast(step.message);
      this.autoSave();
    }

    /* ---------------------------------------------------------------- 证言 */
    async runTestimony(step, token) {
      let resume = null;
      if (this.resumeCross && this.resumeCross.testimonyId === step.id &&
          (this.resumeCross.phase === "cross" || this.resumeCross.phase === "done")) {
        resume = this.resumeCross;
      }
      this.resumeCross = null;

      const deriveWitnesses = (statements) => {
        if (step.witnesses) return step.witnesses.map((w) => w.id);
        const ids = [];
        (statements || []).forEach((st) => {
          const id = st.witness || st.speaker || step.speaker;
          if (id && ids.indexOf(id) < 0) ids.push(id);
        });
        return ids;
      };

      let live;
      if (resume && resume.live) {
        live = {
          statements: JSON.parse(JSON.stringify(resume.live.statements || [])),
          rules: JSON.parse(JSON.stringify(resume.live.rules || [])),
          witnesses: (resume.live.witnesses || []).slice(),
          speaker: resume.live.speaker || step.speaker,
          title: step.title,
          health: step.health,
          consult: step.consult
        };
      } else {
        live = {
          statements: JSON.parse(JSON.stringify(step.statements || [])),
          rules: JSON.parse(JSON.stringify(step.rules || [])),
          witnesses: deriveWitnesses(step.statements),
          speaker: step.speaker,
          title: step.title,
          health: step.health,
          consult: step.consult
        };
      }
      this.liveTestimony = live;

      if (resume && resume.phase === "done") {
        this.crossState = { phase: "done", testimonyId: step.id, statementIndex: 0, resolved: resume.resolved || [], health: this.health };
        const done = await this.runSteps(step.outro || [], 0, token, false);
        this.crossState = null;
        this.liveTestimony = null;
        this.autoSave();
        return done;
      }

      if (!resume) {
        const r = await this.runSteps(step.intro || [], 0, token, false);
        if (r) return r;
        if (token !== this.token) return "aborted";
        this.health = step.health || this.maxHealth;
        this.ui.setHealth(this.health, this.maxHealth);
        this.ui.showSceneChip("证言 · " + (step.title || ""));
        this.crossState = { phase: "cross", testimonyId: step.id, statementIndex: 0, resolved: [], health: this.health, witness: live.witnesses[0] || null };
        this.autoSave();
      } else {
        this.health = typeof resume.health === "number" ? resume.health : this.health;
        this.ui.setHealth(this.health, this.maxHealth);
        this.crossState = {
          phase: "cross",
          testimonyId: step.id,
          statementIndex: resume.statementIndex || 0,
          resolved: (resume.resolved || []).slice(),
          health: this.health,
          witness: resume.witness || live.witnesses[0] || null,
          updated: resume.updated,
          recheck: resume.recheck || []
        };
      }

      const resolved = new Set(this.crossState.resolved || []);
      let witness = this.crossState.witness || live.witnesses[0] || null;

      const viewFor = (w) => {
        if (!w || live.witnesses.length <= 1) return live.statements.slice();
        return live.statements.filter((st) => (st.witness || st.speaker || step.speaker) === w);
      };
      let view = viewFor(witness);
      let idx = Math.min(Math.max(this.crossState.statementIndex || 0, 0), Math.max(view.length - 1, 0));

      while (true) {
        if (token !== this.token) return "aborted";
        view = viewFor(witness);
        if (!view.length) { witness = live.witnesses[0] || null; view = viewFor(witness); }
        idx = Math.min(Math.max(idx, 0), Math.max(view.length - 1, 0));
        this.crossState.statementIndex = idx;
        this.crossState.witness = witness;
        this.crossState.health = this.health;
        this.crossState.live = { statements: live.statements, rules: live.rules, witnesses: live.witnesses, speaker: live.speaker };
        this.ui.showCross(live, idx, resolved, {
          view: view,
          witnesses: live.witnesses,
          witness: witness,
          updated: this.crossState.updated,
          recheck: this.crossState.recheck || []
        });
        const action = await this.ui.crossAction();
        if (token !== this.token) return "aborted";

        if (action.type === "prev") {
          idx = (idx - 1 + view.length) % view.length;
          this.sound.play("click");
        } else if (action.type === "next") {
          idx = (idx + 1) % view.length;
          this.sound.play("click");
        } else if (action.type === "witness") {
          witness = action.id;
          idx = 0;
          this.sound.play("select");
        } else if (action.type === "press") {
          this.ui.hideCross();
          this.sound.play("select");
          const st = view[idx];
          const r = await this.runSteps(st.press || [], 0, token, false);
          if (r) return r;
          for (const rc of (st.reactions || [])) {
            if (token !== this.token) return "aborted";
            const other = this.char(rc.speaker);
            await this.ui.say({ type: "dialogue", speaker: rc.speaker, emotion: rc.emotion || "shock", text: rc.text }, other);
          }
        } else if (action.type === "present") {
          const evId = await this.ui.openEvidence("present");
          if (token !== this.token) return "aborted";
          if (!evId) continue;
          const st = view[idx];
          const key = evId.indexOf("profile:") === 0 ? evId : "evidence:" + evId;

          let ruleIndex = -1;
          live.rules.forEach((rule, ri) => {
            const ruleKey = rule.evidence.indexOf("profile:") === 0 ? rule.evidence : "evidence:" + rule.evidence;
            if (ruleIndex < 0 && rule.statement === st.id && ruleKey === key && !resolved.has(ri)) ruleIndex = ri;
          });

          if (ruleIndex >= 0) {
            const rule = live.rules[ruleIndex];
            this.sound.play("point");
            this.ui.hideCross();
            if (rule.turnabout) {
              const tb = this.turnaboutMap[rule.turnabout];
              const isNew = tb && !this.discovered[tb.id];
              if (tb && isNew) {
                this.discovered[tb.id] = true;
                this.autoSave();
                const no = (this.story.turnabouts || []).indexOf(tb) + 1;
                await this.ui.turnabout(tb, no);
                if (token !== this.token) return "aborted";
              }
            }
            const r = await this.runSteps(rule.reply || [], 0, token, false);
            if (r) return r;
            if (token !== this.token) return "aborted";
            if (this.crossState && Array.isArray(this.crossState.resolved)) {
              resolved.clear();
              this.crossState.resolved.forEach((n) => resolved.add(n));
            }
            resolved.add(ruleIndex);
            this.wrongStreak = 0;
            this.crossState.resolved = Array.from(resolved);
            this.crossState.health = this.health;
            this.crossState.live = { statements: live.statements, rules: live.rules, witnesses: live.witnesses, speaker: live.speaker };
            this.autoSave();
            if (resolved.size >= live.rules.length) break;
            this.ui.showSceneChip("矛盾指出！剩余 " + (live.rules.length - resolved.size) + " 处");
          } else {
            const already = live.rules.some((rule, ri) => {
              const ruleKey = rule.evidence.indexOf("profile:") === 0 ? rule.evidence : "evidence:" + rule.evidence;
              return rule.statement === st.id && ruleKey === key && resolved.has(ri);
            });
            if (already) {
              this.ui.toast("这一处矛盾已经指出过了。");
              continue;
            }
            const dead = await this.penalty(live, st, idx);
            if (dead === "title") return "aborted";
            if (dead === "retry") {
              this.health = step.health || this.maxHealth;
              this.ui.setHealth(this.health, this.maxHealth);
              resolved.clear();
              this.crossState = { phase: "cross", testimonyId: step.id, statementIndex: 0, resolved: [], health: this.health, witness: live.witnesses[0], live: { statements: live.statements, rules: live.rules, witnesses: live.witnesses, speaker: live.speaker } };
              idx = 0;
              this.autoSave();
            } else if (dead === "aborted") {
              return "aborted";
            }
          }
        }
      }

      this.ui.hideCross();
      this.crossState = {
        phase: "done",
        testimonyId: step.id,
        statementIndex: idx,
        resolved: Array.from(resolved),
        health: this.health,
        witness: witness,
        live: { statements: live.statements, rules: live.rules, witnesses: live.witnesses, speaker: live.speaker }
      };
      this.autoSave();
      const r = await this.runSteps(step.outro || [], 0, token, false);
      this.crossState = null;
      this.liveTestimony = null;
      this.autoSave();
      return r;
    }

    async penalty(live, statement, idx) {
      const step = live;
      this.wrongStreak++;
      const hint = statement.hint || live.consult;
      if (this.wrongStreak >= 2 && !this.consulted[step.title] && hint) {
        this.consulted[step.title] = true;
        this.ui.hideCross();
        await this.ui.consult(hint);
        return "continue";
      }

      const rule = (live.rules || []).find((r) => r.statement === statement.id && !r.__used);
      const cost = rule && typeof rule.penalty === "number" ? rule.penalty : 1;
      this.health = Math.max(0, this.health - cost);
      this.ui.setHealth(this.health, this.maxHealth);
      this.sound.play("damage");
      this.ui.flash("red");
      this.ui.shake();
      if (this.crossState) this.crossState.health = this.health;
      this.autoSave();

      const text = (rule && rule.wrongText) || "这个证物与这句证言之间，并不存在矛盾。";
      this.ui.hideCross();
      const judge = this.char("judge") || this.char("yansi");
      await this.ui.say(
        { type: "dialogue", speaker: judge ? judge.id : "", emotion: "angry", text: "辩护人。" + text + "法庭不是让你碰运气的地方。" },
        judge
      );
      if (this.health <= 0) {
        const action = await this.ui.gameOver();
        if (action === "retry") {
          this.ui.toast("重新开始本段证言。");
          return "retry";
        }
        this.health = live.health || this.maxHealth;
        this.crossState = null;
        this.liveTestimony = null;
        this.autoSave();
        this.showTitle();
        return "title";
      }
      this.ui.toast("惩罚值 -" + cost + "。剩余 " + this.health + " 点。");
      return "continue";
    }

    /* ---------------------------------------------------------------- 调试（console） */
    debugJump(sceneId) {
      if (this.sceneMap[sceneId]) this.playScene(sceneId, 0);
    }
  }

  function mechanismLabel(kind) {
    return {
      psyche_lock: "心灵枷锁",
      forensics: "科学搜查",
      evidence3d: "3D 证物",
      logic: "逻辑整合",
      reconstruction: "案件重建",
      mental_reorg: "脑内整理",
      perception: "看穿",
      mood_matrix: "心理分析",
      memory: "死者记忆",
      final_debate: "最终辩论",
      judge_question: "法官提问"
    }[kind] || "调查";
  }

  global.Gavel = global.Gavel || {};
  global.Gavel.Game = Game;
})(window);
