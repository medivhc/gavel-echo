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
      if (typeof this.settings.musicVolume !== "number") this.settings.musicVolume = 0.55;
      if (typeof this.settings.sfxVolume !== "number") this.settings.sfxVolume = 0.7;
      this.settings.sound = this.settings.sound !== false;
      this.settings.music = this.settings.music !== false;
      this.music = global.Gavel.music || new global.Gavel.Music(this.sound, this.settings);
      this.music.setVolume(this.settings.musicVolume);
      this.music.setMuted(!this.settings.music || this.settings.muted === true);
      this.sound.setVolume(this.settings.sfxVolume);
      this.sound.enabled = this.settings.sound;
      this.sound.setMuted(this.settings.muted === true);
      global.Gavel.music = this.music;
      this.sceneMusic = null;
      this.mode = "idle";
      this.prevMode = "idle";
      this.typing = null;
      this.pendingAdvance = null;
      this.pendingChoice = null;
      this.pendingCross = null;
      this.pendingInvest = null;
      this.modalClose = null;
      this.modalPrevFocus = null;
      this.currentSpriteKey = "";
      this.sceneChipTimer = null;
      this.boundTrue = true;
      this.log = [];
      this.unseen = {};
      this.gestureHinted = false;
      this.lastSlot = null;
      this.lastHealth = null;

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
        gestureHint: $("#gesture-hint"),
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
        btnLoad: $("#btn-load"),
        ending: $("#ending-screen"),
        endingTitle: $("#ending-title"),
        endingText: $("#ending-text"),
        endingStats: $("#ending-stats"),
        loading: $("#loading"),
        loadingText: $("#loading-text")
      };

      this.el.titleBg.innerHTML = global.Gavel.art.background("tower", 33);
      global.Gavel.Presentation.orientation.init(this.el.stage);
      this.bind();
    }

    /* ---------------------------------------------------------------- 绑定 */
    bind() {
      const self = this;
      const stage = this.el.stage;

      this.bindStageGestures();

      const cross = this.el.crossLayer;
      if (cross) {
        global.Gavel.Presentation.gesture(cross, {
          onSwipe: function (dir) {
            if (!self.pendingCross) return;
            if (dir === "left") self.clickCross("press");
            else if (dir === "right") self.clickCross("present");
            else if (dir === "up") self.game.openRecord();
            else if (dir === "down") self.showLog();
          },
          onTap: function () {
            if (self.mode === "cross" && self.pendingCross) self.clickCross("next");
          }
        }, { ignore: ".act-btn, .witness-tab, .cross-actions, #hud" });
      }

      document.addEventListener("keydown", function (e) { self.onKey(e); });
      document.addEventListener("focusin", function (e) {
        if (self.mode !== "modal" || self.el.modal.classList.contains("hidden")) return;
        if (self.el.modal.contains(e.target)) return;
        const box = $(".modal-box", self.el.modal);
        if (box) {
          try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
        }
      });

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
      if (this.el.btnLoad) {
        this.el.btnLoad.addEventListener("click", function () {
          self.sound.init();
          self.sound.play("select");
          self.openSlots("load").then(function (save) {
            if (save) self.game.loadSave(save);
          });
        });
      }

      $("#btn-record").addEventListener("click", function () { self.game.openRecord(); });
      $("#btn-save").addEventListener("click", function () {
        self.sound.play("select");
        self.openSlots("save");
      });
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
    bindStageGestures() {
      const self = this;
      const stage = this.el.stage;
      let start = null;
      let tracked = null;
      let holdTimer = null;
      function clearHold() {
        if (holdTimer) { global.clearTimeout(holdTimer); holdTimer = null; }
      }
      function down(e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest("button, #modal, #title-screen, #ending-screen, .layer, #hud, #toasts, #stamp, #fx, #gesture-hint, #pwa-banner, #offline-badge")) return;
        if (!e.pointerType) {
          /* 程序化/旧环境合成的 PointerEvent：没有滑动语义，直接视为点击 */
          self.onAdvance();
          return;
        }
        if (tracked != null) {
          if (e.pointerId !== tracked) return;
          /* 同一次按下没有收到 pointerup（部分合成事件/旧浏览器）：直接视为点击 */
          clearHold();
          start = null;
          tracked = null;
          self.onAdvance();
          return;
        }
        tracked = e.pointerId;
        start = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId };
        clearHold();
        /* 长按/只发 pointerdown 的环境也保证能推进对话 */
        holdTimer = global.setTimeout(function () {
          if (!start) return;
          start = null;
          tracked = null;
          holdTimer = null;
          self.onAdvance();
        }, 260);
      }
      function up(e) {
        if (!start || e.pointerId !== start.id) return;
        clearHold();
        const s = start;
        start = null;
        tracked = null;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        const dt = Date.now() - s.t;
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (dt > 1100) return;
        const min = Math.max(30, Math.min(global.innerWidth || 360, global.innerHeight || 640) * 0.055);
        if (Math.max(ax, ay) >= min) {
          const dir = ax > ay ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
          self.onSwipe(dir);
          return;
        }
        self.onAdvance();
      }
      function cancel() { clearHold(); start = null; tracked = null; }
      stage.addEventListener("pointerdown", down, { passive: true });
      stage.addEventListener("pointerup", up);
      stage.addEventListener("pointercancel", cancel);
    }

    onSwipe(dir) {
      if (dir === "up") {
        if (this.mode === "advance" || this.mode === "invest" || this.mode === "choice") this.game.openRecord();
        return;
      }
      if (dir === "down") {
        if (this.mode === "advance" || this.mode === "invest" || this.mode === "choice") this.showLog();
      }
    }

    maybeGestureHint() {
      if (this.gestureHinted || !this.el.gestureHint) return;
      if (!global.matchMedia || !global.matchMedia("(pointer: coarse)").matches) return;
      this.gestureHinted = true;
      try {
        if (global.localStorage.getItem("gavel-echo:v1:gestureTip") === "1") return;
        global.localStorage.setItem("gavel-echo:v1:gestureTip", "1");
      } catch (e) { /* ignore */ }
      this.el.gestureHint.classList.add("show");
      global.setTimeout(() => this.el.gestureHint.classList.remove("show"), 3600);
    }

    onKey(e) {
      const key = e.key;
      if (key === "Escape") {
        if (this.modalClose) {
          e.preventDefault();
          this.modalClose();
        }
        return;
      }
      if (this.mode === "modal" && key === "Tab") {
        const focusables = $$('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', this.el.modal)
          .filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) {
          e.preventDefault();
          return;
        }
        const idx = focusables.indexOf(document.activeElement);
        if (e.shiftKey) {
          if (idx <= 0) {
            e.preventDefault();
            focusables[focusables.length - 1].focus();
          }
        } else if (idx === -1 || idx === focusables.length - 1) {
          e.preventDefault();
          focusables[0].focus();
        }
        return;
      }
      if (this.mode === "modal" || this.mode === "idle") return;

      if (key === "m" || key === "M") {
        e.preventDefault();
        const muted = !this.settings.muted;
        this.settings.muted = muted;
        this.sound.setMuted(muted);
        if (this.music) this.music.setMuted(muted || this.settings.music === false);
        global.Gavel.Save.saveSettings(this.settings);
        this.toast(muted ? "已静音" : "声音已开启");
        return;
      }
      if (key === "l" || key === "L") {
        e.preventDefault();
        this.showLog();
        return;
      }
      if (key === "s" || key === "S") {
        e.preventDefault();
        this.openSlots("save");
        return;
      }
      if (key === "r" || key === "R") {
        e.preventDefault();
        this.game.openRecord();
        return;
      }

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
      this.sound.play(act === "prev" || act === "next" ? "testimony" : act === "present" ? "present" : "press");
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
      const scene = this.game && this.game.sceneMap ? this.game.sceneMap[this.game.sceneId] : null;
      this.setSceneMusic(scene && scene.music, scene);
    }

    setSceneMusic(id, scene) {
      if (!this.music) return;
      let track = id;
      if (!track && scene) {
        const bg = scene.background || "";
        if (/court/.test(bg)) track = "court_open";
        else if (/tower|night/.test(bg)) track = "suspense";
        else if (/workshop|office|archive|street|lab/.test(bg)) track = "investigation";
      }
      if (!track) return;
      this.sceneMusic = track;
      if (this.settings.music === false) {
        this.music.stop(0.6);
        return;
      }
      this.music.play(track);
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
      const prevHealth = this.lastHealth;
      this.lastHealth = n;
      if (prevHealth != null && n > prevHealth) this.sound.play("heal");
      else if (prevHealth != null && n < prevHealth && n <= 1) this.sound.play("heartbeat");
      const P = global.Gavel.Presentation;
      if (P && P.health) {
        P.health.set(this.el.health, n, max, { stage: this.el.stage });
        return;
      }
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

    logPush(speaker, text, style, voice) {
      const clean = String(text == null ? "" : text);
      if (!clean) return;
      this.log.push({ speaker: speaker || "", text: clean, style: style || "", voice: voice || null });
      if (this.log.length > 300) this.log.shift();
    }

    showLog() {
      const self = this;
      const body = this.openModalShell("对话记录");
      this.modalClose = function () { self.closeModal(); };
      if (!this.log.length) {
        body.innerHTML = '<p class="log-empty">还没有对话记录。</p>';
      } else {
        const list = document.createElement("div");
        list.className = "log-list";
        this.log.forEach(function (row) {
          const item = document.createElement("div");
          item.className = "log-row" + (row.style === "narration" ? " narration" : "");
          item.innerHTML = (row.speaker ? "<h4>" + escapeHtml(row.speaker) + "</h4>" : "") +
            "<p>" + escapeHtml(row.text) + "</p>";
          list.appendChild(item);
        });
        body.appendChild(list);
        global.requestAnimationFrame(function () { body.scrollTop = body.scrollHeight; });
      }
      const foot = document.createElement("div");
      foot.className = "modal-foot";
      const close = document.createElement("button");
      close.type = "button";
      close.className = "primary-btn";
      close.textContent = "关闭";
      close.addEventListener("click", function () { self.closeModal(); });
      foot.appendChild(close);
      body.appendChild(foot);
    }

    type(text) {
      const self = this;
      const el = this.el.text;
      el.textContent = "";
      this.mode = "advance";
      this.el.dialogue.classList.remove("ready");
      this.el.stage.classList.add("typing");
      return new Promise(function (resolve) {
        const full = String(text == null ? "" : text);
        const speed = self.speedMs();
        let finished = false;
        function done() {
          if (finished) return;
          finished = true;
          self.el.stage.classList.remove("typing");
          self.typing = null;
          resolve();
        }
        if (!full || speed <= 0 || REDUCED) {
          el.textContent = full;
          done();
          return;
        }
        let i = 0;
        let timer = null;
        function step() {
          i++;
          el.textContent = full.slice(0, i);
          if (i % 4 === 0 && self.settings.sound !== false) self.sound.play("tick");
          if (i >= full.length) { done(); return; }
          const ch = full.charAt(i - 1);
          const extra = "。！？…".indexOf(ch) >= 0 ? 4.2 : "，、；：".indexOf(ch) >= 0 ? 1.9 : 1;
          timer = global.setTimeout(step, speed * extra);
        }
        self.typing = {
          finish: function () {
            global.clearTimeout(timer);
            el.textContent = full;
            done();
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
      if (step.fx === "objection" || step.fx === "hold_it" || step.fx === "take_that" || step.fx === "shock") {
        this.el.dialogue.classList.add("shout");
      }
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
      this.logPush(char ? (char.name || char.id) : "", step.text, step.style === "thought" ? "thought" : "", step.voice);
      if (step.fx) {
        const label = { objection: "异议！", hold_it: "等等！", take_that: "看招！", gavel: "肃静！", shock: "！？" }[step.fx] || "";
        this.fx(step.fx, label, step.voice);
      }
      await this.type(step.text);
      await this.waitAdvance();
    }

    async narration(text, style) {
      this.el.dialogue.classList.remove("thought", "shout");
      this.el.dialogue.classList.add("narration");
      if (style === "thought") this.el.dialogue.classList.add("thought");
      this.hideSprite();
      this.showDialoguePanel(true);
      this.logPush("", text, "narration");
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
      global.Gavel.Presentation.hideEvidenceBanner(this.el.stage);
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
              this.sound.play("testimony_switch");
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
      hint += " 触屏：左滑追问 · 右滑出示。";
      this.el.crossHint.textContent = hint;
      this.el.crossLayer.classList.remove("hidden");
      this.maybeGestureHint();
      if (speaker) this.showSprite(speaker, "normal");
    }

    hideCross() {
      this.el.crossLayer.classList.add("hidden");
      if (this.el.gestureHint) this.el.gestureHint.classList.remove("show");
    }

    crossAction() {
      const self = this;
      this.mode = "cross";
      return new Promise(function (resolve) { self.pendingCross = resolve; });
    }

    /* ---------------------------------------------------------------- modal */
    closeModal() {
      const prevFocus = this.modalPrevFocus;
      this.modalPrevFocus = null;
      const wasOpen = !this.el.modal.classList.contains("hidden");
      this.el.modal.classList.add("hidden");
      this.el.modal.innerHTML = "";
      this.modalClose = null;
      this.mode = this.mode === "modal" ? (this.prevMode || "idle") : this.mode;
      if (wasOpen) this.sound.play("ui_close");
      if (prevFocus && prevFocus !== document.body && document.contains(prevFocus) &&
          typeof prevFocus.focus === "function" && prevFocus.offsetParent !== null) {
        try { prevFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    }

    openModalShell(title) {
      if (global.Gavel.Presentation && global.Gavel.Presentation.hideEvidenceBanner) {
        global.Gavel.Presentation.hideEvidenceBanner(this.el.stage);
      }
      if (this.el.modal.classList.contains("hidden") || !this.el.modal.contains(document.activeElement)) {
        this.modalPrevFocus = document.activeElement;
      }
      this.prevMode = this.mode;
      this.mode = "modal";
      this.el.modal.innerHTML =
        '<div class="modal-box panel" tabindex="-1">' +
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
      const box = $(".modal-box", this.el.modal);
      if (box) {
        try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
      }
      return $(".modal-body", this.el.modal);
    }

    evidenceCard(ev) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ev-card";
      btn.dataset.ev = ev.id;
      btn.innerHTML = global.Gavel.art.evidence(ev) + "<strong>" + escapeHtml(ev.name) + "</strong>";
      if (this.unseen["evidence:" + ev.id]) {
        btn.classList.add("is-new");
        btn.insertAdjacentHTML("beforeend", '<span class="new-badge">NEW</span>');
      }
      return btn;
    }

    openEvidence(mode) {
      const self = this;
      this.sound.play("ui_open");
      const game = this.game;
      const present = mode === "present";
      return new Promise(function (resolve) {
        let tab = "evidence";
        let done = false;
        const body = self.openModalShell("法庭记录");
        const box = body.closest(".modal-box");
        if (box) box.classList.add("record-box");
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
          const totalTb = (game.story.turnabouts || []).length;
          const gotTb = Object.keys(game.discovered || {}).length;
          const head = document.createElement("div");
          head.className = "record-head";
          head.innerHTML = "<span>COURT RECORD</span><b>逆转档案 " + gotTb + " / " + totalTb + "</b><span>证物 " + evCount + " · 人物 " + prCount + "</span>";
          body.appendChild(head);

          const tabs = document.createElement("div");
          tabs.className = "record-tabs";
          [["evidence", "证物 " + evCount], ["profile", "人物 " + prCount]].forEach(function (pair) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "record-tab" + (tab === pair[0] ? " active" : "");
            b.textContent = pair[1];
            b.addEventListener("click", function () {
              if (tab === pair[0]) return;
              tab = pair[0];
              self.sound.play("click");
              render();
            });
            tabs.appendChild(b);
          });
          const count = document.createElement("span");
          count.className = "record-count";
          count.textContent = present ? "选择后点击「出示」" : "点击卡片查看详情";
          tabs.appendChild(count);
          body.appendChild(tabs);

          const list = items();
          if (!list.length) {
            const p = document.createElement("p");
            p.className = "help-list";
            p.textContent = tab === "evidence" ? "还没有任何证物。" : "还没有任何人物档案。";
            body.appendChild(p);
          } else {
            const grid = document.createElement("div");
            grid.className = "evidence-grid record-page";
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
          self.unseen[(isEvidence ? "evidence:" : "profile:") + item.id] = false;
          body.innerHTML = "";
          const wrap = document.createElement("div");
          wrap.className = "evidence-detail record-page";
          const art = document.createElement("div");
          art.className = "ev-art" + (isEvidence ? " spin3d drag3d" : "");
          art.innerHTML = isEvidence ? global.Gavel.art.evidence(item) : global.Gavel.art.portrait(item, "normal");
          wrap.appendChild(art);
          const info = document.createElement("div");
          const detailText = item.detail || item.desc || (item.aliases || []).join(" / ") || "";
          info.innerHTML = '<span class="ev-tag">' + escapeHtml(isEvidence ? ((item.tags && item.tags[0]) || "证物") : "人物档案") + "</span>" +
            "<h3>" + escapeHtml(item.name) + "</h3><p>" + escapeHtml(detailText) + "</p>" +
            (isEvidence ? '<p class="ev-detail-note">拖动证物可旋转查看 · 触摸屏同样支持</p>' : "");
          wrap.appendChild(info);
          body.appendChild(wrap);
          if (isEvidence) bindDragRotate(art);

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
            spin.textContent = "自动旋转";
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
              self.sound.play("present");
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

        function bindDragRotate(art) {
          const svg = art.querySelector("svg");
          if (!svg) return;
          let active = false;
          let sx = 0, sy = 0, rx = 0, ry = 0, baseX = 0, baseY = 0;
          art.addEventListener("pointerdown", function (e) {
            if (e.target.closest("button")) return;
            active = true;
            sx = e.clientX;
            sy = e.clientY;
            baseX = rx;
            baseY = ry;
            try { art.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            e.preventDefault();
          });
          art.addEventListener("pointermove", function (e) {
            if (!active) return;
            ry = baseY + (e.clientX - sx) * 0.55;
            rx = baseX - (e.clientY - sy) * 0.4;
            svg.style.transform = "rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) scale(1.03)";
          });
          function stop() { active = false; }
          art.addEventListener("pointerup", stop);
          art.addEventListener("pointercancel", stop);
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
      if (this.unseen["profile:" + ch.id]) {
        btn.classList.add("is-new");
        btn.insertAdjacentHTML("beforeend", '<span class="new-badge">NEW</span>');
      }
      return btn;
    }

    /* ---------------------------------------------------------------- 机制交互 */
    consult(hint) {
      const self = this;
      const game = this.game;
      return new Promise(function (resolve) {
        let finished = false;
        function finish() {
          if (finished) return;
          finished = true;
          self.closeModal();
          resolve();
        }

        function currentStatement() {
          const live = game.liveTestimony;
          const cs = game.crossState;
          if (!live || !cs || cs.phase !== "cross") return null;
          const all = live.statements || [];
          let view = all;
          if (cs.witness && (live.witnesses || []).length > 1) {
            view = all.filter(function (st) {
              return (st.witness || st.speaker || live.speaker) === cs.witness;
            });
          }
          const st = view[cs.statementIndex || 0];
          if (!st) return null;
          const who = game.char(st.witness || st.speaker || live.speaker);
          return { text: st.text, name: who ? who.name : "" };
        }

        function show() {
          const body = self.openModalShell("阿回的救场咨询");
          self.modalClose = finish;

          const box = document.createElement("div");
          box.className = "consult-box";

          const avatar = document.createElement("div");
          avatar.className = "consult-avatar";
          const advisor = game.char("assistant") || game.char("consultant") || game.char("maya") || game.char("detective");
          if (advisor) avatar.innerHTML = global.Gavel.art.portrait(advisor, "think");
          else avatar.textContent = "⚖";
          box.appendChild(avatar);

          const main = document.createElement("div");
          main.className = "consult-main";
          const kicker = document.createElement("div");
          kicker.className = "consult-kicker";
          kicker.textContent = "ASSIST · 连败两次后的提示";
          main.appendChild(kicker);

          const st = currentStatement();
          if (st) {
            const quote = document.createElement("blockquote");
            quote.className = "consult-quote";
            quote.innerHTML = "<b>问题证言" + (st.name ? " · " + escapeHtml(st.name) : "") + "</b>" + escapeHtml(st.text);
            main.appendChild(quote);
          }

          const p = document.createElement("p");
          p.className = "consult-text";
          p.textContent = hint || "先回到法庭记录，把证物描述里的关键词和证言逐句对照。";
          main.appendChild(p);

          const meter = document.createElement("div");
          meter.className = "consult-meter";
          const hp = game.health == null ? "?" : game.health;
          const max = game.maxHealth || 5;
          meter.innerHTML = "<span>剩余惩罚值 <b>" + hp + " / " + max + "</b></span>" +
            "<span>连续失误 <b>" + (game.wrongStreak || 0) + "</b> 次</span>" +
            "<span class=\"ok\">提示不扣惩罚值</span>";
          main.appendChild(meter);
          box.appendChild(main);
          body.appendChild(box);

          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const record = document.createElement("button");
          record.type = "button";
          record.className = "ghost-btn";
          record.textContent = "查看法庭记录";
          record.addEventListener("click", function () {
            self.sound.play("click");
            self.openEvidence("browse").then(function () {
              if (!finished) show();
            });
          });
          foot.appendChild(record);
          const ok = document.createElement("button");
          ok.type = "button";
          ok.className = "primary-btn";
          ok.textContent = "我知道了";
          ok.addEventListener("click", function () {
            self.sound.play("select");
            finish();
          });
          foot.appendChild(ok);
          body.appendChild(foot);
        }

        show();
      });
    }

    mechanism(step, round, state) {
      const self = this;
      const kind = step.kind;
      if (this.music && this.music.stinger) {
        this.music.stinger("interrogation", 7000, this.sceneMusic || "trial_tension");
      }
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
            let rx = -14, ry = 24, drag = null;
            const apply = function () {
              cube.style.animation = "none";
              cube.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
            };
            stage.addEventListener("pointerdown", function (e) {
              drag = { x: e.clientX, y: e.clientY, rx: rx, ry: ry };
              stage.setPointerCapture(e.pointerId);
            });
            stage.addEventListener("pointermove", function (e) {
              if (!drag) return;
              rx = drag.rx - (e.clientY - drag.y) * 0.6;
              ry = drag.ry + (e.clientX - drag.x) * 0.6;
              apply();
            });
            stage.addEventListener("pointerup", function () { drag = null; });
            stage.addEventListener("pointercancel", function () { drag = null; });
            const hint = document.createElement("div");
            hint.className = "mech-drag-hint";
            hint.textContent = "拖动旋转证物";
            stage.appendChild(hint);
            body.appendChild(stage);
          }
          const p = document.createElement("p");
          p.className = "mech-prompt" + (kind === "perception" ? " mech-slow" : "");
          p.textContent = round.prompt;
          body.appendChild(p);
          if (kind === "perception") {
            const slow = document.createElement("div");
            slow.className = "mech-slow-badge";
            slow.textContent = "慢放 ×0.5 · 注意证人的小动作";
            body.appendChild(slow);
          }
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
              (t.tool ? '<em class="mech-tool">' + escapeHtml(t.tool === "fingerprint" ? "指纹比对" : t.tool) + "</em>" : "") +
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
      this.sound.play("breakdown");
      this.flash("red");
      this.shake();
      global.Gavel.Presentation.breakdown(this.el.stage, this.el.fx);
      if (char) {
        this.showSprite(char, "shock");
        this.el.sprite.classList.add("breakdown");
        await sleep(780);
        this.el.sprite.classList.remove("breakdown");
      }
    }

    newEvidence(item) {
      this.sound.play("evidence");
      if (item && item.id) {
        const isProfile = !!(item.tags && item.tags.indexOf("profile") >= 0);
        this.unseen[(isProfile ? "profile:" : "evidence:") + item.id] = true;
      }
      const btn = $("#btn-record");
      if (btn) {
        btn.classList.add("new");
        global.setTimeout(function () { btn.classList.remove("new"); }, 1400);
      }
      if (item && item.name) {
        const isProfile = !!(item.tags && item.tags.indexOf("profile") >= 0);
        const ch = isProfile ? this.game.char(item.id) : null;
        const html = isProfile
          ? (ch ? global.Gavel.art.portrait(ch, "normal") : "")
          : global.Gavel.art.evidence(item);
        global.Gavel.Presentation.newEvidence(this.el.stage, {
          name: item.name,
          html: html,
          kicker: isProfile ? "NEW PROFILE" : "NEW EVIDENCE"
        });
      }
    }

    /* ---------------------------------------------------------------- 存档 / 读档 */
    openSlots(mode) {
      const self = this;
      const game = this.game;
      const S = global.Gavel.Save;
      mode = mode === "load" ? "load" : (game.active ? "save" : "load");
      return new Promise(function (resolve) {
        let done = false;
        let armed = null;
        const body = self.openModalShell("存档与读档");
        function finish(val) {
          if (done) return;
          done = true;
          self.closeModal();
          resolve(val || null);
        }
        self.modalClose = function () { finish(null); };

        const SLOT_DEFS = [
          { id: "auto", label: "自动存档", icon: "自", readonly: true },
          { id: "manual", label: "快速存档", icon: "快" },
          { id: "slot1", label: "存档槽 1", icon: "1" },
          { id: "slot2", label: "存档槽 2", icon: "2" },
          { id: "slot3", label: "存档槽 3", icon: "3" }
        ];

        function fmtTime(ts) {
          if (!ts) return "";
          const d = new Date(ts);
          return d.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
        }

        function canUse(save) {
          return !save || !save.storyId || save.storyId === game.story.meta.id;
        }

        function doSave(id) {
          const snap = game.snapshot();
          if (!S.saveSlot(id, snap)) {
            self.sound.play("error");
            self.toast("存档失败：浏览器存储空间不足。");
            return;
          }
          self.lastSlot = id;
          self.sound.play("save");
          const name = (SLOT_DEFS.find(function (s) { return s.id === id; }) || {}).label || id;
          self.toast("已保存到「" + name + "」");
          armed = null;
          render();
        }

        function doLoad(save) {
          if (!canUse(save)) {
            self.toast("这份存档属于其他剧本，无法读取。");
            return;
          }
          self.sound.play("load");
          finish(save);
        }

        function render() {
          body.innerHTML = "";
          const tabs = document.createElement("div");
          tabs.className = "save-tabs";
          [["save", "存入进度"], ["load", "读取进度"]].forEach(function (pair) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "record-tab" + (mode === pair[0] ? " active" : "");
            b.textContent = pair[1];
            b.disabled = pair[0] === "save" && !game.active;
            b.addEventListener("click", function () {
              if (mode === pair[0]) return;
              mode = pair[0];
              armed = null;
              self.sound.play("click");
              render();
            });
            tabs.appendChild(b);
          });
          body.appendChild(tabs);

          const note = document.createElement("p");
          note.className = "save-note";
          note.textContent = mode === "save"
            ? "自动存档由引擎在每一步写入；手动槽位覆盖前需要再点一次确认。"
            : "读取后回到该场景与步骤；证言中途的句序号、已指认矛盾与惩罚值都会恢复。";
          body.appendChild(note);

          SLOT_DEFS.forEach(function (def) {
            const save = S.loadSlot(def.id);
            const card = document.createElement("div");
            card.className = "save-slot" + (save ? "" : " empty") + (def.readonly ? " readonly" : "");
            card.dataset.slot = def.id;
            card.setAttribute("role", "button");
            card.tabIndex = 0;

            const readyToLoad = mode === "load" && save;
            const readyToSave = mode === "save" && !def.readonly && game.active;

            const icon = document.createElement("div");
            icon.className = "save-slot-icon";
            icon.textContent = def.icon;
            card.appendChild(icon);

            const main = document.createElement("div");
            main.className = "save-slot-main";
            if (save) {
              const scene = game.sceneTitle(save.sceneId);
              const info = S.snapshotInfo(save);
              const cross = save.cross && save.cross.phase === "cross" ? " · 证言中" : "";
              main.innerHTML = "<strong>" + escapeHtml(scene) + cross + "</strong>" +
                "<span>" + (canUse(save) ? "" : "其他剧本 · ") + fmtTime(save.timestamp) + " · 证物 " +
                info.evidence + " · 人物 " + info.profiles + " · 逆转 " + info.turnabouts + " · 惩罚值 " + (info.health == null ? "-" : info.health) + "</span>";
            } else {
              main.innerHTML = "<strong>" + escapeHtml(def.label) + " · 空</strong><span>" +
                (def.readonly ? "通关过程中自动写入" : (game.active ? "点击存入当前进度" : "没有可存入的进度")) + "</span>";
            }
            card.appendChild(main);

            const meta = document.createElement("div");
            meta.className = "save-slot-meta";
            meta.innerHTML = def.readonly ? "<span>AUTO</span>" : "<span>SLOT</span>";
            card.appendChild(meta);

            const actions = document.createElement("div");
            actions.className = "save-slot-actions";
            if (mode === "load" && save) {
              const load = document.createElement("button");
              load.type = "button";
              load.className = "mini-btn";
              load.textContent = "读取";
              load.addEventListener("click", function (e) { e.stopPropagation(); doLoad(save); });
              actions.appendChild(load);
            }
            if (mode === "save" && !def.readonly && game.active) {
              const put = document.createElement("button");
              put.type = "button";
              put.className = "mini-btn";
              put.textContent = armed === def.id ? "确认覆盖" : (save ? "覆盖" : "存入");
              put.addEventListener("click", function (e) {
                e.stopPropagation();
                if (save && armed !== def.id) {
                  armed = def.id;
                  render();
                  return;
                }
                doSave(def.id);
              });
              actions.appendChild(put);
            }
            if (save && !def.readonly) {
              const del = document.createElement("button");
              del.type = "button";
              del.className = "mini-btn danger";
              del.textContent = armed === "del:" + def.id ? "确认删除" : "删除";
              del.addEventListener("click", function (e) {
                e.stopPropagation();
                if (armed !== "del:" + def.id) {
                  armed = "del:" + def.id;
                  render();
                  return;
                }
                S.remove(def.id);
                armed = null;
                self.sound.play("click");
                self.toast("已删除存档。");
                render();
              });
              actions.appendChild(del);
            }
            card.appendChild(actions);

            card.addEventListener("click", function () {
              if (readonlyCard()) return;
              if (readyToLoad) doLoad(save);
              else if (readyToSave) {
                if (save && armed !== def.id) {
                  armed = def.id;
                  render();
                  return;
                }
                doSave(def.id);
              }
            });
            card.addEventListener("keydown", function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                card.click();
              }
            });
            function readonlyCard() { return def.readonly || (!readyToLoad && !readyToSave); }

            body.appendChild(card);
          });

          const foot = document.createElement("div");
          foot.className = "modal-foot";
          const close = document.createElement("button");
          close.type = "button";
          close.className = "ghost-btn";
          close.textContent = "返回";
          close.addEventListener("click", function () { finish(null); });
          foot.appendChild(close);
          body.appendChild(foot);
        }

        render();
      });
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
        "<li><kbd>R</kbd>：法庭记录；<kbd>L</kbd>：对话记录；<kbd>S</kbd>：存档 / 读档</li>" +
        "<li><kbd>1</kbd>–<kbd>9</kbd>：选择选项 / 调查地点；<kbd>Esc</kbd>：关闭弹窗</li>" +
        "<li>触屏证言：<b>左滑追问</b>、<b>右滑出示证物</b>、上滑打开法庭记录、点击下一句。</li>" +
        "<li>「记录」中证物与人物分页；证物详情可拖动旋转，支持 3D 查看。</li>" +
        "<li>「存档」提供自动、快速与 3 个手动槽位；证言中途读档会恢复句序号与惩罚值。</li>" +
        "<li>手机浏览器可「添加到主屏幕」（iPhone：分享 → 添加到主屏幕），安装后支持横竖屏与离线游玩。</li>" +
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
      this.sound.play("menu");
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

          const slots = document.createElement("button");
          slots.type = "button";
          slots.className = "ghost-btn";
          slots.textContent = "存档 / 读档";
          slots.addEventListener("click", function () {
            self.openSlots("save").then(function (loaded) {
              if (finished) return;
              if (loaded) {
                finish("load");
                game.loadSave(loaded);
              } else {
                render();
              }
            });
          });
          list.appendChild(slots);

          const log = document.createElement("button");
          log.type = "button";
          log.className = "ghost-btn";
          log.textContent = "对话记录";
          log.addEventListener("click", function () { self.showLog(); });
          list.appendChild(log);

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

          if (global.Gavel.pwa && global.Gavel.pwa.canInstall && global.Gavel.pwa.canInstall()) {
            const install = document.createElement("button");
            install.type = "button";
            install.className = "ghost-btn";
            install.textContent = "安装到桌面";
            install.addEventListener("click", function () { global.Gavel.pwa.promptInstall(); });
            list.appendChild(install);
          }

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
            if (!self.settings.sound) self.sound.setMuted(true);
            else self.sound.setMuted(self.settings.muted === true);
            soundBtn.textContent = self.settings.sound === false ? "关闭" : "开启";
          });
          const soundWrap = document.createElement("div");
          soundWrap.appendChild(soundBtn);
          setting.appendChild(soundLabel);
          setting.appendChild(soundWrap);
          body.appendChild(setting);

          const bgmSetting = document.createElement("div");
          bgmSetting.className = "setting-row";
          const bgmLabel = document.createElement("span");
          bgmLabel.textContent = "BGM";
          const bgmBtn = document.createElement("button");
          bgmBtn.type = "button";
          bgmBtn.className = "ghost-btn";
          bgmBtn.textContent = self.settings.music === false ? "关闭" : "开启";
          bgmBtn.addEventListener("click", function () {
            self.settings.music = self.settings.music === false;
            global.Gavel.Save.saveSettings(self.settings);
            self.music.setMuted(!self.settings.music || self.settings.muted === true);
            if (!self.settings.music) self.music.stop(0.5);
            else if (self.sceneMusic) self.music.play(self.sceneMusic);
            bgmBtn.textContent = self.settings.music === false ? "关闭" : "开启";
          });
          const bgmRange = document.createElement("input");
          bgmRange.type = "range";
          bgmRange.min = "0";
          bgmRange.max = "100";
          bgmRange.value = String(Math.round((self.settings.musicVolume == null ? 0.55 : self.settings.musicVolume) * 100));
          bgmRange.setAttribute("aria-label", "BGM 音量");
          bgmRange.addEventListener("input", function () {
            self.settings.musicVolume = Number(bgmRange.value) / 100;
            self.music.setVolume(self.settings.musicVolume);
            global.Gavel.Save.saveSettings(self.settings);
          });
          bgmSetting.appendChild(bgmLabel);
          bgmSetting.appendChild(bgmRange);
          bgmSetting.appendChild(bgmBtn);
          body.appendChild(bgmSetting);

          const sfxSetting = document.createElement("div");
          sfxSetting.className = "setting-row";
          const sfxLabel = document.createElement("span");
          sfxLabel.textContent = "音效音量";
          const sfxRange = document.createElement("input");
          sfxRange.type = "range";
          sfxRange.min = "0";
          sfxRange.max = "100";
          sfxRange.value = String(Math.round((self.settings.sfxVolume == null ? 0.7 : self.settings.sfxVolume) * 100));
          sfxRange.setAttribute("aria-label", "音效音量");
          sfxRange.addEventListener("input", function () {
            self.settings.sfxVolume = Number(sfxRange.value) / 100;
            self.sound.setVolume(self.settings.sfxVolume);
            global.Gavel.Save.saveSettings(self.settings);
          });
          sfxSetting.appendChild(sfxLabel);
          sfxSetting.appendChild(sfxRange);
          body.appendChild(sfxSetting);

          const mute = document.createElement("button");
          mute.type = "button";
          mute.className = "ghost-btn";
          mute.textContent = self.settings.muted ? "恢复声音" : "全部静音";
          mute.addEventListener("click", function () {
            self.settings.muted = !self.settings.muted;
            self.sound.setMuted(self.settings.muted);
            self.music.setMuted(self.settings.muted);
            global.Gavel.Save.saveSettings(self.settings);
            mute.textContent = self.settings.muted ? "恢复声音" : "全部静音";
          });
          const muteRow = document.createElement("div");
          muteRow.className = "setting-row";
          muteRow.appendChild(mute);
          body.appendChild(muteRow);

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
      el.classList.remove("go", "red", "gold");
      if (color === "red") el.classList.add("red");
      if (color === "gold") el.classList.add("gold");
      void el.offsetWidth;
      el.classList.add("go");
      global.setTimeout(function () { el.classList.remove("go", "red", "gold"); }, 620);
    }

    shake() {
      global.Gavel.Presentation.shake(this.el.stage);
    }

    fx(word, text, voice) {
      const el = this.el.fx;
      const P = global.Gavel.Presentation;
      if (word === "flash") {
        this.flash();
        this.sound.play("damage");
        return Promise.resolve();
      }
      if (word === "shake") {
        this.shake();
        return Promise.resolve();
      }
      if (!word) return Promise.resolve();
      if (word === "objection") this.sound.play("objection");
      else if (word === "gavel") this.sound.play("gavel");
      else if (word === "hold_it") this.sound.play("hold_it");
      else if (word === "take_that") this.sound.play("take_that");
      else if (word === "shock") this.sound.play("damage");
      if (word === "shock") this.shake();
      return P.shout(el, word, { text: text || "", voice: voice || "" });
    }

    async turnabout(tb, no) {
      if (!tb) return;
      this.sound.play("point");
      if (tb.level === "chapter") this.sound.play("cutin");
      if (this.music && tb.level === "chapter") this.music.play("turnabout");
      else if (this.music) this.music.stinger("turnabout", 9000, this.sceneMusic || "trial_tension");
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
      if (this.music) this.music.play("sad");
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
        this.sound.play(win ? "verdict_win" : "verdict_lose");
        if (this.music) this.music.play(win ? "victory" : "sad");
        this.el.modal.innerHTML =
          '<div class="modal-box panel verdict-box">' +
          '<div class="verdict-kicker">' + (win ? "NOT GUILTY" : "GUILTY") + "</div>" +
          '<div class="verdict-result ' + (win ? "win" : "lose") + '">' + (win ? "无 罪" : "有 罪") + "</div>" +
          '<h2>审判结果</h2>' +
          '<p class="verdict-text">' + escapeHtml(step.text) + "</p>" +
          '<div class="modal-foot" style="justify-content:center">' +
          '<button type="button" class="primary-btn" id="verdict-ok">退 庭</button></div></div>';
        this.el.modal.classList.remove("hidden");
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
      if (this.music) this.music.play(step.ending === "lose" ? "sad" : "victory");
      this.sound.play(step.ending === "lose" ? "wrong" : "victory");
      if (global.Gavel.pwa && global.Gavel.pwa.flush) global.Gavel.pwa.flush();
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
      if (this.music) this.music.play("title");
      const any = global.Gavel.Save.hasAny();
      if (global.Gavel.pwa && global.Gavel.pwa.flush) global.Gavel.pwa.flush();
      this.el.btnContinue.disabled = !save;
      if (this.el.btnLoad) this.el.btnLoad.disabled = !any;
      if (save) {
        const d = new Date(save.timestamp || Date.now());
        const scene = this.game.sceneTitle(save.sceneId);
        const latestId = global.Gavel.Save.latestId();
        const label = { auto: "自动存档", manual: "快速存档", slot1: "存档槽 1", slot2: "存档槽 2", slot3: "存档槽 3" }[latestId] || "存档";
        this.el.titleSave.textContent = "上次进度（" + label + "）：" + scene + " · " + d.toLocaleString("zh-CN", { hour12: false });
        this.el.btnContinue.textContent = "继续游戏";
      } else {
        this.el.titleSave.textContent = "";
        this.el.btnContinue.textContent = "继续游戏";
      }
    }

    hideTitle() {
      const fromTitle = !this.el.title.classList.contains("hidden");
      this.el.title.classList.add("hidden");
      if (fromTitle) {
        this.log = [];
        this.unseen = {};
        this.gestureHinted = false;
        if (this.el.gestureHint) this.el.gestureHint.classList.remove("show");
        if (global.Gavel.pwa && global.Gavel.pwa.hideBanner) global.Gavel.pwa.hideBanner();
      }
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
