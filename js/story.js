/* gavel-echo · YAML 剧本加载 + 引用完整性校验 */
(function (global) {
  "use strict";

  const STEP_TYPES = [
    "narration", "dialogue", "add_evidence", "add_profile", "set_flag", "choice",
    "investigation", "travel", "topics", "ask_evidence", "gate", "mechanism",
    "update_testimony", "prosecutor", "breakdown", "testimony", "goto", "verdict",
    "end", "fx"
  ];

  const MECHANISM_KINDS = [
    "psyche_lock", "forensics", "evidence3d", "logic", "reconstruction",
    "mental_reorg", "perception", "mood_matrix", "memory", "final_debate",
    "judge_question"
  ];

  const MUSIC_TRACKS = [
    "title", "court_open", "trial_tension", "investigation", "suspense",
    "interrogation", "turnabout", "victory", "sad"
  ];

  class StoryError extends Error {
    constructor(message, path) {
      super((path ? "[" + path + "] " : "") + message);
      this.name = "StoryError";
    }
  }

  function validate(story) {
    const errors = [];
    const err = (msg, path) => errors.push((path ? "[" + path + "] " : "") + msg);

    if (!story || typeof story !== "object") throw new StoryError("剧本为空或不是对象");
    ["meta", "characters", "backgrounds", "evidence", "scenes"].forEach((k) => {
      if (!story[k]) err("缺少顶层字段 " + k);
    });
    if (!story.meta || !story.meta.start) err("meta.start 缺失", "meta");
    if (!Array.isArray(story.scenes) || !story.scenes.length) err("scenes 不能为空");

    const chars = new Set();
    (story.characters || []).forEach((c, i) => {
      if (!c.id) err("角色缺少 id", "characters[" + i + "]");
      if (chars.has(c.id)) err("角色 id 重复：" + c.id, "characters");
      chars.add(c.id);
    });

    const bgs = new Set();
    (story.backgrounds || []).forEach((b, i) => {
      if (!b.id) err("背景缺少 id", "backgrounds[" + i + "]");
      if (bgs.has(b.id)) err("背景 id 重复：" + b.id, "backgrounds");
      bgs.add(b.id);
    });

    const evs = new Set();
    (story.evidence || []).forEach((e, i) => {
      if (!e.id) err("证物缺少 id", "evidence[" + i + "]");
      if (evs.has(e.id)) err("证物 id 重复：" + e.id, "evidence");
      evs.add(e.id);
    });

    const turnabouts = new Map();
    (story.turnabouts || []).forEach((t, i) => {
      if (!t.id) err("反转缺少 id", "turnabouts[" + i + "]");
      if (turnabouts.has(t.id)) err("反转 id 重复：" + t.id, "turnabouts");
      if (!t.type) err("反转缺少 type", "turnabouts." + t.id);
      if (!t.level) err("反转缺少 level", "turnabouts." + t.id);
      if (!Array.isArray(t.hintRefs) || !t.hintRefs.length) err("反转必须登记 hintRefs", "turnabouts." + t.id);
      if (t.scene && !(story.scenes || []).some((s) => s.id === t.scene)) err("反转引用了不存在的场景 " + t.scene, "turnabouts." + t.id);
      turnabouts.set(t.id, t);
    });

    const mechIds = new Set();
    const sceneIds = new Set();
    (story.scenes || []).forEach((s) => {
      if (!s.id) err("场景缺少 id", "scenes");
      if (sceneIds.has(s.id)) err("场景 id 重复：" + s.id, "scenes");
      sceneIds.add(s.id);
    });
    if (story.meta && story.meta.start && !sceneIds.has(story.meta.start)) {
      err("meta.start 指向不存在的场景 " + story.meta.start, "meta.start");
    }

    function checkStep(step, path) {
      if (!step || typeof step !== "object") {
        err("step 必须是对象", path);
        return;
      }
      if (!step.type) {
        err("step 缺少 type", path);
        return;
      }
      if (STEP_TYPES.indexOf(step.type) < 0) {
        err("未知 step 类型 " + step.type, path);
        return;
      }
      switch (step.type) {
        case "dialogue":
          if (!step.speaker) err("dialogue 缺少 speaker", path);
          else if (!chars.has(step.speaker)) err("对话引用了不存在的角色 " + step.speaker, path);
          if (typeof step.text !== "string" || !step.text) err("dialogue 缺少 text", path);
          break;
        case "narration":
          if (typeof step.text !== "string" || !step.text) err("narration 缺少 text", path);
          break;
        case "add_evidence":
          if (!step.evidence) err("add_evidence 缺少 evidence", path);
          else if (!evs.has(step.evidence)) err("add_evidence 引用了不存在的证物 " + step.evidence, path);
          break;
        case "add_profile":
          if (!step.profile) err("add_profile 缺少 profile", path);
          else if (!chars.has(step.profile)) err("add_profile 引用了不存在的角色 " + step.profile, path);
          break;
        case "travel": {
          if (!step.prompt) err("travel 缺少 prompt", path);
          if (!Array.isArray(step.locations) || !step.locations.length) err("travel 缺少 locations", path);
          (step.locations || []).forEach(function (loc, i) {
            const lp = path + ".locations[" + i + "]";
            if (!loc.id) err("地点缺少 id", lp);
            if (!loc.name) err("地点缺少 name", lp);
            if (!loc.scene) err("地点缺少 scene", lp);
            else if (!sceneIds.has(loc.scene)) err("地点引用了不存在的场景 " + loc.scene, lp);
            if (loc.requiresEvidence && !evs.has(loc.requiresEvidence)) err("地点引用了不存在的证物 " + loc.requiresEvidence, lp);
            if (loc.requiresProfile && !chars.has(loc.requiresProfile)) err("地点引用了不存在的人物 " + loc.requiresProfile, lp);
            (loc.steps || []).forEach(function (st, j) { checkStep(st, lp + ".steps[" + j + "]"); });
          });
          break;
        }
        case "topics": {
          if (!step.prompt) err("topics 缺少 prompt", path);
          if (!Array.isArray(step.topics) || !step.topics.length) err("topics 缺少 topics", path);
          if (step.character && !chars.has(step.character)) err("topics 引用了不存在的角色 " + step.character, path);
          (step.topics || []).forEach(function (tp, i) {
            const tpPath = path + ".topics[" + i + "]";
            if (!tp.id) err("话题缺少 id", tpPath);
            if (!tp.name) err("话题缺少 name", tpPath);
            if (tp.requiresEvidence && !evs.has(tp.requiresEvidence)) err("话题引用了不存在的证物 " + tp.requiresEvidence, tpPath);
            if (tp.requiresProfile && !chars.has(tp.requiresProfile)) err("话题引用了不存在的人物 " + tp.requiresProfile, tpPath);
            (tp.steps || []).forEach(function (st, j) { checkStep(st, tpPath + ".steps[" + j + "]"); });
          });
          break;
        }
        case "ask_evidence": {
          if (!step.prompt) err("ask_evidence 缺少 prompt", path);
          if (!Array.isArray(step.answers) || !step.answers.length) err("ask_evidence 缺少 answers", path);
          if (step.character && !chars.has(step.character)) err("ask_evidence 引用了不存在的角色 " + step.character, path);
          (step.answers || []).forEach(function (a, i) {
            const ap = path + ".answers[" + i + "]";
            if (!a.ref) err("答案缺少 ref", ap);
            else if (a.ref.indexOf("profile:") === 0) {
              if (!chars.has(a.ref.slice(8))) err("答案引用了不存在的人物 " + a.ref, ap);
            } else if (a.ref.indexOf("evidence:") === 0) {
              if (!evs.has(a.ref.slice(9))) err("答案引用了不存在的证物 " + a.ref, ap);
            } else err("答案 ref 必须是 evidence:<id> 或 profile:<id>", ap);
            (a.steps || []).forEach(function (st, j) { checkStep(st, ap + ".steps[" + j + "]"); });
          });
          break;
        }
        case "gate": {
          if (!step.fallback) err("gate 缺少 fallback", path);
          else if (!sceneIds.has(step.fallback)) err("gate fallback 指向不存在的场景 " + step.fallback, path);
          (step.requiresEvidence || []).forEach(function (id) { if (!evs.has(id)) err("gate 引用了不存在的证物 " + id, path); });
          (step.requiresProfiles || []).forEach(function (id) { if (!chars.has(id)) err("gate 引用了不存在的人物 " + id, path); });
          break;
        }
        case "update_testimony": {
          (step.add || []).forEach(function (a, i) { if (!a.id || !a.text) err("add 缺少 id/text", path + ".add[" + i + "]"); });
          (step.replace || []).forEach(function (a, i) { if (!a.id || !a.text) err("replace 缺少 id/text", path + ".replace[" + i + "]"); });
          (step.rules || []).forEach(function (r, i) {
            if (!r.statement || !r.evidence || !Array.isArray(r.reply)) err("追加规则缺少 statement/evidence/reply", path + ".rules[" + i + "]");
            (r.reply || []).forEach(function (st, j) { checkStep(st, path + ".rules[" + i + "].reply[" + j + "]"); });
          });
          break;
        }
        case "prosecutor": {
          if (!step.text) err("prosecutor 缺少 text", path);
          if (step.speaker && !chars.has(step.speaker)) err("prosecutor 引用了不存在的角色 " + step.speaker, path);
          if (step.evidence && !evs.has(step.evidence)) err("prosecutor 引用了不存在的证物 " + step.evidence, path);
          if (step.profile && !chars.has(step.profile)) err("prosecutor 引用了不存在的人物 " + step.profile, path);
          break;
        }
        case "breakdown": {
          if (!step.speaker) err("breakdown 缺少 speaker", path);
          else if (!chars.has(step.speaker)) err("breakdown 引用了不存在的角色 " + step.speaker, path);
          if (!step.text) err("breakdown 缺少 text", path);
          break;
        }
        case "mechanism": {
          if (!step.id) err("mechanism 缺少 id", path);
          else if (mechIds.has(step.id)) err("mechanism id 重复：" + step.id, path);
          if (step.id) mechIds.add(step.id);
          if (MECHANISM_KINDS.indexOf(step.kind) < 0) err("mechanism 未知 kind " + step.kind, path);
          if (!step.prompt) err("mechanism 缺少 prompt", path);
          if (!Array.isArray(step.rounds) || !step.rounds.length) err("mechanism 缺少 rounds", path);
          (step.rounds || []).forEach(function (r, i) {
            const rp = path + ".rounds[" + i + "]";
            if (!r.prompt) err("轮次缺少 prompt", rp);
            if (!Array.isArray(r.targets) || !r.targets.length) err("轮次缺少 targets", rp);
            if (!Array.isArray(r.correct) || !r.correct.length) err("轮次缺少 correct", rp);
            const ids = new Set((r.targets || []).map(function (t) { return t.id; }));
            (r.correct || []).forEach(function (cid) {
              if (!ids.has(cid)) err("correct 引用了不存在的 target " + cid, rp);
            });
            (r.success || []).forEach(function (st, j) { checkStep(st, rp + ".success[" + j + "]"); });
          });
          (step.locks || []).forEach(function (lk, i) {
            const lp = path + ".locks[" + i + "]";
            if (!lk.id) err("枷锁缺少 id", lp);
            if (lk.level !== "red" && lk.level !== "black") err("枷锁 level 必须是 red/black", lp);
            if (lk.evidence && !evs.has(lk.evidence)) err("枷锁出示证物不存在 " + lk.evidence, lp);
            (lk.success || []).forEach(function (st, j) { checkStep(st, lp + ".success[" + j + "]"); });
          });
          (step.success || []).forEach(function (st, j) { checkStep(st, path + ".success[" + j + "]"); });
          break;
        }
        case "set_flag":
          if (!step.flag) err("set_flag 缺少 flag", path);
          break;
        case "goto":
          if (!step.scene) err("goto 缺少 scene", path);
          else if (!sceneIds.has(step.scene)) err("goto 指向不存在的场景 " + step.scene, path);
          break;
        case "choice":
          if (!step.prompt) err("choice 缺少 prompt", path);
          if (!Array.isArray(step.options) || !step.options.length) err("choice 缺少 options", path);
          (step.options || []).forEach((o, i) => {
            if (!o.text) err("选项缺少 text", path + ".options[" + i + "]");
            if (o.goto && !sceneIds.has(o.goto)) err("选项 goto 指向不存在的场景 " + o.goto, path + ".options[" + i + "]");
            if (o.requiresEvidence && !evs.has(o.requiresEvidence)) err("选项引用了不存在的证物 " + o.requiresEvidence, path + ".options[" + i + "]");
            (o.steps || []).forEach((st, j) => checkStep(st, path + ".options[" + i + "].steps[" + j + "]"));
          });
          break;
        case "investigation": {
          if (!Array.isArray(step.spots) || !step.spots.length) err("investigation 缺少 spots", path);
          const spotIds = new Set();
          (step.spots || []).forEach((sp, i) => {
            if (!sp.id) err("调查点缺少 id", path + ".spots[" + i + "]");
            if (spotIds.has(sp.id)) err("调查点 id 重复：" + sp.id, path);
            spotIds.add(sp.id);
            (sp.steps || []).forEach((st, j) => checkStep(st, path + ".spots[" + sp.id + "].steps[" + j + "]"));
          });
          (step.required || []).forEach((id) => {
            if (!spotIds.has(id)) err("required 引用了不存在的调查点 " + id, path);
          });
          break;
        }
        case "testimony": {
          if (!step.id) err("证言缺少 id", path);
          if (!step.title) err("证言缺少 title", path);
          const stmtIds = new Set();
          (step.statements || []).forEach((st, i) => {
            if (!st.id) err("证言句缺少 id", path + ".statements[" + i + "]");
            if (stmtIds.has(st.id)) err("证言句 id 重复：" + st.id, path);
            stmtIds.add(st.id);
            if (st.speaker && !chars.has(st.speaker)) err("证言引用了不存在的角色 " + st.speaker, path + ".statements." + st.id);
            (st.press || []).forEach((p, j) => checkStep(p, path + ".statements." + st.id + ".press[" + j + "]"));
          });
          (step.witnesses || []).forEach(function (w, i) {
            if (!w.id) err("证人缺少 id", path + ".witnesses[" + i + "]");
            else if (!chars.has(w.id)) err("证言引用了不存在的证人 " + w.id, path + ".witnesses[" + i + "]");
          });
          (step.statements || []).forEach(function (st, i) {
            if (st.witness && !chars.has(st.witness)) err("证言句引用了不存在的证人 " + st.witness, path + ".statements[" + i + "]");
            (st.reactions || []).forEach(function (rc, j) {
              if (!rc.speaker || !chars.has(rc.speaker)) err("反应引用了不存在的角色 " + rc.speaker, path + ".statements[" + i + "].reactions[" + j + "]");
              if (!rc.text) err("反应缺少 text", path + ".statements[" + i + "].reactions[" + j + "]");
            });
          });
          if (!Array.isArray(step.rules) || !step.rules.length) err("证言缺少 rules", path);
          (step.rules || []).forEach((r, i) => {
            if (!stmtIds.has(r.statement)) err("规则引用了不存在的证言句 " + r.statement, path + ".rules[" + i + "]");
            if (typeof r.evidence === "string" && r.evidence.indexOf("profile:") === 0) {
              if (!chars.has(r.evidence.slice(8))) err("规则引用了不存在的人物档案 " + r.evidence, path + ".rules[" + i + "]");
            } else if (!evs.has(r.evidence)) {
              err("规则引用了不存在的证物 " + r.evidence, path + ".rules[" + i + "]");
            }
            if (r.turnabout && !turnabouts.has(r.turnabout)) err("规则引用了不存在的反转 " + r.turnabout, path + ".rules[" + i + "]");
            (r.reply || []).forEach((st, j) => checkStep(st, path + ".rules[" + i + "].reply[" + j + "]"));
          });
          (step.intro || []).forEach((st, i) => checkStep(st, path + ".intro[" + i + "]"));
          (step.outro || []).forEach((st, i) => checkStep(st, path + ".outro[" + i + "]"));
          break;
        }
        case "verdict":
          if (!step.result || !step.text) err("verdict 缺少 result/text", path);
          break;
        case "end":
          if (!step.title) err("end 缺少 title", path);
          break;
        case "fx":
          if (!step.effect) err("fx 缺少 effect", path);
          break;
      }
      // 通用 fx 字段
      if (step.fx && step.type !== "fx") {
        const allowed = ["objection", "hold_it", "take_that", "shock", "flash", "shake", "gavel"];
        if (allowed.indexOf(step.fx) < 0) err("未知 fx " + step.fx, path);
      }
    }

    (story.scenes || []).forEach((s) => {
      if (!s.steps || !Array.isArray(s.steps)) err("场景缺少 steps", "scenes." + s.id);
      if (s.background && !bgs.has(s.background)) err("场景引用了不存在的背景 " + s.background, "scenes." + s.id);
      if (s.turnabout && !turnabouts.has(s.turnabout)) err("场景引用了不存在的反转 " + s.turnabout, "scenes." + s.id);
      if (s.music && MUSIC_TRACKS.indexOf(s.music) < 0) err("场景引用了未知 BGM 曲目 " + s.music, "scenes." + s.id);
      (s.steps || []).forEach((st, i) => checkStep(st, "scenes." + s.id + ".steps[" + i + "]"));
    });

    if (errors.length) {
      const e = new StoryError("剧本校验失败（" + errors.length + " 项）：\n" + errors.slice(0, 20).join("\n"));
      e.errors = errors;
      throw e;
    }
    return story;
  }

  async function load(url) {
    let res;
    try {
      res = await fetch(url, { cache: "no-store" });
    } catch (e) {
      throw new StoryError("无法读取剧本 " + url + "。请通过 HTTP 访问（如 python3 -m http.server），直接双击 index.html 会被浏览器拦截。");
    }
    if (!res.ok) throw new StoryError("剧本加载失败 HTTP " + res.status + "：" + url);
    const text = await res.text();
    let data;
    try {
      data = global.jsyaml.load(text);
    } catch (e) {
      throw new StoryError("YAML 解析失败：" + e.message);
    }
    return validate(data);
  }

  global.Gavel = global.Gavel || {};
  global.Gavel.Story = { load, validate, StoryError };
})(window);
