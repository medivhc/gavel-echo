/* gavel-echo · 存档（localStorage）
 * 槽位：
 *   auto    自动存档（每个步骤）
 *   manual  快速存档（兼容旧版，等价于「快速」槽）
 *   slot1-3 手动存档槽
 * 旧接口（saveAuto/saveManual/loadAuto/loadManual/latest/hasAny/clear/settings）
 * 保持兼容；W-01b 新增 slots()/saveSlot()/loadSlot()/remove()/snapshotInfo()。
 */
(function (global) {
  "use strict";
  const PREFIX = "gavel-echo:v1:";
  const AUTO = PREFIX + "auto";
  const MANUAL = PREFIX + "manual";
  const SETTINGS = PREFIX + "settings";
  const SLOT_IDS = ["auto", "manual", "slot1", "slot2", "slot3"];

  function keyOf(id) {
    if (id === "auto") return AUTO;
    if (id === "manual" || id === "quick") return MANUAL;
    return PREFIX + id;
  }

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

  function remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  const Save = {
    IDs: SLOT_IDS.slice(),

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
    saveSlot(id, snap) {
      if (id === "auto") return this.saveAuto(snap);
      if (id === "manual" || id === "quick") return this.saveManual(snap);
      if (SLOT_IDS.indexOf(id) < 0) return false;
      snap.timestamp = Date.now();
      return write(keyOf(id), snap);
    },
    loadSlot(id) {
      if (id === "auto") return this.loadAuto();
      if (id === "manual" || id === "quick") return this.loadManual();
      return read(keyOf(id));
    },
    remove(id) {
      remove(keyOf(id));
    },
    slots() {
      return SLOT_IDS.map(function (id) {
        return { id: id, save: Save.loadSlot(id) };
      });
    },
    latest() {
      let best = null;
      SLOT_IDS.forEach(function (id) {
        const s = read(keyOf(id));
        if (s && (!best || (s.timestamp || 0) > (best.timestamp || 0))) best = s;
      });
      return best;
    },
    latestId() {
      let id = null;
      let stamp = -1;
      SLOT_IDS.forEach(function (sid) {
        const s = read(keyOf(sid));
        if (s && (s.timestamp || 0) > stamp) { stamp = s.timestamp || 0; id = sid; }
      });
      return id;
    },
    hasAny() {
      return !!this.latest();
    },
    clear() {
      SLOT_IDS.forEach(function (id) { remove(keyOf(id)); });
    },
    /* 供存档界面显示：不依赖 Game 实例的纯数据摘要 */
    snapshotInfo(save) {
      if (!save) return null;
      return {
        sceneId: save.sceneId,
        stepIndex: save.stepIndex || 0,
        health: typeof save.health === "number" ? save.health : null,
        evidence: (save.evidence || []).length,
        profiles: (save.profiles || []).length,
        turnabouts: Object.keys(save.discovered || {}).length,
        timestamp: save.timestamp || 0,
        storyId: save.storyId,
        cross: save.cross || null
      };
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
