/* gavel-echo · 存档（localStorage，双槽：auto / manual） */
(function (global) {
  "use strict";
  const PREFIX = "gavel-echo:v1:";
  const AUTO = PREFIX + "auto";
  const MANUAL = PREFIX + "manual";
  const SETTINGS = PREFIX + "settings";

  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  const Save = {
    saveAuto(snap) {
      snap.timestamp = Date.now();
      return write(AUTO, snap);
    },
    saveManual(snap) {
      snap.timestamp = Date.now();
      return write(MANUAL, snap);
    },
    loadAuto() {
      return read(AUTO);
    },
    loadManual() {
      return read(MANUAL);
    },
    latest() {
      const a = read(AUTO);
      const m = read(MANUAL);
      if (!a && !m) return null;
      if (!a) return m;
      if (!m) return a;
      return (m.timestamp || 0) >= (a.timestamp || 0) ? m : a;
    },
    hasAny() {
      return !!this.latest();
    },
    clear() {
      try {
        localStorage.removeItem(AUTO);
        localStorage.removeItem(MANUAL);
      } catch (e) {
        /* ignore */
      }
    },
    settings() {
      return read(SETTINGS) || {};
    },
    saveSettings(s) {
      return write(SETTINGS, s);
    }
  };

  global.Gavel = global.Gavel || {};
  global.Gavel.Save = Save;
})(window);
