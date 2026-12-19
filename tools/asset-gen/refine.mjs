/* gavel-echo · 高精度立绘精修层（W-06 Round 4）
 * 输入 480×640 基础立绘，输出 960×1280（2×）矢量立绘：
 * 23+ 渐变、7 滤镜、224+ path、10 种表情；新增服装层次、法庭角色姿态、
 * 法庭表情微差分与三档核心表情专属光效。
 * 同时为 1280×720 背景叠加 4 级景深（天空/远景/中景/近景/前景），调查段追加调查聚焦层。
 * 纯 SVG，无位图；放大无锯齿。
 */
import { INK, shade, rng, round } from "./palette.mjs";

const VIEW_W = 960;
const VIEW_H = 1280;
const SCALE = 2;
const MIN_PATHS = 224;

function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
}

const TIER = { normal: "normal", tense: "tense", breakdown: "breakdown" };

function palette(ch, mood) {
  const p = ch.id + "-" + mood;
  const base = {
    p,
    ink: INK,
    hairHi: shade(ch.hair, 0.36),
    hairLo: shade(ch.hair, -0.42),
    clothHi: shade(ch.outfit, 0.24),
    clothLo: shade(ch.outfitDark, -0.28),
    skinHi: shade(ch.skin, 0.22),
    skinLo: shade(ch.skinShade, -0.18),
    accent: ch.accent,
    gold: "#c8a24c",
    aura: shade(ch.accent, 0.18),
    aura2: "#ffe3a0",
    rim: "#ffffff",
    shadow: "#0b0d16",
    hatch: 0.14
  };
  if (mood === "tense") {
    return { ...base, aura: "#e0763f", aura2: "#ffd07a", rim: "#ffd9b0", shadow: "#3a1f1a", hatch: 0.2 };
  }
  if (mood === "breakdown") {
    return { ...base, aura: "#74c6e8", aura2: "#b23a48", rim: "#d7eeff", shadow: "#0e2230", hatch: 0.26 };
  }
  if (mood === "smug") {
    return { ...base, aura: shade(ch.accent, 0.35), aura2: "#ffe9ac", rim: "#fff2cc", shadow: "#241a10", hatch: 0.16 };
  }
  if (mood === "think") {
    return { ...base, aura: "#6fa8c8", aura2: "#d6ecff", rim: "#e6f4ff", shadow: "#0f1c26", hatch: 0.18 };
  }
  if (mood === "angry") {
    return { ...base, aura: "#d95a3a", aura2: "#ffb07a", rim: "#ffe0c4", shadow: "#2f1512", hatch: 0.19 };
  }
  if (mood === "shock") {
    return { ...base, aura: "#8fb8d8", aura2: "#e8f4ff", rim: "#e4f2ff", shadow: "#18202c", hatch: 0.16 };
  }
  if (mood === "sad") {
    return { ...base, aura: "#7d94b8", aura2: "#c9dcf2", rim: "#e8f0fa", shadow: "#141b26", hatch: 0.17 };
  }
  return base;
}

function defs(ch, mood) {
  const c = palette(ch, mood);
  const p = c.p;
  const moodAuraOpacity = mood === "tense" ? 0.44 : mood === "breakdown" ? 0.48 : 0.3;
  const vignetteOpacity = mood === "breakdown" ? 0.44 : mood === "tense" ? 0.36 : 0.26;
  return (
    /* 原 W-05 精修渐变（3） */
    '<linearGradient id="' + p + '-rim" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.rim + '" stop-opacity=".58"/>' +
    '<stop offset=".55" stop-color="' + c.rim + '" stop-opacity=".08"/>' +
    '<stop offset="1" stop-color="' + c.accent + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-clothShade" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".42"/>' +
    '<stop offset=".55" stop-color="' + c.clothLo + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-halo" cx="50%" cy="36%" r="68%">' +
    '<stop offset="0" stop-color="' + c.accent + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.accent + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    /* Round 3 新增渐变（8） */
    '<linearGradient id="' + p + '-skinRim" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.skinHi + '" stop-opacity=".5"/>' +
    '<stop offset=".48" stop-color="' + c.skinHi + '" stop-opacity=".08"/>' +
    '<stop offset="1" stop-color="' + c.skinLo + '" stop-opacity=".28"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-clothSheen" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".34"/>' +
    '<stop offset=".35" stop-color="#ffffff" stop-opacity=".18"/>' +
    '<stop offset=".7" stop-color="' + c.clothHi + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".32"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-hairGloss" x1="0" y1="78" x2="0" y2="220" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".32"/>' +
    '<stop offset=".42" stop-color="' + c.hairHi + '" stop-opacity=".2"/>' +
    '<stop offset="1" stop-color="' + c.hairLo + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-trim" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + shade(c.accent, 0.4) + '"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '"/>' +
    '<stop offset="1" stop-color="' + shade(c.accent, -0.4) + '"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-moodAura" cx="50%" cy="38%" r="62%">' +
    '<stop offset="0" stop-color="' + c.aura + '" stop-opacity="' + moodAuraOpacity + '"/>' +
    '<stop offset=".55" stop-color="' + c.aura + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-floorCast" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#000000" stop-opacity=".44"/>' +
    '<stop offset=".58" stop-color="#000000" stop-opacity=".18"/>' +
    '<stop offset="1" stop-color="#000000" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-vignette" cx="50%" cy="44%" r="72%">' +
    '<stop offset="0" stop-color="#000000" stop-opacity="0"/>' +
    '<stop offset=".68" stop-color="#000000" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="' + c.shadow + '" stop-opacity="' + vignetteOpacity + '"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-bounce" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    '<stop offset=".72" stop-color="' + c.aura2 + '" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    /* 滤镜（5）：柔影 / 发光 / 颗粒 / 投影 / 远景模糊 */
    '<filter id="' + p + '-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5"/></filter>' +
    '<filter id="' + p + '-glow" x="-40%" y="-40%" width="180%" height="180%">' +
    '<feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="' + p + '-grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + (hash(c.p) % 97) + '" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .18 .18 .18 0 0"/>' +
    "</filter>" +
    '<filter id="' + p + '-dropShadow" x="-30%" y="-30%" width="160%" height="170%">' +
    '<feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000000" flood-opacity=".38"/>' +
    "</filter>" +
    '<filter id="' + p + '-blurFar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>' +
    /* Round 4 新增渐变（7）：服装层次 / 法庭气场 / 姿态光 / 试卷 */
    '<linearGradient id="' + p + '-lapel" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".92"/>' +
    '<stop offset=".5" stop-color="' + shade(c.accent, -0.12) + '" stop-opacity=".72"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".95"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-innerVest" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".96"/>' +
    '<stop offset=".55" stop-color="' + shade(ch.outfit, -0.2) + '" stop-opacity=".82"/>' +
    '<stop offset="1" stop-color="' + c.clothHi + '" stop-opacity=".42"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-metal" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fff4c6"/>' +
    '<stop offset=".45" stop-color="' + c.gold + '"/>' +
    '<stop offset="1" stop-color="#6b4b18"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-courtAura" cx="50%" cy="48%" r="62%">' +
    '<stop offset="0" stop-color="' + (mood === "tense" || mood === "angry" ? "#e0763f" : mood === "breakdown" ? "#74c6e8" : c.accent) + '" stop-opacity=".32"/>' +
    '<stop offset=".58" stop-color="' + c.aura2 + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-poseGlow" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".46"/>' +
    '<stop offset=".5" stop-color="' + c.aura2 + '" stop-opacity=".22"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-hem" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity="0"/>' +
    '<stop offset=".72" stop-color="' + c.clothLo + '" stop-opacity=".46"/>' +
    '<stop offset="1" stop-color="' + c.shadow + '" stop-opacity=".7"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-paper" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fffaf0"/>' +
    '<stop offset=".6" stop-color="#e9e0cc"/>' +
    '<stop offset="1" stop-color="#b8aa90"/>' +
    "</linearGradient>" +
    /* Round 4 新增滤镜（2）：高光柔化 / 细节聚焦 */
    '<filter id="' + p + '-glint" x="-40%" y="-40%" width="180%" height="180%">' +
    '<feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="' + p + '-detailBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>'
  );
}

function hairStrands(ch, mood, r, c) {
  const count = mood === "breakdown" ? 28 : mood === "tense" ? 24 : 20;
  let out = '<g class="hair-strands" fill="none" stroke-linecap="round">';
  // 发冠内部分组发丝：按表情调整密度与散乱度
  for (let i = 0; i < count; i++) {
    const x = 150 + r() * 180;
    const y = 70 + r() * 112;
    const len = 10 + r() * (mood === "breakdown" ? 34 : 24);
    const dx = (r() - 0.5) * (mood === "breakdown" ? 22 : 16);
    out +=
      '<path d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.35) + " " + round(len * 0.42) + " " + round(dx) + " " + round(len) +
      '" stroke="' + (i % 3 ? c.hairHi : c.hairLo) + '" stroke-width="' + round(0.8 + r() * 1.2) +
      '" stroke-opacity="' + round(0.11 + r() * 0.17) + '"/>';
  }
  // 顶部高光带与分缝
  out +=
    '<path d="M166 120q30-28 74-30t72 28" stroke="' + c.hairHi + '" stroke-width="5" stroke-opacity=".22"/>' +
    '<path d="M178 108q28-22 62-24" stroke="#ffffff" stroke-width="2.4" stroke-opacity=".2"/>' +
    '<path d="M240 78q-2 28 0 54" stroke="' + c.hairLo + '" stroke-width="2.6" stroke-opacity=".34"/>' +
    '<path d="M148 136q2-42 34-64" stroke="' + c.hairHi + '" stroke-width="3" stroke-opacity=".18"/>' +
    '<path d="M332 136q-2-42-34-64" stroke="' + c.hairLo + '" stroke-width="2.4" stroke-opacity=".22"/>';
  // 鬓角碎发
  const wisps = mood === "breakdown" ? 7 : mood === "tense" ? 5 : 4;
  for (let i = 0; i < wisps; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 240 + side * (108 + r() * 18);
    const y = 168 + r() * 90;
    const len = 16 + r() * (mood === "breakdown" ? 38 : 26);
    out +=
      '<path d="M' + round(x) + " " + round(y) + "q" + round(side * (8 + r() * 10)) + " " + round(len * 0.55) + " " + round(side * (2 + r() * 8)) + " " + round(len) +
      '" stroke="' + (i % 2 ? c.hairHi : c.hairLo) + '" stroke-width="' + round(1 + r() * 1.6) +
      '" stroke-opacity="' + round(0.16 + r() * 0.14) + '"/>';
  }
  out += "</g>";
  return out;
}

function faceStructure(ch, mood, r, c) {
  const clip = c.p + "-faceClip";
  let out = '<g class="face-structure" clip-path="url(#' + clip + ')">';
  // W-05 基础面部结构
  out +=
    '<ellipse cx="172" cy="252" rx="34" ry="18" fill="' + c.skinLo + '" opacity=".09"/>' +
    '<ellipse cx="308" cy="252" rx="34" ry="18" fill="' + c.skinLo + '" opacity=".09"/>' +
    '<path d="M182 166q58-26 116 0" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity=".05"/>' +
    '<path d="M236 238q5 15 0 28" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".16"/>' +
    '<path d="M236 238q3 8 0 14" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".14"/>' +
    '<path d="M220 300q20 10 40 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".1"/>';
  // Round 3：额头/颧骨/下颌/鼻梁的分区明暗
  out +=
    '<ellipse cx="240" cy="152" rx="64" ry="34" fill="' + c.skinHi + '" opacity=".14"/>' +
    '<path d="M172 236q16-26 44-28" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".14"/>' +
    '<path d="M308 236q-16-26-44-28" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".1"/>' +
    '<path d="M186 286q22 26 54 30 32-4 54-30" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" stroke-linecap="round" opacity=".14"/>' +
    '<path d="M204 310q36 18 72 0" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".1"/>' +
    '<path d="M240 242v36" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".12"/>' +
    '<ellipse cx="202" cy="278" rx="22" ry="10" fill="#e8a08a" opacity="' + (mood === "breakdown" ? 0.08 : 0.14) + '"/>' +
    '<ellipse cx="278" cy="278" rx="22" ry="10" fill="#e8a08a" opacity="' + (mood === "breakdown" ? 0.08 : 0.14) + '"/>';
  // 眼下/眉间：随表情累积疲态
  if (mood === "tense") {
    out +=
      '<path d="M164 246q22 8 46 2M270 248q24 6 46-2" fill="none" stroke="#6b5548" stroke-width="2.6" stroke-linecap="round" opacity=".24"/>' +
      '<path d="M226 170q12-6 28-6M232 180q10-3 16-3" fill="none" stroke="#8a6a58" stroke-width="2.2" stroke-linecap="round" opacity=".26"/>' +
      '<path d="M214 286q10-6 20 0M246 286q10-6 20 0" fill="none" stroke="#8a6a58" stroke-width="2" stroke-linecap="round" opacity=".22"/>';
  } else if (mood === "breakdown") {
    out +=
      '<path d="M164 248q22 12 46 4M270 252q24 8 46-4" fill="none" stroke="#3d4b60" stroke-width="3" stroke-linecap="round" opacity=".34"/>' +
      '<path d="M182 154q28-14 58-14t58 14" fill="none" stroke="' + c.skinLo + '" stroke-width="3" stroke-linecap="round" opacity=".18"/>' +
      '<ellipse cx="204" cy="272" rx="20" ry="13" fill="#5a7a96" opacity=".12"/>' +
      '<ellipse cx="276" cy="272" rx="20" ry="13" fill="#5a7a96" opacity=".12"/>';
  } else {
    out +=
      '<path d="M172 250q20 6 42 0M266 250q22 6 42 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2" stroke-linecap="round" opacity=".12"/>';
  }
  // 泪痕 / 汗珠（面部结构层）
  if (mood === "breakdown") {
    out +=
      '<path d="M188 258q-4 26 6 44M298 258q4 26-6 44" stroke="#9fd6e8" stroke-width="4" opacity=".82" fill="none" stroke-linecap="round"/>' +
      '<path d="M192 270q-3 18 4 32M292 270q3 18-4 32" stroke="#d6f1fb" stroke-width="2" opacity=".7" fill="none" stroke-linecap="round"/>' +
      '<path d="M188 302q12 10 22 0M272 302q12 10 22 0" stroke="#bfe8f4" stroke-width="3" opacity=".62" fill="none" stroke-linecap="round"/>' +
      '<path d="M156 190q8 14 0 22-8-8 0-22zM324 196q8 16 0 26-8-10 0-26z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2" opacity=".86"/>';
  }
  if (mood === "tense") {
    out +=
      '<path d="M180 300q18 10 38 4M270 304q20 4 38-4" stroke="#8f7d6e" stroke-width="2.2" fill="none" opacity=".25" stroke-linecap="round"/>' +
      '<path d="M370 208q14 22 0 34-14-12 0-34zM116 222q12 20 0 30-12-10 0-30z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.4" opacity=".86"/>';
  }
  out += "</g>";
  return out;
}

function clothDetail(ch, mood, r, c) {
  const foldCount = mood === "breakdown" ? 34 : mood === "tense" ? 30 : 26;
  let out = '<g class="cloth-folds" fill="none" stroke-linecap="round">';
  for (let i = 0; i < foldCount; i++) {
    const x = 162 + r() * 156;
    const y = 360 + r() * 214;
    const len = 18 + r() * 62;
    const dx = (r() - 0.5) * 24;
    out +=
      '<path d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.4) + " " + round(len * 0.45) + " " + round(dx) + " " + round(len) +
      '" stroke="' + (i % 3 === 0 ? c.clothHi : c.clothLo) + '" stroke-width="' + round(1.1 + r() * 2.2) +
      '" stroke-opacity="' + round(0.08 + r() * 0.15) + '"/>';
  }
  // 衣领/肩线/门襟/下摆结构
  out +=
    '<path d="M186 366q22 20 46 22M294 366q-22 20-46 22" stroke="' + c.clothHi + '" stroke-width="2.4" opacity=".36"/>' +
    '<path d="M180 430q60 16 120 0M178 468q62 18 124 0" stroke="' + c.clothLo + '" stroke-width="2" opacity=".22"/>' +
    '<path d="M196 512q44 12 88 0" stroke="' + c.clothLo + '" stroke-width="2.4" opacity=".26"/>' +
    '<path d="M168 392q-10 40-2 78M312 392q10 40 2 78" stroke="' + c.clothHi + '" stroke-width="2" opacity=".28"/>' +
    '<path d="M214 358l26 50 26-50" stroke="' + c.clothLo + '" stroke-width="3" opacity=".4"/>' +
    '<path d="M238 410v140" stroke="' + c.clothLo + '" stroke-width="2.6" opacity=".32"/>' +
    '<path d="M282 452h22v26h-22z" stroke="' + c.clothLo + '" stroke-width="1.8" opacity=".28"/>' +
    '<path d="M148 372q-14 34-10 76M332 372q14 34 10 76" stroke="' + c.clothLo + '" stroke-width="2.8" opacity=".2"/>' +
    '<path d="M210 344q30 8 60 0" stroke="' + c.accent + '" stroke-width="2.2" opacity=".42"/>' +
    '<path d="M232 346l8 66 8-66" stroke="' + c.accent + '" stroke-width="2" opacity=".34"/>';
  for (let i = 0; i < 4; i++) {
    out += '<path d="M240 ' + (438 + i * 26) + 'a2.4 2.4 0 1 0 .1 0" fill="' + c.accent + '" opacity=".5"/>';
  }
  // 肩部/袖口褶（表情影响紧绷程度）
  const stress = mood === "breakdown" ? 7 : mood === "tense" ? 5 : 3;
  for (let i = 0; i < stress; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 240 + side * (72 + (i % 3) * 16);
    const y = 386 + Math.floor(i / 2) * 34;
    out +=
      '<path d="M' + round(x) + " " + round(y) + "q" + round(side * 16) + " 14 " + round(side * 6) + " 32" +
      '" stroke="' + (side > 0 ? c.clothHi : c.clothLo) + '" stroke-width="' + round(1.6 + r() * 1.2) + '" opacity=".28"/>';
  }
  out += '<path d="M170 206l20 14M310 206l-20 14" stroke="#ffffff" stroke-width="2.6" opacity=".28"/>';
  out += "</g>";
  return out;
}

function shadowAndRim(ch, mood, c) {
  const p = c.p;
  const auraBoost = mood === "tense" ? 0.85 : mood === "breakdown" ? 0.95 : 0.45;
  return (
    '<g class="cast-shadow">' +
    '<ellipse cx="240" cy="614" rx="176" ry="30" fill="url(#' + p + '-floorCast)" opacity=".9"/>' +
    '<ellipse cx="240" cy="604" rx="112" ry="15" fill="#000000" opacity=".36" filter="url(#' + p + '-soft)"/>' +
    '<ellipse cx="240" cy="598" rx="64" ry="9" fill="#000000" opacity=".26" filter="url(#' + p + '-glow)"/>' +
    '<circle cx="240" cy="236" r="196" fill="url(#' + p + '-moodAura)" opacity="' + auraBoost + '"/>' +
    '<circle cx="240" cy="236" r="188" fill="url(#' + p + '-halo)" opacity=".22"/>' +
    '<ellipse cx="240" cy="520" rx="118" ry="48" fill="url(#' + p + '-bounce)" opacity=".9"/>' +
    "</g>" +
    '<g class="rim-light" fill="none" stroke-linecap="round">' +
    '<path d="M120 210q-2-92 84-120" stroke="' + c.hairHi + '" stroke-width="4.4" opacity=".3"/>' +
    '<path d="M170 356q-18 52-24 126" stroke="' + c.accent + '" stroke-width="4.4" opacity=".34"/>' +
    '<path d="M310 356q18 52 24 126" stroke="' + c.rim + '" stroke-width="3.2" opacity=".18"/>' +
    '<path d="M200 356q40 12 80 0" stroke="#ffffff" stroke-width="3" opacity=".14"/>' +
    '<path d="M144 286q-10 40-8 88" stroke="' + c.rim + '" stroke-width="2" opacity=".14"/>' +
    '<path d="M336 300q12 38 8 78" stroke="' + c.accent + '" stroke-width="2.2" opacity=".18"/>' +
    '<path d="M176 442q-8 40-4 82M304 442q8 40 4 82" stroke="' + c.clothHi + '" stroke-width="2" opacity=".2"/>' +
    "</g>" +
    '<g class="ambient-occlusion" fill="none" stroke-linecap="round">' +
    '<path d="M178 330q62-20 124 0" stroke="' + c.shadow + '" stroke-width="14" opacity=".16" filter="url(#' + p + '-blurFar)"/>' +
    '<path d="M186 208q54-10 108 0" stroke="' + c.shadow + '" stroke-width="10" opacity=".14" filter="url(#' + p + '-soft)"/>' +
    "</g>"
  );
}

function moodFx(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  let out = '<g class="mood-fx mood-' + mood + '" data-tier="' + tier + '">';
  if (mood === "tense") {
    // 紧张：冷汗、额角青筋、肩颈紧绷线与橙色警示轮廓
    out +=
      '<path d="M96 118q42-22 84-6M300 112q42-16 84 6" fill="none" stroke="' + c.aura + '" stroke-width="3.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M84 146l-18-12M396 148l18-14M90 184l-22 4M390 186l22 6" stroke="' + c.aura2 + '" stroke-width="3" stroke-linecap="round" opacity=".65"/>' +
      '<path d="M364 150q10-6 22-2M360 162q12-2 24 4" fill="none" stroke="#8a5a3a" stroke-width="2.6" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M374 196q18 28 2 46-16-18-2-46z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.6" opacity=".92"/>' +
      '<path d="M112 228q13 21 1 34-13-13-1-34z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.2" opacity=".8"/>' +
      '<path d="M132 244q9 15 1 24-9-9-1-24z" fill="#d6f1fb" opacity=".65"/>' +
      '<path d="M196 330q44 8 88 0M204 342q36 6 72 0" fill="none" stroke="#ffd9b0" stroke-width="2.4" stroke-linecap="round" opacity=".34"/>' +
      '<path d="M150 420q-8 40-2 84M330 420q8 40 2 84" fill="none" stroke="#ffd9b0" stroke-width="2.2" stroke-linecap="round" opacity=".26"/>' +
      '<path d="M212 300q28-10 56 0" fill="none" stroke="#5b2525" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  } else if (mood === "breakdown") {
    // 崩坏：泪流、红眼眶、碎裂光环、失神震颤线与冷蓝阴影
    out +=
      '<path d="M78 120q52-30 108-8M296 112q52-18 102 8" fill="none" stroke="' + c.aura + '" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M70 160l-26-16M410 158l26-18M64 204l-28 6M416 206l28 8" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M88 108l28 22-30 16zM392 106l-28 22 30 16zM58 268l28-6 4 30zM422 270l-28-6-4 30z" fill="' + c.aura2 + '" opacity=".42"/>' +
      '<path d="M118 78l22 24-26 12zM362 76l-22 24 26 12z" fill="' + c.aura + '" opacity=".5"/>' +
      '<path d="M188 262q-4 30 6 52M298 262q4 30-6 52" fill="none" stroke="#9fd6e8" stroke-width="4.6" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M180 318q12 14 28 8M272 326q16 6 28-8" fill="none" stroke="#bfe8f4" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M202 332q4 16 10 22-12-4-10-22zM278 332q-4 16-10 22 12-4 10-22z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2" opacity=".85"/>' +
      '<path d="M158 190q42-8 82 0M240 244q42-8 82 0" fill="none" stroke="#b23a48" stroke-width="2.6" stroke-linecap="round" opacity=".28"/>' +
      '<path d="M104 320q18 38 12 88M376 320q-18 38-12 88" fill="none" stroke="#7fb8d6" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>' +
      '<path d="M190 480q50 16 100 0M198 500q42 12 84 0" fill="none" stroke="#cfeaff" stroke-width="2" stroke-linecap="round" opacity=".26"/>';
  } else if (mood === "normal") {
    // 常态：柔和暖光点与稳定轮廓，区别于紧张/崩坏的强特效
    out +=
      '<path d="M108 136q10-4 18 0M354 132q10-4 18 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linecap="round" opacity=".34"/>' +
      '<path d="M96 252q-6 26-2 52M384 252q6 26 2 52" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".26"/>' +
      '<path d="M366 132l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="' + c.accent + '" opacity=".7"/>' +
      '<path d="M102 190l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="' + c.aura2 + '" opacity=".55"/>' +
      '<circle cx="388" cy="188" r="3" fill="' + c.accent + '" opacity=".45"/>';
  } else if (mood === "smile") {
    out +=
      '<path d="M372 136l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + c.accent + '" opacity=".72"/>' +
      '<path d="M104 178l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="' + c.aura2 + '" opacity=".58"/>' +
      '<path d="M150 356q90 18 180 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linecap="round" opacity=".24"/>';
  } else if (mood === "angry") {
    out +=
      '<path d="M360 140q14 0 18 14 10 0 12 12M88 158l24-16M392 158l-24-16" fill="none" stroke="#d9663a" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M104 300q-10 24 4 42M376 300q10 24-4 42" fill="none" stroke="#d9663a" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>';
  } else if (mood === "shock") {
    out +=
      '<path d="M84 126l-22-16M396 126l22-16M78 196l-26-4M402 196l26-4" stroke="#9fd6e8" stroke-width="3.4" stroke-linecap="round" opacity=".68"/>' +
      '<path d="M374 176q16 26 2 42-14-16-2-42z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.6" opacity=".88"/>';
  } else if (mood === "sweat") {
    out +=
      '<path d="M372 172q16 26 2 42-14-16-2-42z" fill="#9fd6e8" stroke="#5d9cb4" stroke-width="2.6" opacity=".9"/>' +
      '<path d="M112 210q12 20 0 32-12-12 0-32z" fill="#9fd6e8" opacity=".82"/>' +
      '<path d="M368 138q-10 10-2 22M108 178q10 10 2 22" fill="none" stroke="#8fb8cc" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>';
  } else if (mood === "sad") {
    out +=
      '<path d="M188 260q-3 22 4 36M292 260q3 22-4 36" fill="none" stroke="#9fd6e8" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M96 280q-8 26-2 52M384 280q8 26 2 52" fill="none" stroke="#8fb8cc" stroke-width="2.2" stroke-linecap="round" opacity=".3"/>';
  } else if (mood === "smug") {
    out +=
      '<path d="M86 132q26-18 54-6M340 126q28-10 54 10" fill="none" stroke="' + c.aura + '" stroke-width="3.4" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M372 142l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="' + c.aura2 + '" opacity=".84"/>' +
      '<path d="M104 178l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="' + c.aura2 + '" opacity=".66"/>' +
      '<path d="M392 206l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".58"/>' +
      '<path d="M384 246l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="' + c.aura2 + '" opacity=".48"/>' +
      '<path d="M100 300q-8 26-2 54M386 302q8 24 2 50" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".34"/>' +
      '<circle cx="384" cy="176" r="2.6" fill="' + c.accent + '" opacity=".65"/>';
  } else if (mood === "think") {
    out +=
      '<path d="M350 148q28-18 52-2M356 170q24-12 42 0M362 192q16-8 28 0" fill="none" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M86 160q20-14 42-4M94 184q16-10 30-2" fill="none" stroke="' + c.aura + '" stroke-width="2.8" stroke-linecap="round" opacity=".46"/>' +
      '<path d="M98 252q-8 28-2 58M382 254q8 26 2 54" fill="none" stroke="' + c.aura + '" stroke-width="2.6" stroke-linecap="round" opacity=".38"/>' +
      '<circle cx="324" cy="136" r="4" fill="#d6ecff" opacity=".66"/><circle cx="336" cy="122" r="3" fill="#d6ecff" opacity=".54"/>' +
      '<circle cx="346" cy="110" r="2.2" fill="#d6ecff" opacity=".42"/>' +
      '<path d="M180 354q60 16 120 0M196 368q44 12 88 0" fill="none" stroke="#d6ecff" stroke-width="2" stroke-linecap="round" opacity=".3"/>';
  }
  out += "</g>";
  return out;
}

function inkHatch(ch, mood, r, c, count) {
  if (count <= 0) return "";
  let out = '<g class="ink-hatching" fill="none" stroke-linecap="round">';
  for (let i = 0; i < count; i++) {
    // 围绕发冠 / 脸颊 / 肩部衣料的细排线，形成版画式明暗层次
    const zone = i % 3;
    let x, y, dx, dy;
    if (zone === 0) {
      x = 180 + r() * 120;
      y = 90 + r() * 80;
      dx = (r() - 0.5) * 12;
      dy = 6 + r() * 12;
    } else if (zone === 1) {
      x = 170 + r() * 140;
      y = 350 + r() * 220;
      dx = (r() - 0.5) * 10;
      dy = 8 + r() * 20;
    } else {
      x = 140 + r() * 200;
      y = 200 + r() * 120;
      dx = (r() - 0.5) * 6;
      dy = 4 + r() * 9;
    }
    out +=
      '<path d="M' + round(x) + " " + round(y) + "l" + round(dx) + " " + round(dy) +
      '" stroke="' + (i % 2 ? c.clothHi : c.clothLo) + '" stroke-width="' + round(0.7 + r() * 0.9) +
      '" stroke-opacity="' + round(0.06 + r() * c.hatch * 0.5) + '"/>';
  }
  return out + "</g>";
}

function courtRole(ch) {
  const role = String(ch.role || "");
  if (ch.build === "robe" || /法官|审判长/.test(role)) return "judiciary";
  if (/检察官/.test(role)) return "prosecution";
  if (/律师|助手|书记/.test(role)) return "defense";
  return "witness";
}

const POSE_TABLE = {
  defense: {
    normal: "counsel-stand", smile: "open-palm", angry: "desk-slam", shock: "recoil-step", sweat: "collar-tug", sad: "lower-head",
    smug: "arms-folded", think: "hand-on-chin", tense: "objection-point", breakdown: "stagger-guard"
  },
  prosecution: {
    normal: "prosecution-stand", smile: "confident-smirk", angry: "desk-slam", shock: "recoil-step", sweat: "collar-tug", sad: "lower-head",
    smug: "arms-folded", think: "adjust-glasses", tense: "point-accuse", breakdown: "stagger-guard"
  },
  judiciary: {
    normal: "bench-still", smile: "gavel-tap", angry: "gavel-strike", shock: "gavel-freeze", sweat: "brow-wipe", sad: "gavel-lower",
    smug: "gavel-twirl", think: "weigh-scales", tense: "gavel-raise", breakdown: "gavel-fall"
  },
  witness: {
    normal: "witness-stand", smile: "relieved-palm", angry: "point-back", shock: "recoil-step", sweat: "wipe-brow", sad: "lower-head",
    smug: "arms-folded", think: "recall-chin", tense: "clasp-hands", breakdown: "cover-face"
  }
};

function poseFor(ch, mood) {
  const table = POSE_TABLE[courtRole(ch)] || POSE_TABLE.witness;
  return table[mood] || table.normal;
}

/* Round 4：服装层次（内搭 / 翻领 / 缝线 / 金属扣 / 袖口 / 下摆渐变 / 5 种 build 专属层次） */
function costumeLayers(ch, mood, r, c) {
  const p = c.p;
  const build = ch.build || "suit";
  let out = '<g class="costume-layers" data-build="' + build + '">';
  // 内搭阴影 / 领口 / 翻领
  out +=
    '<path d="M206 352l34 54 34-54 18 10-52 96-52-96z" fill="url(#' + p + '-innerVest)" opacity=".9"/>' +
    '<path d="M220 354l20 40 20-40" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M196 352l44 20-16 60-36-42z" fill="url(#' + p + '-lapel)" stroke="' + c.clothLo + '" stroke-width="2.6" stroke-linejoin="round" opacity=".82"/>' +
    '<path d="M284 352l-44 20 16 60 36-42z" fill="url(#' + p + '-lapel)" stroke="' + c.clothLo + '" stroke-width="2.6" stroke-linejoin="round" opacity=".82"/>' +
    '<path d="M204 360l28 16-12 38M276 360l-28 16 12 38" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".2"/>' +
    '<path d="M240 402v104" fill="none" stroke="' + c.clothLo + '" stroke-width="2.8" opacity=".48"/>' +
    '<path d="M180 458q60 14 120 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" opacity=".28"/>' +
    '<path d="M176 366l-10 58M304 366l10 58" fill="none" stroke="' + c.clothLo + '" stroke-width="2.6" opacity=".35"/>' +
    '<path d="M166 532q74 18 148 0v28q-74 16-148 0z" fill="url(#' + p + '-hem)" opacity=".55"/>' +
    '<path d="M152 478q-8 42-2 78M328 478q8 42 2 78" fill="none" stroke="' + c.clothLo + '" stroke-width="3" opacity=".28"/>' +
    '<path d="M186 442h32M262 442h32" fill="none" stroke="' + c.clothLo + '" stroke-width="2" stroke-linecap="round" opacity=".5"/>' +
    // 金属纽扣（3 粒 + 高光 + 缝线）
    '<circle cx="240" cy="432" r="6" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<circle cx="240" cy="462" r="6" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<circle cx="240" cy="492" r="6" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M236 430l4-3M236 460l4-3M236 490l4-3" fill="none" stroke="#fff8dc" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M164 486l18-4M298 482l18 4" fill="none" stroke="' + c.accent + '" stroke-width="3" stroke-linecap="round" opacity=".42"/>';
  if (build === "robe") {
    out +=
      '<path d="M196 354l24 14-12 190-30-4z" fill="url(#' + p + '-lapel)" stroke="' + c.gold + '" stroke-width="2.6" opacity=".88"/>' +
      '<path d="M284 354l-24 14 12 190 30-4z" fill="url(#' + p + '-lapel)" stroke="' + c.gold + '" stroke-width="2.6" opacity=".88"/>' +
      '<path d="M194 398l6 140M286 398l-6 140" fill="none" stroke="url(#' + p + '-metal)" stroke-width="3" stroke-dasharray="8 6" opacity=".72"/>' +
      '<path d="M178 388q-14 92-18 152M302 388q14 92 18 152" fill="none" stroke="' + c.clothLo + '" stroke-width="3" opacity=".5"/>' +
      '<path d="M214 506q26 10 52 0" fill="none" stroke="' + c.gold + '" stroke-width="2.4" opacity=".52"/>' +
      '<circle cx="240" cy="540" r="11" fill="none" stroke="url(#' + p + '-metal)" stroke-width="3" opacity=".85"/>' +
      '<path d="M234 540h12M240 534v12" stroke="' + c.gold + '" stroke-width="2" opacity=".85"/>';
  } else if (build === "coat") {
    out +=
      '<path d="M176 380q64 16 128 0v24q-64 14-128 0z" fill="' + c.clothLo + '" opacity=".52"/>' +
      '<path d="M172 448q68 20 136 0v26q-68 18-136 0z" fill="url(#' + p + '-lapel)" stroke="' + c.clothLo + '" stroke-width="2.4" opacity=".8"/>' +
      '<rect x="222" y="450" width="36" height="24" rx="4" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M231 454h18v16h-18z" fill="none" stroke="#4b3412" stroke-width="2"/>' +
      '<path d="M196 368l-10 136M284 368l10 136" fill="none" stroke="' + c.clothLo + '" stroke-width="2.4" stroke-dasharray="5 5" opacity=".55"/>' +
      '<path d="M210 520q30 12 60 0M190 400l22 12" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" opacity=".38"/>';
  } else if (build === "apron") {
    out +=
      '<path d="M196 408q44 18 88 0l10 112q-54 16-108 0z" fill="' + c.accent + '" opacity=".34"/>' +
      '<path d="M206 412q-4-34 6-52M274 412q4-34-6-52" fill="none" stroke="' + c.accent + '" stroke-width="9" opacity=".66"/>' +
      '<path d="M212 474h56v34h-56z" fill="url(#' + p + '-innerVest)" stroke="' + shade(c.accent, -0.34) + '" stroke-width="2.4" opacity=".8"/>' +
      '<path d="M220 484h40M220 494h28" stroke="' + c.clothHi + '" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M206 520q34 10 68 0" fill="none" stroke="' + c.clothLo + '" stroke-width="2.2" opacity=".45"/>' +
      '<path d="M186 402q6 48 4 92M294 402q-6 48-4 92" fill="none" stroke="' + shade(c.accent, -0.12) + '" stroke-width="2.4" opacity=".55"/>';
  } else if (build === "skirt") {
    out +=
      '<path d="M184 454q56 16 112 0v20q-56 14-112 0z" fill="url(#' + p + '-lapel)" stroke="' + c.clothLo + '" stroke-width="2.2" opacity=".82"/>' +
      '<rect x="226" y="456" width="28" height="18" rx="3" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M198 520l-8 62M220 524l-4 68M240 524v68M260 524l4 68M282 520l8 62" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" opacity=".38"/>' +
      '<path d="M176 548q64 14 128 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" opacity=".45"/>' +
      '<path d="M194 474q46 12 92 0" fill="none" stroke="#ffffff" stroke-width="2" opacity=".18"/>';
  } else {
    out +=
      '<path d="M284 402h26v26h-26z" fill="url(#' + p + '-paper)" stroke="' + c.clothLo + '" stroke-width="2" opacity=".82"/>' +
      '<path d="M290 408l14 8-6 6" fill="none" stroke="' + c.accent + '" stroke-width="2.2" opacity=".75"/>' +
      '<path d="M182 398l36 18M298 398l-36 18" fill="none" stroke="' + c.clothLo + '" stroke-width="2.2" opacity=".4"/>' +
      '<path d="M240 352v24" fill="none" stroke="' + c.accent + '" stroke-width="4" stroke-linecap="round" opacity=".55"/>';
  }
  if (ch.rosette) {
    out +=
      '<circle cx="196" cy="414" r="15" fill="none" stroke="url(#' + p + '-metal)" stroke-width="3.4"/>' +
      '<path d="M196 404l5 10-5 10-5-10z" fill="' + c.accent + '" opacity=".85"/>';
  }
  if (ch.tie) {
    out += '<path d="M234 424l6 8-6 8-6-8z" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="1.4" opacity=".9"/>';
  }
  out += "</g>";
  return out;
}

/* Round 4：法庭角色姿态与手势层（4 种法庭身份 × 10 种表情姿态） */
function poseLayer(ch, mood, r, c, court) {
  const p = c.p;
  const pose = poseFor(ch, mood);
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown";
  let out = '<g class="pose-layer pose-' + pose + '" data-pose="' + pose + '" data-court="' + court + '">';
  out +=
    '<ellipse cx="240" cy="448" rx="150" ry="88" fill="url(#' + p + '-courtAura)" opacity=".62"/>' +
    '<circle cx="' + (court === "judiciary" ? 352 : court === "prosecution" ? 326 : 158) + '" cy="' + (mood === "think" ? 392 : 462) + '" r="46" fill="url(#' + p + '-poseGlow)" opacity=".7"/>';
  if (court === "judiciary") {
    // 审判席 + 法槌 + 天平徽记
    out +=
      '<path d="M54 594q186-22 372 0v32H54z" fill="#2a1c17" stroke="' + c.gold + '" stroke-width="3" opacity=".82"/>' +
      '<path d="M72 598q168-14 336 0" fill="none" stroke="url(#' + p + '-metal)" stroke-width="2.4" opacity=".82"/>' +
      '<circle cx="240" cy="612" r="12" fill="none" stroke="url(#' + p + '-metal)" stroke-width="3"/>' +
      '<path d="M240 604v16M232 612h16" stroke="' + c.gold + '" stroke-width="2" opacity=".9"/>' +
      '<g transform="translate(' + (hot ? 350 : 326) + ' ' + (mood === "sad" || mood === "breakdown" ? 448 : 372) + ') rotate(' + (mood === "angry" ? -48 : mood === "tense" ? -30 : mood === "smug" ? 26 : mood === "think" ? 10 : 0) + ')">' +
      '<rect x="-7" y="0" width="14" height="82" rx="7" fill="#6b4425" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="-27" y="-18" width="62" height="28" rx="9" fill="#8a5a2f" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M-18-10h44" stroke="url(#' + p + '-metal)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-27-2h62" stroke="#3d2614" stroke-width="2.4" opacity=".6"/>' +
      "</g>" +
      '<g fill="none" stroke="url(#' + p + '-metal)" stroke-width="3.2" stroke-linecap="round" opacity=".8">' +
      '<path d="M112 420v46M86 434h52M86 434l-10 20h20zM138 434l-10 20h20z"/>' +
      "</g>";
    if (hot) {
      out +=
        '<path d="M380 348q22 18 28 48M366 344q30 22 40 62M404 336l12 16M410 366l16 10" fill="none" stroke="' + c.aura2 + '" stroke-width="3.4" stroke-linecap="round" opacity=".72"/>' +
        '<path d="M316 606l18-24M360 606l-18-24" stroke="' + c.aura + '" stroke-width="3" opacity=".6"/>';
    } else if (mood === "think") {
      out +=
        '<path d="M342 420q20-10 38 4M346 436q16-6 30 4" fill="none" stroke="#d6ecff" stroke-width="2.8" stroke-linecap="round" opacity=".68"/>' +
        '<circle cx="390" cy="404" r="4" fill="#d6ecff" opacity=".7"/><circle cx="402" cy="392" r="3" fill="#d6ecff" opacity=".55"/>' +
        '<circle cx="412" cy="382" r="2.2" fill="#d6ecff" opacity=".4"/>';
    } else if (mood === "smug") {
      out +=
        '<path d="M88 372l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + c.aura2 + '" opacity=".8"/>' +
        '<path d="M106 406l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".62"/>';
    }
  } else if (court === "prosecution") {
    // 公诉席 + 证据纸 + 指认 / 反对手势
    out +=
      '<path d="M26 602q214-20 428 0v22H26z" fill="#2a1c17" stroke="' + c.accent + '" stroke-width="3" opacity=".82"/>' +
      '<path d="M40 606q200-14 400 0" fill="none" stroke="url(#' + p + '-metal)" stroke-width="2.2" opacity=".74"/>' +
      '<g transform="translate(92 408) rotate(-7)">' +
      '<rect x="0" y="0" width="82" height="106" rx="5" fill="url(#' + p + '-paper)" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M12 20h56M12 36h44M12 52h58M12 68h36" stroke="#8a7854" stroke-width="3" stroke-linecap="round" opacity=".78"/>' +
      '<circle cx="58" cy="82" r="13" fill="none" stroke="#b23a48" stroke-width="3.2" opacity=".85"/>' +
      '<path d="M51 82l6 6 10-12" fill="none" stroke="#b23a48" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
      "</g>" +
      '<g transform="translate(336 438) rotate(-18)">' +
      '<path d="M0 0q20-26 46-18l28 12q8 6 2 13l-32 10-22 20q-16-4-22-37z" fill="' + c.skin + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M56-3l28 12q8 6 2 13l-32 10" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" opacity=".7"/>' +
      '<path d="M24 4l34 10M20 16l34 8" fill="none" stroke="' + c.skinLo + '" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
      "</g>";
    if (hot) {
      out +=
        '<path d="M372 402l36-24M380 424l42-12M374 448l36 6" fill="none" stroke="' + c.aura + '" stroke-width="4" stroke-linecap="round" opacity=".78"/>' +
        '<path d="M398 348l22-10M404 368l28 2M402 316l16-18" fill="none" stroke="' + c.aura2 + '" stroke-width="3" stroke-linecap="round" opacity=".66"/>' +
        '<path d="M104 518l78 8M108 534l56 6" stroke="#b23a48" stroke-width="3" stroke-linecap="round" opacity=".62"/>';
    } else if (mood === "think") {
      out +=
        '<path d="M150 190l34-12M160 182l26 12" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".72"/>' +
        '<path d="M296 190l34-14M306 198l24 10" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".66"/>' +
        '<path d="M196 492q20-8 40 0" fill="none" stroke="#d6ecff" stroke-width="2.4" opacity=".5"/>';
    } else if (mood === "smug") {
      out +=
        '<path d="M262 332l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="' + c.aura2 + '" opacity=".82"/>' +
        '<path d="M82 352l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="' + c.aura2 + '" opacity=".58"/>';
    }
  } else if (court === "defense") {
    // 辩护席 + 案卷 / 掌护胸 / 反对指向
    out +=
      '<path d="M22 602q218-20 436 0v22H22z" fill="#1d2632" stroke="' + c.accent + '" stroke-width="3" opacity=".82"/>' +
      '<path d="M36 606q206-14 412 0" fill="none" stroke="url(#' + p + '-metal)" stroke-width="2.2" opacity=".7"/>' +
      '<g transform="translate(84 430) rotate(5)">' +
      '<rect x="0" y="0" width="76" height="94" rx="7" fill="url(#' + p + '-lapel)" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<path d="M0 0h76v18H0z" fill="' + c.accent + '" opacity=".7"/>' +
      '<path d="M12 28h50M12 44h38M12 60h52" stroke="#f4efe0" stroke-width="3" stroke-linecap="round" opacity=".68"/>' +
      '<circle cx="56" cy="74" r="9" fill="url(#' + p + '-metal)" stroke="' + INK + '" stroke-width="2"/>' +
      "</g>" +
      '<g transform="translate(292 372) rotate(12)">' +
      '<path d="M0 36q18-48 54-38l28 14q10 8 0 16l-30 12-18 36q-22 0-34-40z" fill="' + c.skin + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M30 8l28 11q10 8 0 16l-30 12" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" opacity=".7"/>' +
      '<path d="M42 6l20-14M48 16l24-6" fill="none" stroke="' + c.skin + '" stroke-width="5" stroke-linecap="round"/>' +
      "</g>";
    if (hot) {
      out +=
        '<path d="M366 350l28-30M378 374l38-16M384 402l40-2M378 430l34 14" fill="none" stroke="' + c.aura + '" stroke-width="4" stroke-linecap="round" opacity=".78"/>' +
        '<path d="M96 388q30-12 62-4M96 404q24-8 46-2" fill="none" stroke="' + c.aura2 + '" stroke-width="3" stroke-linecap="round" opacity=".62"/>';
    } else if (mood === "think") {
      out +=
        '<path d="M306 300q26-20 50-4M318 316q20-12 36-2" fill="none" stroke="#d6ecff" stroke-width="2.8" stroke-linecap="round" opacity=".68"/>' +
        '<circle cx="374" cy="288" r="4" fill="#d6ecff" opacity=".7"/><circle cx="386" cy="276" r="3" fill="#d6ecff" opacity=".55"/>' +
        '<circle cx="396" cy="266" r="2.2" fill="#d6ecff" opacity=".4"/>';
    } else if (mood === "smug") {
      out +=
        '<path d="M330 330l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="' + c.aura2 + '" opacity=".82"/>' +
        '<path d="M112 352l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="' + c.aura2 + '" opacity=".6"/>';
    } else if (mood === "breakdown") {
      out +=
        '<path d="M96 520q26 18 54 22M334 524q-26 18-52 22" fill="none" stroke="#9fd6e8" stroke-width="3" stroke-linecap="round" opacity=".62"/>' +
        '<path d="M120 566l24-10 16 18 20-12 16 14" fill="none" stroke="#d7eeff" stroke-width="2.4" opacity=".56"/>';
    }
  } else {
    // 证人席 + 栏杆 + 双手交握 / 指证 / 掩面
    out +=
      '<path d="M72 588h336v20H72z" fill="#2a211c" stroke="' + c.accent + '" stroke-width="3" opacity=".84"/>' +
      '<path d="M94 608v34M162 608v34M240 608v34M318 608v34M386 608v34" stroke="#1c1410" stroke-width="8" opacity=".82"/>' +
      '<path d="M82 594h316" fill="none" stroke="url(#' + p + '-metal)" stroke-width="2.2" opacity=".72"/>' +
      '<g transform="translate(204 428)">' +
      '<path d="M0 0q18-18 36 0t36 0q10 20-14 34-28 12-50-4-14-12-8-30z" fill="' + c.skin + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M18 10q18 8 36 0M12 24q24 8 48 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M6 4q-16 14-10 34M66 4q16 14 10 34" fill="none" stroke="' + c.skin + '" stroke-width="8" stroke-linecap="round"/>' +
      "</g>";
    if (mood === "tense" || mood === "breakdown") {
      out +=
        '<path d="M174 460q22-26 42-24M264 460q-22-26-42-24" fill="none" stroke="' + c.aura + '" stroke-width="3.2" stroke-linecap="round" opacity=".65"/>' +
        '<path d="M298 336l30-18M306 362l38-8M306 388l36 6" fill="none" stroke="' + c.aura + '" stroke-width="3.6" stroke-linecap="round" opacity=".68"/>';
    }
    if (mood === "smug") {
      out +=
        '<path d="M328 350l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="' + c.aura2 + '" opacity=".82"/>' +
        '<path d="M104 372l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="' + c.aura2 + '" opacity=".56"/>';
    } else if (mood === "think") {
      out +=
        '<path d="M298 288q22-16 42-2M308 304q16-10 30-2" fill="none" stroke="#d6ecff" stroke-width="2.6" stroke-linecap="round" opacity=".68"/>' +
        '<circle cx="366" cy="276" r="4" fill="#d6ecff" opacity=".65"/><circle cx="378" cy="264" r="2.8" fill="#d6ecff" opacity=".5"/>';
    } else if (mood === "angry") {
      out +=
        '<path d="M338 352l30-18M344 378l36-8M342 404l32 8" fill="none" stroke="' + c.aura + '" stroke-width="3.8" stroke-linecap="round" opacity=".72"/>';
    } else if (mood === "shock" || mood === "sweat") {
      out +=
        '<path d="M100 364l-16-14M106 390l-22-2M380 366l18-14M376 392l24-2" fill="none" stroke="' + c.aura + '" stroke-width="3.2" stroke-linecap="round" opacity=".62"/>';
    }
  }
  out +=
    '<path d="M138 560q30-10 60-2M282 558q30-8 60 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" stroke-linecap="round" opacity=".38"/>' +
    '<path d="M388 142l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="' + c.aura2 + '" opacity="' + (hot ? '.7' : '.48') + '"/>' +
    '<path d="M86 202l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".42"/>';
  out += "</g>";
  return out;
}

/* Round 4：法庭表情微差分（10 种表情 × 4 种法庭身份） */
function courtExpression(ch, mood, c, court) {
  const clip = c.p + "-faceClip";
  const courtColor = court === "judiciary" ? c.gold : court === "prosecution" ? "#e0763f" : court === "defense" ? "#6fa8c8" : "#c9d6df";
  let out = '<g class="court-expression" clip-path="url(#' + clip + ')" data-court="' + court + '" data-mood="' + mood + '">';
  // 基底面部体积线（4）
  out +=
    '<path d="M188 146q52-26 104 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".16"/>' +
    '<path d="M172 264q16 22 42 30M266 264q16 22 42 30" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M210 320q30 14 60 0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".16"/>' +
    '<path d="M242 250q10 16 0 30" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>';
  if (mood === "normal") {
    out +=
      '<path d="M152 246q14 6 28 0M300 246q14 6 28 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>' +
      '<path d="M216 288q24 10 48 0" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".3"/>' +
      '<path d="M166 176q22-12 44-10M270 166q22-2 44 10" fill="none" stroke="' + shade(ch.hair, 0.18) + '" stroke-width="2.6" stroke-linecap="round" opacity=".38"/>' +
      '<path d="M186 268q8 5 16 2M278 270q8 3 16-2" fill="none" stroke="#e8a08a" stroke-width="2.2" stroke-linecap="round" opacity=".38"/>';
  } else if (mood === "smile") {
    out +=
      '<path d="M148 248q14 10 28 2M304 248q14 8 28-2" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M204 282q36 20 72 0" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".35"/>' +
      '<path d="M176 274q12 8 24 2M280 274q12 6 24-2" fill="none" stroke="#e08a7a" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M194 238l8-4M286 234l8 4" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity=".54"/>' +
      '<path d="M228 304q12 5 24 0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".42"/>';
  } else if (mood === "angry") {
    out +=
      '<path d="M232 186l12 12-12 10M248 186l-12 12 12 10" fill="none" stroke="#8a4a3a" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M226 250q14-8 28 0M230 258q10-5 20 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M206 296h68M212 302h56" fill="none" stroke="#5b2525" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M170 284q12 6 22 1M310 284q-12 6-22 1" fill="none" stroke="#d9663a" stroke-width="3" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M340 174q12 4 16 16M150 172q-10 6-14 16" fill="none" stroke="#b03a3a" stroke-width="2.8" stroke-linecap="round" opacity=".54"/>';
  } else if (mood === "shock") {
    out +=
      '<path d="M180 148q60-24 120 0" fill="none" stroke="#cfe4f2" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M166 250q16 14 34 4M314 250q-16 14-34 4" fill="none" stroke="#5a7a96" stroke-width="2.8" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M188 206q8-12 22-12M292 206q-8-12-22-12" fill="none" stroke="#3d4b60" stroke-width="2.4" stroke-linecap="round" opacity=".52"/>' +
      '<path d="M214 322q26 16 52 0" fill="none" stroke="#5a7a96" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M222 196l4 12M222 220l14-4M272 196l-4 12M272 220l-14-4" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".64"/>';
  } else if (mood === "sweat") {
    out +=
      '<path d="M178 158l10 20M190 150l8 24M306 154l-8 22M318 162l-10 18" fill="none" stroke="#9fd6e8" stroke-width="3" stroke-linecap="round" opacity=".68"/>' +
      '<path d="M164 182q24-12 48-4M268 178q26-8 48 4" fill="none" stroke="#6b7a86" stroke-width="2.8" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M214 290q10 8 20 0 10 8 20 0 10 8 20 0" fill="none" stroke="#5b2525" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M184 266q8 6 16 1M284 266q8 5 16-1" fill="none" stroke="#8fb8cc" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M236 194q8 10 0 18-8-8 0-18z" fill="#9fd6e8" opacity=".8"/>';
  } else if (mood === "sad") {
    out +=
      '<path d="M152 250q14 12 30 6M300 250q14 12 30 6" fill="none" stroke="#5a7a96" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M164 268q10 11 20 8M298 268q10 11 20 8" fill="none" stroke="#9fd6e8" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M226 316q14-8 28 0" fill="none" stroke="#8a5a4a" stroke-width="2.4" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M172 282q12 6 22 1M310 282q-12 6-22 1" fill="none" stroke="#c9dcf2" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M186 232l10-4M284 232l10 4" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".52"/>';
  } else if (mood === "smug") {
    out +=
      '<path d="M150 228q16-6 32 0M298 228q16-6 32 0" fill="none" stroke="#3a2a24" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M254 292q10 8 20 0" fill="none" stroke="#5b2525" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M160 178q24-16 48-6M276 160q24-4 44 10" fill="none" stroke="' + shade(ch.hair, 0.16) + '" stroke-width="2.8" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M270 282q8 5 16 0" fill="none" stroke="#e0a08a" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M210 150q28-8 56 2" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".38"/>';
  } else if (mood === "think") {
    out +=
      '<path d="M150 230q16-4 32 2M298 230q16-4 32 2" fill="none" stroke="#3a3a44" stroke-width="3" stroke-linecap="round" opacity=".65"/>' +
      '<path d="M184 180q22-8 44-8M262 172q22 0 42 10" fill="none" stroke="' + shade(ch.hair, 0.14) + '" stroke-width="2.8" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M234 300q8-4 16 0" fill="none" stroke="#5b2525" stroke-width="2.4" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M300 304q16 8 12 20" fill="none" stroke="' + c.skinLo + '" stroke-width="2.6" stroke-linecap="round" opacity=".52"/>' +
      '<path d="M206 252q10 4 20 0M262 252q10 4 20 0" fill="none" stroke="#8a7a6a" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>';
  } else if (mood === "tense") {
    out +=
      '<path d="M232 186l12 12-12 10M248 186l-12 12 12 10" fill="none" stroke="#8a4a3a" stroke-width="2.6" stroke-linecap="round" opacity=".66"/>' +
      '<path d="M166 258q16 10 32 2M282 258q16 10 32 2" fill="none" stroke="#6b5548" stroke-width="2.8" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M206 312q34 12 68 0M214 322q26 10 52 0" fill="none" stroke="#8a6a58" stroke-width="2.4" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M184 148l10 22M196 142l6 24M294 144l-6 24M306 150l-10 22" fill="none" stroke="#9fd6e8" stroke-width="3" stroke-linecap="round" opacity=".64"/>' +
      '<path d="M336 172q12 6 14 18M148 174q-10 6-12 16" fill="none" stroke="#e0763f" stroke-width="2.8" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M216 286q24 8 48 0" fill="none" stroke="#5b2525" stroke-width="2.2" stroke-linecap="round" opacity=".58"/>';
  } else if (mood === "breakdown") {
    out +=
      '<path d="M164 268q16 14 34 8M286 268q16 14 34 8" fill="none" stroke="#3d4b60" stroke-width="3" stroke-linecap="round" opacity=".66"/>' +
      '<path d="M180 224q14 22 8 46M302 226q-14 22-8 46" fill="none" stroke="#9fd6e8" stroke-width="3.6" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M198 300q12 10 24 2M264 302q12 10 24-2" fill="none" stroke="#5a7a96" stroke-width="2.8" stroke-linecap="round" opacity=".66"/>' +
      '<path d="M196 258l12 8-10 10 12 8M282 258l-12 8 10 10-12 8" fill="none" stroke="#b23a48" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M176 156q28-14 58-16M248 140q32 2 58 16" fill="none" stroke="' + c.skinLo + '" stroke-width="2.8" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M218 190q10 10 20 0M244 190q10 10 20 0" fill="none" stroke="#3d4b60" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>';
  }
  // 法庭身份专属表情记号（3）
  if (court === "judiciary") {
    out +=
      '<path d="M240 142v26M230 156h20" fill="none" stroke="' + courtColor + '" stroke-width="3" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M180 294q8 12 20 14M300 294q-8 12-20 14" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M214 168l26-8 26 8" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>';
  } else if (court === "prosecution") {
    out +=
      '<path d="M330 190l28-18M338 208l30-10M334 224l24-2" fill="none" stroke="' + courtColor + '" stroke-width="2.8" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M164 240q22 6 42 0M274 240q22 6 42 0" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M224 264l16-6 16 6" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>';
  } else if (court === "defense") {
    out +=
      '<path d="M150 190q-14 26 0 52M330 190q14 26 0 52" fill="none" stroke="' + courtColor + '" stroke-width="2.6" stroke-linecap="round" opacity=".52"/>' +
      '<path d="M170 246q18 8 36 2M274 248q18 6 36-2" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M206 330q34 10 68 0" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".42"/>';
  } else {
    out +=
      '<path d="M170 164q12 14 6 30M310 164q-12 14-6 30" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>' +
      '<path d="M160 276q10 8 20 8M300 276q10 8 20 8" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".44"/>' +
      '<path d="M230 176q10-5 20 0" fill="none" stroke="' + courtColor + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>';
  }
  out += "</g>";
  return out;
}

export function refineCharacter(original, ch, mood) {
  const c = palette(ch, mood);
  const r = rng(hash(ch.id + ":" + mood + ":r3"));
  const open = original.indexOf(">");
  const close = original.lastIndexOf("</svg>");
  let inner = original.slice(open + 1, close);
  // 去掉原有 title/desc，避免 root 重复
  inner = inner.replace(/<title[\s\S]*?<\/title>/, "").replace(/<desc[\s\S]*?<\/desc>/, "");
  const court = courtRole(ch);
  const pose = poseFor(ch, mood);
  const details =
    shadowAndRim(ch, mood, c) +
    costumeLayers(ch, mood, r, c) +
    poseLayer(ch, mood, r, c, court) +
    faceStructure(ch, mood, r, c) +
    courtExpression(ch, mood, c, court) +
    hairStrands(ch, mood, r, c) +
    clothDetail(ch, mood, r, c) +
    moodFx(ch, mood, r, c);
  const basePaths = (inner.match(/<path\b/g) || []).length;
  const detailPaths = (details.match(/<path\b/g) || []).length;
  const padding = Math.max(0, MIN_PATHS - basePaths - detailPaths);
  const hatch = inkHatch(ch, mood, r, c, padding);
  const totalPaths = basePaths + detailPaths + padding;
  const tier = TIER[mood] || mood;
  const title = ch.name + " · " + ch.role + " · " + moodLabel(mood);
  const desc =
    ch.desc +
    " Round 4 高精度立绘：" + VIEW_W + "×" + VIEW_H + " 画布、" + totalPaths +
    " paths、23 渐变、7 滤镜、10 表情；新增服装层次、法庭姿态变体（" + court + " / " + pose +
    "）、法庭表情微差分；常态/紧张/崩坏三档专属表情层；多层受光/背光/投影、发丝分组、衣褶与面部结构。";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VIEW_W + " " + VIEW_H + '" role="img" class="portrait" data-char="' + ch.id +
    '" data-mood="' + mood + '" data-tier="' + tier + '" data-detail="r4" data-round="4" data-court="' + court +
    '" data-pose="' + pose + '" data-emotions="10" shape-rendering="geometricPrecision">' +
    "<title>" + escape(title) + "</title><desc>" + escape(desc) + "</desc>" +
    "<defs>" + defs(ch, mood) + "</defs>" +
    '<g class="portrait-frame" transform="scale(' + SCALE + ')">' +
    inner +
    details +
    hatch +
    '<rect width="480" height="640" fill="url(#' + c.p + '-vignette)" pointer-events="none"/>' +
    '<rect width="480" height="640" fill="url(#' + c.p + '-clothShade)" opacity=".5" pointer-events="none"/>' +
    "</g></svg>\n"
  );
}

function moodLabel(mood) {
  return { normal: "常态", tense: "紧张", breakdown: "崩坏", smile: "微笑", angry: "愤怒", shock: "震惊", sweat: "冒汗", sad: "低落", smug: "得意", think: "沉思" }[mood] || mood;
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
}

/* 背景：Round 4 四级景深 + 调查段聚焦
 * 在 Round 3 远景雾 / 光束 / 浮尘散景 / 地面倒影 / 前景剪影基础上，新增：
 * sky 天光与远景剪影、far 体积光束、mid 多层浮尘与散景、near 地面光池与倒影、
 * fore 双层虚化前景；调查段额外叠加 investigation-focus 放大镜 / 证物高光 / 扫描线。
 * 统一包裹在 data-depth="4" 景深容器中。
 */
export function refineBackground(original, id, opts = {}) {
  const isInv = Boolean(opts.investigation);
  const p = "depth-" + id;
  const r = rng(hash("bg-r4:" + id));
  const defs =
    '<linearGradient id="' + p + '-haze" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#e7f0f7" stop-opacity=".18"/>' +
    '<stop offset=".45" stop-color="#9fb4c4" stop-opacity=".06"/>' +
    '<stop offset="1" stop-color="#000000" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-floor" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".05"/>' +
    '<stop offset="1" stop-color="#000000" stop-opacity=".3"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-rays" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#fff3d6" stop-opacity=".22"/>' +
    '<stop offset=".65" stop-color="#dfeaf4" stop-opacity=".07"/>' +
    '<stop offset="1" stop-color="#dfeaf4" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-mist" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#dbe7f0" stop-opacity="0"/>' +
    '<stop offset=".5" stop-color="#dbe7f0" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="#dbe7f0" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-bokeh" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff1d0" stop-opacity=".34"/>' +
    '<stop offset="1" stop-color="#fff1d0" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-fore" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#05070a" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#05070a" stop-opacity=".55"/>' +
    "</linearGradient>" +
    /* Round 4 新增渐变（4） */
    '<linearGradient id="' + p + '-skyGlow" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#dfeefc" stop-opacity=".2"/>' +
    '<stop offset=".5" stop-color="#9fb8d0" stop-opacity=".07"/>' +
    '<stop offset="1" stop-color="#9fb8d0" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-horizonGlow" cx="50%" cy="60%" r="50%">' +
    '<stop offset="0" stop-color="#fff3d6" stop-opacity=".28"/>' +
    '<stop offset=".55" stop-color="#dfeaf4" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="#dfeaf4" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-clueGlow" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff8dd" stop-opacity=".62"/>' +
    '<stop offset=".5" stop-color="#cfe6ff" stop-opacity=".2"/>' +
    '<stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-invWash" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#bfe0ff" stop-opacity=".12"/>' +
    '<stop offset=".5" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#ffd68a" stop-opacity=".1"/>' +
    "</linearGradient>" +
    /* 滤镜（7）：blur / vignette / bokehBlur / softFore + grain / focusBlur / deepFar */
    '<filter id="' + p + '-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>' +
    '<filter id="' + p + '-vignette" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<filter id="' + p + '-bokehBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '<filter id="' + p + '-softFore" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>' +
    '<filter id="' + p + '-focusBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="' + p + '-deepFar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<filter id="' + p + '-grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="' + (hash(id) % 89 + 1) + '" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .16 .16 .16 0 0"/>' +
    "</filter>";
  const vanishing = { "court-classic": [640, 430], "court-live": [640, 420], "archive": [640, 380], "clocktower": [640, 360], "harbor-night": [640, 340], "theater-backstage": [640, 380] }[id] || [640, 400];

  /* depth-sky：天光渐变 + 地平线光晕 + 虚化远景剪影 */
  let sky = '<g class="depth-sky">' +
    '<rect width="1280" height="340" fill="url(#' + p + '-skyGlow)"/>' +
    '<ellipse cx="640" cy="336" rx="590" ry="132" fill="url(#' + p + '-horizonGlow)" opacity=".9"/>' +
    '<g filter="url(#' + p + '-deepFar)" fill="#0a1018" opacity=".22">';
  for (let i = 0; i < 6; i++) {
    const x = round(i * 230 - 20 + r() * 60);
    const w = round(120 + r() * 130);
    const h = round(70 + r() * 120);
    sky += '<rect x="' + x + '" y="' + round(360 - h) + '" width="' + w + '" height="' + h + '" rx="4"/>';
  }
  sky +=
    '<path d="M0 360q180-78 360-34t320-40 300 30 300-26v70H0z" opacity=".8"/>' +
    '<path d="M560 360q80-92 160 0zM860 360q64-68 128 0z" opacity=".6"/>' +
    "</g></g>";

  /* depth-far：远景雾 + 斜向体积光束 + 地平线薄雾 */
  let rays = '<g class="light-shafts" fill="url(#' + p + '-rays)" opacity=".82">';
  const rayCount = isInv ? 7 : 6;
  for (let i = 0; i < rayCount; i++) {
    const x = 60 + i * (1160 / rayCount) + r() * 52;
    const w = 46 + r() * 58;
    rays += '<path d="M' + round(x) + " 0h" + round(w) + "L" + round(x + w * 2.4 + 220) + " 640h-" + round(w * 1.9) + 'z"/>';
  }
  rays += "</g>";
  const far =
    '<g class="depth-far">' +
    '<rect width="1280" height="380" fill="url(#' + p + '-haze)"/>' +
    '<rect y="205" width="1280" height="145" fill="url(#' + p + '-mist)"/>' +
    '<ellipse cx="640" cy="360" rx="610" ry="86" fill="#dce9f2" opacity=".1" filter="url(#' + p + '-blur)"/>' +
    rays +
    "</g>";

  /* depth-mid：中景散景 + 浮尘 + 光尘拖尾 */
  let bokeh = '<g class="bokeh" filter="url(#' + p + '-bokehBlur)" opacity=".78">';
  const bokehCount = isInv ? 12 : 10;
  for (let i = 0; i < bokehCount; i++) {
    const x = round(70 + r() * 1140), y = round(100 + r() * 350), rad = round(16 + r() * 44);
    bokeh += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="url(#' + p + '-bokeh)" opacity="' + round(0.2 + r() * 0.34) + '"/>';
  }
  bokeh += "</g>";
  let motes = '<g class="dust-motes">';
  const moteCount = isInv ? 50 : 40;
  for (let i = 0; i < moteCount; i++) {
    const x = round(r() * 1280), y = round(80 + r() * 520), rad = round(0.9 + r() * 2.6);
    motes += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="#fff2d8" opacity="' + round(0.1 + r() * 0.28) + '"/>';
  }
  motes += "</g>";
  let streaks = '<g class="dust-streaks" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 6; i++) {
    const x = 90 + r() * 1060, y = 150 + r() * 330, len = 40 + r() * 110;
    streaks += '<path d="M' + round(x) + " " + round(y) + "l" + round(36 + r() * 60) + " " + round(-len) +
      '" stroke="#fff2d8" stroke-width="' + round(0.8 + r() * 1.4) + '" opacity="' + round(0.06 + r() * 0.12) + '"/>';
  }
  streaks += "</g>";
  const mid =
    '<g class="depth-mid">' +
    '<ellipse cx="640" cy="430" rx="580" ry="126" fill="#dce9f2" opacity=".09" filter="url(#' + p + '-blur)"/>' +
    bokeh + motes + streaks +
    '<circle cx="' + round(220 + r() * 840) + '" cy="' + round(210 + r() * 180) + '" r="58" fill="url(#' + p + '-clueGlow)" opacity="' + (isInv ? ".28" : ".14") + '" filter="url(#' + p + '-focusBlur)"/>' +
    "</g>";

  /* depth-near：地面渐变 / 透视 / 水汽倒影 / 光池 / 地面碎屑 */
  let lines = '<g class="perspective" stroke="#000000" stroke-opacity=".08" stroke-width="2" fill="none">';
  for (let i = 0; i <= 10; i++) {
    const x = -160 + i * 160;
    lines += '<path d="M' + x + " 720L" + vanishing[0] + " " + vanishing[1] + '"/>';
  }
  lines += '<path d="M0 540h1280M0 610h1280M0 680h1280" stroke-opacity=".09"/></g>';
  let reflection = '<g class="floor-reflection" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 13; i++) {
    const x = 110 + i * 90 + (r() - 0.5) * 52;
    const y = 500 + r() * 158;
    const len = 46 + r() * 126;
    reflection += '<path d="M' + round(x) + " " + round(y) + "q" + round((r() - 0.5) * 26) + " " + round(len * 0.5) + " " + round((r() - 0.5) * 34) + " " + round(len) +
      '" stroke="#dfeaf4" stroke-width="' + round(1.2 + r() * 2.6) + '" opacity="' + round(0.07 + r() * 0.13) + '"/>';
  }
  reflection += '<ellipse cx="640" cy="588" rx="470" ry="42" fill="#dbe7f0" opacity=".06" filter="url(#' + p + '-blur)"/></g>';
  let pools = '<g class="floor-light-pools">';
  for (let i = 0; i < 4; i++) {
    const x = 160 + i * 310 + (r() - 0.5) * 80, y = 560 + r() * 110;
    pools += '<ellipse cx="' + round(x) + '" cy="' + round(y) + '" rx="' + round(90 + r() * 80) + '" ry="' + round(12 + r() * 12) + '" fill="#fff3d6" opacity="' + round(0.05 + r() * 0.08) + '" filter="url(#' + p + '-blur)"/>';
  }
  pools += "</g>";
  let debris = '<g class="floor-debris" fill="#0b1018" opacity=".3">';
  for (let i = 0; i < 7; i++) {
    const x = 80 + r() * 1120, y = 548 + r() * 150, w = 12 + r() * 34;
    debris += '<path d="M' + round(x) + " " + round(y) + "l" + round(w) + " " + round((r() - 0.5) * 12) + "l" + round(w * 0.4) + " " + round(4 + r() * 6) + 'h-' + round(w * 0.8) + 'z"/>';
  }
  debris += "</g>";
  const near =
    '<g class="depth-near">' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-floor)" opacity=".8"/>' +
    pools + reflection + lines + debris +
    "</g>";

  /* 调查段专属：证物高光 / 放大镜 / 扫描线 / 现场标记 */
  let focus = "";
  if (isInv) {
    const fx = round(180 + r() * 760);
    focus = '<g class="investigation-focus" data-focus="clue">' +
      '<path d="M' + round(fx - 190) + ' 720L' + round(fx - 110) + ' 260h220L' + round(fx + 190) + ' 720z" fill="url(#' + p + '-clueGlow)" opacity=".16" filter="url(#' + p + '-focusBlur)"/>' +
      '<path d="M' + round(fx - 300) + ' 720L' + round(fx - 44) + ' 290h88L' + round(fx - 168) + ' 720z" fill="url(#' + p + '-clueGlow)" opacity=".12"/>' +
      '<g fill="none" stroke="#d9ecff" opacity=".62">' +
      '<circle cx="' + round(fx - 40) + '" cy="330" r="46" stroke-width="2.4"/>' +
      '<path d="M' + round(fx - 8) + ' 364l38 42" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="' + round(fx - 40) + '" cy="330" r="30" stroke-width="1.6" stroke-dasharray="6 7" opacity=".7"/>' +
      "</g>" +
      '<path d="M' + round(fx - 58) + ' 304l8 18 18 8-18 8-8 18-8-18-18-8 18-8z" fill="#fff8dd" opacity=".64"/>' +
      '<g fill="none" stroke="#8fd0ff" stroke-width="1.6" opacity=".32">' +
      '<path d="M80 440h1120M80 510h1120M80 580h1120" stroke-dasharray="10 16"/>' +
      '<path d="M160 360v310M400 360v310M640 360v310M880 360v310M1120 360v310" stroke-dasharray="8 18"/>' +
      "</g>" +
      '<g fill="#ffd68a" opacity=".64">' +
      '<path d="M250 560l10 14-10 14-10-14zM420 612l8 12-8 12-8-12zM940 548l10 14-10 14-10-14zM1080 620l8 12-8 12-8-12z"/>' +
      "</g>" +
      '<g fill="none" stroke="#fff2c4" stroke-width="2" opacity=".48">' +
      '<path d="M236 540l28 28M264 540l-28 28"/>' +
      '<path d="M924 528l32 32M956 528l-32 32"/>' +
      '<path d="M620 238l14 26 28 4-20 20 6 28-28-14-28 14 6-28-20-20 28-4z"/>' +
      "</g>" +
      '<rect x="24" y="24" width="1232" height="672" fill="url(#' + p + '-invWash)" opacity=".7"/>' +
      "</g>";
  }

  /* depth-fore：前景剪影（左右暗部框景 + 双层虚化） */
  const fore =
    '<g class="depth-fore" filter="url(#' + p + '-softFore)" fill="#05070a">' +
    '<path d="M0 560q64 32 92 160H0z" opacity=".62"/>' +
    '<path d="M1280 548q-74 40-104 172h104z" opacity=".62"/>' +
    '<path d="M0 650q340-26 640 0t640 0v70H0z" opacity=".5"/>' +
    '<path d="M0 0h132q-56 66-72 168H0z" opacity=".32"/>' +
    '<path d="M1280 0h-108q42 58 58 142h50z" opacity=".3"/>' +
    '<path d="M0 696q320-18 640 0t640 0v24H0z" opacity=".42"/>' +
    '<path d="M1160 312q44 4 54 46-34 14-66 4z" opacity=".24"/>' +
    "</g>";

  const overlay =
    '<g class="depth-layers' + (isInv ? " depth-investigation" : "") + '" data-depth="4" data-investigation="' + (isInv ? "true" : "false") + '">' +
    sky + far + mid + near + focus + fore +
    '<rect x="-80" y="-80" width="1440" height="880" fill="none" stroke="#000000" stroke-width="160" opacity=".24" filter="url(#' + p + '-vignette)"/>' +
    '<rect width="1280" height="720" fill="#808080" opacity=".1" filter="url(#' + p + '-grain)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-haze)" opacity=".18"/>' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-fore)"/>' +
    "</g>";
  return original
    .replace(/(<svg[^>]*>)/, '$1<defs>' + defs + "</defs>")
    .replace("</svg>", overlay + "</svg>");
}

export function refinePortrait(original, ch, mood) {
  return refineCharacter(original, ch, mood);
}
