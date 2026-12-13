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
      return this.inventory.indexOf(ref) >= 0;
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

      this.ui.hideTitle();
      this.ui.hideEnding();
      this.ui.closeModal();
      this.ui.showHud(true);
      this.ui.setChapter(this.chapterLabel());
      this.ui.setHealth(this.health, this.maxHealth);
      this.sound.init();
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
        cross: this.crossState || null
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
      this.sound.play("select");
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
          const ev = this.evMap[step.evidence];
          if (!ev) return null;
          const isNew = this.inventory.indexOf(ev.id) < 0;
          if (isNew) {
            this.inventory.push(ev.id);
            this.sound.play("evidence");
            if (!step.quiet) this.ui.toast("获得证物：" + ev.name);
            this.autoSave();
          }
          return null;
        }
        case "add_profile": {
          const who = this.char(step.profile);
          if (!who) return null;
          if (this.profiles.indexOf(who.id) < 0) {
            this.profiles.push(who.id);
            this.sound.play("evidence");
            if (!step.quiet) this.ui.toast("人物档案：" + who.name);
            this.autoSave();
          }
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
        case "investigation": {
          const examined = {};
          const spots = step.spots || [];
          while (true) {
            if (token !== this.token) return "aborted";
            const action = await this.ui.investigation(step, examined);
            if (token !== this.token) return "aborted";
            if (action.type === "exit") break;
            const spot = spots.find((s) => s.id === action.id);
            if (!spot) continue;
            examined[spot.id] = true;
            this.autoSave();
            const r = await this.runSteps(spot.steps || [], 0, token, false);
            if (r) return r;
          }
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
        this.autoSave();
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
        votes = M.addVotes(votes, round);
        this.crossState.votes = votes;
        const r = await this.runSteps(round.success || [], 0, token, false);
        if (r) return r;
        roundIndex++;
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
          this.sound.play("evidence");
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

    /* ---------------------------------------------------------------- 证言 */
    async runTestimony(step, token) {
      let resume = null;
      if (this.resumeCross && this.resumeCross.testimonyId === step.id &&
          (this.resumeCross.phase === "cross" || this.resumeCross.phase === "done")) {
        resume = this.resumeCross;
      }
      this.resumeCross = null;

      if (resume && resume.phase === "done") {
        this.crossState = { phase: "done", testimonyId: step.id, statementIndex: 0, resolved: resume.resolved || [], health: this.health };
        const done = await this.runSteps(step.outro || [], 0, token, false);
        this.crossState = null;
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
        this.crossState = {
          phase: "cross",
          testimonyId: step.id,
          statementIndex: 0,
          resolved: [],
          health: this.health
        };
        this.autoSave();
      } else {
        this.health = typeof resume.health === "number" ? resume.health : this.health;
        this.ui.setHealth(this.health, this.maxHealth);
        this.crossState = {
          phase: "cross",
          testimonyId: step.id,
          statementIndex: resume.statementIndex || 0,
          resolved: (resume.resolved || []).slice(),
          health: this.health
        };
      }

      const total = step.statements.length;
      const resolved = new Set(this.crossState.resolved || []);
      let idx = Math.min(Math.max(this.crossState.statementIndex || 0, 0), total - 1);

      while (true) {
        if (token !== this.token) return "aborted";
        idx = Math.min(Math.max(idx, 0), total - 1);
        this.crossState.statementIndex = idx;
        this.crossState.health = this.health;
        this.ui.showCross(step, idx, resolved);
        const action = await this.ui.crossAction();
        if (token !== this.token) return "aborted";

        if (action.type === "prev") {
          idx = (idx - 1 + total) % total;
          this.sound.play("click");
        } else if (action.type === "next") {
          idx = (idx + 1) % total;
          this.sound.play("click");
        } else if (action.type === "press") {
          this.ui.hideCross();
          this.sound.play("select");
          const r = await this.runSteps(step.statements[idx].press || [], 0, token, false);
          if (r) return r;
        } else if (action.type === "present") {
          const evId = await this.ui.openEvidence("present");
          if (token !== this.token) return "aborted";
          if (!evId) continue;
          const st = step.statements[idx];

          let ruleIndex = -1;
          step.rules.forEach((rule, ri) => {
            if (ruleIndex < 0 && rule.statement === st.id && rule.evidence === evId && !resolved.has(ri)) ruleIndex = ri;
          });

          if (ruleIndex >= 0) {
            const rule = step.rules[ruleIndex];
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
            resolved.add(ruleIndex);
            this.wrongStreak = 0;
            this.crossState.resolved = Array.from(resolved);
            this.crossState.health = this.health;
            this.autoSave();
            if (resolved.size >= step.rules.length) break;
            this.ui.showSceneChip("矛盾指出！剩余 " + (step.rules.length - resolved.size) + " 处");
          } else {
            const already = step.rules.some((rule, ri) => rule.statement === st.id && rule.evidence === evId && resolved.has(ri));
            if (already) {
              this.ui.toast("这一处矛盾已经指出过了。");
              continue;
            }
            const dead = await this.penalty(step, st, idx);
            if (dead === "title") return "aborted";
            if (dead === "retry") {
              this.health = step.health || this.maxHealth;
              this.ui.setHealth(this.health, this.maxHealth);
              resolved.clear();
              this.crossState = { phase: "cross", testimonyId: step.id, statementIndex: 0, resolved: [], health: this.health };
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
        health: this.health
      };
      this.autoSave();
      const r = await this.runSteps(step.outro || [], 0, token, false);
      this.crossState = null;
      this.autoSave();
      return r;
    }

    async penalty(step, statement, idx) {
      this.wrongStreak++;
      const hint = statement.hint || step.consult;
      if (this.wrongStreak >= 2 && !this.consulted[step.id] && hint) {
        this.consulted[step.id] = true;
        this.ui.hideCross();
        await this.ui.consult(hint);
        return "continue";
      }

      const rule = (step.rules || []).find((r) => r.statement === statement.id && !r.__used);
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
        this.health = step.health || this.maxHealth;
        if (this.crossState) this.crossState.health = this.health;
        this.autoSave();
        this.showTitle();
        return "title";
      }
      this.ui.toast("惩罚值 -1。剩余 " + this.health + " 点。");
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
