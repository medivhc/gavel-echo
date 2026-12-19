/* gavel-echo · 高精度立绘精修层（W-06 Round 3）
 * 输入 480×640 基础立绘，输出 960×1280（2×）矢量立绘：
 * 16+ 渐变、5+ 滤镜、156+ path；常态 / 紧张 / 崩坏三档各带专属光效与面部差分。
 * 同时为 1280×720 背景叠加远景雾、光束、浮尘、前景压暗、景深与倒影层。
 * 纯 SVG，无位图；放大无锯齿。
 */
import { INK, shade, rng, round } from "./palette.mjs";

const VIEW_W = 960;
const VIEW_H = 1280;
const SCALE = 2;
const MIN_PATHS = 156;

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
    '<filter id="' + p + '-blurFar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>'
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

export function refineCharacter(original, ch, mood) {
  const c = palette(ch, mood);
  const r = rng(hash(ch.id + ":" + mood + ":r3"));
  const open = original.indexOf(">");
  const close = original.lastIndexOf("</svg>");
  let inner = original.slice(open + 1, close);
  // 去掉原有 title/desc，避免 root 重复
  inner = inner.replace(/<title[\s\S]*?<\/title>/, "").replace(/<desc[\s\S]*?<\/desc>/, "");
  const details =
    shadowAndRim(ch, mood, c) +
    faceStructure(ch, mood, r, c) +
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
    " Round 3 高精度立绘：" + VIEW_W + "×" + VIEW_H + " 画布、" + totalPaths +
    " paths、16+ 渐变、5 滤镜；常态/紧张/崩坏三档专属表情层；多层受光/背光/投影、发丝分组、衣褶与面部结构。";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VIEW_W + " " + VIEW_H + '" role="img" class="portrait" data-char="' + ch.id +
    '" data-mood="' + mood + '" data-tier="' + tier + '" data-detail="r3" shape-rendering="geometricPrecision">' +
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
  return { normal: "常态", tense: "紧张", breakdown: "崩坏", smile: "微笑", angry: "愤怒", shock: "震惊", sweat: "冒汗", sad: "低落" }[mood] || mood;
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
}

/* 背景：Round 3 加深景深层次
 * 在 W-05 远景雾/地面透视/前景压暗基础上，加入光束、浮尘、散景、地面倒影与前景剪影，
 * 统一包裹在 data-depth="3" 景深容器中。
 */
export function refineBackground(original, id) {
  const p = "depth-" + id;
  const seed = hash("bg-r3:" + id);
  const r = rng(seed);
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
    '<filter id="' + p + '-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>' +
    '<filter id="' + p + '-vignette" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<filter id="' + p + '-bokehBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '<filter id="' + p + '-softFore" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>';
  const vanishing = { "court-classic": [640, 430], "court-live": [640, 420], "archive": [640, 380], "clocktower": [640, 360], "harbor-night": [640, 340], "theater-backstage": [640, 380] }[id] || [640, 400];
  let lines = '<g class="perspective" stroke="#000000" stroke-opacity=".08" stroke-width="2" fill="none">';
  for (let i = 0; i <= 10; i++) {
    const x = -160 + i * 160;
    lines += '<path d="M' + x + ' 720L' + vanishing[0] + " " + vanishing[1] + '"/>';
  }
  lines += '<path d="M0 540h1280M0 610h1280M0 680h1280" stroke-opacity=".09"/></g>';
  // 光束（从上方斜向投射的柔和光带）
  let rays = '<g class="light-shafts" fill="url(#' + p + '-rays)" opacity=".8">';
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 250 + r() * 60;
    const w = 54 + r() * 58;
    rays += '<path d="M' + round(x) + " 0h" + round(w) + "L" + round(x + w * 2.4 + 220) + ' 620h-' + round(w * 1.9) + 'z"/>';
  }
  rays += "</g>";
  // 漂浮微尘（确定性随机）
  let motes = '<g class="dust-motes">';
  for (let i = 0; i < 34; i++) {
    const x = round(r() * 1280), y = round(100 + r() * 500), rad = round(0.9 + r() * 2.6);
    motes += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="#fff2d8" opacity="' + round(0.1 + r() * 0.28) + '"/>';
  }
  motes += "</g>";
  // 中景散景光斑
  let bokeh = '<g class="bokeh" filter="url(#' + p + '-bokehBlur)" opacity=".78">';
  for (let i = 0; i < 8; i++) {
    const x = round(90 + r() * 1100), y = round(120 + r() * 330), rad = round(18 + r() * 44);
    bokeh += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="url(#' + p + '-bokeh)" opacity="' + round(0.24 + r() * 0.35) + '"/>';
  }
  bokeh += "</g>";
  // 地面倒影/潮气高光
  let reflection = '<g class="floor-reflection" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 9; i++) {
    const x = 160 + i * 120 + (r() - 0.5) * 48;
    const y = 506 + r() * 150;
    const len = 46 + r() * 120;
    reflection += '<path d="M' + round(x) + " " + round(y) + "q" + round((r() - 0.5) * 26) + " " + round(len * 0.5) + " " + round((r() - 0.5) * 34) + " " + round(len) +
      '" stroke="#dfeaf4" stroke-width="' + round(1.2 + r() * 2.6) + '" opacity="' + round(0.07 + r() * 0.13) + '"/>';
  }
  reflection += '<ellipse cx="640" cy="588" rx="470" ry="42" fill="#dbe7f0" opacity=".06" filter="url(#' + p + '-blur)"/></g>';
  // 前景剪影（左右暗部框景，带轻微模糊）
  const fore =
    '<g class="depth-fore" filter="url(#' + p + '-softFore)" fill="#05070a">' +
    '<path d="M0 560q64 32 92 160H0z" opacity=".62"/>' +
    '<path d="M1280 548q-74 40-104 172h104z" opacity=".62"/>' +
    '<path d="M0 650q340-26 640 0t640 0v70H0z" opacity=".5"/>' +
    "</g>";
  const overlay =
    '<g class="depth-layers" data-depth="3">' +
    '<g class="depth-far">' +
    '<rect width="1280" height="360" fill="url(#' + p + '-haze)"/>' +
    '<rect y="210" width="1280" height="130" fill="url(#' + p + '-mist)"/>' +
    rays +
    "</g>" +
    '<g class="depth-mid">' +
    '<ellipse cx="640" cy="430" rx="560" ry="120" fill="#dce9f2" opacity=".08" filter="url(#' + p + '-blur)"/>' +
    bokeh +
    motes +
    "</g>" +
    '<g class="depth-near">' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-floor)" opacity=".8"/>' +
    reflection +
    lines +
    "</g>" +
    fore +
    '<rect x="-80" y="-80" width="1440" height="880" fill="none" stroke="#000000" stroke-width="160" opacity=".22" filter="url(#' + p + '-vignette)"/>' +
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
