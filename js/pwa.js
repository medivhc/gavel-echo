/* gavel-echo · PWA / 离线 / 安装
 * 不改变游戏逻辑：注册 Service Worker、显示安装与离线横幅、处理版本更新。
 */
(function (global) {
  "use strict";

  const pwa = {
    ready: false,
    registration: null,
    deferred: null
  };

  function $(id) { return document.getElementById(id); }
  function isStandalone() {
    return (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
      global.navigator.standalone === true;
  }

  function hideBanner() {
    const el = $("pwa-banner");
    if (el) {
      el.classList.add("hidden");
      el.innerHTML = "";
    }
  }

  function overlayAllowed() {
    const title = $("title-screen");
    const ending = $("ending-screen");
    const titleOn = title && !title.classList.contains("hidden");
    const endingOn = ending && !ending.classList.contains("hidden");
    const gameActive = global.Gavel && global.Gavel.app && global.Gavel.app.game && global.Gavel.app.game.active;
    return titleOn || endingOn || !gameActive;
  }

  function showBanner(text, actions) {
    const el = $("pwa-banner");
    if (!el) return;
    if (!overlayAllowed()) {
      pwa.pending = { text: text, actions: actions };
      return;
    }
    pwa.pending = null;
    if (global.sessionStorage) {
      try { if (global.sessionStorage.getItem("gavel-echo:pwaDismiss") === "1") return; } catch (e) { /* ignore */ }
    }
    el.innerHTML = "<span>" + text + "</span>";
    const wrap = document.createElement("div");
    wrap.className = "banner-actions";
    (actions || []).forEach(function (a) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = a.label;
      if (a.primary) b.className = "primary";
      b.addEventListener("click", function () {
        if (a.onClick) a.onClick();
        if (a.keep !== true) hideBanner();
      });
      wrap.appendChild(b);
    });
    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.textContent = "以后";
    dismiss.addEventListener("click", function () {
      try { global.sessionStorage.setItem("gavel-echo:pwaDismiss", "1"); } catch (e) { /* ignore */ }
      hideBanner();
    });
    wrap.appendChild(dismiss);
    el.appendChild(wrap);
    el.classList.remove("hidden");
  }

  pwa.hideBanner = hideBanner;
  pwa.flush = function () {
    if (pwa.pending) {
      const p = pwa.pending;
      pwa.pending = null;
      showBanner(p.text, p.actions);
    }
  };

  pwa.canInstall = function () { return !!pwa.deferred; };

  pwa.promptInstall = async function () {
    if (!pwa.deferred) return false;
    const evt = pwa.deferred;
    pwa.deferred = null;
    try {
      evt.prompt();
      const choice = await evt.userChoice;
      hideBanner();
      return choice && choice.outcome === "accepted";
    } catch (e) {
      return false;
    }
  };

  function register() {
    if (!("serviceWorker" in global.navigator)) return;
    if (location.protocol === "file:") return;
    const hadController = !!global.navigator.serviceWorker.controller;
    global.navigator.serviceWorker.register("./sw.js").then(function (reg) {
      pwa.registration = reg;
      pwa.ready = true;
      reg.addEventListener("updatefound", function () {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener("statechange", function () {
          if (worker.state === "installed" && hadController) {
            showBanner("<strong>新版本已就绪</strong> · 刷新以应用更新", [
              {
                label: "刷新",
                primary: true,
                onClick: function () {
                  if (worker) worker.postMessage({ type: "SKIP_WAITING" });
                  global.setTimeout(function () { location.reload(); }, 120);
                }
              }
            ]);
          }
        });
      });
    }).catch(function () {
      /* 离线/隐私模式下注册失败不影响游戏 */
    });
    global.navigator.serviceWorker.addEventListener("controllerchange", function () {
      /* 新 SW 接管后刷新一次，确保资源版本一致（仅当已有控制器时） */
      if (hadController) global.setTimeout(function () { location.reload(); }, 160);
    });
  }

  function wireInstallPrompt() {
    global.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      pwa.deferred = e;
      if (isStandalone()) return;
      showBanner("<strong>安装「回声法庭」</strong> · 离线可玩", [
        { label: "安装", primary: true, onClick: function () { pwa.promptInstall(); } }
      ]);
    });
    global.addEventListener("appinstalled", function () {
      pwa.deferred = null;
      hideBanner();
    });
  }

  function wireOnline() {
    const badge = $("offline-badge");
    if (!badge) return;
    let timer = null;
    function refresh() {
      if (global.navigator.onLine) {
        badge.classList.remove("show");
        return;
      }
      badge.classList.add("show");
      global.clearTimeout(timer);
      timer = global.setTimeout(function () { badge.classList.remove("show"); }, 3200);
    }
    global.addEventListener("online", refresh);
    global.addEventListener("offline", refresh);
    refresh();
  }

  wireInstallPrompt();
  wireOnline();
  register();

  global.Gavel = global.Gavel || {};
  global.Gavel.pwa = pwa;
})(window);
