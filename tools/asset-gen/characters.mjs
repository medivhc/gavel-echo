/* gavel-echo · Q版立绘生成器（W-06 Round 11）
 * 跨线角色 × 12 种演出表情（含 doubt 质疑 / determined 坚定；Round 11 深化常态/紧张/崩坏三档结构签名与立绘表情姿态微差分精修）。
 * 全部由路径/渐变绘制，无位图、无外部字体依赖。
 */
import { INK, shade, svgOpen, linear, radial } from "./palette.mjs";
import { refineCharacter } from "./refine.mjs";

export const EMOTIONS = [
  { id: "normal", label: "常态" },
  { id: "smile", label: "微笑" },
  { id: "angry", label: "愤怒" },
  { id: "shock", label: "震惊" },
  { id: "sweat", label: "冒汗" },
  { id: "sad", label: "低落" },
  { id: "smug", label: "得意" },
  { id: "think", label: "沉思" },
  { id: "doubt", label: "质疑" },
  { id: "determined", label: "坚定" },
  { id: "tense", label: "紧张", tier: "tension" },
  { id: "breakdown", label: "崩坏", tier: "breakdown" }
];

export const CHARACTERS = [
  {
    id: "lin-che",
    name: "林澈",
    role: "主角律师",
    roleKey: "protagonist",
    line: "B",
    lineName: "社会派",
    age: 36,
    faceRx: 132,
    faceRy: 124,
    eyeR: 25,
    eyeGap: 88,
    desc: "市法援中心公设辩护人。十五年前望潮案的小书记员，习惯把情绪折进西装内袋。",
    skin: "#e6b98f",
    skinShade: "#c48f68",
    hair: "#26252c",
    hairStyle: "short",
    eye: "#4b3a2e",
    outfit: "#2e3b47",
    outfitDark: "#1b242c",
    accent: "#c9a24b",
    shirt: "#ece5d6",
    tie: "#7b2f2b",
    pants: "#222b33",
    build: "suit",
    accessory: "badge",
    stubble: true
  },
  {
    id: "ye-zhen",
    name: "叶蓁",
    role: "助手",
    roleKey: "assistant",
    line: "B",
    lineName: "社会派",
    age: 26,
    faceRx: 126,
    faceRy: 119,
    eyeR: 24,
    eyeGap: 85,
    desc: "“潮声”工作室助手，沈知微的继承者。随身带着导师留下的旧笔记本。",
    skin: "#f0c6a0",
    skinShade: "#d29b78",
    hair: "#4a2e2a",
    hairStyle: "bob",
    eye: "#5d4432",
    outfit: "#356070",
    outfitDark: "#244754",
    accent: "#e0b45c",
    shirt: "#f2eadb",
    tie: null,
    pants: "#2c4e5c",
    build: "skirt",
    accessory: "scarf",
    prop: "notebook",
    female: true
  },
  {
    id: "yan-duo",
    name: "严铎",
    role: "检察官",
    roleKey: "prosecutor",
    line: "A",
    lineName: "本格推理",
    age: 43,
    faceRx: 130,
    faceRy: 126,
    eyeR: 23,
    eyeGap: 88,
    desc: "海雾镇地检检察官。把每一秒都写进时间轴，最讨厌“大概”和“可能”。",
    skin: "#dfb08a",
    skinShade: "#b98562",
    hair: "#2f2b33",
    hairStyle: "spiky",
    eye: "#3f302b",
    outfit: "#3d3450",
    outfitDark: "#2a2338",
    accent: "#b9a6d8",
    shirt: "#eee8df",
    tie: "#4a3d63",
    pants: "#2b2636",
    build: "suit",
    accessory: "glasses",
    rosette: true
  },
  {
    id: "ji-yunkai",
    name: "纪云开",
    role: "检察官",
    roleKey: "prosecutor",
    line: "B",
    lineName: "社会派",
    age: 34,
    faceRx: 129,
    faceRy: 122,
    eyeR: 24,
    eyeGap: 87,
    desc: "市检察院检察官。父亲是当年望潮案的办案刑警，临终只说了一句“那案子不干净”。",
    skin: "#e4b78f",
    skinShade: "#c08b67",
    hair: "#3a3028",
    hairStyle: "short",
    eye: "#4a3527",
    outfit: "#4c3b2b",
    outfitDark: "#34281d",
    accent: "#c8a24c",
    shirt: "#ece3d2",
    tie: "#8a5a2b",
    pants: "#30271f",
    build: "suit",
    accessory: "rosette",
    tired: true
  },
  {
    id: "bai-lu",
    name: "白鹭",
    role: "检察官",
    roleKey: "prosecutor",
    line: "C",
    lineName: "荒诞喜剧",
    age: 30,
    faceRx: 124,
    faceRy: 118,
    eyeR: 24,
    eyeGap: 84,
    desc: "回声市检察官，合理性强迫症患者。秘密运营一个法庭梗图账号，怕鸽子。",
    skin: "#f2cbaa",
    skinShade: "#d7a17f",
    hair: "#33283d",
    hairStyle: "long",
    eye: "#6a4a7a",
    outfit: "#6b4b8a",
    outfitDark: "#4a3163",
    accent: "#e8e1f2",
    shirt: "#f3eef8",
    tie: null,
    pants: "#4d3566",
    build: "skirt",
    accessory: "glasses",
    rosette: true,
    earring: true,
    female: true
  },
  {
    id: "zheng-yanqiu",
    name: "郑砚秋",
    role: "法官",
    roleKey: "judge",
    line: "B",
    lineName: "社会派",
    age: 56,
    faceRx: 130,
    faceRy: 124,
    eyeR: 23,
    eyeGap: 87,
    desc: "市中院刑一庭庭长。保存了十五年的原始卷宗，等一个愿意输的律师。",
    skin: "#e2b795",
    skinShade: "#bd8c6b",
    hair: "#77706c",
    hairStyle: "bun",
    eye: "#3f3a36",
    outfit: "#4a1f2a",
    outfitDark: "#2e1018",
    accent: "#d9b44a",
    shirt: "#efe8da",
    tie: null,
    pants: "#2e1018",
    build: "robe",
    accessory: "glasses",
    prop: "gavel",
    female: true,
    mature: true
  },
  {
    id: "chen-mo",
    name: "陈默",
    role: "证人 · 侦探",
    roleKey: "witness",
    line: "C",
    lineName: "荒诞喜剧",
    age: 38,
    faceRx: 133,
    faceRy: 124,
    eyeR: 24,
    eyeGap: 89,
    desc: "黑色电影式旁白侦探，真实身份是儿童生日魔术师。证据袋里常出现鸽子。",
    skin: "#d9a982",
    skinShade: "#b27e5c",
    hair: "#2f2a26",
    hairStyle: "short",
    eye: "#3e3931",
    outfit: "#35505f",
    outfitDark: "#223945",
    accent: "#c9d6df",
    shirt: "#d9d2c2",
    tie: "#7a3b32",
    pants: "#263a45",
    build: "coat",
    accessory: "cap",
    stubble: true,
    prop: "pigeon"
  },
  {
    id: "he-xiulian",
    name: "何秀莲",
    role: "证人",
    roleKey: "witness",
    line: "B",
    lineName: "社会派",
    age: 53,
    faceRx: 128,
    faceRy: 121,
    eyeR: 24,
    eyeGap: 86,
    desc: "苏木的母亲，清洁工。右手烧伤是十五年前去仓库偷排污样本留下的。",
    skin: "#e0b18c",
    skinShade: "#bb8864",
    hair: "#4a3f39",
    hairStyle: "short",
    eye: "#4b3b2f",
    outfit: "#6d5a49",
    outfitDark: "#4e4035",
    accent: "#d8c3a5",
    shirt: "#e9ddc9",
    tie: null,
    pants: "#5b4b3e",
    build: "apron",
    accessory: "headscarf",
    prop: "bottle",
    female: true,
    mature: true
  }
];

const MOOD_TILT = { normal: 0, smile: -1.5, angry: 2, shock: -4, sweat: 2.5, sad: 4.5, smug: -2.2, think: 1.2, doubt: -1.8, determined: 1.4, tense: 3.2, breakdown: -7 };
const MOOD_BASE = { tense: "angry", breakdown: "shock" };
const MOUTH_FILL = "#7c3b3a";

function hx(ch, key, fallback) {
  return ch[key] || fallback;
}

function defsFor(ch, mood) {
  const p = ch.id + "-" + mood;
  return (
    "<defs>" +
    linear(p + "-skin", [[0, shade(ch.skin, 0.08)], [0.72, ch.skin], [1, ch.skinShade]]) +
    linear(p + "-outfit", [[0, shade(ch.outfit, 0.16)], [0.55, ch.outfit], [1, ch.outfitDark]]) +
    linear(p + "-hair", [[0, shade(ch.hair, 0.18)], [0.5, ch.hair], [1, shade(ch.hair, -0.28)]]) +
    radial(p + "-faceGlow", [[0, "#ffffff", 0.16], [1, "#ffffff", 0]], "44%", "34%", "62%") +
    linear(p + "-floor", [[0, "#000000", 0.34], [1, "#000000", 0]]) +
    "</defs>"
  );
}

function hairFor(ch, mood) {
  const g = "url(#" + ch.id + "-" + mood + "-hair)";
  const stroke = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
  const style = ch.hairStyle;
  const cap =
    '<path d="M104 224Q100 78 240 78Q380 78 376 224Q342 154 240 150Q138 154 104 224Z" fill="' + g + '" ' + stroke + "/>";
  if (style === "bald") {
    return {
      back: "",
      front:
        '<path d="M112 238q-4 58 12 78l14-8q-14-30-6-72zM368 238q4 58-12 78l-14-8q14-30 6-72z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M168 128q30-22 72-24" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width="9" stroke-linecap="round"/>'
    };
  }
  if (style === "short") {
    return {
      back: "",
      front:
        cap +
        '<path d="M106 226q-4-108 134-126 138 18 134 126-20-42-56-58-28 24-70 4-34 24-72 2-38 16-70 52z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M106 226q14-42 34-52l12 44q-16 22-30 42zM374 226q-14-42-34-52l-12 44q16 22 30 42z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M156 142q36-30 84-32" fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="10" stroke-linecap="round"/>'
    };
  }
  if (style === "spiky") {
    return {
      back: "",
      front:
        cap +
        '<path d="M104 220 88 148l52 24L128 98l50 44L202 78l38 58 38-58 24 64 50-44-12 74 52-24-16 72q-26-34-62-46-18 26-58 6-30 30-74 4-26 22-48 46z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M128 176q30-40 70-50" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="9" stroke-linecap="round"/>'
    };
  }
  if (style === "bob") {
    return {
      back:
        '<path d="M108 216q-8 128 26 170 34 26 106 26 72 0 106-26 34-42 26-170z" fill="' + g + '" ' + stroke + "/>",
      front:
        cap +
        '<path d="M108 228q-4-108 132-126 136 18 132 126-22-44-58-58-26 24-68 6-30 26-70 4-38 18-68 48z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M116 240q-6 52 8 82l22-8q-14-32-8-86zM364 240q6 52-8 82l-22-8q14-32 8-86z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M160 144q34-28 80-30" fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="9" stroke-linecap="round"/>'
    };
  }
  if (style === "long") {
    return {
      back:
        '<path d="M106 208q-26 128 2 246 18 30 46 28 18-6 10-26-20-96-4-244z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M374 208q26 128-2 246-18 30-46 28-18-6-10-26 20-96 4-244z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M112 218q0-114 128-124 128 10 128 124v152q-22-28-30-166-42 26-98 26-56 0-98-26-8 138-30 166z" fill="' + g + '" ' + stroke + "/>",
      front:
        cap +
        '<path d="M108 226q-2-108 132-126 134 18 132 126-24-42-58-56-34 30-74 8-34 24-76 4-32 18-56 44z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M126 206q10 76-2 132l-26-6q12-62 6-116zM354 206q-10 76 2 132l26-6q-12-62-6-116z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M164 142q32-28 78-30" fill="none" stroke="#ffffff" stroke-opacity=".17" stroke-width="9" stroke-linecap="round"/>'
    };
  }
  if (style === "bun") {
    return {
      back:
        '<circle cx="352" cy="108" r="42" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M338 74l40 32M352 68l24 42" stroke="' + ch.accent + '" stroke-width="5" stroke-linecap="round"/>',
      front:
        cap +
        '<path d="M106 228q-4-110 134-128 138 18 134 128-22-44-58-58-28 24-70 4-34 24-72 2-38 16-68 52z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M112 232q-6 44 10 66l18-10q-12-26-8-60zM368 232q6 44-10 66l-18-10q12-26 8-60z" fill="' + g + '" ' + stroke + "/>" +
        '<path d="M158 142q34-28 82-30" fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="9" stroke-linecap="round"/>'
    };
  }
  return { back: "", front: "" };
}

function eye(cx, cy, r, mood, color) {
  if (mood === "tense") mood = "angry";
  else if (mood === "breakdown") mood = "shock";
  const lash = "#2a2020";
  const white = "#fbf7ef";
  const iris = color;
  if (mood === "smile") {
    return (
      '<path d="M' + (cx - r) + " " + (cy + 3) + "q" + r + " " + -r * 0.92 + " " + r * 2 + ' 0" fill="none" stroke="' + lash + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r - 2) + " " + cy + "l-7-5M" + (cx + r + 2) + " " + cy + 'l7-5" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "angry") {
    return (
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 0.96 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx + 1) + '" cy="' + (cy + 2) + '" r="' + r * 0.55 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx + 1) + '" cy="' + (cy + 2) + '" r="' + r * 0.3 + '" fill="#171216"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.55) + "L" + (cx + r) + " " + (cy - r * 0.2) + '" stroke="' + lash + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r + 3) + " " + (cy - r * 0.5) + "l-8-6" + "M" + (cx + r - 1) + " " + (cy - r * 0.25) + 'l8-6" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "shock") {
    return (
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r * 1.04 + '" ry="' + r * 1.16 + '" fill="' + white + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * 0.38 + '" fill="' + iris + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * 0.18 + '" fill="#151116"/>' +
      '<circle cx="' + (cx + 3) + '" cy="' + (cy - 4) + '" r="3" fill="#fff"/>' +
      '<path d="M' + (cx - r * 0.94) + " " + (cy - r * 0.9) + "q" + r + " -8 " + r * 1.9 + ' 2" fill="none" stroke="' + lash + '" stroke-width="5" stroke-linecap="round"/>'
    );
  }
  if (mood === "sweat") {
    return (
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 0.9 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx - 2) + '" cy="' + (cy + 2) + '" r="' + r * 0.55 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx - 2) + '" cy="' + (cy + 2) + '" r="' + r * 0.3 + '" fill="#171216"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.28) + "q" + r + " -10 " + r * 2 + ' 0" fill="none" stroke="' + lash + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r - 2) + " " + (cy - r * 0.3) + "l-7-4M" + (cx + r + 2) + " " + (cy - r * 0.3) + 'l7-4" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "sad") {
    return (
      '<ellipse cx="' + cx + '" cy="' + (cy + 2) + '" rx="' + r + '" ry="' + r * 0.92 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx - 1) + '" cy="' + (cy + 5) + '" r="' + r * 0.55 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx - 1) + '" cy="' + (cy + 5) + '" r="' + r * 0.3 + '" fill="#171216"/>' +
      '<circle cx="' + (cx + 4) + '" cy="' + (cy + 1) + '" r="3.2" fill="#fff"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.42) + "q" + r + " 10 " + r * 2 + ' 3" fill="none" stroke="' + lash + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r + 2) + " " + (cy - r * 0.38) + "l-7-5M" + (cx + r - 2) + " " + (cy - r * 0.36) + 'l7-5" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "smug") {
    return (
      '<ellipse cx="' + cx + '" cy="' + (cy + 2) + '" rx="' + r + '" ry="' + r * 0.82 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx + 2) + '" cy="' + (cy + 3) + '" r="' + r * 0.52 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx + 2) + '" cy="' + (cy + 3) + '" r="' + r * 0.27 + '" fill="#171216"/>' +
      '<circle cx="' + (cx + 6) + '" cy="' + (cy - 2) + '" r="3.4" fill="#fff"/>' +
      '<path d="M' + (cx - r - 1) + " " + (cy - r * 0.18) + "q" + r + " -8 " + r * 2 + ' 2" fill="none" stroke="' + lash + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r + 2) + " " + (cy - r * 0.12) + "l-8-3M" + (cx + r - 2) + " " + (cy - r * 0.08) + 'l8-4" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "think") {
    return (
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 0.9 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx + 5) + '" cy="' + (cy - 3) + '" r="' + r * 0.5 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx + 5) + '" cy="' + (cy - 3) + '" r="' + r * 0.25 + '" fill="#171216"/>' +
      '<circle cx="' + (cx + 9) + '" cy="' + (cy - 7) + '" r="3" fill="#fff"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.42) + "q" + r + " -10 " + r * 2 + ' 1" fill="none" stroke="' + lash + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.36) + "l-7-5M" + (cx + r) + " " + (cy - r * 0.4) + 'l7-5" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "doubt") {
    return (
      '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="' + r + '" ry="' + r * 0.72 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx + 5) + '" cy="' + (cy + 2) + '" r="' + r * 0.48 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx + 5) + '" cy="' + (cy + 2) + '" r="' + r * 0.24 + '" fill="#171216"/>' +
      '<circle cx="' + (cx + 9) + '" cy="' + (cy - 2) + '" r="3" fill="#fff"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.24) + "q" + r + " -7 " + r * 2 + ' -1" fill="none" stroke="' + lash + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r + 1) + " " + (cy - r * 0.18) + "l-8-2M" + (cx + r - 1) + " " + (cy - r * 0.24) + 'l8-7" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "determined") {
    return (
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 1.02 + '" fill="' + white + '"/>' +
      '<circle cx="' + (cx + 1) + '" cy="' + (cy + 1) + '" r="' + r * 0.6 + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx + 1) + '" cy="' + (cy + 1) + '" r="' + r * 0.3 + '" fill="#171216"/>' +
      '<circle cx="' + (cx + 5) + '" cy="' + (cy - 5) + '" r="4" fill="#fff"/>' +
      '<circle cx="' + (cx - 6) + '" cy="' + (cy + 7) + '" r="2" fill="#fff" opacity=".82"/>' +
      '<path d="M' + (cx - r) + " " + (cy - r * 0.56) + "L" + (cx + r) + " " + (cy - r * 0.42) + '" fill="none" stroke="' + lash + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r + 2) + " " + (cy - r * 0.5) + "l-9-5M" + (cx + r - 2) + " " + (cy - r * 0.4) + 'l9-6" fill="none" stroke="' + lash + '" stroke-width="4.4" stroke-linecap="round"/>'
    );
  }
  return (
    '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 1.04 + '" fill="' + white + '"/>' +
    '<circle cx="' + cx + '" cy="' + (cy + 1) + '" r="' + r * 0.58 + '" fill="' + iris + '"/>' +
    '<circle cx="' + cx + '" cy="' + (cy + 1) + '" r="' + r * 0.3 + '" fill="#171216"/>' +
    '<circle cx="' + (cx + 4) + '" cy="' + (cy - 5) + '" r="3.6" fill="#fff"/>' +
    '<circle cx="' + (cx - 5) + '" cy="' + (cy + 6) + '" r="1.8" fill="#fff" opacity=".8"/>' +
    '<path d="M' + (cx - r) + " " + (cy - r * 0.55) + "q" + r + " -13 " + r * 2 + ' 0" fill="none" stroke="' + lash + '" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M' + (cx - r - 1) + " " + (cy - r * 0.42) + "l-7-4M" + (cx + r + 1) + " " + (cy - r * 0.42) + 'l7-4" fill="none" stroke="' + lash + '" stroke-width="4" stroke-linecap="round"/>'
  );
}

function brows(mood, color) {
  if (mood === "tense") mood = "angry";
  else if (mood === "breakdown") mood = "shock";
  const s = 'stroke="' + color + '" stroke-width="9" stroke-linecap="round" fill="none"';
  if (mood === "angry") {
    return '<path d="M158 176l56 18M322 176l-56 18" ' + s + "/>";
  }
  if (mood === "shock") {
    return '<path d="M158 164q26-18 52-4M270 160q26-14 52 4" ' + s + "/>";
  }
  if (mood === "sad") {
    return '<path d="M158 178q26 4 52 14M270 192q26-10 52-14" ' + s + "/>";
  }
  if (mood === "sweat") {
    return '<path d="M158 172q26-12 52-2M270 168q26-14 52 2" ' + s + "/>";
  }
  if (mood === "smile") {
    return '<path d="M158 176q26-14 52-4M270 172q26-10 52 4" ' + s + "/>";
  }
  if (mood === "smug") {
    return '<path d="M158 170q26-18 52-8M270 166q26 2 52 10" ' + s + "/>";
  }
  if (mood === "think") {
    return '<path d="M158 180q26-8 52-12M270 166q26 4 52 12" ' + s + "/>";
  }
  if (mood === "doubt") {
    return '<path d="M158 166q26-2 52-14M270 172q26 2 52 8" ' + s + "/>";
  }
  if (mood === "determined") {
    return '<path d="M158 172q26-12 52-12M270 160q26 0 52 12" ' + s + "/>";
  }
  return '<path d="M158 176q26-8 52-4M270 172q26-4 52 4" ' + s + "/>";
}

function mouth(mood) {
  if (mood === "tense") mood = "angry";
  else if (mood === "breakdown") mood = "shock";
  if (mood === "smile") {
    return (
      '<path d="M214 286q26 34 52 0q-26 12-52 0z" fill="' + MOUTH_FILL + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M220 288q20 7 40 0" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>'
    );
  }
  if (mood === "angry") {
    return (
      '<path d="M212 284l56 0-8 30-40 0z" fill="' + MOUTH_FILL + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M220 286l8 8 8-8 8 8 8-8 8 8" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>'
    );
  }
  if (mood === "shock") {
    return '<ellipse cx="240" cy="300" rx="17" ry="23" fill="' + MOUTH_FILL + '" stroke="' + INK + '" stroke-width="4"/><ellipse cx="240" cy="308" rx="10" ry="8" fill="#5b2525"/>';
  }
  if (mood === "sweat") {
    return '<path d="M216 296q8-10 16 0 8 10 16 0 8-10 16 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
  }
  if (mood === "sad") {
    return '<path d="M218 306q22-18 44 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
  }
  if (mood === "smug") {
    return (
      '<path d="M216 292q24 18 50-8q-26 4-50 8z" fill="' + MOUTH_FILL + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M258 292l12-10" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
    );
  }
  if (mood === "think") {
    return (
      '<path d="M226 298q14-5 28 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M252 298q6 0 9-4" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "doubt") {
    return (
      '<path d="M218 300q18-10 38-2" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M256 298q8-2 12-8" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
    );
  }
  if (mood === "determined") {
    return (
      '<path d="M220 300q20-8 40 0" fill="none" stroke="' + INK + '" stroke-width="5.4" stroke-linecap="round"/>' +
      '<path d="M226 308q14 6 28 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
    );
  }
  return '<path d="M224 294q16 10 32 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
}

function faceExtras(ch, mood) {
  mood = MOOD_BASE[mood] || mood;
  let out = "";
  if (mood === "smile") {
    out +=
      '<ellipse cx="160" cy="276" rx="20" ry="9" fill="#e08a7a" opacity=".34"/>' +
      '<ellipse cx="320" cy="276" rx="20" ry="9" fill="#e08a7a" opacity=".34"/>' +
      '<path d="M378 156l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + ch.accent + '" opacity=".9"/>';
  }
  if (mood === "sweat") {
    out +=
      '<path d="M380 202q16 26 0 38-16-12 0-38z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="3"/>' +
      '<path d="M128 232q12 20 0 30-12-10 0-30z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.5" opacity=".8"/>' +
      '<path d="M150 164l-14-14M330 160l14-14" stroke="#6d7f8a" stroke-width="5" stroke-linecap="round" opacity=".55"/>';
  }
  if (mood === "shock") {
    out +=
      '<path d="M380 196q18 26 2 42-14-16-2-42z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="3"/>' +
      '<path d="M104 168l-24-18M96 206l-30-4M376 164l24-20M386 204l30-6" stroke="#6d7f8a" stroke-width="6" stroke-linecap="round" opacity=".5"/>';
  }
  if (mood === "angry") {
    out +=
      '<path d="M354 150q14 0 14 14 10-2 10 10 16 0 16 16" fill="none" stroke="#b03a3a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M116 300q-12 20 6 30M124 306q-8 16 4 24" fill="none" stroke="#c7b49a" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
  }
  if (mood === "sad") {
    out +=
      '<path d="M188 262q6 14 0 22-6-8 0-22z" fill="#9fd6e8" opacity=".9"/>' +
      '<path d="M150 158l-16-10M330 158l16-10" stroke="#6d7f8a" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
  }
  if (mood === "tense") {
    out +=
      '<path d="M372 198q18 28 2 46-16-18-2-46z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="3"/>' +
      '<path d="M124 236q12 20 0 32-12-12 0-32z" fill="#9fd6e8" opacity=".8"/>' +
      '<path d="M204 292h72" stroke="#5b2525" stroke-width="4" stroke-linecap="round" opacity=".65"/>' +
      '<path d="M150 166l-18-14M330 162l18-14" stroke="#6d7f8a" stroke-width="5" stroke-linecap="round" opacity=".55"/>';
  }
  if (mood === "breakdown") {
    out +=
      '<path d="M182 258q8 22 2 38-10-16-2-38zM302 256q8 24 2 40-10-16-2-40z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="3"/>' +
      '<path d="M150 158l-26-20M338 154l26-22M120 206l-30-6M366 202l30-8" stroke="#6d7f8a" stroke-width="6" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M184 302q22 8 44 0M260 302q22 8 44 0" stroke="#7c3b3a" stroke-width="3" fill="none" opacity=".5"/>';
  }
  if (mood === "smug") {
    out +=
      '<path d="M368 138l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + ch.accent + '" opacity=".92"/>' +
      '<path d="M112 186l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffe3a0" opacity=".72"/>' +
      '<path d="M154 268q14 10 28 0M298 264q14 10 28 0" fill="none" stroke="#e08a7a" stroke-width="4" stroke-linecap="round" opacity=".35"/>' +
      '<path d="M350 180q14-4 24 2" fill="none" stroke="' + shade(ch.hair, 0.1) + '" stroke-width="4" stroke-linecap="round" opacity=".65"/>';
  }
  if (mood === "think") {
    out +=
      '<path d="M360 150q10 0 14 10 0 10-10 14" fill="none" stroke="' + ch.accent + '" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
      '<circle cx="390" cy="142" r="5" fill="#cfe4f2" opacity=".8"/><circle cx="402" cy="130" r="3.4" fill="#cfe4f2" opacity=".65"/><circle cx="410" cy="121" r="2.4" fill="#cfe4f2" opacity=".5"/>' +
      '<path d="M154 256q18 8 34 2M292 258q18 6 34-2" fill="none" stroke="#6b7a86" stroke-width="3.4" stroke-linecap="round" opacity=".38"/>' +
      '<path d="M360 230q10 12 2 22" fill="none" stroke="' + ch.skinShade + '" stroke-width="4" stroke-linecap="round" opacity=".45"/>';
  }
  if (mood === "doubt") {
    out +=
      '<path d="M376 142q10-8 20 0t-8 14q-4 4 0 8" fill="none" stroke="' + ch.accent + '" stroke-width="4.4" stroke-linecap="round"/>' +
      '<circle cx="386" cy="170" r="3.2" fill="' + ch.accent + '" opacity=".85"/>' +
      '<path d="M150 160l-18-10M334 160l18-10" stroke="#6d7f8a" stroke-width="4" stroke-linecap="round" opacity=".48"/>' +
      '<path d="M154 258q18 6 34 0M292 260q18 4 34-2" fill="none" stroke="#6b7a86" stroke-width="3.2" stroke-linecap="round" opacity=".42"/>';
  }
  if (mood === "determined") {
    out +=
      '<path d="M366 142l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="' + ch.accent + '" opacity=".92"/>' +
      '<path d="M112 180l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffe3a0" opacity=".74"/>' +
      '<path d="M152 264q14 8 28 0M298 262q14 8 28 0" fill="none" stroke="#e08a7a" stroke-width="3.6" stroke-linecap="round" opacity=".35"/>' +
      '<path d="M188 150q52-18 104 0" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".4"/>';
  }
  return out;
}

function face(ch, mood) {
  const p = ch.id + "-" + mood;
  const tilt = MOOD_TILT[mood] || 0;
  const rx = ch.faceRx || 132;
  const ry = ch.faceRy || 124;
  const er = ch.eyeR || 25;
  const gap = ch.eyeGap || 88;
  const eyeY = 228;
  const earX = rx - 22;
  const clip = p + "-faceClip";
  const age = ch.mature
    ? '<path d="M188 276q-8 14 2 20M292 276q8 14-2 20" fill="none" stroke="' + ch.skinShade + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M166 198q10-6 20-2M294 196q10-4 20 2" fill="none" stroke="' + shade(ch.hair, 0.2) + '" stroke-width="3" stroke-linecap="round" opacity=".45"/>'
    : "";
  const lashes = ch.female
    ? '<path d="M' + (240 - gap - er - 2) + " 219l-11-8M" + (240 + gap + er + 2) + ' 219l11-8" stroke="#2a2020" stroke-width="5" stroke-linecap="round"/>'
    : "";
  return (
    '<g transform="rotate(' + tilt + ' 240 342)">' +
    '<defs><clipPath id="' + clip + '"><ellipse cx="240" cy="216" rx="' + rx + '" ry="' + ry + '"/></clipPath></defs>' +
    '<rect x="218" y="318" width="44" height="42" rx="14" fill="' + ch.skinShade + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<ellipse cx="240" cy="216" rx="' + rx + '" ry="' + ry + '" fill="url(#' + p + '-skin)" stroke="' + INK + '" stroke-width="6"/>' +
    '<g clip-path="url(#' + clip + ')">' +
    '<ellipse cx="240" cy="' + (216 + ry - 6) + '" rx="' + (rx - 8) + '" ry="' + (ry * 0.42) + '" fill="' + ch.skinShade + '" opacity=".2"/>' +
    '<ellipse cx="240" cy="' + (216 - ry * 0.34) + '" rx="' + (rx - 22) + '" ry="' + (ry * 0.28) + '" fill="#ffffff" opacity=".09"/>' +
    "</g>" +
    '<ellipse cx="' + (240 - earX) + '" cy="236" rx="17" ry="27" fill="' + ch.skinShade + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<ellipse cx="' + (240 + earX) + '" cy="236" rx="17" ry="27" fill="' + ch.skinShade + '" stroke="' + INK + '" stroke-width="5"/>' +
    brows(mood, shade(ch.hair, -0.1)) +
    eye(240 - gap, eyeY, er, mood, ch.eye) +
    eye(240 + gap, eyeY, er, mood, ch.eye) +
    lashes +
    '<path d="M238 260q7 7-2 12" fill="none" stroke="' + ch.skinShade + '" stroke-width="4" stroke-linecap="round"/>' +
    mouth(mood) +
    age +
    faceExtras(ch, mood) +
    (ch.tired ? '<path d="M170 250q20 8 42 2M268 252q22 6 42-2" fill="none" stroke="#6b5a48" stroke-width="4" stroke-linecap="round" opacity=".45"/>' : "") +
    "</g>"
  );
}
function glasses(ch, mood) {
  return (
    '<g fill="#ffffff" fill-opacity=".07" stroke="' + shade(ch.accent, -0.12) + '" stroke-width="5">' +
    '<rect x="160" y="204" width="76" height="60" rx="21"/>' +
    '<rect x="244" y="204" width="76" height="60" rx="21"/>' +
    '<path d="M236 230h8M160 228l-32-10M320 228l28-10" fill="none"/>' +
    '<path d="M168 214l20 12" stroke="#ffffff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>' +
    "</g>"
  );
}

function accessory(ch, mood) {
  let out = "";
  if (ch.accessory === "glasses") out += glasses(ch, mood);
  if (ch.accessory === "cap") {
    out +=
      '<path d="M112 196q14-92 128-96 112 4 126 96l-10 10-234 0z" fill="' + ch.outfit + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M112 196q-22 8-34 22 58 16 118 4l-4-22z" fill="' + ch.outfitDark + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M252 96q6 46 0 96" stroke="' + ch.outfitDark + '" stroke-width="4" opacity=".7"/>' +
      '<circle cx="240" cy="112" r="9" fill="' + ch.accent + '"/>';
  }
  if (ch.accessory === "headscarf") {
    out +=
      '<path d="M104 220q-2-120 136-132 138 12 136 132-18 26-34 28-8-78-30-96-40 42-128 10-32 22-46 86-18-2-34-28z" fill="' + ch.accent + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M338 214q34 14 30 52-2 22-24 24 4-34-20-60z" fill="' + shade(ch.accent, -0.12) + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M130 180q34 22 92 20" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="8" stroke-linecap="round"/>';
  }
  if (ch.accessory === "scarf") {
    out +=
      '<path d="M190 330q50 24 100 0 6 24-8 40-42 22-84 0-14-16-8-40z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M276 354q22 16 14 52l-18 4q4-30-12-44z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M204 344q36 16 72 0" fill="none" stroke="' + shade(ch.shirt, -0.15) + '" stroke-width="4" opacity=".8"/>';
  }
  if (ch.accessory === "badge" || ch.rosette) {
    const bx = 196, by = 414;
    out +=
      '<g transform="translate(' + bx + " " + by + ')">' +
      '<circle cx="0" cy="0" r="17" fill="' + (ch.rosette ? "#a63a3a" : ch.accent) + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M-9-2h18M0-9v14M-6 7l6 8 6-8" fill="none" stroke="' + (ch.rosette ? "#f4e6c8" : "#2a2418") + '" stroke-width="3" stroke-linecap="round"/>' +
      "</g>";
  }
  if (ch.accessory === "ribbon") {
    out +=
      '<g transform="translate(348 118) rotate(16)">' +
      '<path d="M0 0q-34-22-44 2 12 22 44 8zM0 0q34-22 44 2-12 22-44 8z" fill="' + ch.accent + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="0" cy="5" r="11" fill="' + shade(ch.accent, -0.1) + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M-28 2q22 2 26 10" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>' +
      "</g>";
  }
  if (ch.accessory === "beard") {
    out +=
      '<path d="M174 300q10 74 66 86 56-12 66-86-18 30-42 36-24 16-48 0-24-6-42-36z" fill="' + shade(ch.hair, 0.18) + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M202 330q20 16 38 16 18 0 38-16M216 352q12 12 24 12 12 0 24-12" fill="none" stroke="' + shade(ch.hair, -0.2) + '" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
  }
  if (ch.earring) {
    out += '<circle cx="374" cy="260" r="7" fill="none" stroke="' + ch.accent + '" stroke-width="4"/><path d="M374 267v12" stroke="' + ch.accent + '" stroke-width="3"/>';
  }
  return out;
}

function legs(ch) {
  if (ch.build === "robe") {
    return (
      '<path d="M196 574l38 0-6 24-44 0zM246 574l38 0 6 24-44 0z" fill="#1f1a1c" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M190 598h48q10 0 10 10h-58q-8-2 0-10zM250 598h48q8 8 0 10h-58q0-10 10-10z" fill="#141114" stroke="' + INK + '" stroke-width="4"/>'
    );
  }
  const pants = ch.pants || ch.outfitDark;
  return (
    '<rect x="202" y="500" width="34" height="88" rx="15" fill="' + pants + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="244" y="500" width="34" height="88" rx="15" fill="' + pants + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="M200 584q-16 12 4 20h44q10-2 4-12l-6-10z" fill="#1d1c21" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M248 584q-8 12 4 20h44q18-6 4-20z" fill="#1d1c21" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>'
  );
}

function torso(ch, mood) {
  const p = ch.id + "-" + mood;
  const g = "url(#" + p + "-outfit)";
  let out = "";
  if (ch.build === "robe") {
    out +=
      '<path d="M166 352q74-30 148 0l38 240q-112 28-224 0z" fill="' + g + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M240 368v230M178 374q-14 128-18 206M302 374q14 128 18 206" fill="none" stroke="' + ch.outfitDark + '" stroke-width="4" opacity=".65"/>' +
      '<path d="M214 348l26 44 26-44 18 10-44 86-44-86z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M232 396l8 16 8-16" fill="none" stroke="' + shade(ch.shirt, -0.2) + '" stroke-width="4"/>' +
      '<path d="M166 352q26 8 44 22M314 352q-26 8-44 22" fill="none" stroke="' + ch.accent + '" stroke-width="5" opacity=".65"/>';
  } else if (ch.build === "coat") {
    out +=
      '<path d="M168 352q72-28 144 0l30 226q-102 26-204 0z" fill="' + g + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M214 354l26 52 26-52 20 12-46 96-46-96z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M240 398l-10 22 10 54 10-54z" fill="' + ch.tie + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M170 470q70 22 140 0" fill="none" stroke="' + ch.outfitDark + '" stroke-width="14"/>' +
      '<rect x="226" y="462" width="28" height="24" rx="4" fill="' + ch.accent + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M204 380l-12 124M276 380l12 124" stroke="' + ch.outfitDark + '" stroke-width="4" opacity=".7"/>' +
      '<circle cx="292" cy="420" r="4" fill="' + ch.accent + '"/><circle cx="292" cy="448" r="4" fill="' + ch.accent + '"/>';
  } else if (ch.build === "apron") {
    out +=
      '<path d="M176 352q64-26 128 0l22 210q-86 22-172 0z" fill="' + g + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M206 354l34 50 34-50 14 10-48 80-48-80z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M196 408q44 18 88 0l14 154q-58 16-116 0z" fill="' + ch.accent + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M206 410q-2-42 8-58M274 410q2-42-8-58" fill="none" stroke="' + ch.accent + '" stroke-width="10"/>' +
      '<rect x="222" y="470" width="38" height="34" rx="5" fill="' + shade(ch.accent, -0.15) + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M228 480h26M228 490h18" stroke="' + shade(ch.accent, -0.35) + '" stroke-width="3" stroke-linecap="round"/>';
  } else {
    out +=
      '<path d="M170 352q70-28 140 0l20 158q-90 26-180 0z" fill="' + g + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M214 354l26 52 26-52 20 12-46 86-46-86z" fill="' + ch.shirt + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      (ch.tie
        ? '<path d="M240 394l-11 18 11 62 11-62z" fill="' + ch.tie + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
        : '<path d="M232 398q8 10 16 0" fill="none" stroke="' + shade(ch.shirt, -0.2) + '" stroke-width="4"/>') +
      '<path d="M198 358l-18 18 22 98 14-4-10-100zM282 358l18 18-22 98-14-4 10-100z" fill="' + ch.outfitDark + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="288" cy="444" r="4" fill="' + ch.accent + '"/><circle cx="288" cy="474" r="4" fill="' + ch.accent + '"/>' +
      (ch.build === "skirt"
        ? '<path d="M190 500q50 16 100 0l16 66q-66 18-132 0z" fill="' + ch.outfitDark + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>'
        : "");
  }
  return out;
}

function armPath(points, width, color, hand, ch, mood, side) {
  const [a, b, c] = points;
  const d = "M" + a[0] + " " + a[1] + "Q" + b[0] + " " + b[1] + " " + c[0] + " " + c[1];
  let out =
    '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (width + 10) + '" stroke-linecap="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + shade(color, 0.18) + '" stroke-width="' + Math.max(3, width * 0.16) + '" stroke-linecap="round" opacity=".45"/>';
  if (hand) {
    const r = mood === "angry" ? 19 : 18;
    out +=
      '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" fill="' + ch.skin + '" stroke="' + INK + '" stroke-width="5"/>';
    if (mood === "angry") {
      out += '<path d="M' + (c[0] - 9) + " " + (c[1] - 3) + "h18M" + (c[0] - 9) + " " + (c[1] + 5) + 'h18" stroke="' + ch.skinShade + '" stroke-width="3" stroke-linecap="round"/>';
    }
    if (mood === "shock") {
      out += '<path d="M' + (c[0] - 8) + " " + (c[1] - 16) + "v-14M" + c[0] + " " + (c[1] - 18) + "v-16M" + (c[0] + 8) + " " + (c[1] - 16) + 'v-14" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    }
    if (mood === "smile" && side === "r") {
      out += '<path d="M' + (c[0] + 26) + " " + (c[1] - 20) + "q10 10 0 20M" + (c[0] + 34) + " " + (c[1] - 28) + 'q16 16 0 36" fill="none" stroke="' + ch.accent + '" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
    }
  }
  return out;
}

function arms(ch, mood) {
  const drawMood = MOOD_BASE[mood] || mood;
  const sleeve = ch.build === "robe" ? ch.outfit : ch.outfit;
  const width = ch.build === "robe" ? 34 : 27;
  const poses = {
    normal: { l: [[170, 382], [144, 456], [140, 486]], r: [[310, 382], [336, 456], [340, 486]] },
    smile: { l: [[170, 382], [142, 452], [132, 480]], r: [[310, 382], [350, 354], [366, 326]] },
    angry: { l: [[170, 382], [154, 432], [192, 468]], r: [[310, 382], [326, 432], [288, 468]] },
    shock: { l: [[170, 382], [128, 340], [114, 308]], r: [[310, 382], [352, 340], [366, 308]] },
    sweat: { l: [[170, 382], [144, 456], [150, 486]], r: [[310, 382], [346, 342], [326, 302]] },
    sad: { l: [[170, 382], [150, 470], [154, 500]], r: [[310, 382], [330, 470], [326, 500]] },
    smug: { l: [[170, 382], [136, 430], [190, 444]], r: [[310, 382], [342, 420], [292, 436]] },
    think: { l: [[170, 382], [148, 456], [152, 488]], r: [[310, 382], [338, 326], [286, 292]] },
    doubt: { l: [[170, 382], [138, 436], [154, 464]], r: [[310, 382], [340, 388], [346, 344]] },
    determined: { l: [[170, 382], [148, 438], [186, 460]], r: [[310, 382], [332, 438], [294, 460]] },
    tense: { l: [[170, 382], [158, 438], [188, 476]], r: [[310, 382], [322, 438], [292, 476]] },
    breakdown: { l: [[170, 382], [128, 352], [112, 320]], r: [[310, 382], [352, 352], [368, 320]] }
  };
  const p = poses[drawMood] || poses.normal;
  return armPath(p.l, width, sleeve, true, ch, drawMood, "l") + armPath(p.r, width, sleeve, true, ch, drawMood, "r");
}

function propFor(ch, mood) {
  let out = "";
  if (ch.prop === "notebook") {
    out +=
      '<g transform="rotate(-8 126 480)">' +
      '<rect x="86" y="448" width="82" height="68" rx="7" fill="#e9e0cc" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="86" y="448" width="14" height="68" rx="4" fill="' + ch.accent + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M112 466h40M112 480h34M112 494h42" stroke="#9a8f7a" stroke-width="3" stroke-linecap="round"/>' +
      "</g>";
  }
  if (ch.prop === "gavel") {
    out +=
      '<g transform="rotate(18 344 492)">' +
      '<rect x="330" y="440" width="16" height="92" rx="7" fill="#6b4425" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="306" y="424" width="64" height="34" rx="10" fill="#8a5a2f" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M316 432h44" stroke="#c99b5e" stroke-width="4" stroke-linecap="round"/>' +
      "</g>";
  }
  if (ch.prop === "pigeon") {
    out +=
      '<g transform="translate(128 336)">' +
      '<ellipse cx="0" cy="0" rx="30" ry="22" fill="#c9d1d6" stroke="' + INK + '" stroke-width="4" transform="rotate(-18)"/>' +
      '<circle cx="22" cy="-14" r="13" fill="#d7dde1" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M33-12l12 4-12 4z" fill="#e0a34a" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="25" cy="-17" r="2.5" fill="#1b1b20"/>' +
      '<path d="M-22 4q-18 2-26 14 16 2 30-2z" fill="#aeb9c0" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M-8 18v12M6 18v12" stroke="#e0a34a" stroke-width="3" stroke-linecap="round"/>' +
      "</g>";
  }
  if (ch.prop === "bottle") {
    out +=
      '<g transform="rotate(6 226 504)">' +
      '<rect x="210" y="480" width="30" height="48" rx="8" fill="#cfe3e6" fill-opacity=".8" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="216" y="470" width="18" height="14" rx="4" fill="#8f6b3f" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M212 506q14-8 26 0v16q-14 8-26 0z" fill="#7a8f6a" opacity=".7"/>' +
      "</g>";
  }
  return out;
}

export function renderCharacter(ch, mood = "normal") {
  const p = ch.id + "-" + mood;
  const hair = hairFor(ch, mood);
  const label = EMOTIONS.find((e) => e.id === mood)?.label || "常态";
  const title = ch.name + " · " + ch.role + " · " + label;
  const desc = ch.desc + " Q版立绘，演出表情：" + label + "。";
  const svg =
    svgOpen("0 0 480 640", title, desc, 'class="portrait" data-char="' + ch.id + '" data-mood="' + mood + '"') +
    defsFor(ch, mood) +
    '<ellipse cx="240" cy="612" rx="150" ry="22" fill="url(#' + p + '-floor)"/>' +
    hair.back +
    legs(ch) +
    torso(ch, mood) +
    arms(ch, mood) +
    face(ch, mood) +
    hair.front +
    (ch.build === "robe"
      ? '<path d="M188 574h104q10 0 12 14H176q2-14 12-14z" fill="' + ch.outfitDark + '" opacity=".55"/>'
      : "") +
    accessory(ch, mood) +
    propFor(ch, mood) +
    "</svg>\n";
  return refineCharacter(svg, ch, mood);
}

export function characterManifest() {
  return CHARACTERS.map((ch) => ({
    id: ch.id,
    name: ch.name,
    role: ch.role,
    roleKey: ch.roleKey,
    line: ch.line,
    lineName: ch.lineName,
    age: ch.age,
    desc: ch.desc,
    palette: {
      skin: ch.skin,
      hair: ch.hair,
      outfit: ch.outfit,
      accent: ch.accent
    },
    emotions: EMOTIONS.map((e) => ({
      id: e.id,
      label: e.label,
      file: "portraits/" + ch.id + "/" + ch.id + "-" + e.id + ".svg"
    }))
  }));
}

export function renderAllCharacters() {
  const files = [];
  for (const ch of CHARACTERS) {
    for (const e of EMOTIONS) {
      files.push({
        path: "portraits/" + ch.id + "/" + ch.id + "-" + e.id + ".svg",
        content: renderCharacter(ch, e.id)
      });
    }
  }
  return files;
}
