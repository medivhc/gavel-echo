/* gavel-echo · UI 层：打字机、选项、证言、调查、档案、存档菜单、演出 */
(function (global) {
  "use strict";

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const REDUCED = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  class UI {
    constructor(game, sound) {
      this.game = game;
      this.sound = sound;
      this.settings = global.Gavel.Save.settings();
      this.mode = "idle";
      this.prevMode = "idle";
      this.typing = null;
      this.pendingAdvance = null;
      this.pendingChoice = null;
      this.pendingCross = null;
      this.pendingInvest = null;
      this.modalClose = null;
      this.currentSpriteKey = "";
      this.sceneChipTimer = null;
      this.boundTrue = true;

      this.el = {
        stage: $("#stage"),
        bg: $("#bg"),
        sprite: $("#sprite"),
        hud: $("#hud"),
        hudChapter: $("#hud-chapter"),
        hudScene: $("#hud-scene"),
        hudDay: $("#hud-day"),
        health: $("#hud-health"),
        sceneChip: $("#scene-chip"),
        dialogue: $("#dialogue"),
        speakerName: $("#speaker-name"),
        text: $("#text"),
        choiceLayer: $("#choice-layer"),
        choicePrompt: $("#choice-prompt"),
        choiceOptions: $("#choice-options"),
        crossLayer: $("#cross-layer"),
        crossWitnesses: $("#cross-witnesses"),
        crossTitle: $("#cross-title"),
        crossCount: $("#cross-count"),
        crossName: $("#cross-name"),
        crossText: $("#cross-text"),
        crossHint: $("#cross-hint"),
        investLayer: $("#invest-layer"),
        investPrompt: $("#invest-prompt"),
        investSpots: $("#invest-spots"),
        investProgress: $("#invest-progress"),
        investExit: $("#invest-exit"),
        investTip: $("#invest-tip"),
        modal: $("#modal"),
        toasts: $("#toasts"),
        fx: $("#fx"),
        flash: $("#flash"),
        stamp: $("#stamp"),
        title: $("#title-screen"),
        titleBg: $("#title-bg"),
        titleSave: $("#title-save"),
        btnContinue: $("#btn-continue"),
        ending: $("#ending-screen"),
        endingTitle: $("#ending-title"),
        endingText: $("#ending-text"),
        endingStats: $("#ending-stats"),
        loading: $("#loading"),
        loadingText: $("#loading-text")
      };

      this.el.titleBg.innerHTML = global.Gavel.art.background("tower", 33);
      this.bind();
    }

    /* ---------------------------------------------------------------- 绑定 */
    bind() {
      const self = this;
      const stage = this.el.stage;

      stage.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button, #modal, #title-screen, #ending-screen, .layer, #hud, #toasts, #stamp, #fx")) return;
        self.onAdvance();
      });

      document.addEventListener("keydown", function (e) { self.onKey(e); });

      $$("[data-act]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!self.pendingCross) return;
          const act = btn.getAttribute("data-act");
          self.sound.play("select");
          const resolve = self.pendingCross;
          self.pendingCross = null;
          resolve({ type: act });
        });
      });

      $("#btn-new").addEventListener("click", function () {
        self.sound.init();
        self.sound.play("select");
        self.game.newGame();
      });
      $("#btn-continue").addEventListener("click", function () {
        self.sound.init();
        self.sound.play("select");
        self.game.continueGame();
      });
      $("#btn-help").addEventListener("click", function () { self.showHelp(); });
      $("#btn-archive").addEventListener("click", function () { self.showArchive(); });

      $("#btn-record").addEventListener("click", function () { self.game.openRecord(); });
      $("#btn-save").addEventListener("click", function () { self.game.quickSave(); });
      $("#btn-menu").addEventListener("click", function () { self.game.openMenu(); });

      $("#btn-ending-title").addEventListener("click", function () { self.game.showTitle(); });
      $("#btn-ending-replay").addEventListener("click", function () { self.game.newGame(); });

      this.el.investExit.addEventListener("click", function () {
        if (self.el.investExit.disabled) return;
        if (!self.pendingInvest) return;
        self.sound.play("select");
        const resolve = self.pendingInvest;
        self.pendingInvest = null;
        self.hideInvest();
        resolve({ type: "exit" });
      });
    }

    /* ---------------------------------------------------------------- 输入 */
    onKey(e) {
      const key = e.key;
      if (key === "Escape") {
        if (this.modalClose) {
          e.preventDefault();
          this.modalClose();
        }
        return;
      }
      if (this.mode === "modal" || this.mode === "idle") return;

      if (this.mode === "advance") {
        if (key === " " || key === "Enter" || key === "ArrowRight" || key === "ArrowDown") {
          e.preventDefault();
          this.onAdvance();
        }
        return;
      }

      if (this.mode === "choice") {
        const n = parseInt(key, 10);
        if (n >= 1 && n <= 9) {
          const btn = this.el.choiceOptions.children[n - 1];
          if (btn) { e.preventDefault(); btn.click(); }
        }
        return;
      }

      if (this.mode === "cross") {
        if (key === "ArrowLeft") { e.preventDefault(); this.clickCross("prev"); }
        else if (key === "ArrowRight") { e.preventDefault(); this.clickCross("next"); }
        else if (key === "p" || key === "P") { e.preventDefault(); this.clickCross("press"); }
        else if (key === "e" || key === "E") { e.preventDefault(); this.clickCross("present"); }
        else if (key === " " || key === "Enter") {
          e.preventDefault();
          this.clickCross("next");
        }
        return;
      }

      if (this.mode === "invest") {
        const n = parseInt(key, 10);
        if (n >= 1 && n <= 9) {
          const btn = this.el.investSpots.children[n - 1];
          if (btn) { e.preventDefault(); btn.click(); }
        }
      }
    }

    clickCross(act) {
      if (!this.pendingCross) return;
      this.sound.play("select");
      const resolve = this.pendingCross;
      this.pendingCross = null;
      resolve({ type: act });
    }

    onAdvance() {
      if (this.mode !== "advance") return;
      if (this.typing) {
        this.typing.finish();
        return;
      }
      if (this.pendingAdvance) {
        this.sound.play("click");
        const resolve = this.pendingAdvance;
        this.pendingAdvance = null;
        resolve();
      }
    }

    /* ---------------------------------------------------------------- 基础 */
    setBackground(bg) {
      if (!bg) return;
      this.el.bg.innerHTML = global.Gavel.art.background(bg.art && bg.art.kind, bg.art && bg.art.seed);
    }

    setChapter(label) {
      this.el.hudChapter.textContent = label || "";
    }

    setScene(title) {
      this.el.hudScene.textContent = title || "";
    }

    setDay(day, location) {
      if (!this.el.hudDay) return;
      const bits = [];
      if (day) bits.push("第 " + day + " 天");
      if (location) bits.push(location);
      this.el.hudDay.textContent = bits.join(" · ");
    }

    showSceneChip(text) {
      const el = this.el.sceneChip;
      el.textContent = text;
      el.classList.add("show");
      clearTimeout(this.sceneChipTimer);
      this.sceneChipTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
    }

    showHud(show) {
      this.el.hud.classList.toggle("hidden", !show);
    }

    setHealth(n, max) {
      max = max || 5;
      const old = this.el.health.children.length;
      this.el.health.innerHTML = "";
      for (let i = 0; i < max; i++) {
        const pip = document.createElement("i");
        pip.className = "pip" + (i >= n ? " lost" : "") + (i === n && n < max && old > n ? " hit" : "");
        this.el.health.appendChild(pip);
      }
    }

    hideDialogue() {
      this.el.dialogue.classList.add("hidden");
      this.el.dialogue.classList.remove("ready");
    }

    showDialoguePanel(show) {
      this.el.dialogue.classList.toggle("hidden", !show);
    }

    hideSprite() {
      this.el.sprite.innerHTML = "";
      this.currentSpriteKey = "";
    }

    showSprite(char, emotion, position) {
      if (!char) { this.hideSprite(); return; }
      const emo = emotion || "normal";
      const pos = position || char.side || "center";
      const key = char.id + ":" + emo + ":" + pos;
      this.el.sprite.className = "pos-" + pos;
      if (key !== this.currentSpriteKey) {
        this.el.sprite.innerHTML = global.Gavel.art.portrait(char, emo);
        this.currentSpriteKey = key;
        this.sound.play("tick");
      }
    }

    setSpeaker(char) {
      if (!char) {
        this.el.dialogue.classList.add("narration");
        return;
      }
      this.el.dialogue.classList.remove("narration");
      this.el.speakerName.textContent = char.name || char.id;
      this.el.dialogue.style.setProperty("--char-color", char.color || "#d8b45a");
    }

    speedMs() {
      const s = this.settings.textSpeed || "normal";
      return { slow: 52, normal: 26, fast: 10, instant: 0 }[s] == null ? 26 : { slow: 52, normal: 26, fast: 10, instant: 0 }[s];
    }

    type(text) {
      const self = this;
      const el = this.el.text;
      el.textContent = "";
      this.mode = "advance";
      this.el.dialogue.classList.remove("ready");
      return new Promise(function (resolve) {
        const full = String(text == null ? "" : text);
        const speed = self.speedMs();
        if (!full) { resolve(); return; }
        if (speed <= 0 || REDUCED) {
          el.textContent = full;
          resolve();
          return;
        }
        let i = 0;
        let timer = null;
        function step() {
          i++;
          el.textContent = full.slice(0, i);
          if (i % 5 === 0 && self.settings.sound !== false) self.sound.play("tick");
          if (i >= full.length) {
            self.typing = null;
            resolve();
            return;
          }
          const ch = full.charAt(i - 1);
          const extra = "。！？…".indexOf(ch) >= 0 ? 4 : "，、；：".indexOf(ch) >= 0 ? 1.8 : 1;
          timer = setTimeout(step, speed * extra);
        }
        self.typing = {
          finish: function () {
            clearTimeout(timer);
            el.textContent = full;
            self.typing = null;
            resolve();
          }
        };
        step();
      });
    }

    waitAdvance() {
      const self = this;
      this.mode = "advance";
      this.el.dialogue.classList.add("ready");
      return new Promise(function (resolve) {
        self.pendingAdvance = resolve;
      });
    }

    async say(step, char) {
      this.el.dialogue.classList.remove("narration", "thought", "shout");
      if (step.style === "thought") this.el.dialogue.classList.add("thought");
      if (step.fx === "objection" || step.fx === "take_that") this.el.dialogue.classList.add("shout");
      this.setSpeaker(char);
      if (step.voice) {
        this.el.dialogue.dataset.voice = step.voice;
        this.sound.voice(step.voice);
      } else {
        delete this.el.dialogue.dataset.voice;
      }
      this.showDialoguePanel(true);
      if (char) this.showSprite(char, step.emotion, step.position);
      else this.hideSprite();
      if (step.fx) this.fx(step.fx, step.fx === "objection" ? "异议！" : step.fx === "take_that" ? "看这个！" : "");
      await this.type(step.text);
      await this.waitAdvance();
    }

    async narration(text, style) {
      this.el.dialogue.classList.remove("thought", "shout");
      this.el.dialogue.classList.add("narration");
      if (style === "thought") this.el.dialogue.classList.add("thought");
      this.hideSprite();
      this.showDialoguePanel(true);
      await this.type(text);
      this.el.dialogue.classList.add("ready");
      await this.waitAdvance();
    }

    /* ---------------------------------------------------------------- 选项 */
    choice(prompt, options) {
      const self = this;
      this.mode = "choice";
      this.el.dialogue.classList.add("hidden");
      this.el.choicePrompt.textContent = prompt || "";
      this.el.choiceOptions.innerHTML = "";
      options.forEach(function (opt, i) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.innerHTML = '<span class="num">' + (i + 1) + "</span><span>" + escapeHtml(opt.text) + "</span>";
        btn.addEventListener("click", function () {
          if (!self.pendingChoice) return;
          self.sound.play("select");
          const resolve = self.pendingChoice;
          self.pendingChoice = null;
          self.el.choiceLayer.classList.add("hidden");
          resolve(i);
        });
        self.el.choiceOptions.appendChild(btn);
      });
      this.el.choiceLayer.classList.remove("hidden");
      return new Promise(function (resolve) { self.pendingChoice = resolve; });
    }

    /* ---------------------------------------------------------------- 调查 */
    investigation(step, examined) {
      const self = this;
      this.mode = "invest";
      this.el.dialogue.classList.add("hidden");
      this.el.investPrompt.textContent = step.prompt || "调查现场。";
      const required = step.required || [];
      const spots = step.spots || [];
      const done = required.filter(function (id) { return examined[id]; }).length;
      this.el.investProgress.textContent = required.length ? "关键线索 " + done + " / " + required.length : "自由调查";
      this.el.investSpots.innerHTML = "";
      spots.forEach(function (spot, i) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "spot-btn" + (examined[spot.id] ? " done" : "");
        btn.innerHTML = "<strong>" + escapeHtml(spot.name) + "</strong><span>" + escapeHtml(spot.desc || "") + "</span>";
        btn.addEventListener("click", function () {
          if (!self.pendingInvest) return;
          if (examined[spot.id] && spot.once !== false) {
            self.toast("这里已经调查过了。");
            return;
          }
          self.sound.play("select");
          const resolve = self.pendingInvest;
          self.pendingInvest = null;
          self.hideInvest();
          resolve({ type: "spot", id: spot.id });
        });
        self.el.investSpots.appendChild(btn);
      });
      const allDone = required.every(function (id) { return examined[id]; });
      this.el.investExit.disabled = !allDone;
      this.el.investTip.textContent = allDone ? "关键线索已收集完毕，可以结束调查。" : "还需调查 " + (required.length - done) + " 处关键地点。";
      this.el.investLayer.classList.remove("hidden");
      return new Promise(function (resolve) { self.pendingInvest = resolve; });
    }

    hideInvest() {
      this.el.investLayer.classList.add("hidden");
      this.mode = "idle";
    }

    /* ---------------------------------------------------------------- 证言 */
    showCross(step, index, resolvedSet, opts) {
      opts = opts || {};
      this.mode = "cross";
      this.el.dialogue.classList.add("hidden");
      const view = opts.view || step.statements;
      const st = view[index];
      const speaker = this.game.char(st.speaker || step.speaker);
      this.el.crossTitle.textContent = step.title || "证言";
      this.el.crossCount.textContent = "第 " + (index + 1) + " 句 / 共 " + view.length + " 句";
      this.el.crossName.textContent = speaker ? speaker.name : "";
      this.el.crossText.textContent = st.text;
      this.el.crossLayer.dataset.st = st.id;

      const tabs = this.el.crossWitnesses;
      if (tabs) {
        tabs.innerHTML = "";
        const ws = opts.witnesses || [];
        if (ws.length > 1) {
          ws.forEach((id) => {
            const ch = this.game.char(id);
            const b = document.createElement("button");
            b.type = "button";
            b.className = "witness-tab" + (opts.witness === id ? " active" : "");
            b.dataset.witness = id;
            b.textContent = ch ? ch.name : id;
            b.addEventListener("click", () => {
              if (!this.pendingCross) return;
              this.sound.play("click");
              const resolve = this.pendingCross;
              this.pendingCross = null;
              resolve({ type: "witness", id: id });
            });
            tabs.appendChild(b);
          });
        }
      }

      const left = step.rules.filter(function (r, i) {
        return !resolvedSet || !resolvedSet.has(i);
      }).length;
      let hint = "威慑可追问细节；出示证物/档案可指出矛盾。剩余矛盾：" + left + " 处。";
      if (opts.updated) hint = "【证词已更新】" + hint;
      if (opts.recheck && opts.recheck.indexOf(st.id) >= 0) hint = "【这句需要回头复查】" + hint;
      this.el.crossHint.textContent = hint;
      this.el.crossLayer.classList.remove("hidden");
      if (speaker) this.showSprite(speaker, "normal");
    }

    hideCross() {
      this.el.crossLayer.classList.add("hidden");
    }

    crossAction() {
      const self = this;
      this.mode = "cross";
      return new Promise(function (resolve) { self.pendingCross = resolve; });
    }

    /* ---------------------------------------------------------------- modal */
    closeModal() {
      this.el.modal.classList.add("hidden");
      this.el.modal.innerHTML = "";
      this.modalClose = null;
      this.mode = this.mode === "modal" ? (this.prevMode || "idle") : this.mode;
    }

    openModalShell(title) {
      this.prevMode = this.mode;
      this.mode = "modal";
      this.el.modal.innerHTML =
        '<div class="modal-box panel">' +
        '<div class="modal-head"><h2>' + escapeHtml(title) + "</h2>" +
        '<button type="button" class="modal-close" aria-label="关闭">×</button></div>' +
        '<div class="modal-body"></div>' +
        "</div>";
      this.el.modal.classList.remove("hidden");
      const self = this;
      $(".modal-close", this.el.modal).addEventListener("click", function () {
        if (self.modalClose) self.modalClose();
        else self.closeModal();
      });
      return $(".modal-body", this.el.modal);
    }

    evidenceCard(ev) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ev-card";
      btn.dataset.ev = ev.id;
      btn.innerHTML = global.Gavel.art.evidence(ev) + "<strong>" + escapeHtml(ev.name) + "</strong>";
      return btn;
    }

    openEvidence(mode) {
      const self = this;
      const game = this.game;
      const present = mode === "present";
      return new Promise(function (resolve) {
        let tab = "evidence";
        let done = false;
        const body = self.openModalShell("法庭记录");
        function finish(val) {
          if (done) return;
          done = true;
          self.closeModal();
          resolve(val);
        }
        self.modalClose = function () { finish(null); };

        function items() {
          return tab === "evidence" ? game.ownedEvidence() : game.ownedProfiles();
        }

        function render() {
          body.innerHTML = "";
          const evCount = game.ownedEvidence().length;
          const prCount = game.ownedProfiles().length;
          const tabs = document.createElement("div");
          tabs.className = "record-tabs";
          [["evidence", "证物 " + evCount], ["profile", "人物 " + prCount]].forEach(function (pair) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "record-tab" + (tab === pair[0] ? " active" : "");
            b.textContent = pair[1];
            b.addEventListener("click", function () { tab = pair[0]; render(); });
            tabs.appendChild(b);
          });
          body.appendChild(tabs);

          const list = items();
          if (!list.length) {
            const p = document.createElement("p");
            p.className = "help-list";
            p.textContent = tab === "evidence" ? "还没有任何证物。" : "还没有任何人物档案。";
            body.appendChild(p);
          } else {
            const grid = document.createElement("div");
            grid.className = "evidence-grid";
            list.forEach(function (item) {
              const card = tab === "evidence" ? self.evidenceCard(item) : self.profileCard(item);
              card.addEventListener("click", function () {
                self.sound.play("click");
                renderDetail(item);
              });
              grid.appendChild(card);
            });
            body.appendChild(grid);
          }

          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const close = document.createElement("button");
          close.type = "button";
          close.className = "ghost-btn";
          close.textContent = present ? "取消" : "关闭";
          close.addEventListener("click", function () { finish(null); });
          foot.appendChild(close);
          body.appendChild(foot);
        }

        function renderDetail(item) {
          const isEvidence = tab === "evidence";
          body.innerHTML = "";
          const wrap = document.createElement("div");
          wrap.className = "evidence-detail";
          const art = document.createElement("div");
          art.className = "ev-art" + (isEvidence ? " spin3d" : "");
          art.innerHTML = isEvidence ? global.Gavel.art.evidence(item) : global.Gavel.art.portrait(item, "normal");
          wrap.appendChild(art);
          const info = document.createElement("div");
          info.innerHTML = '<span class="ev-tag">' + escapeHtml(isEvidence ? ((item.tags && item.tags[0]) || "证物") : "人物档案") + "</span>" +
            "<h3>" + escapeHtml(item.name) + "</h3><p>" + escapeHtml(item.detail || item.desc || (item.aliases || []).join(" / ") || "") + "</p>";
          wrap.appendChild(info);
          body.appendChild(wrap);

          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const back = document.createElement("button");
          back.type = "button";
          back.className = "ghost-btn";
          back.textContent = "返回";
          back.addEventListener("click", render);
          foot.appendChild(back);
          if (isEvidence) {
            const spin = document.createElement("button");
            spin.type = "button";
            spin.className = "ghost-btn";
            spin.textContent = "旋转查看";
            spin.addEventListener("click", function () {
              art.classList.toggle("spinning");
              self.sound.play("tick");
            });
            foot.appendChild(spin);
          }
          if (present) {
            const use = document.createElement("button");
            use.type = "button";
            use.className = "primary-btn";
            use.textContent = isEvidence ? "出示此证物" : "出示此档案";
            use.addEventListener("click", function () {
              self.sound.play("evidence");
              finish(isEvidence ? item.id : "profile:" + item.id);
            });
            foot.appendChild(use);
          } else {
            const close = document.createElement("button");
            close.type = "button";
            close.className = "primary-btn";
            close.textContent = "关闭";
            close.addEventListener("click", function () { finish(null); });
            foot.appendChild(close);
          }
          body.appendChild(foot);
        }

        render();
      });
    }

    profileCard(ch) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ev-card profile-card";
      btn.dataset.profile = ch.id;
      btn.innerHTML = global.Gavel.art.portrait(ch, "normal") + "<strong>" + escapeHtml(ch.name) + "</strong>";
      return btn;
    }

    /* ---------------------------------------------------------------- 机制交互 */
    consult(hint) {
      const self = this;
      return new Promise(function (resolve) {
        const body = self.openModalShell("阿回的救场咨询");
        const p = document.createElement("p");
        p.className = "consult-text";
        p.textContent = hint;
        body.appendChild(p);
        const foot = document.createElement("div");
        foot.className = "modal-foot";
        const ok = document.createElement("button");
        ok.type = "button";
        ok.className = "primary-btn";
        ok.textContent = "继续";
        ok.addEventListener("click", function () {
          self.sound.play("select");
          self.closeModal();
          resolve();
        });
        foot.appendChild(ok);
        body.appendChild(foot);
        self.modalClose = function () { self.closeModal(); resolve(); };
      });
    }

    mechanism(step, round, state) {
      const self = this;
      const kind = step.kind;
      return new Promise(function (resolve) {
        const body = self.openModalShell(mechanismLabel(kind) + " · " + (state.roundIndex + 1) + " / " + state.total);
        body.dataset.mech = step.id;
        body.dataset.round = String(state.roundIndex);
        body.dataset.kind = kind;
        let picked = [];
        let finished = false;
        self.modalClose = function () { finish({ type: "abort" }); };

        function finish(action) {
          if (finished) return;
          finished = true;
          self.closeModal();
          resolve(action);
        }

        function render() {
          body.innerHTML = "";
          if (kind === "evidence3d") {
            const stage = document.createElement("div");
            stage.className = "mech-3d";
            const cube = document.createElement("div");
            cube.className = "mech-cube";
            const front = round.targets[0] ? round.targets[0].name : "证物";
            cube.innerHTML = '<div class="face front">' + escapeHtml(front) + '</div><div class="face back">背面</div>';
            stage.appendChild(cube);
            body.appendChild(stage);
          }
          const p = document.createElement("p");
          p.className = "mech-prompt";
          p.textContent = round.prompt;
          body.appendChild(p);
          if (kind === "final_debate") {
            const tally = document.createElement("div");
            tally.className = "mech-tally";
            tally.textContent = "已翻转 " + state.votes + " / " + state.needVotes + " 票";
            body.appendChild(tally);
          }
          if (kind === "memory" && round.sense) {
            const sense = document.createElement("div");
            sense.className = "mech-sense";
            sense.textContent = "第 " + (state.roundIndex + 1) + " 感 · " + round.sense;
            body.appendChild(sense);
          }
          const grid = document.createElement("div");
          grid.className = "mech-targets" + (kind === "mood_matrix" ? " mood" : "");
          round.targets.forEach(function (t) {
            const b = document.createElement("button");
            b.type = "button";
            b.dataset.id = t.id;
            b.className = "mech-target" + (picked.indexOf(t.id) >= 0 ? " picked" : "");
            b.innerHTML = "<strong>" + escapeHtml(t.name) + "</strong>" +
              (t.desc ? "<span>" + escapeHtml(t.desc) + "</span>" : "") +
              (t.emotion ? '<em class="emotion ' + escapeHtml(t.emotion) + '">' + emotionLabel(t.emotion) + "</em>" : "");
            b.addEventListener("click", function () {
              const at = picked.indexOf(t.id);
              if (at >= 0) picked.splice(at, 1);
              else {
                if (picked.length >= (round.select || 1)) picked.shift();
                picked.push(t.id);
              }
              self.sound.play("click");
              render();
            });
            grid.appendChild(b);
          });
          body.appendChild(grid);

          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const hint = document.createElement("button");
          hint.type = "button";
          hint.className = "ghost-btn";
          hint.textContent = "提示";
          hint.addEventListener("click", function () {
            self.toast(round.hint || step.consult || "先看证物描述里的关键词。");
          });
          foot.appendChild(hint);
          const confirm = document.createElement("button");
          confirm.type = "button";
          confirm.className = "primary-btn";
          confirm.textContent = "确定（已选 " + picked.length + " / " + (round.select || 1) + "）";
          confirm.disabled = picked.length !== (round.select || 1);
          confirm.addEventListener("click", function () {
            self.sound.play("select");
            finish({ type: "select", ids: picked.slice() });
          });
          foot.appendChild(confirm);
          body.appendChild(foot);
        }

        render();
      });
    }

    psycheLock(step, state) {
      const self = this;
      return new Promise(function (resolve) {
        let finished = false;
        const body = self.openModalShell("心灵枷锁");
        body.dataset.lockStep = step.id;
        self.modalClose = function () { finish({ type: "abort" }); };
        function finish(action) {
          if (finished) return;
          finished = true;
          self.closeModal();
          resolve(action);
        }
        function render() {
          body.innerHTML = "";
          const p = document.createElement("p");
          p.className = "mech-prompt";
          p.textContent = step.prompt || "有些秘密被锁住了。";
          body.appendChild(p);
          (step.locks || []).forEach(function (lock) {
            const row = document.createElement("div");
            row.dataset.lock = lock.id;
            row.className = "lock-row " + lock.level + (state.opened[lock.id] ? " opened" : "");
            const icon = lock.level === "black" ? "⛓" : "🔒";
            row.innerHTML = '<span class="lock-icon">' + icon + "</span><div><strong>" +
              (lock.level === "black" ? "黑锁（无意识）" : "红锁（刻意隐瞒）") +
              "</strong><p>" + escapeHtml(lock.text || "") + "</p></div>";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ghost-btn";
            btn.textContent = state.opened[lock.id] ? "已解开" : lock.level === "black" ? "无法强解" : "出示证物";
            btn.disabled = state.opened[lock.id] || lock.level === "black";
            if (lock.level === "black") {
              btn.addEventListener("click", function () {
                self.toast("黑锁不是刻意隐瞒，证物打不开。");
              });
            }
            btn.addEventListener("click", function () {
              if (lock.level === "black" || state.opened[lock.id]) return;
              self.openEvidence("present").then(function (ev) {
                if (ev) finish({ type: "lock", id: lock.id, evidence: ev });
                else {
                  self.openModalShell("心灵枷锁");
                  render();
                }
              });
            });
            row.appendChild(btn);
            body.appendChild(row);
          });
          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const close = document.createElement("button");
          close.type = "button";
          close.className = "ghost-btn";
          close.textContent = "先离开";
          close.addEventListener("click", function () { finish({ type: "abort" }); });
          foot.appendChild(close);
          body.appendChild(foot);
        }
        render();
      });
    }

    /* ---------------------------------------------------------------- A1/A3/A12 调查 UI */
    travel(step, game) {
      const self = this;
      return new Promise(function (resolve) {
        let done = false;
        const body = self.openModalShell("移动 · " + (step.prompt || ""));
        self.modalClose = function () { finish({ type: "abort" }); };
        function finish(action) {
          if (done) return;
          done = true;
          self.closeModal();
          resolve(action);
        }
        (step.locations || []).forEach(function (loc) {
          const missing = game.missingFor(loc);
          if (loc.hidden && missing.length) return;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "spot-btn" + (missing.length ? " locked" : "");
          btn.dataset.loc = loc.id;
          btn.innerHTML = "<strong>" + escapeHtml(loc.name) + "</strong><span>" +
            escapeHtml(missing.length ? "需要：" + missing.join("、") : (loc.desc || "前往")) + "</span>";
          btn.disabled = !!missing.length;
          btn.addEventListener("click", function () {
            self.sound.play("select");
            finish({ type: "select", id: loc.id });
          });
          body.appendChild(btn);
        });
        const foot = document.createElement("div");
        foot.className = "modal-foot";
        const close = document.createElement("button");
        close.type = "button";
        close.className = "ghost-btn";
        close.textContent = "留在这里";
        close.addEventListener("click", function () { finish({ type: "abort" }); });
        foot.appendChild(close);
        body.appendChild(foot);
      });
    }

    topics(step, game, done) {
      const self = this;
      return new Promise(function (resolve) {
        let finished = false;
        const body = self.openModalShell(step.character ? (game.char(step.character) || {}).name || "对话" : "对话");
        self.modalClose = function () { finish({ type: "abort" }); };
        function finish(action) {
          if (finished) return;
          finished = true;
          self.closeModal();
          resolve(action);
        }
        const p = document.createElement("p");
        p.className = "mech-prompt";
        p.textContent = step.prompt || "要问什么？";
        body.appendChild(p);
        (step.topics || []).forEach(function (tp) {
          if (tp.once && done[tp.id]) return;
          const missing = game.missingFor(tp);
          if (missing.length) return;
          const b = document.createElement("button");
          b.type = "button";
          b.className = "spot-btn";
          b.dataset.topic = tp.id;
          b.innerHTML = "<strong>" + escapeHtml(tp.name) + "</strong><span>" + escapeHtml(tp.desc || "") + "</span>";
          b.addEventListener("click", function () {
            self.sound.play("select");
            finish({ type: "select", id: tp.id });
          });
          body.appendChild(b);
        });
        const foot = document.createElement("div");
        foot.className = "modal-foot";
        const close = document.createElement("button");
        close.type = "button";
        close.className = "ghost-btn";
        close.textContent = step.exitText || "结束对话";
        close.addEventListener("click", function () { finish({ type: "abort" }); });
        foot.appendChild(close);
        body.appendChild(foot);
      });
    }

    gate(missing, text) {
      const self = this;
      return new Promise(function (resolve) {
        const body = self.openModalShell("还不能进入法庭");
        const p = document.createElement("p");
        p.className = "consult-text";
        p.textContent = text || "关键证物还没有集齐，回到现场再调查一次吧。";
        body.appendChild(p);
        const ul = document.createElement("ul");
        ul.className = "gate-list";
        missing.forEach(function (m) {
          const li = document.createElement("li");
          li.textContent = m;
          ul.appendChild(li);
        });
        body.appendChild(ul);
        const foot = document.createElement("div");
        foot.className = "modal-foot";
        const ok = document.createElement("button");
        ok.type = "button";
        ok.className = "primary-btn";
        ok.textContent = "返回调查";
        ok.addEventListener("click", function () {
          self.sound.play("select");
          self.closeModal();
          resolve();
        });
        foot.appendChild(ok);
        body.appendChild(foot);
        self.modalClose = function () { self.closeModal(); resolve(); };
      });
    }

    async breakdown(char) {
      this.sound.play("damage");
      this.flash("red");
      this.shake();
      if (char) {
        this.showSprite(char, "shock");
        this.el.sprite.classList.add("breakdown");
        await sleep(650);
        this.el.sprite.classList.remove("breakdown");
      }
    }

    newEvidence(item) {
      this.sound.play("evidence");
      const btn = $("#btn-record");
      if (btn) {
        btn.classList.add("new");
        setTimeout(function () { btn.classList.remove("new"); }, 1400);
      }
      if (item && item.name) this.toast("新记录：" + item.name);
    }

    /* ---------------------------------------------------------------- 档案 / 帮助 */
    formatRef(ref) {
      const parts = String(ref).split(":");
      const kind = parts[0];
      const id = parts.slice(1).join(":");
      const story = this.game.story;
      if (kind === "evidence") {
        const ev = (story.evidence || []).find(function (e) { return e.id === id; });
        return "证物「" + (ev ? ev.name : id) + "」";
      }
      if (kind === "scene") {
        const sc = (story.scenes || []).find(function (s) { return s.id === id; });
        return sc ? "场景「" + (sc.title || sc.id) + "」" : "场景 " + id;
      }
      if (kind === "statement") {
        let found = null;
        (story.scenes || []).forEach(function (sc) {
          (sc.steps || []).forEach(function (st) {
            if (st.type === "testimony") {
              (st.statements || []).forEach(function (s) {
                if (s.id === id) found = s;
              });
            }
          });
        });
        if (!found) return "证言 " + id;
        const t = found.text.replace(/\s+/g, " ");
        return "证言「" + (t.length > 22 ? t.slice(0, 22) + "……" : t) + "」";
      }
      return ref;
    }

    showArchive() {
      const self = this;
      const game = this.game;
      const list = game.story ? game.story.turnabouts || [] : [];
      const discovered = game.discovered || {};
      const body = this.openModalShell("逆转档案");
      this.modalClose = function () { self.closeModal(); };
      const count = list.filter(function (t) { return discovered[t.id]; }).length;
      let html = '<p class="help-list" style="margin-top:0">已解明 ' + count + " / " + list.length + "。每条反转都必须有可回溯的伏笔。</p>";
      html += '<div class="archive-list">';
      list.forEach(function (tb, i) {
        const got = !!discovered[tb.id];
        const refs = (tb.hintRefs || []).map(function (r) { return self.formatRef(r); }).join(" · ");
        html += '<div class="archive-item' + (got ? "" : " locked") + '">' +
          "<h3>No." + String(i + 1).padStart(2, "0") + " · " + (got ? escapeHtml(tb.title) : "未解明") +
          '<span class="badge ' + (tb.level === "chapter" ? "chapter" : "") + '">' + (tb.level === "chapter" ? "章级大逆转" : "段级反转") + "</span>" +
          '<span class="badge">' + typeName(tb.type) + "</span></h3>" +
          "<p>" + (got ? escapeHtml(tb.description || "") : "在法庭上指出矛盾后解明。") + "</p>" +
          (got ? '<div class="refs">伏笔：' + escapeHtml(refs) + "</div>" : "") +
          "</div>";
      });
      html += "</div>";
      const foot = document.createElement("div");
      foot.className = "modal-foot";
      const close = document.createElement("button");
      close.type = "button";
      close.className = "primary-btn";
      close.textContent = "关闭";
      close.addEventListener("click", function () { self.closeModal(); });
      foot.appendChild(close);
      body.innerHTML = html;
      body.appendChild(foot);
    }

    showHelp(back) {
      const self = this;
      const body = this.openModalShell("操作说明");
      this.modalClose = function () { self.closeModal(); };
      body.innerHTML =
        '<ul class="help-list">' +
        "<li><kbd>空格</kbd> / <kbd>Enter</kbd> / 点击画面：推进对话（打字中点击可瞬间显示全文）</li>" +
        "<li><kbd>←</kbd> <kbd>→</kbd>：切换证言；<kbd>P</kbd>：威慑；<kbd>E</kbd>：出示证物</li>" +
        "<li><kbd>1</kbd>–<kbd>9</kbd>：选择选项 / 调查地点</li>" +
        "<li>出示正确证物指出矛盾；出示错误证物会损失惩罚值，扣完即败诉。</li>" +
        "<li>右上角「记录」可查看全部证物与逆转档案；「存档」写入浏览器本地。</li>" +
        "<li>触屏：点击画面推进；底部按钮完成威慑、出示、翻页。</li>" +
        "</ul>";
      const foot = document.createElement("div");
      foot.className = "modal-foot";
      if (back) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ghost-btn";
        b.textContent = "返回菜单";
        b.addEventListener("click", back);
        foot.appendChild(b);
      }
      const close = document.createElement("button");
      close.type = "button";
      close.className = "primary-btn";
      close.textContent = "知道了";
      close.addEventListener("click", function () {
        if (back) back();
        else self.closeModal();
      });
      foot.appendChild(close);
      body.appendChild(foot);
    }

    menu() {
      const self = this;
      const game = this.game;
      return new Promise(function (resolve) {
        let finished = false;
        function finish(action) {
          if (finished) return;
          finished = true;
          self.closeModal();
          resolve(action);
        }
        function render() {
          const body = self.openModalShell("菜单");
          self.modalClose = function () { finish("resume"); };
          const list = document.createElement("div");
          list.className = "menu-list";

          const resume = document.createElement("button");
          resume.type = "button";
          resume.className = "primary-btn";
          resume.textContent = "继续游戏";
          resume.addEventListener("click", function () { finish("resume"); });
          list.appendChild(resume);

          const save = document.createElement("button");
          save.type = "button";
          save.className = "ghost-btn";
          save.textContent = "快速存档";
          save.addEventListener("click", function () {
            game.quickSave();
            self.toast("已快速存档。");
            finish("resume");
          });
          list.appendChild(save);

          const help = document.createElement("button");
          help.type = "button";
          help.className = "ghost-btn";
          help.textContent = "操作说明";
          help.addEventListener("click", function () { self.showHelp(render); });
          list.appendChild(help);

          const archive = document.createElement("button");
          archive.type = "button";
          archive.className = "ghost-btn";
          archive.textContent = "逆转档案";
          archive.addEventListener("click", function () { self.showArchive(); });
          list.appendChild(archive);

          const title = document.createElement("button");
          title.type = "button";
          title.className = "ghost-btn";
          title.textContent = "保存并返回标题";
          title.addEventListener("click", function () {
            game.quickSave();
            finish("title");
          });
          list.appendChild(title);

          body.appendChild(list);

          const setting = document.createElement("div");
          setting.className = "setting-row";
          const soundLabel = document.createElement("span");
          soundLabel.textContent = "音效";
          const soundBtn = document.createElement("button");
          soundBtn.type = "button";
          soundBtn.className = "ghost-btn";
          soundBtn.textContent = self.settings.sound === false ? "关闭" : "开启";
          soundBtn.addEventListener("click", function () {
            self.settings.sound = self.settings.sound === false;
            global.Gavel.Save.saveSettings(self.settings);
            self.sound.enabled = self.settings.sound !== false;
            soundBtn.textContent = self.settings.sound === false ? "关闭" : "开启";
          });
          const soundWrap = document.createElement("div");
          soundWrap.appendChild(soundBtn);
          setting.appendChild(soundLabel);
          setting.appendChild(soundWrap);
          body.appendChild(setting);

          const speed = document.createElement("div");
          speed.className = "setting-row";
          const speedLabel = document.createElement("span");
          speedLabel.textContent = "文字速度";
          const select = document.createElement("select");
          [["slow", "慢"], ["normal", "标准"], ["fast", "快"], ["instant", "瞬间"]].forEach(function (o) {
            const opt = document.createElement("option");
            opt.value = o[0];
            opt.textContent = o[1];
            if ((self.settings.textSpeed || "normal") === o[0]) opt.selected = true;
            select.appendChild(opt);
          });
          select.addEventListener("change", function () {
            self.settings.textSpeed = select.value;
            global.Gavel.Save.saveSettings(self.settings);
          });
          speed.appendChild(speedLabel);
          speed.appendChild(select);
          body.appendChild(speed);
        }
        render();
      });
    }

    /* ---------------------------------------------------------------- 演出 */
    flash(color) {
      const el = this.el.flash;
      el.classList.remove("go", "red");
      if (color === "red") el.classList.add("red");
      void el.offsetWidth;
      el.classList.add("go");
      setTimeout(function () { el.classList.remove("go", "red"); }, 560);
    }

    shake() {
      const el = this.el.stage;
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
      setTimeout(function () { el.classList.remove("shake"); }, 500);
    }

    fx(word, text) {
      const el = this.el.fx;
      let label = text || "";
      if (!label) {
        if (word === "objection") label = "异议！";
        else if (word === "hold_it") label = "等等！";
        else if (word === "take_that") label = "看招！";
        else if (word === "gavel") label = "肃静！";
        else if (word === "shock") label = "！？";
      }
      if (word === "objection") this.sound.play("objection");
      else if (word === "hold_it") this.sound.play("objection");
      else if (word === "gavel") this.sound.play("gavel");
      else if (word === "flash") this.sound.play("damage");
      else if (word === "shock") this.sound.play("damage");
      if (word === "flash") { this.flash(); return Promise.resolve(); }
      if (word === "shake" || word === "shock") this.shake();
      if (!label) return Promise.resolve();
      const node = document.createElement("div");
      node.className = "fx-word go" + (word === "take_that" ? " blue" : "") + (word === "shock" ? " small" : "");
      node.textContent = label;
      el.innerHTML = "";
      el.appendChild(node);
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1000);
      return Promise.resolve();
    }

    async turnabout(tb, no) {
      if (!tb) return;
      this.sound.play("turnabout");
      this.flash();
      const el = this.el.stamp;
      el.innerHTML =
        '<span class="stamp-kicker">TURNABOUT · 逆转</span>' +
        '<span class="stamp-title">' + escapeHtml(tb.title) + "</span>" +
        '<span class="stamp-no">逆转档案 No.' + String(no).padStart(2, "0") + " · " + typeName(tb.type) + (tb.level === "chapter" ? " · 章级" : "") + "</span>";
      el.classList.remove("hidden", "show");
      void el.offsetWidth;
      el.classList.add("show");
      await sleep(1150);
      setTimeout(function () { el.classList.add("hidden"); el.classList.remove("show"); }, 900);
    }

    toast(text) {
      const node = document.createElement("div");
      node.className = "toast";
      node.innerHTML = '<span class="dot"></span><span>' + escapeHtml(text) + "</span>";
      while (this.el.toasts.children.length >= 3) {
        this.el.toasts.removeChild(this.el.toasts.firstChild);
      }
      this.el.toasts.appendChild(node);
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2800);
    }

    async gameOver() {
      this.hideCross();
      this.hideDialogue();
      this.mode = "idle";
      this.sound.play("damage");
      this.shake();
      this.flash("red");
      await sleep(400);
      return new Promise((resolve) => {
        this.prevMode = "idle";
        this.mode = "modal";
        this.modalClose = null;
        this.el.modal.innerHTML =
          '<div class="modal-box panel verdict-box gameover-box">' +
          '<div class="verdict-kicker">PENALTY EXHAUSTED</div>' +
          '<div class="verdict-result lose">败 诉</div>' +
          '<h2>惩罚值耗尽</h2>' +
          '<p class="verdict-text">法庭已经不再相信辩护人的判断。\n可以重试本段证言，或返回标题读取存档。</p>' +
          '<div class="modal-foot" style="justify-content:center">' +
          '<button type="button" class="primary-btn" id="gov-retry">重试本段证言</button>' +
          '<button type="button" class="ghost-btn" id="gov-title">返回标题</button>' +
          "</div></div>";
        this.el.modal.classList.remove("hidden");
        const self = this;
        $("#gov-retry", this.el.modal).addEventListener("click", function () {
          self.sound.play("select");
          self.closeModal();
          resolve("retry");
        });
        $("#gov-title", this.el.modal).addEventListener("click", function () {
          self.sound.play("select");
          self.closeModal();
          resolve("title");
        });
      });
    }

    async verdict(step) {      this.hideCross();
      this.hideDialogue();
      this.mode = "idle";
      this.shake();
      this.sound.play("gavel");
      this.flash("red");
      await sleep(650);
      this.sound.play("gavel");
      await sleep(200);
      return new Promise((resolve) => {
        this.prevMode = "idle";
        this.mode = "modal";
        const win = step.result === "not_guilty";
        this.el.modal.innerHTML =
          '<div class="modal-box panel verdict-box">' +
          '<div class="verdict-kicker">' + (win ? "NOT GUILTY" : "GUILTY") + "</div>" +
          '<div class="verdict-result ' + (win ? "win" : "lose") + '">' + (win ? "无 罪" : "有 罪") + "</div>" +
          '<h2>审判结果</h2>' +
          '<p class="verdict-text">' + escapeHtml(step.text) + "</p>" +
          '<div class="modal-foot" style="justify-content:center">' +
          '<button type="button" class="primary-btn" id="verdict-ok">退 庭</button></div></div>';
        this.el.modal.classList.remove("hidden");
        this.sound.play("turnabout");
        const self = this;
        this.modalClose = function () { self.closeModal(); };
        $("#verdict-ok", this.el.modal).addEventListener("click", function () {
          self.sound.play("select");
          self.closeModal();
          resolve();
        });
      });
    }

    showEnding(step, stats) {
      this.mode = "idle";
      this.hideDialogue();
      this.hideCross();
      this.hideInvest();
      this.hideSprite();
      this.showHud(false);
      this.el.endingTitle.textContent = step.title || "完";
      this.el.endingText.textContent = step.text || "";
      this.el.endingStats.innerHTML =
        "<div><b>" + stats.turnabouts + " / " + stats.totalTurnabouts + "</b>逆转解明</div>" +
        "<div><b>" + stats.evidence + "</b>证物收集</div>" +
        "<div><b>" + stats.health + " / " + stats.maxHealth + "</b>剩余惩罚值</div>";
      this.el.ending.classList.remove("hidden");
      this.sound.play("turnabout");
    }

    hideEnding() {
      this.el.ending.classList.add("hidden");
    }

    /* ---------------------------------------------------------------- 标题 */
    showTitle(save) {
      this.mode = "idle";
      this.hideDialogue();
      this.hideCross();
      this.hideInvest();
      this.hideSprite();
      this.hideEnding();
      this.showHud(false);
      this.closeModal();
      this.el.title.classList.remove("hidden");
      this.el.btnContinue.disabled = !save;
      if (save) {
        const d = new Date(save.timestamp || Date.now());
        const scene = this.game.sceneTitle(save.sceneId);
        this.el.titleSave.textContent = "上次进度：" + scene + " · " + d.toLocaleString("zh-CN", { hour12: false });
        this.el.btnContinue.textContent = "继续游戏";
      } else {
        this.el.titleSave.textContent = "";
        this.el.btnContinue.textContent = "继续游戏";
      }
    }

    hideTitle() {
      this.el.title.classList.add("hidden");
    }

    loaded() {
      this.el.loading.classList.add("done");
      setTimeout(() => this.el.loading.classList.add("hidden"), 600);
    }

    fail(msg) {
      this.el.loading.classList.remove("hidden", "done");
      this.el.loadingText.textContent = msg;
      const bar = $(".loading-bar", this.el.loading);
      if (bar) bar.style.display = "none";
    }

    setLoadingText(msg) {
      this.el.loadingText.textContent = msg;
    }
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function typeName(t) {
    return { evidence: "证据反转", testimony: "证言反转", identity: "身份反转", motive: "动机反转", cognition: "认知反转" }[t] || "反转";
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

  function emotionLabel(e) {
    return { angry: "怒", fear: "惧", joy: "喜", sad: "哀" }[e] || e;
  }

  global.Gavel = global.Gavel || {};
  global.Gavel.UI = UI;
})(window);
