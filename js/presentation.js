/* gavel-echo · W-01b 演出/移动端层
 * 对外接口（全部挂在 Gavel.Presentation 下）：
 *   shout(host, word, opts)                异议！/等等！/看招！大字电影演出
 *   health.set(el, n, max, opts)           血槽（惩罚值）渲染 + 受击动画
 *   newEvidence(stage, {name, html})       新证物入册动画
 *   breakdown(stage)                       证人崩坏碎片演出
 *   gesture(el, handlers, opts)            触屏手势识别（滑动/点击）
 *   orientation.init(stage)                横竖屏状态同步（body/stage data-orient）
 *   flash(host, color) / shake(stage)      轻量演出
 * 本文件不读写游戏状态，只操作 DOM；引擎/UI 可独立替换。
 */
(function (global) {
  "use strict";

  const P = {};
  const REDUCED = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const SHOUTS = {
    objection: { label: "异议！", sub: "OBJECTION!", cls: "objection", voice: "objection", accent: "#ff5a3c" },
    hold_it: { label: "等等！", sub: "HOLD IT!", cls: "hold", voice: "hold_it", accent: "#4ea3ff" },
    take_that: { label: "看招！", sub: "TAKE THAT!", cls: "take", voice: "take_that", accent: "#ffc24a" },
    gavel: { label: "肃静！", sub: "ORDER!", cls: "gavel", voice: "gavel", accent: "#d8b45a" },
    shock: { label: "！？", sub: "WHAT?!", cls: "shock", voice: "shock", accent: "#f4ede0" }
  };

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function prefixed(el, cls) {
    const names = ["fx-" + cls, "fx-" + cls + "-a", "fx-" + cls + "-b"];
    const found = names.find(function (n) { return el.classList.contains(n); });
    if (found) el.classList.remove(found);
  }

  /* ------------------------------------------------------------ 大字演出 */
  P.shout = function (host, word, opts) {
    opts = opts || {};
    if (!host) return Promise.resolve();
    const conf = SHOUTS[word] || SHOUTS.objection;
    const label = opts.text || conf.label;
    const sub = opts.sub || conf.sub;
    const voice = opts.voice || conf.voice;
    prefixed(host, "objection");
    prefixed(host, "hold");
    prefixed(host, "take");
    prefixed(host, "gavel");
    prefixed(host, "shock");
    host.innerHTML = "";

    const scene = document.createElement("div");
    scene.className = "fx-scene fx-" + conf.cls + (REDUCED ? " reduced" : "");
    scene.style.setProperty("--fx-accent", conf.accent);
    scene.innerHTML =
      '<i class="fx-band fx-band-a"></i>' +
      '<i class="fx-band fx-band-b"></i>' +
      '<i class="fx-rays"></i>' +
      '<i class="fx-slash fx-slash-a"></i>' +
      '<i class="fx-slash fx-slash-b"></i>' +
      '<div class="fx-word-wrap">' +
      '<span class="fx-sub">' + escapeHtml(sub) + "</span>" +
      '<span class="fx-word">' + escapeHtml(label) + "</span>" +
      '<span class="fx-voice">VOICE · ' + escapeHtml(voice) + "</span>" +
      "</div>";
    host.appendChild(scene);

    global.setTimeout(function () {
      if (scene.parentNode) scene.parentNode.removeChild(scene);
    }, REDUCED ? 420 : 1250);
    return new Promise(function (resolve) {
      global.setTimeout(resolve, REDUCED ? 240 : 620);
    });
  };

  /* ------------------------------------------------------------ 血槽 */
  const health = {};
  health.set = function (el, n, max, opts) {
    if (!el) return;
    opts = opts || {};
    max = Math.max(1, max || 5);
    n = Math.max(0, Math.min(max, n == null ? max : n));
    const prev = el.dataset.value == null ? null : Number(el.dataset.value);
    el.dataset.value = String(n);
    el.dataset.max = String(max);
    el.classList.toggle("low", n <= Math.ceil(max * 0.4));
    el.classList.toggle("critical", n <= 1);

    const stage = opts.stage || el.closest("#stage");
    if (stage) {
      stage.classList.toggle("low-health", n <= Math.ceil(max * 0.4));
      stage.classList.toggle("critical-health", n <= 1);
    }

    el.innerHTML = "";
    const label = document.createElement("span");
    label.className = "hp-label";
    label.textContent = "惩罚值";
    el.appendChild(label);

    const pips = document.createElement("span");
    pips.className = "hp-pips";
    for (let i = 0; i < max; i++) {
      const pip = document.createElement("i");
      pip.className = "hp-pip" + (i >= n ? " lost" : "");
      pip.dataset.index = String(i);
      pips.appendChild(pip);
    }
    el.appendChild(pips);

    const num = document.createElement("span");
    num.className = "hp-num";
    num.innerHTML = "<b>" + n + "</b><small>/" + max + "</small>";
    el.appendChild(num);

    if (prev != null && prev !== n) {
      const delta = n - prev;
      el.classList.remove("hp-hit", "hp-gain");
      void el.offsetWidth;
      el.classList.add(delta < 0 ? "hp-hit" : "hp-gain");
      const pop = document.createElement("span");
      pop.className = "hp-delta" + (delta > 0 ? " plus" : "");
      pop.textContent = (delta > 0 ? "+" : "") + delta;
      el.appendChild(pop);
      global.setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 760);
    }
  };

  P.health = health;

  /* ------------------------------------------------------------ 新证物入册 */
  P.newEvidence = function (stage, item) {
    if (!stage || !item) return;
    P.hideEvidenceBanner(stage);
    const banner = document.createElement("div");
    banner.className = "new-ev-banner";
    banner.innerHTML =
      '<div class="new-ev-art">' + (item.html || "") + "</div>" +
      '<div class="new-ev-copy"><span class="new-ev-kicker">' + escapeHtml(item.kicker || "NEW RECORD") + "</span>" +
      "<strong>" + escapeHtml(item.name || "新记录") + "</strong></div>";
    stage.appendChild(banner);
    global.setTimeout(function () { banner.classList.add("out"); }, 1500);
    global.setTimeout(function () { if (banner.parentNode) banner.parentNode.removeChild(banner); }, 1950);
  };

  P.hideEvidenceBanner = function (stage) {
    const host = stage || document.getElementById("stage");
    if (!host) return;
    Array.prototype.forEach.call(host.querySelectorAll(".new-ev-banner"), function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  };

  /* ------------------------------------------------------------ 崩坏 / 冲击 */
  P.breakdown = function (stage, host) {
    if (!stage) return;
    const shards = document.createElement("div");
    shards.className = "fx-shards";
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("i");
      s.style.setProperty("--a", (i * 26 + (i % 3) * 11) + "deg");
      s.style.setProperty("--d", (18 + (i % 5) * 9) + "%");
      s.style.setProperty("--r", (i % 2 ? 1 : -1) * (14 + (i % 4) * 9) + "deg");
      shards.appendChild(s);
    }
    (host || stage).appendChild(shards);
    global.setTimeout(function () { if (shards.parentNode) shards.parentNode.removeChild(shards); }, 1100);
  };

  P.flash = function (host, color) {
    if (!host) return;
    host.classList.remove("go", "red", "gold");
    if (color === "red" || color === "gold") host.classList.add(color);
    void host.offsetWidth;
    host.classList.add("go");
    global.setTimeout(function () { host.classList.remove("go", "red", "gold"); }, 620);
  };

  P.shake = function (stage, strong) {
    if (!stage) return;
    stage.classList.remove("shake", "shake-strong");
    void stage.offsetWidth;
    stage.classList.add(strong ? "shake-strong" : "shake");
    global.setTimeout(function () { stage.classList.remove("shake", "shake-strong"); }, strong ? 680 : 500);
  };

  /* ------------------------------------------------------------ 手势 */
  P.gesture = function (el, handlers, opts) {
    if (!el) return function () {};
    opts = opts || {};
    const ignore = opts.ignore || "button, a, input, select, textarea, [data-nogesture]";
    const min = opts.threshold || 38;
    const maxTime = opts.maxTime || 900;
    let start = null;
    let tracked = null;

    function down(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest(ignore)) return;
      if (tracked != null && e.pointerId !== tracked) return;
      tracked = e.pointerId;
      start = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId };
    }

    function move(e) {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
        /* 手势区域由 CSS touch-action 负责阻止滚动；
           这里不 preventDefault，避免触摸序列被浏览器转成 pointercancel。 */
        if (opts.stopScroll && e.cancelable) e.preventDefault();
      }
    }

    function up(e) {
      if (!start || e.pointerId !== start.id) return;
      const s = start;
      start = null;
      tracked = null;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      const dt = Date.now() - s.t;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (dt > maxTime || Math.max(ax, ay) < min) {
        if (handlers.onTap && dt <= maxTime) handlers.onTap(e);
        return;
      }
      let dir;
      if (ax > ay) dir = dx < 0 ? "left" : "right";
      else dir = dy < 0 ? "up" : "down";
      if (handlers.onSwipe) handlers.onSwipe(dir, { dx: dx, dy: dy, ms: dt });
    }

    function cancel() { start = null; tracked = null; }

    const passive = opts.preventDefault === false ? true : false;
    el.addEventListener("pointerdown", down, { passive: true });
    el.addEventListener("pointermove", move, { passive: passive });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    return function off() {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
    };
  };

  /* ------------------------------------------------------------ 横竖屏 */
  const orientation = { current: "landscape" };
  orientation.init = function (stage) {
    function apply() {
      const w = global.innerWidth || 1;
      const h = global.innerHeight || 1;
      const portrait = h >= w;
      orientation.current = portrait ? "portrait" : "landscape";
      document.body.dataset.orient = orientation.current;
      if (stage) stage.dataset.orient = orientation.current;
      document.documentElement.style.setProperty("--vh", (h / 100) + "px");
    }
    global.addEventListener("resize", apply);
    global.addEventListener("orientationchange", function () {
      global.setTimeout(apply, 120);
    });
    apply();
    return apply;
  };

  P.orientation = orientation;
  P.REDUCED = REDUCED;
  P.escapeHtml = escapeHtml;

  global.Gavel = global.Gavel || {};
  global.Gavel.Presentation = P;
})(window);
