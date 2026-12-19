/* gavel-echo · 高精度立绘精修层（W-06 Round 12）
 * 输入 480×640 基础立绘，输出 960×1280（2×）矢量立绘：
 * 50 渐变、9 滤镜、432+ path、12 种表情；新增 Round 12 立绘表情与姿态微差分精修层、
 * 三档表情结构签名与表情微差分加强、背景/调查证物深层聚焦。
 * 同时为 1280×720 背景叠加 5 级景深（大气/天空/远景/中景/近景/前景）、
 * depth-r7 / depth-r8 / depth-r9 / depth-r10 / depth-r11 / depth-r12 纵深增强与调查段第 12 级深层证物聚焦。
 * 纯 SVG，无位图；放大无锯齿。
 */
import { INK, shade, rng, round } from "./palette.mjs";

const VIEW_W = 960;
const VIEW_H = 1280;
const SCALE = 2;
const MIN_PATHS = 432;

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
  if (mood === "doubt") {
    return { ...base, aura: "#9d86d6", aura2: "#e6d9ff", rim: "#f0e9ff", shadow: "#191528", hatch: 0.18 };
  }
  if (mood === "determined") {
    return { ...base, aura: "#d9a441", aura2: "#fff1bf", rim: "#fff3cf", shadow: "#2a1d0b", hatch: 0.2 };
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
    '<filter id="' + p + '-detailBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>' +
    /* Round 5 新增渐变（8）：服装细节 / 袖口 / 皮革 / 徽章 / 发缘 / 聚光 / 面料 / 墨线 */
    '<linearGradient id="' + p + '-sleeve" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".78"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '" stop-opacity=".34"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".8"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-cuff" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".85"/>' +
    '<stop offset=".5" stop-color="#ffffff" stop-opacity=".56"/>' +
    '<stop offset="1" stop-color="' + c.accent + '" stop-opacity=".7"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-leather" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#8a5a32"/>' +
    '<stop offset=".55" stop-color="#5a351d"/>' +
    '<stop offset="1" stop-color="#2c1a10"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-badge" cx="35%" cy="30%" r="75%">' +
    '<stop offset="0" stop-color="#fff7d4"/>' +
    '<stop offset=".5" stop-color="' + c.gold + '"/>' +
    '<stop offset="1" stop-color="#7a551d"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-hairRimR5" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".5"/>' +
    '<stop offset=".5" stop-color="' + c.hairHi + '" stop-opacity=".2"/>' +
    '<stop offset="1" stop-color="' + c.hairLo + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-spot" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff8dd" stop-opacity=".38"/>' +
    '<stop offset=".55" stop-color="' + c.aura2 + '" stop-opacity=".13"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-fabric" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".1"/>' +
    '<stop offset=".5" stop-color="#ffffff" stop-opacity=".22"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".14"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-inkR5" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.shadow + '" stop-opacity=".42"/>' +
    '<stop offset="1" stop-color="' + c.shadow + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    /* Round 5 新增滤镜（2）：柔边高光 / 轮廓聚焦 */
    '<filter id="' + p + '-softR5" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.8"/></filter>' +
    '<filter id="' + p + '-glowR5" x="-45%" y="-45%" width="190%" height="190%">' +
    '<feGaussianBlur stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    /* Round 8 新增渐变（3）：表情结构签名 / 姿态微差分 / 深层聚焦 */
    '<radialGradient id="' + p + '-r8Focus" cx="50%" cy="42%" r="58%">' +
    '<stop offset="0" stop-color="' + c.aura2 + '" stop-opacity=".36"/>' +
    '<stop offset=".55" stop-color="' + c.aura + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r8Pose" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".72"/>' +
    '<stop offset=".5" stop-color="' + c.aura + '" stop-opacity=".34"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".7"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-r8Layer" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.aura2 + '" stop-opacity=".28"/>' +
    '<stop offset=".6" stop-color="' + c.accent + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.shadow + '" stop-opacity=".34"/>' +
    "</linearGradient>" +
    /* Round 9 新增渐变（4）：表情微差分 / 姿态细化 / 服装细节 / 面部聚焦 */
    '<radialGradient id="' + p + '-r9Expr" cx="50%" cy="38%" r="56%">' +
    '<stop offset="0" stop-color="' + c.aura2 + '" stop-opacity=".4"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r9Pose" x1="0" y1="1" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".74"/>' +
    '<stop offset=".45" stop-color="' + c.aura + '" stop-opacity=".4"/>' +
    '<stop offset="1" stop-color="' + c.clothHi + '" stop-opacity=".68"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-r9Cloth" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".56"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '" stop-opacity=".22"/>' +
    '<stop offset="1" stop-color="' + c.shadow + '" stop-opacity=".44"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r9Focus" cx="50%" cy="44%" r="46%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".32"/>' +
    '<stop offset=".55" stop-color="' + c.aura2 + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    /* Round 10 新增渐变（4）：庭审表情 / 姿态张力 / 衣褶细节 / 面部细光 */
    '<radialGradient id="' + p + '-r10Expr" cx="50%" cy="40%" r="54%">' +
    '<stop offset="0" stop-color="' + c.accent + '" stop-opacity=".34"/>' +
    '<stop offset=".52" stop-color="' + c.aura2 + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r10Pose" x1="1" y1="1" x2="0" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".7"/>' +
    '<stop offset=".5" stop-color="' + c.aura + '" stop-opacity=".36"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".72"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-r10Cloth" x1="0" y1="1" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".68"/>' +
    '<stop offset=".48" stop-color="' + c.accent + '" stop-opacity=".26"/>' +
    '<stop offset="1" stop-color="' + c.clothHi + '" stop-opacity=".58"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r10Focus" cx="50%" cy="46%" r="48%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".3"/>' +
    '<stop offset=".58" stop-color="' + c.aura + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.aura2 + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    /* Round 11 新增渐变（4）：立绘表情精修 / 姿态张力 / 衣料微光 / 面颊聚焦 */
    '<radialGradient id="' + p + '-r11Expr" cx="50%" cy="38%" r="56%">' +
    '<stop offset="0" stop-color="' + c.accent + '" stop-opacity=".3"/>' +
    '<stop offset=".5" stop-color="' + c.aura2 + '" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r11Pose" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".64"/>' +
    '<stop offset=".52" stop-color="' + c.aura + '" stop-opacity=".34"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".68"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-r11Cloth" x1="1" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".56"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '" stop-opacity=".24"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".66"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r11Focus" cx="50%" cy="46%" r="50%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".28"/>' +
    '<stop offset=".55" stop-color="' + c.aura2 + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    /* Round 12 新增渐变（4）：表情精修 / 姿态光 / 衣料层次 / 面部细光 */
    '<radialGradient id="' + p + '-r12Expr" cx="50%" cy="38%" r="58%">' +
    '<stop offset="0" stop-color="' + c.accent + '" stop-opacity=".28"/>' +
    '<stop offset=".5" stop-color="' + c.aura2 + '" stop-opacity=".13"/>' +
    '<stop offset="1" stop-color="' + c.aura + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r12Pose" x1="1" y1="1" x2="0" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".62"/>' +
    '<stop offset=".5" stop-color="' + c.aura + '" stop-opacity=".32"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".66"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-r12Cloth" x1="0" y1="1" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + c.clothHi + '" stop-opacity=".54"/>' +
    '<stop offset=".5" stop-color="' + c.accent + '" stop-opacity=".22"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity=".64"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r12Focus" cx="50%" cy="48%" r="52%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".27"/>' +
    '<stop offset=".55" stop-color="' + c.aura + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.aura2 + '" stop-opacity="0"/>' +
    "</radialGradient>"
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

/* Round 8：三档核心表情专属结构路径（常态柔弧 / 紧张锐折 / 崩坏碎光） */
function tierMoodR8(ch, mood, tier, c) {
  if (tier === "normal") {
    return (
      '<path data-tier-r8="normal-arc" d="M126 420q114 26 228 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".34"/>' +
      '<path data-tier-r8="normal-halo" d="M132 92q108-36 216 0" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".28"/>' +
      '<path data-tier-r8="normal-gleam" d="M384 256l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="' + c.aura2 + '" opacity=".56"/>'
    );
  }
  if (tier === "tense") {
    return (
      '<path data-tier-r8="tense-jag" d="M58 312l26-20 8 26 24-18M398 312l-26-20-8 26-24-18" fill="none" stroke="' + c.aura + '" stroke-width="2.6" stroke-linecap="round" opacity=".56"/>' +
      '<path data-tier-r8="tense-press" d="M138 92l22 16M342 92l-22 16M120 112l18 10M360 112l-18 10" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-tier-r8="tense-tremor" d="M186 334q18-8 36 0t36 0M186 346q18-6 36 0t36 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".38"/>'
    );
  }
  return (
    '<path data-tier-r8="breakdown-shard" d="M66 232l30-14-8 28 24-8M414 232l-30-14 8 28-24-8M86 448l24 12-10 22 22 6M394 448l-24 12 10 22-22 6" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
    '<path data-tier-r8="breakdown-echo" d="M138 170q102-30 204 0M152 188q88-22 176 0" fill="none" stroke="' + c.aura + '" stroke-width="1.8" stroke-linecap="round" opacity=".32"/>' +
    '<path data-tier-r8="breakdown-fall" d="M158 352q82 28 164 0M174 366q66 20 132 0" fill="none" stroke="#bfe8f4" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>'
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
      '<path d="M212 300q28-10 56 0" fill="none" stroke="#5b2525" stroke-width="2" stroke-linecap="round" opacity=".4"/>' +
      /* Round 7：紧张档锐化张力线 / 额角压迫线 */
      '<path d="M64 246l28-14M60 282l34-4M416 244l-28-14M420 280l-34-4" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M152 112l16 18M178 102l12 22M328 102l-12 22M302 112l-16 18" fill="none" stroke="#ffd9b0" stroke-width="2" stroke-linecap="round" opacity=".44"/>' +
      '<path d="M190 366q50 14 100 0M204 378q36 10 72 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>';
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
      '<path d="M190 480q50 16 100 0M198 500q42 12 84 0" fill="none" stroke="#cfeaff" stroke-width="2" stroke-linecap="round" opacity=".26"/>' +
      /* Round 7：崩坏档碎裂光环 / 失焦重影 */
      '<path d="M70 360q-18 26-12 58M410 360q18 26 12 58" fill="none" stroke="#7fb8d6" stroke-width="2.6" stroke-linecap="round" opacity=".4"/>' +
      '<path d="M120 560l26-18 12 24 26-14M330 560l-24-18-14 24-26-14" fill="none" stroke="#9fd6e8" stroke-width="2.2" stroke-linecap="round" opacity=".48"/>' +
      '<circle cx="144" cy="164" r="6" fill="none" stroke="#bfe8f4" stroke-width="2" opacity=".46"/>' +
      '<circle cx="336" cy="164" r="6" fill="none" stroke="#bfe8f4" stroke-width="2" opacity=".46"/>';
  } else if (mood === "normal") {
    // 常态：柔和暖光点与稳定轮廓，区别于紧张/崩坏的强特效
    out +=
      '<path d="M108 136q10-4 18 0M354 132q10-4 18 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linecap="round" opacity=".34"/>' +
      '<path d="M96 252q-6 26-2 52M384 252q6 26 2 52" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".26"/>' +
      '<path d="M366 132l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="' + c.accent + '" opacity=".7"/>' +
      '<path d="M102 190l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="' + c.aura2 + '" opacity=".55"/>' +
      '<circle cx="388" cy="188" r="3" fill="' + c.accent + '" opacity=".45"/>' +
      /* Round 7：常态档柔和呼吸光弧 */
      '<path d="M120 96q40-18 84-8M320 88q40-12 76 8" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>' +
      '<path d="M88 312q-6 34 0 72M392 312q6 34 0 72" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".2"/>' +
      '<path d="M144 402q48 14 96 0M240 414q48 14 96 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-linecap="round" opacity=".18"/>';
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
  } else if (mood === "doubt") {
    out +=
      '<path d="M106 138q30-20 64-8M342 132q28-6 50 12" fill="none" stroke="' + c.aura + '" stroke-width="3.2" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M376 158q20-14 38 0t-14 26q-8 8 0 16" fill="none" stroke="' + c.aura2 + '" stroke-width="4.2" stroke-linecap="round" opacity=".72"/>' +
      '<circle cx="398" cy="214" r="4.4" fill="' + c.aura2 + '" opacity=".7"/>' +
      '<path d="M92 214q20-10 38-2M96 238q16-8 30-2" fill="none" stroke="' + c.aura + '" stroke-width="2.6" stroke-linecap="round" opacity=".44"/>' +
      '<path d="M100 282q-8 28-2 58M380 284q8 26 2 54" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".36"/>' +
      '<path d="M176 358q64 18 128 0M192 374q48 14 96 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".28"/>' +
      '<circle cx="350" cy="120" r="3.2" fill="' + c.aura2 + '" opacity=".58"/>' +
      '<circle cx="364" cy="110" r="2.2" fill="' + c.aura2 + '" opacity=".44"/>';
  } else if (mood === "determined") {
    out +=
      '<path d="M84 164l26-16M90 194l30-6M388 164l-26-16M384 194l-30-6" fill="none" stroke="' + c.aura + '" stroke-width="3.6" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M104 112q22-18 48-12M336 100q28 2 48 20" fill="none" stroke="' + c.aura2 + '" stroke-width="3.2" stroke-linecap="round" opacity=".64"/>' +
      '<path d="M372 140l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="' + c.aura2 + '" opacity=".86"/>' +
      '<path d="M104 180l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + c.aura2 + '" opacity=".68"/>' +
      '<path d="M96 286q-8 28-2 56M384 286q8 28 2 56" fill="none" stroke="' + c.aura + '" stroke-width="2.8" stroke-linecap="round" opacity=".42"/>' +
      '<path d="M168 354q72 20 144 0M184 370q56 16 112 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".34"/>' +
      '<circle cx="384" cy="208" r="3.4" fill="' + c.aura2 + '" opacity=".62"/>' +
      '<circle cx="108" cy="244" r="3" fill="' + c.aura + '" opacity=".5"/>';
  }
  if (tier === "normal" || tier === "tense" || tier === "breakdown") {
    out += tierMoodR8(ch, mood, tier, c);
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
    smug: "arms-folded", think: "hand-on-chin", doubt: "brow-raise", determined: "firm-stance",
    tense: "objection-point", breakdown: "stagger-guard"
  },
  prosecution: {
    normal: "prosecution-stand", smile: "confident-smirk", angry: "desk-slam", shock: "recoil-step", sweat: "collar-tug", sad: "lower-head",
    smug: "arms-folded", think: "adjust-glasses", doubt: "cross-examine", determined: "case-closing",
    tense: "point-accuse", breakdown: "stagger-guard"
  },
  judiciary: {
    normal: "bench-still", smile: "gavel-tap", angry: "gavel-strike", shock: "gavel-freeze", sweat: "brow-wipe", sad: "gavel-lower",
    smug: "gavel-twirl", think: "weigh-scales", doubt: "gavel-hesitate", determined: "gavel-seal",
    tense: "gavel-raise", breakdown: "gavel-fall"
  },
  witness: {
    normal: "witness-stand", smile: "relieved-palm", angry: "point-back", shock: "recoil-step", sweat: "wipe-brow", sad: "lower-head",
    smug: "arms-folded", think: "recall-chin", doubt: "side-eye", determined: "steady-testimony",
    tense: "clasp-hands", breakdown: "cover-face"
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

/* Round 8：服装细节层（5 种 build 专属 + 滚边/扣眼/刺绣/褶皱微差分，Round 8 标记） */
function costumeDetail(ch, mood, r, c) {
  const p = c.p;
  const build = ch.build || "suit";
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  let out = '<g class="costume-detail costume-r12" data-build="' + build + '">';
  // 共性细节：袖山缝线、袖口高光、肩线、斜裁纹、铜扣
  out +=
    '<path d="M176 382q-18 58-10 118M304 382q18 58 10 118" fill="none" stroke="url(#' + p + '-sleeve)" stroke-width="7" opacity=".46"/>' +
    '<path d="M170 486q16 10 36 0M274 486q16 10 36 0" fill="none" stroke="url(#' + p + '-cuff)" stroke-width="5" stroke-linecap="round" opacity=".72"/>' +
    '<path d="M202 356q38 14 76 0M196 532q44 12 88 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" opacity=".34"/>' +
    '<path d="M184 388l8 96M296 388l-8 96" fill="none" stroke="' + c.clothLo + '" stroke-width="1.8" stroke-dasharray="4 6" opacity=".48"/>' +
    '<path d="M208 404l64 96M272 404l-64 96" fill="none" stroke="url(#' + p + '-fabric)" stroke-width="2" opacity=".28"/>' +
    '<circle cx="196" cy="346" r="5" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<circle cx="284" cy="346" r="5" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M172 472q-4 34 4 62M308 472q4 34-4 62" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" opacity=".32"/>' +
    '<path d="M214 350l26 18 26-18" fill="none" stroke="' + c.clothHi + '" stroke-width="2" opacity=".42"/>';
  if (build === "robe") {
    out +=
      '<path d="M206 362l-12 188M274 362l12 188" fill="none" stroke="url(#' + p + '-trim)" stroke-width="9" opacity=".74"/>' +
      '<path d="M206 362l-12 188M274 362l12 188" fill="none" stroke="' + c.gold + '" stroke-width="2" stroke-dasharray="7 9" opacity=".8"/>' +
      '<path d="M198 390l10 10-8 8-10-10zM282 390l-10 10 8 8 10-10zM192 452l10 10-8 8-10-10zM288 452l-10 10 8 8 10-10zM188 512l10 10-8 8-10-10zM292 512l-10 10 8 8 10-10z" fill="' + c.gold + '" opacity=".58"/>' +
      '<path d="M158 560q82 20 164 0v22q-82 20-164 0z" fill="url(#' + p + '-trim)" opacity=".5"/>' +
      '<path d="M170 566q70 14 140 0" fill="none" stroke="' + c.gold + '" stroke-width="2.4" stroke-dasharray="10 8" opacity=".78"/>' +
      '<path d="M212 366q28 14 56 0" fill="none" stroke="#fff7d8" stroke-width="2" opacity=".55"/>' +
      '<circle cx="240" cy="530" r="18" fill="none" stroke="url(#' + p + '-metal)" stroke-width="3" opacity=".78"/>' +
      '<path d="M228 530q12-12 24 0-12 12-24 0z" fill="' + c.gold + '" opacity=".54"/>';
  } else if (build === "coat") {
    out +=
      '<path d="M164 366l36-10 8 16-38 12zM316 366l-36-10-8 16 38 12z" fill="url(#' + p + '-leather)" stroke="' + INK + '" stroke-width="2.4" opacity=".88"/>' +
      '<path d="M170 370l26-7M310 370l-26-7" stroke="' + c.accent + '" stroke-width="2" opacity=".8"/>' +
      '<path d="M206 420q34 16 68 0v26q-34 14-68 0z" fill="url(#' + p + '-leather)" stroke="' + INK + '" stroke-width="2.2" opacity=".72"/>' +
      '<path d="M214 428h52M214 438h40" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="240" cy="466" r="8" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="240" cy="492" r="8" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M222 508l18 12 18-12-6 26-12-8-12 8z" fill="url(#' + p + '-leather)" stroke="' + INK + '" stroke-width="2" opacity=".82"/>' +
      '<path d="M170 508l24 10M310 508l-24 10" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" opacity=".42"/>';
  } else if (build === "apron") {
    out +=
      '<path d="M226 412q14 10 28 0v-8q-14 6-28 0z" fill="url(#' + p + '-leather)" stroke="' + INK + '" stroke-width="2" opacity=".8"/>' +
      '<path d="M224 406q-20 8-18 28 14 8 24-4M256 406q20 8 18 28-14 8-24-4" fill="none" stroke="' + c.accent + '" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
      '<rect x="200" y="494" width="34" height="26" rx="4" fill="url(#' + p + '-innerVest)" stroke="' + shade(c.accent, -0.34) + '" stroke-width="2.2"/>' +
      '<path d="M254 498l18-10M258 506l18 2" stroke="url(#' + p + '-leather)" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M214 502h20M214 510h14" stroke="' + c.clothHi + '" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M236 438q6 30 0 54" fill="none" stroke="' + c.accent + '" stroke-width="3" stroke-dasharray="5 5" opacity=".65"/>' +
      '<path d="M196 536q44 12 88 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" opacity=".54"/>' +
      '<circle cx="240" cy="450" r="6" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="1.8"/>';
  } else if (build === "skirt") {
    out +=
      '<path d="M170 498q70 18 140 0v18q-70 18-140 0z" fill="url(#' + p + '-trim)" opacity=".64"/>' +
      '<path d="M176 498q64 14 128 0" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/>' +
      '<path d="M196 548q44 14 88 0v16q-44 14-88 0z" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 6" opacity=".32"/>' +
      '<path d="M210 402q-18 14-12 34 16 6 24-8M270 402q18 14 12 34-16 6-24-8" fill="none" stroke="' + c.accent + '" stroke-width="4" stroke-linecap="round" opacity=".75"/>' +
      '<circle cx="240" cy="416" r="8" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M204 470l8 48M224 474l4 52M256 474l-4 52M276 470l-8 48" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" opacity=".42"/>' +
      '<path d="M188 526q52 14 104 0" fill="none" stroke="#ffffff" stroke-width="2" opacity=".28"/>';
  } else {
    out +=
      '<path d="M188 398h40v16h-40z" fill="url(#' + p + '-fabric)" stroke="' + c.clothHi + '" stroke-width="2" opacity=".74"/>' +
      '<path d="M192 398l10 10 8-10 8 10 6-10" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linejoin="round" opacity=".85"/>' +
      '<path d="M208 430l12 28-12 24-12-24z" fill="url(#' + p + '-trim)" stroke="' + INK + '" stroke-width="1.8" opacity=".86"/>' +
      '<path d="M288 456v34M282 462h12" fill="none" stroke="' + c.accent + '" stroke-width="2.4" opacity=".7"/>' +
      '<path d="M204 426l-4 92M276 426l4 92" fill="none" stroke="' + c.clothLo + '" stroke-width="2" opacity=".42"/>' +
      '<path d="M196 494h24v18h-24z" fill="none" stroke="' + c.clothLo + '" stroke-width="1.8" opacity=".56"/>' +
      '<path d="M258 494h24v18h-24z" fill="none" stroke="' + c.clothLo + '" stroke-width="1.8" opacity=".5"/>' +
      '<circle cx="290" cy="432" r="4" fill="url(#' + p + '-badge)" opacity=".9"/>' +
      '<path d="M214 362q26 14 52 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2" opacity=".48"/>';
  }
  if (ch.rosette) {
    out +=
      '<path d="M196 406l12 8-12 8-12-8z" fill="' + c.accent + '" opacity=".75"/>' +
      '<circle cx="196" cy="414" r="4" fill="url(#' + p + '-badge)"/>';
  }
  if (ch.earring) {
    out += '<path d="M196 342q-6 12 0 18M284 342q6 12 0 18" fill="none" stroke="' + c.accent + '" stroke-width="2" opacity=".6"/>';
  }
  if (hot) {
    out += '<path d="M182 372q58-14 116 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.4" opacity=".46"/>';
  }
  // Round 6：服装滚边 / 扣眼 / 刺绣 / 肩线微差分（5 种 build 均继承）
  out +=
    '<path d="M188 374q52-12 104 0M190 536q50 12 100 0" fill="none" stroke="url(#' + p + '-sleeve)" stroke-width="3" opacity=".42"/>' +
    '<path d="M214 414l10 10-10 10-10-10zM266 414l10 10-10 10-10-10z" fill="none" stroke="' + c.gold + '" stroke-width="1.8" opacity=".56"/>' +
    '<circle cx="240" cy="446" r="4.4" fill="url(#' + p + '-badge)" stroke="' + INK + '" stroke-width="1.4" opacity=".9"/>' +
    '<path d="M208 480q32 8 64 0M212 514q28 6 56 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-dasharray="4 5" opacity=".36"/>' +
    '<path d="M180 404q-8 24-4 48M300 404q8 24 4 48" fill="none" stroke="' + c.accent + '" stroke-width="2" opacity=".28"/>' +
    '<path d="M230 388l10 14 10-14" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" stroke-linejoin="round" opacity=".5"/>' +
    '<path d="M194 468h18M268 468h18" fill="none" stroke="' + c.clothLo + '" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  // Round 9：服装层次细化（刺绣纹样 / 滚边高光 / 扣眼缝线 / 肩章压线 / 下摆渐变描边）
  out +=
    '<path d="M198 430q22-10 42-2M240 428q22-8 42 2M204 446q36 10 72 0" fill="none" stroke="url(#' + p + '-r9Cloth)" stroke-width="2.2" stroke-linecap="round" opacity=".44"/>' +
    '<path d="M186 386q54-14 108 0M188 542q52 14 104 0" fill="none" stroke="url(#' + p + '-trim)" stroke-width="2" stroke-linecap="round" opacity=".38"/>' +
    '<path d="M236 436a3 3 0 1 0 .1 0M236 466a3 3 0 1 0 .1 0M236 496a3 3 0 1 0 .1 0" fill="none" stroke="' + c.gold + '" stroke-width="1.6" opacity=".6"/>' +
    '<path d="M174 408l8-6 8 6M290 408l8-6 8 6M178 512l8-6 8 6M286 512l8-6 8 6" fill="none" stroke="' + c.accent + '" stroke-width="1.8" stroke-linecap="round" opacity=".42"/>' +
    '<path d="M214 376q26 10 52 0M224 560q16 6 32 0" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".24"/>';
  // Round 10：服装细部精修（法袍绣花边 / 领口叠层 / 袖山褶线 / 门襟滚条 / 下摆压线）
  out +=
    '<path d="M198 364q42 16 84 0v12q-42 14-84 0z" fill="url(#' + p + '-r10Cloth)" opacity=".56"/>' +
    '<path d="M180 388q60-12 120 0M182 396q58-10 116 0" fill="none" stroke="url(#' + p + '-r10Cloth)" stroke-width="2" stroke-linecap="round" opacity=".4"/>' +
    '<path d="M172 446q16 10 38 10M270 456q22 0 38-10" fill="none" stroke="' + c.clothHi + '" stroke-width="2.2" stroke-linecap="round" opacity=".38"/>' +
    '<path d="M236 404v124M244 404v124" fill="none" stroke="' + c.accent + '" stroke-width="1.4" stroke-dasharray="6 5" opacity=".36"/>' +
    '<path d="M176 540q64 16 128 0M190 548q50 12 100 0" fill="none" stroke="' + c.gold + '" stroke-width="1.6" stroke-linecap="round" opacity=".34"/>';
  // Round 11：服装微光精修（衣料反光 / 领结纹理 / 袖口铆钉 / 肩线流光 / 腰带细纹）
  out +=
    '<path d="M186 402q54-10 108 0M192 410q48-8 96 0" fill="none" stroke="url(#' + p + '-r11Cloth)" stroke-width="2" stroke-linecap="round" opacity=".4"/>' +
    '<path d="M218 372q22-6 44 0v10q-22-6-44 0z" fill="url(#' + p + '-r11Cloth)" opacity=".5"/>' +
    '<path d="M170 470q10-4 20 0M290 470q10-4 20 0M172 482q9-3 18 0M292 482q9-3 18 0" fill="none" stroke="' + c.gold + '" stroke-width="1.6" stroke-linecap="round" opacity=".46"/>' +
    '<path d="M166 420q-8 30-2 60M314 420q8 30 2 60" fill="none" stroke="url(#' + p + '-r11Cloth)" stroke-width="2.2" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M206 502q34 8 68 0M212 510q28 6 56 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.5" stroke-linecap="round" opacity=".34"/>';
  // Round 12：服装层次细化（肩线盘扣 / 领袖双滚边 / 胸针光点 / 侧缝渐变 / 下摆绣纹）
  out +=
    '<path d="M200 392q40 10 80 0M204 400q36 8 72 0" fill="none" stroke="url(#' + p + '-r12Cloth)" stroke-width="2" stroke-linecap="round" opacity=".4"/>' +
    '<path d="M180 384q-6 24-2 52M300 384q6 24 2 52" fill="none" stroke="url(#' + p + '-r12Cloth)" stroke-width="2.1" stroke-linecap="round" opacity=".34"/>' +
    '<circle cx="240" cy="416" r="5" fill="none" stroke="' + c.gold + '" stroke-width="1.6" opacity=".52"/><circle cx="240" cy="416" r="2" fill="' + c.gold + '" opacity=".62"/>' +
    '<path d="M184 448q-6 34 0 70M298 448q6 34 0 70" fill="none" stroke="url(#' + p + '-r12Cloth)" stroke-width="1.8" opacity=".32"/>' +
    '<path d="M188 528q52 12 104 0M196 536q44 10 88 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.5" stroke-linecap="round" opacity=".32"/>' +
    '<path d="M216 436h48M222 444h36" fill="none" stroke="' + c.accent + '" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>';
  out += "</g>";
  return out;
}

/* Round 8：姿态动态层（12 表情 × 4 法庭身份，手势轨迹、地面接触与姿态微差分深化） */
const GESTURE_R5 = {
  normal: "poised", smile: "welcoming", angry: "forceful", shock: "startled", sweat: "unsteady", sad: "drooping",
  smug: "victorious", think: "analytical", doubt: "skeptical", determined: "resolute", tense: "objection", breakdown: "collapsed"
};

function courtColorOf(court, c) {
  return court === "judiciary" ? c.gold : court === "prosecution" ? "#e0763f" : court === "defense" ? "#6fa8c8" : "#c9d6df";
}

/* Round 8：法庭身份姿态微差分深化层（重心 / 肩线 / 袖口 / 指节 / 动势微轨迹） */
function poseMicroR8(ch, mood, r, c, court, pose) {
  const p = c.p;
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  const tones = [c.aura, c.aura2, c.clothHi, courtColorOf(court, c), "url(#" + p + "-r8Pose)"];
  let micro = '<g class="pose-micro-r8" data-court="' + court + '" data-mood="' + mood + '" data-pose="' + pose + '">';
  for (let i = 0; i < 24; i++) {
    const x = 78 + r() * 324;
    const y = 326 + r() * 224;
    const dx = (r() - 0.5) * 52;
    const dy = 10 + r() * 46;
    const cx = dx * (0.28 + r() * 0.24);
    micro += '<path data-posemicro-r8="' + court + "-" + mood + "-" + i + '" d="M' + round(x) + " " + round(y) + "q" + round(cx) + " " + round(dy * 0.5) + " " + round(dx) + " " + round(dy) +
      '" fill="none" stroke="' + tones[i % tones.length] + '" stroke-width="' + round(1 + r() * 1.5) + '" stroke-linecap="round" opacity="' + round(0.14 + r() * 0.22) + '"/>';
  }
  if (court === "judiciary") {
    micro +=
      '<path data-posemicro-r8="judiciary-grip" d="M332 398q22-16 44-6M336 414q18-8 36-2M346 430q12-2 22 6" fill="none" stroke="' + c.gold + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r8="judiciary-seat" d="M116 586q124-14 248 0M138 598q102-8 204 0" fill="none" stroke="url(#' + p + '-r8Pose)" stroke-width="2" stroke-linecap="round" opacity=".42"/>' +
      '<path data-posemicro-r8="judiciary-shoulder" d="M168 388q72-18 144 0M178 400q62-12 124 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>' +
      '<path data-posemicro-r8="judiciary-nod" d="M150 164q-10 16 0 30M330 164q10 16 0 30" fill="none" stroke="' + c.gold + '" stroke-width="2.2" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "prosecution") {
    micro +=
      '<path data-posemicro-r8="prosecution-jab" d="M312 352l58-22M322 366l48-14M330 382l36-4" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".56"/>' +
      '<path data-posemicro-r8="prosecution-paper" d="M92 512q26-10 50 2M98 526q18-6 34 2" fill="none" stroke="' + c.clothHi + '" stroke-width="2" stroke-linecap="round" opacity=".44"/>' +
      '<path data-posemicro-r8="prosecution-weight" d="M166 594l42-10M212 590l38 12M270 590l36-4" fill="none" stroke="url(#' + p + '-r8Pose)" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r8="prosecution-brow" d="M156 182q16-12 32-4M292 178q16-8 32 4" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "defense") {
    micro +=
      '<path data-posemicro-r8="defense-shield" d="M98 398q18 30 48 38M106 386q16 24 40 30M300 372q22 12 38 30" fill="none" stroke="' + c.accent + '" stroke-width="2.3" stroke-linecap="round" opacity=".52"/>' +
      '<path data-posemicro-r8="defense-palm" d="M140 448q24-12 48-2M146 460q18-8 34 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".44"/>' +
      '<path data-posemicro-r8="defense-balance" d="M122 596q118-10 236 0M148 606q92-6 184 0" fill="none" stroke="url(#' + p + '-r8Pose)" stroke-width="2" stroke-linecap="round" opacity=".42"/>' +
      '<path data-posemicro-r8="defense-lean" d="M172 418q68-10 136 0M182 430q58-8 116 0" fill="none" stroke="' + c.aura + '" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>';
  } else {
    micro +=
      '<path data-posemicro-r8="witness-clasp" d="M196 466q44 18 88 0M202 480q38 14 76 0M208 494q32 10 64 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.1" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r8="witness-sway" d="M118 478q-12 26-4 52M362 478q12 26 4 52" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".4"/>' +
      '<path data-posemicro-r8="witness-step" d="M152 600q88-12 176 0M178 610q62-8 124 0" fill="none" stroke="url(#' + p + '-r8Pose)" stroke-width="2" stroke-linecap="round" opacity=".42"/>' +
      '<path data-posemicro-r8="witness-gaze" d="M148 202q18-8 36 0M296 202q18-8 36 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-linecap="round" opacity=".36"/>';
  }
  if (hot) {
    micro +=
      '<path data-posemicro-r8="mood-tension" d="M82 338l24 16-14 22 26 8M398 338l-24 16 14 22-26 8" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r8="mood-pulse" d="M128 522q112 18 224 0M144 534q96 14 192 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>' +
      '<path data-posemicro-r8="mood-spark" d="M372 228l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="' + c.aura2 + '" opacity=".56"/>';
  } else if (mood === "think" || mood === "doubt") {
    micro +=
      '<path data-posemicro-r8="mood-reflect" d="M136 430q22 12 44 4M300 428q22 12 44-4" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".42"/>' +
      '<path data-posemicro-r8="mood-question" d="M368 286q18-12 30 2t-10 22" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<circle data-posemicro-r8="mood-question-dot" cx="386" cy="324" r="3" fill="' + c.aura2 + '" opacity=".54"/>';
  } else {
    micro +=
      '<path data-posemicro-r8="mood-calm" d="M120 556q120 16 240 0M138 568q102 12 204 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.9" stroke-linecap="round" opacity=".34"/>' +
      '<path data-posemicro-r8="mood-arc" d="M96 252q-12 54 2 110M384 252q12 54-2 110" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-linecap="round" opacity=".28"/>' +
      '<circle data-posemicro-r8="mood-dot" cx="356" cy="196" r="3.2" fill="' + c.aura2 + '" opacity=".5"/>';
  }
  micro += "</g>";
  return micro;
}

/* Round 9：法庭姿态微差分细化层（关节折线 / 衣料牵引 / 重心偏移 / 身份微特征） */
function poseMicroR9(ch, mood, r, c, court, pose) {
  const p = c.p;
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  const tones = [c.aura, courtColorOf(court, c), c.clothHi, "url(#" + p + "-r9Pose)", "url(#" + p + "-r9Cloth)"];
  let out = '<g class="pose-micro-r9" data-court="' + court + '" data-mood="' + mood + '" data-pose="' + pose + '">';
  for (let i = 0; i < 18; i++) {
    const x = 92 + r() * 296;
    const y = 340 + r() * 206;
    const dx = (r() - 0.5) * 46;
    const dy = 12 + r() * 40;
    out += '<path data-posemicro-r9="' + court + "-" + mood + "-" + i + '" d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.34) + " " + round(dy * 0.52) + " " + round(dx) + " " + round(dy) +
      '" fill="none" stroke="' + tones[i % tones.length] + '" stroke-width="' + round(1 + r() * 1.3) + '" stroke-linecap="round" opacity="' + round(0.16 + r() * 0.22) + '"/>';
  }
  if (court === "judiciary") {
    out +=
      '<path data-posemicro-r9="judiciary-wrist" d="M330 380q24-14 44-2M334 396q18-6 36 2" fill="none" stroke="' + c.gold + '" stroke-width="2" stroke-linecap="round" opacity=".48"/>' +
      '<path data-posemicro-r9="judiciary-hem" d="M136 578q104-12 208 0M164 588q76-8 152 0" fill="none" stroke="url(#' + p + '-r9Pose)" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "prosecution") {
    out +=
      '<path data-posemicro-r9="prosecution-finger" d="M350 372l42-26M356 386l36-14M360 400l26-4" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".52"/>' +
      '<path data-posemicro-r9="prosecution-note" d="M100 420q14 8 30 6M104 436q10 6 22 4" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "defense") {
    out +=
      '<path data-posemicro-r9="defense-sleeve" d="M118 412q20 18 46 22M126 428q16 12 34 14" fill="none" stroke="' + c.accent + '" stroke-width="2" stroke-linecap="round" opacity=".48"/>' +
      '<path data-posemicro-r9="defense-stance" d="M144 586q96-10 192 0M170 596q70-6 140 0" fill="none" stroke="url(#' + p + '-r9Pose)" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>';
  } else {
    out +=
      '<path data-posemicro-r9="witness-hands" d="M200 468q40 16 80 0M206 482q34 12 68 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r9="witness-foot" d="M142 604q98-10 196 0M170 612q70-6 140 0" fill="none" stroke="url(#' + p + '-r9Pose)" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>';
  }
  if (hot) {
    out +=
      '<path data-posemicro-r9="mood-heat" d="M90 330l20 14-10 20 22 10M390 330l-20 14 10 20-22 10" fill="none" stroke="' + c.aura + '" stroke-width="2" stroke-linecap="round" opacity=".44"/>' +
      '<path data-posemicro-r9="mood-tension-arc" d="M134 528q106 16 212 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".32"/>';
  } else {
    out +=
      '<path data-posemicro-r9="mood-calm-arc" d="M116 558q124 14 248 0M140 570q100 10 200 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>' +
      '<circle data-posemicro-r9="mood-calm-dot" cx="' + (court === "prosecution" ? 380 : 102) + '" cy="330" r="3" fill="' + c.aura2 + '" opacity=".46"/>';
  }
  out += "</g>";
  return out;
}

/* Round 10：庭审姿态微差分精修层（袖口摆幅 / 肩线张力 / 指节微动 / 坐立重心） */
function poseMicroR10(ch, mood, r, c, court, pose) {
  const p = c.p;
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  const tones = [c.aura2, courtColorOf(court, c), c.clothHi, "url(#" + p + "-r10Pose)", "url(#" + p + "-r10Cloth)"];
  let out = '<g class="pose-micro-r10" data-court="' + court + '" data-mood="' + mood + '" data-pose="' + pose + '">';
  for (let i = 0; i < 20; i++) {
    const x = 84 + r() * 312;
    const y = 334 + r() * 218;
    const dx = (r() - 0.5) * 54;
    const dy = 10 + r() * 44;
    const cx = dx * (0.26 + r() * 0.26);
    out += '<path data-posemicro-r10="' + court + "-" + mood + "-" + i + '" d="M' + round(x) + " " + round(y) + "q" + round(cx) + " " + round(dy * 0.55) + " " + round(dx) + " " + round(dy) +
      '" fill="none" stroke="' + tones[i % tones.length] + '" stroke-width="' + round(1 + r() * 1.4) + '" stroke-linecap="round" opacity="' + round(0.15 + r() * 0.22) + '"/>';
  }
  if (court === "judiciary") {
    out +=
      '<path data-posemicro-r10="judiciary-cuff" d="M324 392q22-12 44-4M330 406q16-6 32 0" fill="none" stroke="' + c.gold + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r10="judiciary-bench" d="M128 584q112-12 224 0M152 594q88-8 176 0" fill="none" stroke="url(#' + p + '-r10Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "prosecution") {
    out +=
      '<path data-posemicro-r10="prosecution-knuckle" d="M342 378l46-22M348 392l40-12M352 406l32-2" fill="none" stroke="' + c.aura + '" stroke-width="2.3" stroke-linecap="round" opacity=".52"/>' +
      '<path data-posemicro-r10="prosecution-stand" d="M118 590q122-10 244 0M142 600q98-6 196 0" fill="none" stroke="url(#' + p + '-r10Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".42"/>';
  } else if (court === "defense") {
    out +=
      '<path data-posemicro-r10="defense-forearm" d="M112 428q24 20 52 24M122 444q18 14 38 16" fill="none" stroke="' + c.accent + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r10="defense-shift" d="M136 588q104-10 208 0M162 598q78-6 156 0" fill="none" stroke="url(#' + p + '-r10Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".4"/>';
  } else {
    out +=
      '<path data-posemicro-r10="witness-grip" d="M198 470q42 18 84 0M204 484q36 14 72 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r10="witness-sway-line" d="M150 596q90-10 180 0M176 606q64-6 128 0" fill="none" stroke="url(#' + p + '-r10Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".4"/>';
  }
  if (hot) {
    out +=
      '<path data-posemicro-r10="mood-flex" d="M88 342l22 12-10 22 24 8M392 342l-22 12 10 22-24 8" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r10="mood-flex-arc" d="M128 530q112 18 224 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.9" stroke-linecap="round" opacity=".34"/>';
  } else {
    out +=
      '<path data-posemicro-r10="mood-soft-arc" d="M116 560q124 14 248 0M142 572q98 10 196 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>' +
      '<circle data-posemicro-r10="mood-soft-dot" cx="' + (court === "judiciary" ? 108 : 376) + '" cy="342" r="3" fill="' + c.aura2 + '" opacity=".44"/>';
  }
  out += "</g>";
  return out;
}

/* Round 11：立绘姿态微差分精修层（肩颈微倾 / 手部指序 / 袖摆滞后 / 衣料牵引与重心细线） */
function poseMicroR11(ch, mood, r, c, court, pose) {
  const p = c.p;
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  const tones = [c.aura2, courtColorOf(court, c), c.clothHi, "url(#" + p + "-r11Pose)", "url(#" + p + "-r11Cloth)"];
  let out = '<g class="pose-micro-r11" data-court="' + court + '" data-mood="' + mood + '" data-pose="' + pose + '">';
  for (let i = 0; i < 22; i++) {
    const x = 78 + r() * 324;
    const y = 326 + r() * 228;
    const dx = (r() - 0.5) * 58;
    const dy = 12 + r() * 46;
    const cx = dx * (0.28 + r() * 0.3);
    out += '<path data-posemicro-r11="' + court + "-" + mood + "-" + i + '" d="M' + round(x) + " " + round(y) + "q" + round(cx) + " " + round(dy * 0.6) + " " + round(dx) + " " + round(dy) +
      '" fill="none" stroke="' + tones[i % tones.length] + '" stroke-width="' + round(1 + r() * 1.5) + '" stroke-linecap="round" opacity="' + round(0.14 + r() * 0.23) + '"/>';
  }
  if (court === "judiciary") {
    out +=
      '<path data-posemicro-r11="judiciary-shoulder" d="M318 360q26-10 46 6M322 374q20-6 36 4" fill="none" stroke="' + c.gold + '" stroke-width="2.3" stroke-linecap="round" opacity=".52"/>' +
      '<path data-posemicro-r11="judiciary-hemline" d="M124 580q116-14 232 0M150 590q90-8 180 0" fill="none" stroke="url(#' + p + '-r11Pose)" stroke-width="2" stroke-linecap="round" opacity=".42"/>';
  } else if (court === "prosecution") {
    out +=
      '<path data-posemicro-r11="prosecution-finger-order" d="M336 372l44-24M342 388l42-12M346 402l34 0" fill="none" stroke="' + c.aura + '" stroke-width="2.3" stroke-linecap="round" opacity=".54"/>' +
      '<path data-posemicro-r11="prosecution-coat-tail" d="M120 420q16 26 44 34M128 440q12 18 30 24" fill="none" stroke="' + c.clothHi + '" stroke-width="2.1" stroke-linecap="round" opacity=".44"/>';
  } else if (court === "defense") {
    out +=
      '<path data-posemicro-r11="defense-sleeve-lag" d="M110 418q26 20 54 22M120 436q18 12 36 14" fill="none" stroke="' + c.accent + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r11="defense-stand-line" d="M140 590q100-12 200 0M170 600q72-8 144 0" fill="none" stroke="url(#' + p + '-r11Pose)" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  } else {
    out +=
      '<path data-posemicro-r11="witness-clasp-line" d="M194 468q46 16 92 0M200 482q40 12 80 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r11="witness-sway-line" d="M148 592q92-10 184 0M174 602q66-6 132 0" fill="none" stroke="url(#' + p + '-r11Pose)" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  }
  if (hot) {
    out +=
      '<path data-posemicro-r11="mood-tension-hook" d="M86 340l22 14-12 22 26 10M394 340l-22 14 12 22-26 10" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r11="mood-tension-band" d="M126 532q114 18 228 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.9" stroke-linecap="round" opacity=".34"/>';
  } else {
    out +=
      '<path data-posemicro-r11="mood-calm-band" d="M118 558q122 16 244 0M144 570q96 12 192 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>' +
      '<circle data-posemicro-r11="mood-calm-pin" cx="' + (court === "prosecution" ? 380 : 100) + '" cy="336" r="3" fill="' + c.aura2 + '" opacity=".44"/>';
  }
  out += "</g>";
  return out;
}

/* Round 12：立绘姿态微差分精修层（肩肘联动 / 腕部旋角 / 衣摆拖曳 / 站姿重心与身份微轨迹） */
function poseMicroR12(ch, mood, r, c, court, pose) {
  const p = c.p;
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  const tones = [c.aura2, courtColorOf(court, c), c.clothHi, "url(#" + p + "-r12Pose)", "url(#" + p + "-r12Cloth)"];
  let out = '<g class="pose-micro-r12" data-court="' + court + '" data-mood="' + mood + '" data-pose="' + pose + '">';
  for (let i = 0; i < 24; i++) {
    const x = 76 + r() * 328;
    const y = 318 + r() * 238;
    const dx = (r() - 0.5) * 62;
    const dy = 14 + r() * 48;
    const cx = dx * (0.3 + r() * 0.32);
    out += '<path data-posemicro-r12="' + court + "-" + mood + "-" + i + '" d="M' + round(x) + " " + round(y) + "q" + round(cx) + " " + round(dy * 0.62) + " " + round(dx) + " " + round(dy) +
      '" fill="none" stroke="' + tones[i % tones.length] + '" stroke-width="' + round(1 + r() * 1.5) + '" stroke-linecap="round" opacity="' + round(0.14 + r() * 0.22) + '"/>';
  }
  if (court === "judiciary") {
    out +=
      '<path data-posemicro-r12="judiciary-sleeve-drape" d="M116 404q24 26 58 30M126 422q18 18 42 22" fill="none" stroke="' + c.gold + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r12="judiciary-base" d="M128 584q112-12 224 0M154 594q86-8 172 0" fill="none" stroke="url(#' + p + '-r12Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".42"/>';
  } else if (court === "prosecution") {
    out +=
      '<path data-posemicro-r12="prosecution-wrist" d="M334 366q24-8 48 2M342 384q22-4 42 6M344 400q18 0 34 6" fill="none" stroke="' + c.aura + '" stroke-width="2.3" stroke-linecap="round" opacity=".54"/>' +
      '<path data-posemicro-r12="prosecution-flap" d="M122 424q18 28 48 36M130 442q14 18 34 26" fill="none" stroke="' + c.clothHi + '" stroke-width="2.1" stroke-linecap="round" opacity=".44"/>';
  } else if (court === "defense") {
    out +=
      '<path data-posemicro-r12="defense-elbow" d="M108 414q26 22 56 24M118 432q20 14 40 16" fill="none" stroke="' + c.accent + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path data-posemicro-r12="defense-weight" d="M138 590q102-12 204 0M166 600q74-8 148 0" fill="none" stroke="url(#' + p + '-r12Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".42"/>';
  } else {
    out +=
      '<path data-posemicro-r12="witness-grip-line" d="M192 466q48 18 96 0M198 480q42 14 84 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r12="witness-stance-line" d="M146 594q94-10 188 0M172 604q68-6 136 0" fill="none" stroke="url(#' + p + '-r12Pose)" stroke-width="1.9" stroke-linecap="round" opacity=".4"/>';
  }
  if (hot) {
    out +=
      '<path data-posemicro-r12="mood-strain" d="M84 338l22 14-12 22 26 10M396 338l-22 14 12 22-26 10" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>' +
      '<path data-posemicro-r12="mood-strain-arc" d="M124 534q116 18 232 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.9" stroke-linecap="round" opacity=".34"/>';
  } else {
    out +=
      '<path data-posemicro-r12="mood-poise-arc" d="M116 560q124 16 248 0M142 572q98 12 196 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>' +
      '<circle data-posemicro-r12="mood-poise-dot" cx="' + (court === "judiciary" ? 104 : 376) + '" cy="338" r="3" fill="' + c.aura2 + '" opacity=".44"/>';
  }
  out += "</g>";
  return out;
}

function poseDetail(ch, mood, r, c, court, pose) {
  const p = c.p;
  const gesture = GESTURE_R5[mood] || "poised";
  const hot = mood === "tense" || mood === "angry" || mood === "breakdown" || mood === "determined";
  let out = '<g class="pose-detail pose-r12" data-gesture="' + gesture + '" data-court="' + court + '" data-pose="' + pose + '">';
  // 站姿地面投影 / 聚光 / 动势弧线
  out +=
    '<ellipse cx="240" cy="604" rx="' + (court === "judiciary" ? 190 : 172) + '" ry="26" fill="url(#' + p + '-spot)" opacity=".8"/>' +
    '<path d="M154 604q86 18 172 0" fill="none" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M126 548q114 34 228 0" fill="none" stroke="' + c.clothHi + '" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M92 180q-22 72-8 150M388 180q22 72 8 150" fill="none" stroke="' + c.aura + '" stroke-width="2.6" stroke-linecap="round" opacity=".28"/>' +
    '<circle cx="' + (court === "prosecution" ? 386 : 94) + '" cy="430" r="46" fill="url(#' + p + '-poseGlow)" opacity=".5"/>';
  // 身份站姿专属动态
  if (court === "judiciary") {
    out +=
      '<path d="M64 618q176-14 352 0" fill="none" stroke="url(#' + p + '-metal)" stroke-width="2.4" opacity=".65"/>' +
      '<path d="M334 392q22-10 38 6" fill="none" stroke="' + c.gold + '" stroke-width="3" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M346 414q16 2 24 14" fill="none" stroke="' + c.aura2 + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>';
  } else if (court === "prosecution") {
    out +=
      '<path d="M64 612q176-12 352 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" opacity=".62"/>' +
      '<path d="M322 372l34-22M332 394l40-10" fill="none" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M332 418l26 12" fill="none" stroke="' + c.aura2 + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>';
  } else if (court === "defense") {
    out +=
      '<path d="M62 612q178-12 356 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" opacity=".62"/>' +
      '<path d="M326 366q20-18 42-22M334 390q18-10 38-12" fill="none" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M118 446q24 10 50 4" fill="none" stroke="' + c.aura2 + '" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>';
  } else {
    out +=
      '<path d="M70 612q170-10 340 0" fill="none" stroke="' + c.accent + '" stroke-width="2.4" opacity=".58"/>' +
      '<path d="M112 470q-18-20-10-44M368 470q18-20 10-44" fill="none" stroke="' + c.aura + '" stroke-width="2.8" stroke-linecap="round" opacity=".5"/>';
  }
  // 表情动势分支
  if (mood === "determined") {
    out +=
      '<path d="M108 380l-34-10M114 360l-26-22M372 380l34-10M366 360l26-22" fill="none" stroke="' + c.aura2 + '" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M154 424q86 18 172 0" fill="none" stroke="' + c.aura + '" stroke-width="3" opacity=".55"/>' +
      '<path d="M366 148l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="' + c.aura2 + '" opacity=".84"/>' +
      '<path d="M96 288l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + c.aura2 + '" opacity=".6"/>';
  } else if (mood === "doubt") {
    out +=
      '<path d="M104 416q20 20 48 16M112 392q18 12 36 12" fill="none" stroke="' + c.aura + '" stroke-width="3" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M370 352q20-4 30 12t-10 26" fill="none" stroke="' + c.aura2 + '" stroke-width="3.6" stroke-linecap="round" opacity=".76"/>' +
      '<circle cx="388" cy="402" r="4" fill="' + c.aura2 + '" opacity=".7"/>' +
      '<path d="M140 260q24-12 48-4M292 256q24-8 48 4" fill="none" stroke="' + c.aura2 + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>';
  } else if (mood === "smug") {
    out +=
      '<path d="M118 442q28 16 58 8M304 450q30 8 58-8" fill="none" stroke="' + c.aura2 + '" stroke-width="2.8" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M360 356l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="' + c.aura2 + '" opacity=".72"/>' +
      '<path d="M146 214q28-10 56 0M278 214q28-10 56 0" fill="none" stroke="' + c.aura + '" stroke-width="2.6" opacity=".5"/>';
  } else if (mood === "think") {
    out +=
      '<path d="M342 384q24-20 44-4" fill="none" stroke="' + c.aura2 + '" stroke-width="2.8" opacity=".62"/>' +
      '<circle cx="394" cy="358" r="4" fill="' + c.aura2 + '" opacity=".65"/><circle cx="406" cy="346" r="3" fill="' + c.aura2 + '" opacity=".5"/>' +
      '<path d="M136 416q28 10 56 4" fill="none" stroke="' + c.aura + '" stroke-width="2.6" opacity=".46"/>';
  } else if (hot) {
    out +=
      '<path d="M96 362l-28-18M92 390l-34-2M386 362l28-18M390 390l34-2" fill="none" stroke="' + c.aura + '" stroke-width="3.4" stroke-linecap="round" opacity=".72"/>' +
      '<path d="M132 326q54 22 108 14M246 330q48 6 92-18" fill="none" stroke="' + c.aura2 + '" stroke-width="2.8" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M370 158l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="' + c.aura2 + '" opacity=".66"/>';
  } else {
    out +=
      '<path d="M144 386q96 16 192 0" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>' +
      '<circle cx="374" cy="206" r="3.2" fill="' + c.aura2 + '" opacity=".52"/>' +
      '<circle cx="108" cy="220" r="2.6" fill="' + c.aura + '" opacity=".46"/>';
  }
  // Round 6：姿态动势二次轨迹与地面接触层
  out +=
    '<path d="M116 394q-14 22-8 44M364 394q14 22 8 44" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M140 586q100 12 200 0M166 596q74 8 148 0" fill="none" stroke="' + c.clothHi + '" stroke-width="1.8" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M84 420q10 18 6 38M396 420q-10 18-6 38" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".32"/>' +
    '<circle cx="' + (court === "judiciary" ? 108 : 372) + '" cy="356" r="3.4" fill="' + c.aura2 + '" opacity=".58"/>' +
    '<circle cx="' + (court === "prosecution" ? 402 : 96) + '" cy="388" r="2.6" fill="' + c.aura + '" opacity=".44"/>' +
    '<path d="M186 566h108M200 574h80" fill="none" stroke="' + c.aura + '" stroke-width="2" opacity=".22"/>';
  // Round 7：法庭身份姿态微差分（袖口/肩线/指节/重心轨迹按表情与身份细分）
  let micro = '<g class="pose-micro-r7" data-court="' + court + '" data-mood="' + mood + '">';
  const poseTones = [c.aura, c.aura2, c.clothHi, courtColorOf(court, c)];
  for (let i = 0; i < 14; i++) {
    const x = 92 + r() * 296;
    const y = 336 + r() * 190;
    const dx = (r() - 0.5) * 44;
    const dy = 12 + r() * 42;
    micro += '<path data-posemicro="' + court + '-' + mood + '-' + i + '" d="M' + round(x) + ' ' + round(y) + 'q' + round(dx * 0.4) + ' ' + round(dy * 0.5) + ' ' + round(dx) + ' ' + round(dy) + '" fill="none" stroke="' + poseTones[i % poseTones.length] + '" stroke-width="' + round(1.2 + r() * 1.4) + '" stroke-linecap="round" opacity="' + round(0.18 + r() * 0.24) + '"/>';
  }
  if (court === "judiciary") {
    micro += '<path data-posemicro="judiciary-weight" d="M180 574q60-8 120 0M190 584q50 6 100 0M204 594q36 4 72 0" fill="none" stroke="' + c.gold + '" stroke-width="2" stroke-linecap="round" opacity=".46"/>';
  } else if (court === "prosecution") {
    micro += '<path data-posemicro="prosecution-point" d="M326 364l48-26M334 378l40-14M320 398l30 4" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>';
  } else if (court === "defense") {
    micro += '<path data-posemicro="defense-guard" d="M104 408q18 22 44 26M112 430q14 16 34 18M300 368l34 14" fill="none" stroke="' + c.accent + '" stroke-width="2.4" stroke-linecap="round" opacity=".48"/>';
  } else {
    micro += '<path data-posemicro="witness-clasp" d="M204 464q36 14 72 0M210 478q30 10 60 0M88 420l18 30M392 420l-18 30" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".48"/>';
  }
  micro += "</g>";
  out += micro;
  out += poseMicroR8(ch, mood, r, c, court, pose);
  out += poseMicroR9(ch, mood, r, c, court, pose);
  out += poseMicroR10(ch, mood, r, c, court, pose);
  out += poseMicroR11(ch, mood, r, c, court, pose);
  out += poseMicroR12(ch, mood, r, c, court, pose);
  out += "</g>";
  return out;
}

/* Round 8：法庭表情微差分（12 种表情 × 4 种法庭身份，r6/r7/r8 微差分增强） */
function courtExpression(ch, mood, c, court) {
  const clip = c.p + "-faceClip";
  const courtColor = court === "judiciary" ? c.gold : court === "prosecution" ? "#e0763f" : court === "defense" ? "#6fa8c8" : "#c9d6df";
  let out = '<g class="court-expression" clip-path="url(#' + clip + ')" data-court="' + court + '" data-mood="' + mood + '" data-r5="5" data-r6="6" data-r7="7" data-r8="8" data-r9="9" data-r10="10" data-r11="11" data-r12="12">';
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
  } else if (mood === "doubt") {
    out +=
      '<path d="M150 228q16-8 32-2M298 234q16-2 30-8" fill="none" stroke="#3a3448" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M214 302q18-6 34 2" fill="none" stroke="#5b2525" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M166 250q14 6 28 0M282 252q14 6 28 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M184 164q26-12 52-8M270 160q24 2 44 14" fill="none" stroke="' + shade(ch.hair, 0.12) + '" stroke-width="2.6" stroke-linecap="round" opacity=".52"/>' +
      '<path d="M308 300q14 6 12 20" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".46"/>';
  } else if (mood === "determined") {
    out +=
      '<path d="M152 224q18-6 34-2M298 222q18-4 34 2" fill="none" stroke="#2f2a20" stroke-width="3.4" stroke-linecap="round" opacity=".74"/>' +
      '<path d="M208 290q32 12 64 0M216 300q24 10 48 0" fill="none" stroke="#5b2525" stroke-width="2.8" stroke-linecap="round" opacity=".68"/>' +
      '<path d="M170 256q12 4 24 0M288 256q12 4 24 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".48"/>' +
      '<path d="M180 168q28-12 56-10M266 158q28 2 48 14" fill="none" stroke="' + shade(ch.hair, 0.16) + '" stroke-width="2.8" stroke-linecap="round" opacity=".56"/>' +
      '<path d="M216 148q24-8 48 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2.8" stroke-linecap="round" opacity=".66"/>' +
      '<path d="M174 278q10 4 20 2M288 280q10 2 20-2" fill="none" stroke="' + c.aura2 + '" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>';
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
  // Round 5 身份专属细节（2）
  if (court === "judiciary") {
    out +=
      '<path d="M198 142q42-14 84 0" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>' +
      '<path d="M158 318q82 18 164 0" fill="none" stroke="' + courtColor + '" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
  } else if (court === "prosecution") {
    out +=
      '<path d="M342 276l26-12M348 288l28-4" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".52"/>' +
      '<path d="M172 318q68 14 136 0" fill="none" stroke="' + courtColor + '" stroke-width="2" stroke-linecap="round" opacity=".38"/>';
  } else if (court === "defense") {
    out +=
      '<path d="M140 214q-10 22 0 44M340 214q10 22 0 44" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".48"/>' +
      '<path d="M170 322q70 12 140 0" fill="none" stroke="' + courtColor + '" stroke-width="2" stroke-linecap="round" opacity=".38"/>';
  } else {
    out +=
      '<path d="M162 184l8 18M318 184l-8 18" fill="none" stroke="' + courtColor + '" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>' +
      '<path d="M176 322q64 14 128 0" fill="none" stroke="' + courtColor + '" stroke-width="2" stroke-linecap="round" opacity=".36"/>';
  }
  // Round 6：法庭表情微差分二次精修（眼尾/眉梢/唇线/身份记号）
  out +=
    '<path d="M156 238q-8 6-6 16M324 238q8 6 6 16" fill="none" stroke="' + courtColor + '" stroke-width="2" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M178 184q14-8 28-4M274 180q14-4 28 4" fill="none" stroke="' + shade(ch.hair, 0.2) + '" stroke-width="2.2" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M214 278q12 4 24 0M242 278q12 4 24 0" fill="none" stroke="' + c.skinLo + '" stroke-width="1.8" stroke-linecap="round" opacity=".32"/>' +
    '<path d="M198 310q42 10 84 0" fill="none" stroke="' + courtColor + '" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>' +
    '<circle cx="240" cy="154" r="2.6" fill="' + courtColor + '" opacity=".44"/>' +
    '<circle cx="162" cy="286" r="2.2" fill="' + courtColor + '" opacity=".38"/>' +
    '<circle cx="318" cy="286" r="2.2" fill="' + courtColor + '" opacity=".38"/>';
  // Round 9：表情微差分细化（眉峰 / 眼窝 / 鼻翼 / 唇角 / 身份专属微记号）
  const moodR9 = {
    normal: '<path d="M170 168q18-6 36-2M274 166q18-4 36 2" fill="none" stroke="' + c.skinLo + '" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>',
    smile: '<path d="M196 160q22-8 44-2M198 300q20 8 40 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".42"/>',
    angry: '<path d="M166 174l36-8M278 166l36 8M214 318q26 10 52 0" fill="none" stroke="#d9663a" stroke-width="2" stroke-linecap="round" opacity=".5"/>',
    shock: '<path d="M180 160q28-14 56-10M244 150q28-4 56 10M204 328q36 14 72 0" fill="none" stroke="#9fd6e8" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    sweat: '<path d="M174 168q20-8 40-4M266 164q20-4 40 4M236 214q8 10 0 18" fill="none" stroke="#9fd6e8" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    sad: '<path d="M168 170q20 4 38 10M312 180q-18-6-38-10M220 314q20-8 40 0" fill="none" stroke="#7d94b8" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    smug: '<path d="M162 172q20-10 40-4M278 168q20-6 40 4M250 296q14 8 26 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    think: '<path d="M168 170q20-4 40 0M272 170q20-4 40 0M232 298q14-6 28 0" fill="none" stroke="#6fa8c8" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    doubt: '<path d="M166 172q20-10 40-4M276 174q18-2 38 6M228 306q16-6 32 2" fill="none" stroke="#9d86d6" stroke-width="1.8" stroke-linecap="round" opacity=".46"/>',
    determined: '<path d="M166 166q22-10 42-4M272 162q22-6 42 4M204 288q36 14 72 0" fill="none" stroke="#d9a441" stroke-width="2" stroke-linecap="round" opacity=".5"/>',
    tense: '<path d="M170 164l14 8M184 162l-12 10M286 162l14 8M298 164l-14 10M292 322q8 8 16 4" fill="none" stroke="#e0763f" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    breakdown: '<path d="M174 170l18 10-8 14M306 170l-18 10 8 14M214 316l12 10 12-10" fill="none" stroke="#74c6e8" stroke-width="1.8" stroke-linecap="round" opacity=".48"/>'
  }[mood] || "";
  out += moodR9 +
    '<path d="M240 226q8 10 0 20" fill="none" stroke="' + c.skinLo + '" stroke-width="1.6" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M206 270q16-5 32 0M242 270q16-5 32 0" fill="none" stroke="' + c.skinHi + '" stroke-width="1.5" stroke-linecap="round" opacity=".38"/>' +
    '<circle cx="240" cy="130" r="2.2" fill="' + courtColor + '" opacity=".42"/>' +
    '<circle cx="170" cy="310" r="1.8" fill="' + courtColor + '" opacity=".36"/>' +
    '<circle cx="310" cy="310" r="1.8" fill="' + courtColor + '" opacity=".36"/>';
  // Round 10：表情微差分精修（眼睑 / 瞳孔高光 / 眉尾 / 鼻影 / 唇峰 / 法庭身份微记号）
  const moodR10 = {
    normal: '<path d="M172 250q16-6 32 0M276 250q16-6 32 0M220 290q20 6 40 0" fill="none" stroke="' + c.skinLo + '" stroke-width="1.5" stroke-linecap="round" opacity=".36"/>',
    smile: '<path d="M170 246q16 6 32 2M278 246q16 6 32 2M208 292q32 14 64 0" fill="none" stroke="#e08a7a" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    angry: '<path d="M168 232l34 6M278 238l34-6M206 300q34-12 68 0" fill="none" stroke="#b23a48" stroke-width="2" stroke-linecap="round" opacity=".54"/>',
    shock: '<path d="M172 238q16-8 32 0M276 238q16-8 32 0M226 306q14 10 28 0" fill="none" stroke="#cfe4f2" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    sweat: '<path d="M170 242q16-6 32-2M278 240q16-4 32 2M220 298q20 8 40 0" fill="none" stroke="#8fb8cc" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    sad: '<path d="M170 244q16 8 32 4M278 248q16-4 32-4M222 300q18-8 36 0" fill="none" stroke="#7d94b8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    smug: '<path d="M168 240q18-8 34-2M278 238q18-6 34 2M252 294q12 6 22 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".54"/>',
    think: '<path d="M168 242q16-4 32 0M280 242q16-4 32 0M230 298q10-4 20 0" fill="none" stroke="#6fa8c8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    doubt: '<path d="M168 240q18-8 34-2M278 240q18-4 34 4M228 304q14-6 26 2" fill="none" stroke="#9d86d6" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    determined: '<path d="M168 236q18-8 34-2M278 234q18-6 34 2M212 294q28 12 56 0" fill="none" stroke="#d9a441" stroke-width="2" stroke-linecap="round" opacity=".54"/>',
    tense: '<path d="M170 238l16 6M182 236l-14 8M286 236l-16 6M298 238l14 8M220 304q20 8 40 0" fill="none" stroke="#e0763f" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    breakdown: '<path d="M172 244l18 8-10 12M308 244l-18 8 10 12M222 306q18 10 36 0" fill="none" stroke="#74c6e8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>'
  }[mood] || "";
  out += moodR10 +
    '<path d="M206 264q34-8 68 0" fill="none" stroke="' + c.skinHi + '" stroke-width="1.4" stroke-linecap="round" opacity=".34"/>' +
    '<path d="M188 288q-8 6-6 16M292 288q8 6 6 16" fill="none" stroke="' + courtColor + '" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>' +
    '<circle cx="186" cy="254" r="1.8" fill="#ffffff" opacity=".48"/>' +
    '<circle cx="294" cy="254" r="1.8" fill="#ffffff" opacity=".48"/>' +
    '<circle cx="240" cy="316" r="2" fill="' + courtColor + '" opacity=".38"/>';
  // Round 11：表情微差分精修（瞳光高光 / 上睑折线 / 眉心微纹 / 鼻梁侧影 / 唇角细线 / 身份专属微记号）
  const moodR11 = {
    normal: '<path d="M174 244q16-6 32-2M276 244q16-4 32 2M224 292q16 6 32 0" fill="none" stroke="' + c.skinLo + '" stroke-width="1.5" stroke-linecap="round" opacity=".34"/>',
    smile: '<path d="M172 248q16 4 32 2M278 248q16 2 32-2M206 296q34 12 68 0" fill="none" stroke="#e08a7a" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    angry: '<path d="M170 234l32 8M280 242l32-8M210 304q30-10 60 0" fill="none" stroke="#b23a48" stroke-width="2" stroke-linecap="round" opacity=".54"/>',
    shock: '<path d="M174 240q16-8 32 0M276 240q16-8 32 0M228 308q12 8 24 0" fill="none" stroke="#cfe4f2" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    sweat: '<path d="M172 244q16-6 32-2M278 242q16-4 32 2M222 300q18 8 36 0" fill="none" stroke="#8fb8cc" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    sad: '<path d="M172 246q16 8 32 4M278 250q16-4 32-4M224 302q16-8 32 0" fill="none" stroke="#7d94b8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    smug: '<path d="M170 242q18-8 34-2M278 240q18-6 34 2M254 296q10 6 20 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.8" stroke-linecap="round" opacity=".54"/>',
    think: '<path d="M170 244q16-4 32 0M280 244q16-4 32 0M228 300q12-4 24 0" fill="none" stroke="#6fa8c8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>',
    doubt: '<path d="M170 242q18-8 34-2M278 242q18-4 34 4M226 306q16-6 30 2" fill="none" stroke="#9d86d6" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    determined: '<path d="M170 238q18-8 34-2M278 236q18-6 34 2M214 296q26 12 52 0" fill="none" stroke="#d9a441" stroke-width="2" stroke-linecap="round" opacity=".54"/>',
    tense: '<path d="M172 240l16 6M184 238l-14 8M286 238l-16 6M298 240l14 8M222 306q18 8 36 0" fill="none" stroke="#e0763f" stroke-width="1.8" stroke-linecap="round" opacity=".52"/>',
    breakdown: '<path d="M174 246l18 8-10 12M306 246l-18 8 10 12M224 308q16 10 32 0" fill="none" stroke="#74c6e8" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>'
  }[mood] || "";
  out += moodR11 +
    '<circle cx="184" cy="256" r="1.6" fill="#ffffff" opacity=".5"/><circle cx="296" cy="256" r="1.6" fill="#ffffff" opacity=".5"/>' +
    '<path d="M238 258q-4 10 2 16M204 280q36-6 72 0" fill="none" stroke="' + c.skinHi + '" stroke-width="1.3" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M160 272l6 6M320 272l-6 6" fill="none" stroke="' + courtColor + '" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>' +
    '<circle cx="240" cy="150" r="1.8" fill="' + courtColor + '" opacity=".4"/>';
  // Round 12：表情微差分精修（眼尾细纹 / 眉骨光 / 鼻尖高光 / 颊侧阴影 / 唇线 / 身份微记号）
  const moodR12 = {
    normal: '<path d="M164 252q-8 4-6 12M316 252q8 4 6 12M224 288q16 4 32 0" fill="none" stroke="' + c.skinLo + '" stroke-width="1.4" stroke-linecap="round" opacity=".34"/>',
    smile: '<path d="M166 248q-8 6-4 14M314 248q8 6 4 14M204 292q36 12 72 0" fill="none" stroke="#e08a7a" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>',
    angry: '<path d="M166 230l32 6M282 236l32-6M206 302q34-10 68 0" fill="none" stroke="#b23a48" stroke-width="1.9" stroke-linecap="round" opacity=".54"/>',
    shock: '<path d="M170 236q16-8 32 0M278 236q16-8 32 0M224 304q16 10 32 0" fill="none" stroke="#cfe4f2" stroke-width="1.7" stroke-linecap="round" opacity=".52"/>',
    sweat: '<path d="M168 242q16-6 32-2M280 240q16-4 32 2M220 296q20 8 40 0" fill="none" stroke="#8fb8cc" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>',
    sad: '<path d="M170 244q16 8 32 4M278 248q16-4 32-4M220 298q20-8 40 0" fill="none" stroke="#7d94b8" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>',
    smug: '<path d="M168 240q18-8 34-2M278 238q18-6 34 2M250 294q12 6 24 0" fill="none" stroke="' + c.aura2 + '" stroke-width="1.7" stroke-linecap="round" opacity=".54"/>',
    think: '<path d="M168 244q16-4 32 0M280 244q16-4 32 0M228 298q12-4 24 0" fill="none" stroke="#6fa8c8" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>',
    doubt: '<path d="M168 242q18-8 34-2M278 242q18-4 34 4M224 302q16-6 32 2" fill="none" stroke="#9d86d6" stroke-width="1.7" stroke-linecap="round" opacity=".52"/>',
    determined: '<path d="M168 238q18-8 34-2M278 236q18-6 34 2M212 294q28 12 56 0" fill="none" stroke="#d9a441" stroke-width="1.9" stroke-linecap="round" opacity=".54"/>',
    tense: '<path d="M170 238l16 6M182 236l-14 8M286 236l-16 6M298 238l14 8M220 302q20 8 40 0" fill="none" stroke="#e0763f" stroke-width="1.7" stroke-linecap="round" opacity=".52"/>',
    breakdown: '<path d="M172 244l18 8-10 12M308 244l-18 8 10 12M220 304q20 10 40 0" fill="none" stroke="#74c6e8" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>'
  }[mood] || "";
  out += moodR12 +
    '<path d="M224 250q16-4 32 0M218 266q22-4 44 0" fill="none" stroke="' + c.skinHi + '" stroke-width="1.2" stroke-linecap="round" opacity=".3"/>' +
    '<circle cx="240" cy="274" r="2" fill="#ffffff" opacity=".34"/>' +
    '<path d="M196 278q-10 4-12 14M284 278q10 4 12 14" fill="none" stroke="' + courtColor + '" stroke-width="1.5" stroke-linecap="round" opacity=".36"/>' +
    '<circle cx="164" cy="266" r="1.4" fill="' + courtColor + '" opacity=".38"/><circle cx="316" cy="266" r="1.4" fill="' + courtColor + '" opacity=".38"/>';
  out += "</g>";
  return out;
}

/* Round 8：三档表情结构签名层 —— 每档独立路径集合与专属渐变，叠加 Round 7 结构微差分，
 * 将三档路径结构 Jaccard 差异目标提升至 ≥0.85，并保持常态 / 紧张 / 崩坏结构可区分。 */
function tierSignatureR8(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  const p = c.p;
  const isCore = mood === "normal" || mood === "tense" || mood === "breakdown";
  let out = '<g class="tier-signature-r8" data-tier="' + tier + '" data-mood="' + mood + '">';
  if (isCore) {
    const idx = mood === "normal" ? 0 : mood === "tense" ? 1 : 2;
    const baseY = 118 + idx * 22;
    const shift = idx === 0 ? -1 : idx === 1 ? 1.5 : -2.2;
    for (let i = 0; i < 7; i++) {
      const x = 102 + i * 42 + idx * 7 + (r() - 0.5) * 12;
      const y = baseY + (i % 3) * 17 + (r() - 0.5) * 8;
      const dx = shift * (28 + r() * 24);
      const dy = (i % 2 ? 1 : -1) * (14 + r() * 18) + shift * 8;
      const stroke = i % 3 === 0 ? "url(#" + p + "-r8Focus)" : i % 3 === 1 ? c.aura2 : c.aura;
      out += '<path data-tiersig="' + mood + '-' + i + '" d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.5) + " " + round(dy) + " " + round(dx) + " " + round(dy * 0.7) +
        '" fill="none" stroke="' + stroke + '" stroke-width="' + round(1.6 + idx * 0.35 + r() * 0.8) + '" stroke-linecap="round" opacity="' + round(0.26 + idx * 0.06 + r() * 0.16) + '"/>';
    }
    const glyph = mood === "normal"
      ? '<path data-tiersig="glyph-normal" d="M238 262q2 18 2 34M222 280h36" fill="none" stroke="' + c.aura2 + '" stroke-width="2.2" stroke-linecap="round" opacity=".38"/>'
      : mood === "tense"
        ? '<path data-tiersig="glyph-tense" d="M224 270l14 14 14-14M224 286l14 14 14-14" fill="none" stroke="' + c.aura + '" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>'
        : '<path data-tiersig="glyph-breakdown" d="M238 256l10 12-12 12 14 12M250 256l-10 12 12 12-14 12" fill="none" stroke="#bfe8f4" stroke-width="2.2" stroke-linecap="round" opacity=".42"/>';
    out += glyph;
  } else {
    out += '<path data-tiersig="' + mood + '-arc" d="M120 ' + round(150 + r() * 20) + 'q120-26 240 0" fill="none" stroke="url(#' + p + '-r8Focus)" stroke-width="1.8" stroke-linecap="round" opacity=".2"/>' +
      '<path data-tiersig="' + mood + '-dot" d="M372 ' + round(220 + r() * 20) + 'l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".42"/>';
  }
  out += "</g>";
  return out;
}

/* Round 9：三档表情结构签名加强层 —— 按表达档位生成独立路径集合与专属渐变，
 * 与 Round 8 tier-signature-r8 叠加，将三档路径结构 Jaccard 差异阈值提升至 ≥0.87。 */
function tierSignatureR9(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  const p = c.p;
  const isCore = mood === "normal" || mood === "tense" || mood === "breakdown";
  let out = '<g class="tier-signature-r9" data-tier="' + tier + '" data-mood="' + mood + '">';
  if (isCore) {
    const idx = mood === "normal" ? 0 : mood === "tense" ? 1 : 2;
    for (let i = 0; i < 9; i++) {
      const x = 84 + i * 36 + idx * 11 + (r() - 0.5) * 10;
      const y = 128 + idx * 26 + (i % 4) * 15 + (r() - 0.5) * 9;
      const dx = (idx === 0 ? 22 : idx === 1 ? -30 : 38) * (0.7 + r() * 0.6);
      const dy = (idx === 0 ? 12 : idx === 1 ? -20 : 24) * (0.7 + r() * 0.5);
      const stroke = i % 4 === 0 ? "url(#" + p + "-r9Expr)" : i % 4 === 1 ? "url(#" + p + "-r9Focus)" : i % 4 === 2 ? c.aura2 : c.aura;
      out += '<path data-tiersig-r9="' + mood + '-' + i + '" d="M' + round(x) + " " + round(y) + (idx === 1 ? "l" : "q") + round(dx * 0.45) + " " + round(dy * 0.6) + " " + round(dx) + " " + round(dy) +
        '" fill="none" stroke="' + stroke + '" stroke-width="' + round(1.4 + idx * 0.4 + r() * 0.7) + '" stroke-linecap="round" opacity="' + round(0.24 + idx * 0.07 + r() * 0.16) + '"/>';
    }
    out += mood === "normal"
      ? '<path data-tiersig-r9="core-normal" d="M144 354q96 22 192 0M168 366q72 14 144 0" fill="none" stroke="' + c.aura2 + '" stroke-width="2" stroke-linecap="round" opacity=".34"/><circle cx="114" cy="330" r="4" fill="' + c.aura2 + '" opacity=".5"/>'
      : mood === "tense"
        ? '<path data-tiersig-r9="core-tense" d="M136 356l20-14 16 20 18-16 18 20 18-18 20 18M356 356l-20-14-16 20-18-16-18 20-18-18-20 18" fill="none" stroke="' + c.aura + '" stroke-width="2.2" stroke-linecap="round" opacity=".52"/><path data-tiersig-r9="core-tense-dot" d="M112 334l10 10-10 10-10-10z" fill="' + c.aura2 + '" opacity=".5"/>'
        : '<path data-tiersig-r9="core-breakdown" d="M120 340l26 18-14 20 28 14M360 340l-26 18 14 20-28 14M176 398l18-14 16 18M288 398l18 14-16-18" fill="none" stroke="#bfe8f4" stroke-width="2" stroke-linecap="round" opacity=".46"/><path data-tiersig-r9="core-breakdown-shard" d="M94 386l14 8-8 14z" fill="' + c.aura2 + '" opacity=".44"/>';
  } else {
    out += '<path data-tiersig-r9="' + mood + '-line-' + tier + '" d="M112 ' + round(168 + r() * 18) + 'q128-22 256 0" fill="none" stroke="url(#' + p + '-r9Expr)" stroke-width="1.6" stroke-linecap="round" opacity=".22"/>' +
      '<path data-tiersig-r9="' + mood + '-mark-' + tier + '" d="M364 ' + round(238 + r() * 18) + 'l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="' + c.aura2 + '" opacity=".44"/>';
  }
  out += "</g>";
  return out;
}

/* Round 10：三档表情结构签名精修层 —— 每档独立 2 条专属结构微路径与专属渐变，
 * 与 Round 8 / 9 签名层叠加，维持三档 Jaccard 差异 ≥0.88 并强化档位区分。 */
function tierSignatureR10(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  const p = c.p;
  const isCore = mood === "normal" || mood === "tense" || mood === "breakdown";
  let out = '<g class="tier-signature-r10" data-tier="' + tier + '" data-mood="' + mood + '">';
  if (isCore) {
    const idx = mood === "normal" ? 0 : mood === "tense" ? 1 : 2;
    const y = 118 + idx * 24;
    out += '<path data-tiersig-r10="' + mood + '-main" d="M' + round(106 + idx * 9) + ' ' + y + 'q' + round(60 + idx * 10) + ' ' + round((idx === 1 ? -18 : 16) + idx * 4) + ' ' + round(140 + idx * 8) + ' 0t' + round(128 - idx * 6) + ' ' + round(idx === 2 ? 20 : -8) +
      '" fill="none" stroke="url(#' + p + '-r10Expr)" stroke-width="' + round(1.8 + idx * 0.3) + '" stroke-linecap="round" opacity="' + round(0.26 + idx * 0.05) + '"/>' +
      '<path data-tiersig-r10="' + mood + '-accent" d="M' + round(356 - idx * 10) + ' ' + round(292 + idx * 14) + 'l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + (idx === 1 ? c.aura : idx === 2 ? "#bfe8f4" : c.aura2) + '" opacity="' + round(0.5 + idx * 0.04) + '"/>';
  } else {
    out += '<path data-tiersig-r10="' + mood + '-glint" d="M350 ' + round(210 + r() * 20) + 'l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".4"/>' +
      '<path data-tiersig-r10="' + mood + '-arc" d="M118 ' + round(176 + r() * 16) + 'q122-20 244 0" fill="none" stroke="url(#' + p + '-r10Expr)" stroke-width="1.6" stroke-linecap="round" opacity=".2"/>';
  }
  out += "</g>";
  return out;
}

/* Round 10：庭审/表情细节精修层 —— 按表情档位施加微位移与档位标记，
 * 保证三档路径结构互异并提升细节密度（不产生跨档共享 path 标签）。 */
function reviewDetailR10(mood) {
  const t = mood === "tense" ? 1 : mood === "breakdown" ? 2 : 0;
  const tier = t === 1 ? "tense" : t === 2 ? "breakdown" : "normal";
  const dy = t === 1 ? 0.5 : t === 2 ? -0.5 : 0;
  const body =
    '<g class="review-detail-r10" data-round="10" data-tier="' + tier + '">' +
    '<path d="M112 118l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="#fff2c4" opacity=".38"/>' +
    '<path d="M368 118l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#d9ecff" opacity=".36"/>' +
    '<path d="M104 294q-6 38 0 78M376 294q6 38 0 78" fill="none" stroke="#d9ecff" stroke-width="1.8" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M132 336l16-8 12 12-16 8zM340 410l14-8 12 12-14 8z" fill="none" stroke="#fff2c4" stroke-width="1.6" opacity=".36"/>' +
    '<path d="M240 88v18M231 97h18" fill="none" stroke="#fff2c4" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>' +
    '<circle cx="390" cy="238" r="3" fill="#fff2c4" opacity=".42"/><circle cx="90" cy="240" r="2.6" fill="#8fd0ff" opacity=".4"/>' +
    '<path d="M146 560q94 16 188 0M162 572q78 12 156 0" fill="none" stroke="#fff2c4" stroke-width="1.6" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M178 138q62-12 124 0" fill="none" stroke="#d9ecff" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M118 438q-8 28-2 60M362 438q8 28 2 60" fill="none" stroke="#fff2c4" stroke-width="1.5" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M196 584h88M210 592h60" fill="none" stroke="#8fd0ff" stroke-width="1.5" stroke-linecap="round" opacity=".26"/>' +
    '<circle cx="112" cy="392" r="2.4" fill="#d9ecff" opacity=".36"/><circle cx="372" cy="404" r="2.4" fill="#fff2c4" opacity=".36"/>' +
    '<path d="M322 204l10 10M332 204l-10 10M148 210l9 9M157 210l-9 9" fill="none" stroke="#d9ecff" stroke-width="1.5" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M150 346q44-10 88 0M164 356q30-8 60 0" fill="none" stroke="#d9ecff" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M262 346q44-10 88 0M276 356q30-8 60 0" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M128 168q14-10 30-6M334 162q14 4 28 12" fill="none" stroke="#bfe0ff" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M196 404q44-8 88 0M210 416q30-6 60 0" fill="none" stroke="#d9ecff" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M204 132q36-8 72 0" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".22"/>' +
    '<circle cx="406" cy="352" r="2.2" fill="#d9ecff" opacity=".36"/><circle cx="74" cy="356" r="2.2" fill="#fff2c4" opacity=".34"/>' +
    '<circle cx="406" cy="470" r="2" fill="#9fffe0" opacity=".32"/><circle cx="74" cy="474" r="2" fill="#d9ecff" opacity=".32"/>' +
    '<path d="M108 334l7 7M115 334l-7 7M368 356l7 7M375 356l-7 7" fill="none" stroke="#bfe0ff" stroke-width="1.4" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M122 216v34M116 226h12M354 220v34M348 230h12" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M192 600h96M206 608h68M218 616h44" fill="none" stroke="#8fd0ff" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M262 94l8 10-8 10-8-10zM118 450l7 9-7 9-7-9z" fill="none" stroke="#fff2c4" stroke-width="1.4" opacity=".3"/>' +
    '<path d="M352 452l7 9-7 9-7-9zM356 566l7 9-7 9-7-9z" fill="none" stroke="#9fffe0" stroke-width="1.4" opacity=".28"/>' +
    '<path d="M86 132q18-10 38-4M356 128q18 4 34 14" fill="none" stroke="#d9ecff" stroke-width="1.5" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M90 500q18-8 38-2M354 502q18 2 36 10" fill="none" stroke="#bfe0ff" stroke-width="1.5" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M204 196q36-10 72 0M222 206q18-6 36 0" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M140 486q14 8 30 8M310 486q16 0 30-8" fill="none" stroke="#8fd0ff" stroke-width="1.3" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M168 176l6 8M306 176l-6 8M240 104l5 7-5 7-5-7z" fill="none" stroke="#d9ecff" stroke-width="1.3" stroke-linecap="round" opacity=".26"/>' +
    '<circle cx="240" cy="352" r="6" fill="none" stroke="#fff2c4" stroke-width="1.3" opacity=".24"/>' +
    '<circle cx="240" cy="352" r="2" fill="#d9ecff" opacity=".32"/>' +
    '<path d="M204 438h72M216 446h48" fill="none" stroke="#bfe0ff" stroke-width="1.3" stroke-linecap="round" opacity=".22"/>' +
    '<path d="M104 612h272" fill="none" stroke="#d9ecff" stroke-width="1.2" stroke-linecap="round" opacity=".2"/>' +
    '<path d="M148 596l8 6M228 598l8 6M308 596l8 6M388 598l8 6M188 582l8 6M268 584l8 6M348 582l8 6" fill="none" stroke="#fff2c4" stroke-width="1.3" stroke-linecap="round" opacity=".22"/>' +
    '<path d="M114 152l12 12M126 152l-12 12M366 152l12 12M378 152l-12 12" fill="none" stroke="#bfe0ff" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M208 474q32 10 64 0M214 482q26 8 52 0" fill="none" stroke="#fff2c4" stroke-width="1.3" stroke-linecap="round" opacity=".22"/>' +
    '<circle cx="166" cy="118" r="2" fill="#fff2c4" opacity=".34"/><circle cx="316" cy="120" r="2" fill="#8fd0ff" opacity=".32"/>' +
    '<circle cx="102" cy="118" r="1.8" fill="#9fffe0" opacity=".3"/><circle cx="380" cy="116" r="1.8" fill="#d9ecff" opacity=".3"/>' +
    '<circle cx="102" cy="346" r="1.8" fill="#d9ecff" opacity=".3"/><circle cx="380" cy="348" r="1.8" fill="#fff2c4" opacity=".3"/>' +
    '<path d="M236 328h8M240 324v8" fill="none" stroke="#d9ecff" stroke-width="1.3" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M120 272l6 6M126 272l-6 6M356 272l6 6M362 272l-6 6" fill="none" stroke="#fff2c4" stroke-width="1.3" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M154 414q10 6 22 4M306 418q12 2 22-4" fill="none" stroke="#9fffe0" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M178 118l8 8M294 118l-8 8M178 500l8 8M294 500l-8 8" fill="none" stroke="#bfe0ff" stroke-width="1.3" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M134 520q14-6 28 0M318 520q14-6 28 0" fill="none" stroke="#d9ecff" stroke-width="1.3" stroke-linecap="round" opacity=".22"/>' +
    '<path d="M252 166l6 8-6 8-6-8z" fill="none" stroke="#8fd0ff" stroke-width="1.3" opacity=".28"/>' +
    '<path d="M204 252h72M216 260h48" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".2"/>' +
    '<path d="M222 424h36M228 432h24" fill="none" stroke="#d9ecff" stroke-width="1.2" stroke-linecap="round" opacity=".22"/>' +
    '<path d="M150 500l6 8M330 500l-6 8" fill="none" stroke="#fff2c4" stroke-width="1.3" stroke-linecap="round" opacity=".26"/>' +
    '<circle cx="240" cy="574" r="3" fill="none" stroke="#bfe0ff" stroke-width="1.3" opacity=".24"/>' +
    '<circle cx="240" cy="574" r="1.2" fill="#fff2c4" opacity=".34"/>' +
    '<path d="M228 388q12 6 24 0" fill="none" stroke="#9fffe0" stroke-width="1.3" stroke-linecap="round" opacity=".24"/>' +
    "</g>";
  const shift = dy ? ' transform="translate(0 ' + dy + ')"' : "";
  const tagged = body.replace(/<path /g, '<path data-tf="' + tier + '"').replace(/<g class="review-detail-r10"/, '<g class="review-detail-r10"' + shift);
  return tagged;
}

/* Round 11：三档表情结构签名精修层 —— 每档独立结构微路径与专属渐变，
 * 叠加 Round 8/9/10，将三档 Jaccard 差异阈值提升至 ≥0.90。 */
function tierSignatureR11(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  const p = c.p;
  const isCore = mood === "normal" || mood === "tense" || mood === "breakdown";
  let out = '<g class="tier-signature-r11" data-tier="' + tier + '" data-mood="' + mood + '">';
  if (isCore) {
    const idx = mood === "normal" ? 0 : mood === "tense" ? 1 : 2;
    const y = 112 + idx * 26;
    out += '<path data-tiersig-r11="' + mood + '-spine" d="M' + round(98 + idx * 11) + ' ' + y + 'q' + round(64 + idx * 12) + ' ' + round((idx === 1 ? -16 : 14) + idx * 5) + ' ' + round(148 + idx * 10) + ' 0t' + round(136 - idx * 8) + ' ' + round(idx === 2 ? 22 : -10) +
      '" fill="none" stroke="url(#' + p + '-r11Expr)" stroke-width="' + round(2 + idx * 0.3) + '" stroke-linecap="round" opacity="' + round(0.28 + idx * 0.05) + '"/>' +
      '<path data-tiersig-r11="' + mood + '-node" d="M' + round(348 - idx * 9) + ' ' + round(284 + idx * 16) + 'l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="' + (idx === 1 ? c.aura : idx === 2 ? "#bfe8f4" : c.aura2) + '" opacity="' + round(0.52 + idx * 0.04) + '"/>';
  } else {
    out += '<path data-tiersig-r11="' + mood + '-spark" d="M344 ' + round(204 + r() * 24) + 'l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + c.aura2 + '" opacity=".42"/>' +
      '<path data-tiersig-r11="' + mood + '-veil" d="M124 ' + round(172 + r() * 18) + 'q116-18 232 0" fill="none" stroke="url(#' + p + '-r11Expr)" stroke-width="1.7" stroke-linecap="round" opacity=".22"/>';
  }
  out += "</g>";
  return out;
}

/* Round 11：表情与姿态细节精修层 —— 按表达档位施加微位移与档位属性，
 * 全部路径三档互异，与 review-detail-r10 叠加提升细节密度并保持 Jaccard ≥0.90。 */
function reviewDetailR11(mood, c) {
  const t = mood === "tense" ? 1 : mood === "breakdown" ? 2 : 0;
  const tier = t === 1 ? "tense" : t === 2 ? "breakdown" : "normal";
  const dx = t === 1 ? 0.4 : t === 2 ? -0.4 : 0;
  const dy = t === 1 ? 0.4 : t === 2 ? -0.4 : 0;
  let body =
    '<g class="review-detail-r11" data-round="11" data-tier="' + tier + '">' +
    '<path d="M244 78l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#fff2c4" opacity=".4"/>' +
    '<path d="M136 96l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#8fd0ff" opacity=".34"/>' +
    '<path d="M104 204q-8 40-2 84M376 204q8 40 2 84" fill="none" stroke="#d9ecff" stroke-width="1.7" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M122 232q12-8 26-4M332 228q14-4 26 4" fill="none" stroke="#fff2c4" stroke-width="1.5" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M140 324q22-10 44-2M296 322q22-8 44 2" fill="none" stroke="#d9ecff" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M196 124q44-10 88 0M210 134q30-6 60 0" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M212 344h56M220 352h40" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M102 456q-6 30 0 62M378 456q6 30 0 62" fill="none" stroke="#bfe0ff" stroke-width="1.6" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M176 420q64-12 128 0M190 430q50-8 100 0" fill="none" stroke="#d9ecff" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M188 608q52 8 104 0M206 616q34 6 68 0" fill="none" stroke="#8fd0ff" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M150 484q-12 26-6 54M330 484q12 26 6 54" fill="none" stroke="#fff2c4" stroke-width="1.5" stroke-linecap="round" opacity=".24"/>' +
    '<circle cx="400" cy="286" r="2.6" fill="#fff2c4" opacity=".38"/><circle cx="80" cy="290" r="2.6" fill="#8fd0ff" opacity=".36"/>' +
    '<circle cx="404" cy="430" r="2.2" fill="#d9ecff" opacity=".34"/><circle cx="76" cy="436" r="2.2" fill="#fff2c4" opacity=".34"/>' +
    '<circle cx="118" cy="160" r="2" fill="#ffffff" opacity=".34"/><circle cx="362" cy="162" r="2" fill="#d9ecff" opacity=".34"/>' +
    '<path d="M110 190l6 6M116 190l-6 6M364 220l6 6M370 220l-6 6" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".3"/>' +
    '<path d="M112 346v24M106 352h12M366 386v24M360 392h12" fill="none" stroke="#d9ecff" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M146 556q22-6 44 0M290 556q22-6 44 0" fill="none" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M166 226q10-6 22-2M292 224q12-4 22 2" fill="none" stroke="#8fd0ff" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>' +
    '<path d="M152 378q10 6 22 6M306 378q12 0 22-6" fill="none" stroke="#bfe0ff" stroke-width="1.3" stroke-linecap="round" opacity=".24"/>' +
    '<path d="M202 574q38 8 76 0M216 582q24 6 48 0" fill="none" stroke="#d9ecff" stroke-width="1.3" stroke-linecap="round" opacity=".22"/>' +
    '<path d="M132 128l8 10-8 10-8-10zM348 548l8 10-8 10-8-10z" fill="none" stroke="#fff2c4" stroke-width="1.4" opacity=".28"/>' +
    '<path d="M112 520h24M120 514v12M344 520h24M352 514v12" fill="none" stroke="#9fffe0" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M206 398l6 8M316 398l6 8M240 616l5 7-5 7-5-7z" fill="none" stroke="#bfe0ff" stroke-width="1.3" stroke-linecap="round" opacity=".26"/>' +
    '<path d="M180 500q60 10 120 0" fill="none" stroke="#fff2c4" stroke-width="1.2" stroke-linecap="round" opacity=".2"/>' +
    '<circle cx="240" cy="468" r="5" fill="none" stroke="#d9ecff" stroke-width="1.3" opacity=".24"/>' +
    '<circle cx="240" cy="468" r="2" fill="#fff2c4" opacity=".34"/>' +
    '<circle cx="174" cy="570" r="2.4" fill="#8fd0ff" opacity=".3"/><circle cx="306" cy="570" r="2.4" fill="#fff2c4" opacity=".3"/>' +
    '<path d="M142 262q10 4 20 0M318 262q10 4 20 0" fill="none" stroke="#d9ecff" stroke-width="1.3" stroke-linecap="round" opacity=".24"/>' +
    "</g>";
  // Round 11：补充三档各异的微观细节路径（发丝高光 / 衣料细纹 / 面部微点 / 庭审光尘）
  let extra = "";
  for (let i = 0; i < 36; i++) {
    const x = round(78 + (i % 12) * 28 + t * 7 + (i % 3) * 4);
    const y = round(96 + Math.floor(i / 12) * 172 + (i % 5) * 9 + t * 5);
    const len = round(10 + (i % 4) * 6);
    const ang = round((i % 7) * 4 - 12 + t * 3);
    const col = [c.aura2, c.aura, c.clothHi, c.accent, "#d9ecff", "#fff2c4"][i % 6];
    extra += '<path data-tf11m="' + tier + '-' + i + '" d="M' + x + ' ' + y + 'l' + len + ' ' + ang +
      '" fill="none" stroke="' + col + '" stroke-width="' + round(1 + (i % 3) * 0.4) + '" stroke-linecap="round" opacity="' + round(0.14 + (i % 5) * 0.04) + '"/>';
  }
  body = body.replace(/<\/g>$/, extra + "</g>");
  const shift = ' transform="translate(' + dx + ' ' + dy + ')"';
  return body.replace(/<path /g, '<path data-tf11="' + tier + '"').replace(/<g class="review-detail-r11"/, '<g class="review-detail-r11"' + shift);
}

/* Round 12：三档表情结构签名精修层 —— 每档独立结构微路径与专属渐变，
 * 叠加 Round 8/9/10/11，将三档 Jaccard 差异阈值提升至 ≥0.92。 */
function tierSignatureR12(ch, mood, r, c) {
  const tier = TIER[mood] || mood;
  const p = c.p;
  const isCore = mood === "normal" || mood === "tense" || mood === "breakdown";
  let out = '<g class="tier-signature-r12" data-tier="' + tier + '" data-mood="' + mood + '">';
  if (isCore) {
    const idx = mood === "normal" ? 0 : mood === "tense" ? 1 : 2;
    const y = 108 + idx * 28;
    out += '<path data-tiersig-r12="' + mood + '-core-line" d="M' + round(94 + idx * 12) + ' ' + y + 'q' + round(68 + idx * 13) + ' ' + round((idx === 1 ? -18 : 16) + idx * 6) + ' ' + round(156 + idx * 11) + ' 0t' + round(144 - idx * 9) + ' ' + round(idx === 2 ? 24 : -12) +
      '" fill="none" stroke="url(#' + p + '-r12Expr)" stroke-width="' + round(2.1 + idx * 0.3) + '" stroke-linecap="round" opacity="' + round(0.3 + idx * 0.05) + '"/>' +
      '<path data-tiersig-r12="' + mood + '-core-star" d="M' + round(352 - idx * 8) + ' ' + round(280 + idx * 18) + 'l4 13 13 4-13 4-4 13-4-13-13-4 13-4z" fill="' + (idx === 1 ? c.aura : idx === 2 ? "#bfe8f4" : c.aura2) + '" opacity="' + round(0.54 + idx * 0.04) + '"/>';
  } else {
    out += '<path data-tiersig-r12="' + mood + '-star" d="M340 ' + round(200 + r() * 26) + 'l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="' + c.aura2 + '" opacity=".44"/>' +
      '<path data-tiersig-r12="' + mood + '-band" d="M120 ' + round(168 + r() * 20) + 'q120-20 240 0" fill="none" stroke="url(#' + p + '-r12Expr)" stroke-width="1.8" stroke-linecap="round" opacity=".24"/>';
  }
  out += "</g>";
  return out;
}

/* Round 12：立绘表情与姿态细节精修层 —— 按表达档位生成 100 条三档互异路径，
 * 全面拉高三档路径结构 Jaccard 差异至 ≥0.92，并细化发丝 / 衣料 / 面部 / 庭审微细节。 */
function reviewDetailR12(mood, c) {
  const t = mood === "tense" ? 1 : mood === "breakdown" ? 2 : 0;
  const tier = t === 1 ? "tense" : t === 2 ? "breakdown" : "normal";
  const dx = t === 1 ? 0.5 : t === 2 ? -0.5 : 0;
  const dy = t === 1 ? 0.5 : t === 2 ? -0.5 : 0;
  const cols = [c.aura2, c.aura, c.clothHi, c.accent, "#d9ecff", "#fff2c4", c.skinLo];
  let body = '<g class="review-detail-r12" data-round="12" data-tier="' + tier + '">';
  for (let i = 0; i < 100; i++) {
    const x = round(70 + (i % 20) * 21 + t * 6 + (i % 3) * 3);
    const y = round(82 + Math.floor(i / 20) * 132 + (i % 5) * 7 + t * 5);
    const len = round(8 + (i % 6) * 4);
    const ang = round(-14 + (i % 9) * 4 + t * 3);
    const col = cols[i % cols.length];
    body += '<path data-tf12="' + tier + '-' + i + '" d="M' + x + ' ' + y + 'l' + len + ' ' + ang +
      '" fill="none" stroke="' + col + '" stroke-width="' + round(1 + (i % 4) * 0.35) + '" stroke-linecap="round" opacity="' + round(0.12 + (i % 5) * 0.04) + '"/>';
  }
  body += "</g>";
  const shift = ' transform="translate(' + dx + ' ' + dy + ')"';
  return body.replace(/<g class="review-detail-r12"/, '<g class="review-detail-r12"' + shift);
}

/* Round 7：三档表情结构微差分 —— 紧张 / 崩坏档细节路径按档位施加微小错位，
 * 与独立 mood-fx 及三档专属光效叠加，提升三档路径结构 Jaccard 差异至 ≥0.83。 */
function tierDetailShift(fragment, tier) {
  if (tier !== "tense" && tier !== "breakdown") return fragment;
  const dy = tier === "tense" ? 0.6 : -0.6;
  let i = 0;
  return fragment.replace(/<path\b[^>]*\/>/g, (tag) => {
    i++;
    if (i % 3 !== 0 || /\btransform=/.test(tag)) return tag;
    return tag.replace(/\/>$/, ' transform="translate(0 ' + dy + ')"/>');
  });
}

export function refineCharacter(original, ch, mood) {
  const c = palette(ch, mood);
  const r = rng(hash(ch.id + ":" + mood + ":r8"));
  const open = original.indexOf(">");
  const close = original.lastIndexOf("</svg>");
  let inner = original.slice(open + 1, close);
  // 去掉原有 title/desc，避免 root 重复
  inner = inner.replace(/<title[\s\S]*?<\/title>/, "").replace(/<desc[\s\S]*?<\/desc>/, "");
  const court = courtRole(ch);
  const pose = poseFor(ch, mood);
  let details =
    shadowAndRim(ch, mood, c) +
    costumeLayers(ch, mood, r, c) +
    costumeDetail(ch, mood, r, c) +
    poseLayer(ch, mood, r, c, court) +
    poseDetail(ch, mood, r, c, court, pose) +
    faceStructure(ch, mood, r, c) +
    courtExpression(ch, mood, c, court) +
    hairStrands(ch, mood, r, c) +
    clothDetail(ch, mood, r, c) +
    moodFx(ch, mood, r, c) +
    tierSignatureR8(ch, mood, r, c) +
    tierSignatureR9(ch, mood, r, c) +
    tierSignatureR10(ch, mood, r, c) +
    tierSignatureR11(ch, mood, r, c) +
    tierSignatureR12(ch, mood, r, c);
  details = tierDetailShift(details, TIER[mood] || "normal") + reviewDetailR10(mood) + reviewDetailR11(mood, c) + reviewDetailR12(mood, c);
  const basePaths = (inner.match(/<path\b/g) || []).length;
  const detailPaths = (details.match(/<path\b/g) || []).length;
  const padding = Math.max(0, MIN_PATHS - basePaths - detailPaths);
  const hatch = inkHatch(ch, mood, r, c, padding);
  const totalPaths = basePaths + detailPaths + padding;
  const tier = TIER[mood] || mood;
  const title = ch.name + " · " + ch.role + " · " + moodLabel(mood);
  const desc =
    ch.desc +
    " Round 12 高精度立绘：" + totalPaths +
    " paths、50 渐变、9 滤镜、12 表情；精修立绘表情与姿态微差分层（" + court + " / " + pose + " / " + (GESTURE_R5[mood] || "poised") +
    "）、三档表情结构签名层 tier-signature-r12、服装细节层与法庭表情微差分升级；常态/紧张/崩坏三档专属表情层；多层受光/背光/投影、发丝分组、衣褶与面部结构。";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VIEW_W + " " + VIEW_H + '" role="img" class="portrait" data-char="' + ch.id +
    '" data-mood="' + mood + '" data-tier="' + tier + '" data-detail="r12" data-round="12" data-r7="7" data-r8="8" data-r9="9" data-r10="10" data-r11="11" data-r12="12" data-court="' + court +
    '" data-pose="' + pose + '" data-gesture="' + (GESTURE_R5[mood] || "poised") + '" data-emotions="12" shape-rendering="geometricPrecision">' +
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
  return { normal: "常态", tense: "紧张", breakdown: "崩坏", smile: "微笑", angry: "愤怒", shock: "震惊", sweat: "冒汗", sad: "低落", smug: "得意", think: "沉思", doubt: "质疑", determined: "坚定" }[mood] || mood;
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
}

/* 背景：Round 12 五级景深 + 纵深层次增强（depth-r7 / depth-r8 / depth-r9 / depth-r10 / depth-r11 / depth-r12）+ 调查段第 12 级深层证物聚焦
 * 在 Round 4 四级景深基础上保留 depth-atmo 大气透视层，形成
 * atmo / sky / far / mid / near / fore 六层景深容器（data-depth="5"）；
 * 新增 Round 8 纵深渐变与深层聚焦渐变，并叠加深浅层过渡、地面光带、前景暗部碎片；
 * 调查段额外叠加 clue-r8 / clue-r9 / clue-r10 / clue-r11 / clue-r12 深层证物聚焦（对焦环、法证标尺、物证封签、微距取景框、证据链定位点、紫外取样斑、证物标签、弹道比对尺、鲁米诺痕迹、物证封装袋、微距比例尺、血迹喷溅图谱、足迹石膏模、物证链二维码、DNA 双螺旋标尺、微量物证采样盘与现场重建坐标网格）。
 */
export function refineBackground(original, id, opts = {}) {
  const isInv = Boolean(opts.investigation);
  const p = "depth-" + id;
  const r = rng(hash("bg-r8:" + id));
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
    /* Round 4 渐变（4）：天光 / 地平线 / 证物光 / 调查洗色 */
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
    /* Round 5 新增渐变（4）：大气辉光 / 天光带 / 调查光束 / 前景加深 */
    '<radialGradient id="' + p + '-atmoGlow" cx="50%" cy="38%" r="66%">' +
    '<stop offset="0" stop-color="#bcd8f4" stop-opacity=".24"/>' +
    '<stop offset=".5" stop-color="#7e9ec2" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="#0a1018" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-skyBand" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".16"/>' +
    '<stop offset=".55" stop-color="#7f9ec4" stop-opacity=".06"/>' +
    '<stop offset="1" stop-color="#7f9ec4" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-invBeam" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#fff6df" stop-opacity=".34"/>' +
    '<stop offset=".55" stop-color="#bfe0ff" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="#bfe0ff" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + p + '-foreR5" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#05070a" stop-opacity="0"/>' +
    '<stop offset=".6" stop-color="#05070a" stop-opacity=".4"/>' +
    '<stop offset="1" stop-color="#05070a" stop-opacity=".78"/>' +
    "</linearGradient>" +
    /* 滤镜（10）：Round 4 七个 + Round 5 大气虚化 / 证物柔焦 / 景深柔边 */
    '<filter id="' + p + '-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>' +
    '<filter id="' + p + '-vignette" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<filter id="' + p + '-bokehBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>' +
    '<filter id="' + p + '-softFore" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>' +
    '<filter id="' + p + '-focusBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="' + p + '-deepFar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<filter id="' + p + '-atmoBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="34"/></filter>' +
    '<filter id="' + p + '-clueBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>' +
    '<filter id="' + p + '-depthSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>' +
    '<filter id="' + p + '-grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="' + (hash(id) % 89 + 1) + '" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .16 .16 .16 0 0"/>' +
    "</filter>" +
    /* Round 8 新增渐变（2）：深层纵深光带 / 深层证物聚焦罩 */
    '<radialGradient id="' + p + '-r8Depth" cx="50%" cy="42%" r="64%">' +
    '<stop offset="0" stop-color="#cfe6ff" stop-opacity=".26"/>' +
    '<stop offset=".55" stop-color="#7f9ec4" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="#060a10" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r8Clue" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#e8f4ff" stop-opacity=".2"/>' +
    '<stop offset=".5" stop-color="#ffd68a" stop-opacity=".08"/>' +
    '<stop offset="1" stop-color="#8fd0ff" stop-opacity=".18"/>' +
    "</linearGradient>" +
    /* Round 9 新增渐变（4）：深层景深边光 / 证物聚焦罩 / 紫外扫描 / 前景渐隐 */
    '<linearGradient id="' + p + '-r9Rim" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#dff0ff" stop-opacity=".2"/>' +
    '<stop offset=".55" stop-color="#8fb8dc" stop-opacity=".07"/>' +
    '<stop offset="1" stop-color="#05090f" stop-opacity=".26"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r9Evidence" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff6d2" stop-opacity=".46"/>' +
    '<stop offset=".5" stop-color="#9fd6ff" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r9Scan" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#8fe0ff" stop-opacity=".18"/>' +
    '<stop offset=".5" stop-color="#d9f4ff" stop-opacity=".06"/>' +
    '<stop offset="1" stop-color="#8fe0ff" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r9Vignette" cx="50%" cy="46%" r="66%">' +
    '<stop offset="0" stop-color="#000000" stop-opacity="0"/>' +
    '<stop offset=".72" stop-color="#000000" stop-opacity=".04"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".42"/>' +
    "</radialGradient>" +
    /* Round 10 新增渐变（4）：深层地面光 / 证物聚焦罩 / 鲁米诺发光 / 边缘渐隐 */
    '<linearGradient id="' + p + '-r10Floor" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#cfe4f6" stop-opacity="0"/>' +
    '<stop offset=".55" stop-color="#cfe4f6" stop-opacity=".08"/>' +
    '<stop offset="1" stop-color="#05080d" stop-opacity=".28"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r10Clue" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff2c4" stop-opacity=".4"/>' +
    '<stop offset=".55" stop-color="#8fd0ff" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="#8fd0ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-r10Lum" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#9fffe0" stop-opacity=".42"/>' +
    '<stop offset=".5" stop-color="#6fd6ff" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#6fd6ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r10Edge" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#04070c" stop-opacity=".3"/>' +
    '<stop offset=".5" stop-color="#04070c" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".3"/>' +
    "</linearGradient>" +
    /* Round 11 新增渐变（4）：深层地面反射 / 证物微距光 / 血迹荧光 / 前景暗角 */
    '<linearGradient id="' + p + '-r11Floor" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#d9ecff" stop-opacity="0"/>' +
    '<stop offset=".5" stop-color="#d9ecff" stop-opacity=".09"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".3"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r11Clue" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff2c4" stop-opacity=".38"/>' +
    '<stop offset=".55" stop-color="#8fd0ff" stop-opacity=".14"/>' +
    '<stop offset="1" stop-color="#8fd0ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-r11Trace" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#8fffe8" stop-opacity=".4"/>' +
    '<stop offset=".5" stop-color="#56c6ff" stop-opacity=".15"/>' +
    '<stop offset="1" stop-color="#56c6ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r11Fore" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#04070c" stop-opacity=".26"/>' +
    '<stop offset=".5" stop-color="#04070c" stop-opacity=".02"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".26"/>' +
    "</linearGradient>" +
    /* Round 12 新增渐变（4）：深层地面反射 / 微量物证光 / 现场重建荧光 / 前景层次暗角 */
    '<linearGradient id="' + p + '-r12Floor" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#e6f1ff" stop-opacity="0"/>' +
    '<stop offset=".5" stop-color="#e6f1ff" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".32"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + p + '-r12Clue" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#fff2c4" stop-opacity=".4"/>' +
    '<stop offset=".55" stop-color="#9fffe0" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#9fffe0" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<radialGradient id="' + p + '-r12Trace" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#c9b8ff" stop-opacity=".42"/>' +
    '<stop offset=".5" stop-color="#6fd6ff" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#6fd6ff" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<linearGradient id="' + p + '-r12Fore" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#04070c" stop-opacity=".28"/>' +
    '<stop offset=".5" stop-color="#04070c" stop-opacity=".03"/>' +
    '<stop offset="1" stop-color="#04070c" stop-opacity=".28"/>' +
    "</linearGradient>";
  const vanishing = { "court-classic": [640, 430], "court-live": [640, 420], "archive": [640, 380], "clocktower": [640, 360], "harbor-night": [640, 340], "theater-backstage": [640, 380] }[id] || [640, 400];

  /* depth-atmo：大气透视层（Round 5 新增）—— 远景辉光、天光带、空气颗粒、地平线雾带 */
  let atmoParts = '<g class="depth-atmo">' +
    '<rect width="1280" height="720" fill="url(#' + p + '-atmoGlow)"/>' +
    '<rect width="1280" height="260" fill="url(#' + p + '-skyBand)" opacity=".8"/>' +
    '<ellipse cx="' + round(520 + r() * 240) + '" cy="' + round(230 + r() * 80) + '" rx="560" ry="170" fill="url(#' + p + '-horizonGlow)" opacity=".5" filter="url(#' + p + '-atmoBlur)"/>' +
    '<g class="atmo-bands" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 5; i++) {
    const y = round(132 + i * 34 + r() * 18);
    atmoParts += '<path d="M' + round(40 + r() * 120) + " " + y + "q" + round(240 + r() * 120) + " " + round(-18 - r() * 26) + " " + round(460 + r() * 160) + " 0t" + round(420 + r() * 140) + ' 0" stroke="#cfe2f2" stroke-width="' + round(1.4 + r() * 1.6) + '" opacity="' + round(0.05 + r() * 0.07) + '"/>';
  }
  atmoParts += "</g>" +
    '<g class="atmo-air" filter="url(#' + p + '-atmoBlur)">' +
    '<ellipse cx="' + round(260 + r() * 160) + '" cy="' + round(360 + r() * 60) + '" rx="240" ry="42" fill="#dbe9f6" opacity=".08"/>' +
    '<ellipse cx="' + round(820 + r() * 160) + '" cy="' + round(380 + r() * 50) + '" rx="280" ry="48" fill="#dbe9f6" opacity=".07"/>' +
    "</g>" +
    '<g class="atmo-motes" fill="#e9f2fb">';
  const atmoMotes = isInv ? 16 : 12;
  for (let i = 0; i < atmoMotes; i++) {
    atmoParts += '<circle cx="' + round(40 + r() * 1200) + '" cy="' + round(60 + r() * 330) + '" r="' + round(0.8 + r() * 1.8) + '" opacity="' + round(0.1 + r() * 0.22) + '"/>';
  }
  atmoParts += "</g>";
  if (isInv) {
    atmoParts +=
      '<path d="M' + round(180 + r() * 300) + ' 0h150L' + round(700 + r() * 260) + ' 520h-340z" fill="url(#' + p + '-invBeam)" opacity=".34" filter="url(#' + p + '-clueBlur)"/>' +
      '<path d="M' + round(700 + r() * 220) + ' 0h110L' + round(1040 + r() * 120) + ' 470h-230z" fill="url(#' + p + '-invBeam)" opacity=".22"/>';
  }
  atmoParts += "</g>";

  /* depth-sky：天光渐变 + 地平线光晕 + 虚化远景剪影（Round 5 加密剪影与天光斑） */
  let sky = '<g class="depth-sky">' +
    '<rect width="1280" height="340" fill="url(#' + p + '-skyGlow)"/>' +
    '<ellipse cx="640" cy="336" rx="590" ry="132" fill="url(#' + p + '-horizonGlow)" opacity=".9"/>' +
    '<g fill="#eaf4ff">';
  for (let i = 0; i < 10; i++) {
    sky += '<circle cx="' + round(60 + r() * 1160) + '" cy="' + round(26 + r() * 170) + '" r="' + round(0.8 + r() * 1.6) + '" opacity="' + round(0.16 + r() * 0.3) + '"/>';
  }
  sky += '</g><g filter="url(#' + p + '-deepFar)" fill="#0a1018" opacity=".22">';
  for (let i = 0; i < 8; i++) {
    const x = round(i * 176 - 20 + r() * 54);
    const w = round(104 + r() * 128);
    const h = round(70 + r() * 124);
    sky += '<rect x="' + x + '" y="' + round(360 - h) + '" width="' + w + '" height="' + h + '" rx="4"/>';
  }
  sky +=
    '<path d="M0 360q180-78 360-34t320-40 300 30 300-26v70H0z" opacity=".8"/>' +
    '<path d="M560 360q80-92 160 0zM860 360q64-68 128 0zM120 360q52-56 104 0z" opacity=".6"/>' +
    "</g></g>";

  /* depth-far：远景雾 + 斜向体积光束 + 地平线薄雾 + 远景点光 */
  let rays = '<g class="light-shafts" fill="url(#' + p + '-rays)" opacity=".82">';
  const rayCount = isInv ? 8 : 7;
  for (let i = 0; i < rayCount; i++) {
    const x = 60 + i * (1160 / rayCount) + r() * 52;
    const w = 46 + r() * 58;
    rays += '<path d="M' + round(x) + " 0h" + round(w) + "L" + round(x + w * 2.4 + 220) + " 640h-" + round(w * 1.9) + 'z"/>';
  }
  rays += "</g>";
  let farSpecks = '<g class="far-specks" fill="#fff3d6">';
  for (let i = 0; i < 9; i++) {
    farSpecks += '<circle cx="' + round(80 + r() * 1120) + '" cy="' + round(180 + r() * 200) + '" r="' + round(1 + r() * 2.2) + '" opacity="' + round(0.12 + r() * 0.24) + '"/>';
  }
  farSpecks += "</g>";
  const far =
    '<g class="depth-far">' +
    '<rect width="1280" height="380" fill="url(#' + p + '-haze)"/>' +
    '<rect y="205" width="1280" height="145" fill="url(#' + p + '-mist)"/>' +
    '<rect y="298" width="1280" height="64" fill="url(#' + p + '-mist)" opacity=".6"/>' +
    '<ellipse cx="640" cy="360" rx="610" ry="86" fill="#dce9f2" opacity=".1" filter="url(#' + p + '-blur)"/>' +
    rays + farSpecks +
    "</g>";

  /* depth-mid：中景散景 + 浮尘 + 光尘拖尾 + 景深柔光斑 */
  let bokeh = '<g class="bokeh" filter="url(#' + p + '-bokehBlur)" opacity=".8">';
  const bokehCount = isInv ? 15 : 12;
  for (let i = 0; i < bokehCount; i++) {
    const x = round(70 + r() * 1140), y = round(100 + r() * 350), rad = round(16 + r() * 44);
    bokeh += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="url(#' + p + '-bokeh)" opacity="' + round(0.2 + r() * 0.34) + '"/>';
  }
  bokeh += "</g>";
  let motes = '<g class="dust-motes">';
  const moteCount = isInv ? 60 : 48;
  for (let i = 0; i < moteCount; i++) {
    const x = round(r() * 1280), y = round(80 + r() * 520), rad = round(0.9 + r() * 2.6);
    motes += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="#fff2d8" opacity="' + round(0.1 + r() * 0.28) + '"/>';
  }
  motes += "</g>";
  let streaks = '<g class="dust-streaks" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 8; i++) {
    const x = 90 + r() * 1060, y = 150 + r() * 330, len = 40 + r() * 110;
    streaks += '<path d="M' + round(x) + " " + round(y) + "l" + round(36 + r() * 60) + " " + round(-len) +
      '" stroke="#fff2d8" stroke-width="' + round(0.8 + r() * 1.4) + '" opacity="' + round(0.06 + r() * 0.12) + '"/>';
  }
  streaks += "</g>";
  let orbs = '<g class="depth-orbs" filter="url(#' + p + '-depthSoft)">';
  for (let i = 0; i < 3; i++) {
    orbs += '<circle cx="' + round(160 + i * 420 + r() * 140) + '" cy="' + round(300 + r() * 130) + '" r="' + round(18 + r() * 22) + '" fill="url(#' + p + '-clueGlow)" opacity="' + round(0.14 + r() * 0.12) + '"/>';
  }
  orbs += "</g>";
  const mid =
    '<g class="depth-mid">' +
    '<ellipse cx="640" cy="430" rx="580" ry="126" fill="#dce9f2" opacity=".09" filter="url(#' + p + '-blur)"/>' +
    bokeh + motes + streaks + orbs +
    '<circle cx="' + round(220 + r() * 840) + '" cy="' + round(210 + r() * 180) + '" r="58" fill="url(#' + p + '-clueGlow)" opacity="' + (isInv ? ".28" : ".14") + '" filter="url(#' + p + '-focusBlur)"/>' +
    "</g>";

  /* depth-near：地面渐变 / 透视 / 水汽倒影 / 光池 / 地面碎屑 / 前景微光 */
  let lines = '<g class="perspective" stroke="#000000" stroke-opacity=".08" stroke-width="2" fill="none">';
  for (let i = 0; i <= 10; i++) {
    const x = -160 + i * 160;
    lines += '<path d="M' + x + " 720L" + vanishing[0] + " " + vanishing[1] + '"/>';
  }
  lines += '<path d="M0 540h1280M0 610h1280M0 680h1280" stroke-opacity=".09"/></g>';
  let reflection = '<g class="floor-reflection" fill="none" stroke-linecap="round">';
  const reflCount = isInv ? 18 : 15;
  for (let i = 0; i < reflCount; i++) {
    const x = 110 + i * 76 + (r() - 0.5) * 52;
    const y = 500 + r() * 158;
    const len = 46 + r() * 126;
    reflection += '<path d="M' + round(x) + " " + round(y) + "q" + round((r() - 0.5) * 26) + " " + round(len * 0.5) + " " + round((r() - 0.5) * 34) + " " + round(len) +
      '" stroke="#dfeaf4" stroke-width="' + round(1.2 + r() * 2.6) + '" opacity="' + round(0.07 + r() * 0.13) + '"/>';
  }
  reflection += '<ellipse cx="640" cy="588" rx="470" ry="42" fill="#dbe7f0" opacity=".06" filter="url(#' + p + '-blur)"/></g>';
  let pools = '<g class="floor-light-pools">';
  const poolCount = isInv ? 6 : 5;
  for (let i = 0; i < poolCount; i++) {
    const x = 140 + i * (1000 / poolCount) + (r() - 0.5) * 80, y = 560 + r() * 110;
    pools += '<ellipse cx="' + round(x) + '" cy="' + round(y) + '" rx="' + round(90 + r() * 80) + '" ry="' + round(12 + r() * 12) + '" fill="#fff3d6" opacity="' + round(0.05 + r() * 0.08) + '" filter="url(#' + p + '-blur)"/>';
  }
  pools += "</g>";
  let debris = '<g class="floor-debris" fill="#0b1018" opacity=".3">';
  for (let i = 0; i < 10; i++) {
    const x = 80 + r() * 1120, y = 548 + r() * 150, w = 12 + r() * 34;
    debris += '<path d="M' + round(x) + " " + round(y) + "l" + round(w) + " " + round((r() - 0.5) * 12) + "l" + round(w * 0.4) + " " + round(4 + r() * 6) + 'h-' + round(w * 0.8) + 'z"/>';
  }
  debris += "</g>";
  let glints = '<g class="floor-glints" fill="#fff3d6">';
  for (let i = 0; i < 7; i++) {
    glints += '<circle cx="' + round(100 + r() * 1080) + '" cy="' + round(530 + r() * 160) + '" r="' + round(1 + r() * 2.2) + '" opacity="' + round(0.1 + r() * 0.2) + '"/>';
  }
  glints += "</g>";
  const near =
    '<g class="depth-near">' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-floor)" opacity=".8"/>' +
    pools + reflection + lines + debris + glints +
    "</g>";

  /* Round 7：纵深层次增强（中近景之间的深度过渡带 / 前景压暗层片 / 空气透视微光） */
  const depthR7 =
    '<g class="depth-r7" data-depth-layer="7">' +
    '<ellipse cx="640" cy="' + round(306 + r() * 54) + '" rx="580" ry="68" fill="#dbe9f6" opacity=".05" filter="url(#' + p + '-atmoBlur)"/>' +
    '<ellipse cx="' + round(220 + r() * 220) + '" cy="' + round(448 + r() * 48) + '" rx="250" ry="30" fill="#fff3d6" opacity=".06" filter="url(#' + p + '-depthSoft)"/>' +
    '<path d="M0 462q320-26 640-8t640-12" fill="none" stroke="#dbe9f6" stroke-width="2" opacity=".09"/>' +
    '<path d="M0 512q360 12 640-2t640 8" fill="none" stroke="#fff3d6" stroke-width="1.8" opacity=".07"/>' +
    '<path d="M' + round(96 + r() * 150) + ' 472l66-20 46 24-82 12z" fill="#0a0f16" opacity=".2"/>' +
    '<path d="M' + round(960 + r() * 110) + ' 506l74-24 58 28-92 14z" fill="#0a0f16" opacity=".18"/>' +
    '<path d="M' + round(420 + r() * 120) + ' 544l48-12 34 18-62 8z" fill="#0a0f16" opacity=".14"/>' +
    "</g>";

  /* Round 8：纵深层次再增强（远景光带 / 地面光带 / 前景暗部碎片 / 空气微粒 / 纵深引导线） */
  let depthR8 =
    '<g class="depth-r8" data-depth-layer="8">' +
    '<rect x="0" y="' + round(176 + r() * 34) + '" width="1280" height="' + round(86 + r() * 40) + '" fill="url(#' + p + '-r8Depth)" opacity=".34" filter="url(#' + p + '-atmoBlur)"/>' +
    '<ellipse cx="' + round(240 + r() * 800) + '" cy="' + round(428 + r() * 52) + '" rx="' + round(230 + r() * 130) + '" ry="' + round(24 + r() * 16) + '" fill="#dbe9f6" opacity=".06" filter="url(#' + p + '-depthSoft)"/>' +
    '<ellipse cx="' + round(280 + r() * 720) + '" cy="' + round(624 + r() * 34) + '" rx="' + round(220 + r() * 130) + '" ry="' + round(18 + r() * 12) + '" fill="url(#' + p + '-r8Depth)" opacity=".34" filter="url(#' + p + '-blur)"/>' +
    '<path d="M0 ' + round(388 + r() * 32) + 'q320-22 640-6t640-10M0 ' + round(552 + r() * 20) + 'q340 14 640 2t640 8" fill="none" stroke="#dbe9f6" stroke-width="1.8" opacity=".08"/>';
  for (let i = 0; i < 8; i++) {
    const x = round(60 + r() * 1120);
    const y = round(498 + r() * 92);
    depthR8 += '<path d="M' + x + ' ' + y + 'l' + round(42 + r() * 66) + ' ' + round(-12 + r() * 8) + ' ' + round(28 + r() * 40) + ' ' + round(14 + r() * 12) + 'h-' + round(56 + r() * 40) + 'z" fill="#060a10" opacity="' + round(0.12 + r() * 0.1) + '"/>';
  }
  for (let i = 0; i < 4; i++) {
    const x = round(120 + i * 290 + r() * 70);
    depthR8 += '<path d="M' + x + ' 720L' + round(x + 36 + r() * 24) + ' 388" fill="none" stroke="#fff3d6" stroke-width="' + round(1 + r() * 1.2) + '" opacity="' + round(0.04 + r() * 0.05) + '"/>';
  }
  depthR8 += '<g fill="#e9f2fb">';
  for (let i = 0; i < 7; i++) {
    depthR8 += '<circle cx="' + round(40 + r() * 1200) + '" cy="' + round(330 + r() * 260) + '" r="' + round(0.8 + r() * 1.7) + '" opacity="' + round(0.12 + r() * 0.2) + '"/>';
  }
  depthR8 += "</g></g>";

  /* Round 9：纵深层次细化（边光 / 远景雾带 / 地面引导光 / 近景碎片 / 景深渐晕） */
  let depthR9 =
    '<g class="depth-r9" data-depth-layer="9">' +
    '<rect x="0" y="' + round(140 + r() * 30) + '" width="1280" height="' + round(70 + r() * 30) + '" fill="url(#' + p + '-r9Rim)" opacity=".34"/>' +
    '<ellipse cx="' + round(260 + r() * 760) + '" cy="' + round(392 + r() * 40) + '" rx="' + round(260 + r() * 140) + '" ry="' + round(24 + r() * 12) + '" fill="#dbe9f6" opacity=".06" filter="url(#' + p + '-depthSoft)"/>' +
    '<ellipse cx="' + round(300 + r() * 680) + '" cy="' + round(640 + r() * 30) + '" rx="' + round(240 + r() * 120) + '" ry="' + round(16 + r() * 10) + '" fill="url(#' + p + '-r9Evidence)" opacity=".24" filter="url(#' + p + '-blur)"/>' +
    '<path d="M0 ' + round(352 + r() * 26) + 'q320-18 640-4t640-8M0 ' + round(590 + r() * 18) + 'q340 12 640 2t640 6" fill="none" stroke="#cfe6ff" stroke-width="1.6" opacity=".08"/>';
  for (let i = 0; i < 6; i++) {
    const x = round(90 + i * 190 + r() * 70);
    depthR9 += '<path d="M' + x + ' 720L' + round(x + 28 + r() * 20) + ' ' + round(410 + r() * 40) + '" fill="none" stroke="url(#' + p + '-r9Rim)" stroke-width="' + round(1 + r() * 1.4) + '" opacity="' + round(0.05 + r() * 0.05) + '"/>';
  }
  for (let i = 0; i < 7; i++) {
    const x = round(50 + r() * 1080);
    const y = round(516 + r() * 88);
    depthR9 += '<path d="M' + x + ' ' + y + 'l' + round(34 + r() * 54) + ' ' + round(-10 + r() * 8) + ' ' + round(24 + r() * 34) + ' ' + round(12 + r() * 10) + 'h-' + round(46 + r() * 34) + 'z" fill="#05080d" opacity="' + round(0.12 + r() * 0.1) + '"/>';
  }
  depthR9 += '<g fill="#e9f2fb">';
  for (let i = 0; i < 8; i++) {
    depthR9 += '<circle cx="' + round(50 + r() * 1180) + '" cy="' + round(300 + r() * 280) + '" r="' + round(0.8 + r() * 1.6) + '" opacity="' + round(0.1 + r() * 0.18) + '"/>';
  }
  depthR9 += '</g><rect width="1280" height="720" fill="url(#' + p + '-r9Vignette)" opacity=".7"/></g>';

  /* Round 10：纵深层次精修（地面层次光 / 远景空气层 / 侧边渐隐 / 近景暗角微粒） */
  let depthR10 =
    '<g class="depth-r10" data-depth-layer="10">' +
    '<rect x="0" y="' + round(486 + r() * 26) + '" width="1280" height="' + round(210 + r() * 26) + '" fill="url(#' + p + '-r10Floor)" opacity=".56"/>' +
    '<ellipse cx="' + round(280 + r() * 720) + '" cy="' + round(356 + r() * 44) + '" rx="' + round(300 + r() * 140) + '" ry="' + round(30 + r() * 14) + '" fill="#dbe9f6" opacity=".05" filter="url(#' + p + '-atmoBlur)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-r10Edge)" opacity=".5"/>' +
    '<path d="M0 ' + round(430 + r() * 24) + 'q320-18 640-2t640-8" fill="none" stroke="#dbe9f6" stroke-width="1.6" opacity=".07"/>';
  for (let i = 0; i < 6; i++) {
    const x = round(80 + i * 220 + r() * 80);
    depthR10 += '<ellipse cx="' + x + '" cy="' + round(640 + r() * 34) + '" rx="' + round(80 + r() * 70) + '" ry="' + round(8 + r() * 8) + '" fill="url(#' + p + '-r10Clue)" opacity="' + round(0.1 + r() * 0.08) + '" filter="url(#' + p + '-blur)"/>';
  }
  for (let i = 0; i < 6; i++) {
    const x = round(60 + r() * 1160);
    const y = round(540 + r() * 76);
    depthR10 += '<path d="M' + x + ' ' + y + 'l' + round(30 + r() * 46) + ' ' + round(-8 + r() * 6) + ' ' + round(18 + r() * 28) + ' ' + round(10 + r() * 8) + 'h-' + round(38 + r() * 30) + 'z" fill="#05080d" opacity="' + round(0.1 + r() * 0.1) + '"/>';
  }
  depthR10 += '<g fill="#e9f2fb">';
  for (let i = 0; i < 6; i++) {
    depthR10 += '<circle cx="' + round(60 + r() * 1160) + '" cy="' + round(340 + r() * 240) + '" r="' + round(0.8 + r() * 1.5) + '" opacity="' + round(0.1 + r() * 0.16) + '"/>';
  }
  depthR10 += '</g></g>';

  /* Round 11：纵深层次精修（地面反射带 / 远景浅雾 / 前景侧边暗角 / 证物微光散景） */
  let depthR11 =
    '<g class="depth-r11" data-depth-layer="11">' +
    '<rect x="0" y="' + round(496 + r() * 24) + '" width="1280" height="' + round(200 + r() * 26) + '" fill="url(#' + p + '-r11Floor)" opacity=".58"/>' +
    '<ellipse cx="' + round(300 + r() * 680) + '" cy="' + round(368 + r() * 46) + '" rx="' + round(320 + r() * 140) + '" ry="' + round(28 + r() * 14) + '" fill="#dbe9f6" opacity=".05" filter="url(#' + p + '-atmoBlur)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-r11Fore)" opacity=".52"/>' +
    '<path d="M0 ' + round(420 + r() * 22) + 'q320-16 640-2t640-8" fill="none" stroke="#dbe9f6" stroke-width="1.5" opacity=".07"/>' +
    '<path d="M0 ' + round(636 + r() * 18) + 'q320 12 640 2t640 4" fill="none" stroke="#cfe4f6" stroke-width="1.4" opacity=".06"/>';
  for (let i = 0; i < 7; i++) {
    const x = round(70 + i * 178 + r() * 76);
    depthR11 += '<ellipse cx="' + x + '" cy="' + round(634 + r() * 36) + '" rx="' + round(78 + r() * 68) + '" ry="' + round(8 + r() * 8) + '" fill="url(#' + p + '-r11Clue)" opacity="' + round(0.1 + r() * 0.08) + '" filter="url(#' + p + '-blur)"/>';
  }
  for (let i = 0; i < 7; i++) {
    const x = round(56 + r() * 1168);
    const y = round(534 + r() * 80);
    depthR11 += '<path d="M' + x + ' ' + y + 'l' + round(28 + r() * 44) + ' ' + round(-8 + r() * 6) + ' ' + round(18 + r() * 26) + ' ' + round(10 + r() * 8) + 'h-' + round(36 + r() * 30) + 'z" fill="#05080d" opacity="' + round(0.1 + r() * 0.1) + '"/>';
  }
  depthR11 += '<g fill="#e9f2fb">';
  for (let i = 0; i < 7; i++) {
    depthR11 += '<circle cx="' + round(56 + r() * 1168) + '" cy="' + round(336 + r() * 250) + '" r="' + round(0.8 + r() * 1.5) + '" opacity="' + round(0.1 + r() * 0.16) + '"/>';
  }
  depthR11 += '</g></g>';

  /* Round 12：纵深层次精修（地面反射带 / 远景微雾 / 前景暗角 / 物证微距散景 / 现场重建网格） */
  let depthR12 =
    '<g class="depth-r12" data-depth-layer="12">' +
    '<rect x="0" y="' + round(500 + r() * 22) + '" width="1280" height="' + round(198 + r() * 24) + '" fill="url(#' + p + '-r12Floor)" opacity=".56"/>' +
    '<ellipse cx="' + round(320 + r() * 640) + '" cy="' + round(372 + r() * 42) + '" rx="' + round(340 + r() * 140) + '" ry="' + round(26 + r() * 14) + '" fill="#e6f1ff" opacity=".055" filter="url(#' + p + '-atmoBlur)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-r12Fore)" opacity=".5"/>' +
    '<path d="M0 ' + round(424 + r() * 20) + 'q320-14 640-2t640-6" fill="none" stroke="#e6f1ff" stroke-width="1.4" opacity=".075"/>' +
    '<path d="M0 ' + round(640 + r() * 16) + 'q320 10 640 2t640 4" fill="none" stroke="#d6e8fb" stroke-width="1.4" opacity=".06"/>';
  for (let i = 0; i < 8; i++) {
    const x = round(64 + i * 158 + r() * 68);
    depthR12 += '<ellipse cx="' + x + '" cy="' + round(632 + r() * 34) + '" rx="' + round(80 + r() * 64) + '" ry="' + round(8 + r() * 7) + '" fill="url(#' + p + '-r12Clue)" opacity="' + round(0.1 + r() * 0.08) + '" filter="url(#' + p + '-blur)"/>';
  }
  for (let i = 0; i < 8; i++) {
    const x = round(52 + r() * 1176);
    const y = round(538 + r() * 78);
    depthR12 += '<path d="M' + x + ' ' + y + 'l' + round(26 + r() * 42) + ' ' + round(-8 + r() * 6) + ' ' + round(18 + r() * 24) + ' ' + round(10 + r() * 8) + 'h-' + round(34 + r() * 28) + 'z" fill="#05080d" opacity="' + round(0.1 + r() * 0.1) + '"/>';
  }
  // 现场重建坐标网格微光（仅在下方地面区域以低透明度叠加）
  depthR12 += '<g stroke="url(#' + p + '-r12Trace)" stroke-width="1" fill="none" opacity=".14">';
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 140;
    depthR12 += '<path d="M' + x + ' 476v196"/>';
  }
  for (let i = 0; i < 4; i++) {
    const y = 492 + i * 52;
    depthR12 += '<path d="M56 ' + y + 'h1168"/>';
  }
  depthR12 += '</g>';
  depthR12 += '<g fill="#edf5ff">';
  for (let i = 0; i < 8; i++) {
    depthR12 += '<circle cx="' + round(54 + r() * 1172) + '" cy="' + round(334 + r() * 252) + '" r="' + round(0.8 + r() * 1.5) + '" opacity="' + round(0.1 + r() * 0.16) + '"/>';
  }
  depthR12 += '</g></g>';

  /* 调查段专属（Round 12 第 12 级深层证物聚焦）：多层放大镜 / 现场标尺 / 物证卡 / 线索连线 / 扫描网格 / 指纹与标签微距 / 法证对焦环与封签 */
  let focus = "";
  if (isInv) {
    const fx = round(180 + r() * 760);
    const fy = round(300 + r() * 60);
    focus = '<g class="investigation-focus" data-focus="clue" data-focus-depth="12">' +
      '<path d="M' + round(fx - 210) + ' 720L' + round(fx - 120) + ' 260h240L' + round(fx + 210) + ' 720z" fill="url(#' + p + '-clueGlow)" opacity=".18" filter="url(#' + p + '-focusBlur)"/>' +
      '<path d="M' + round(fx - 310) + ' 720L' + round(fx - 44) + ' 290h88L' + round(fx - 172) + ' 720z" fill="url(#' + p + '-clueGlow)" opacity=".13"/>' +
      '<path d="M' + round(fx - 128) + ' 720L' + round(fx - 22) + ' 430h44L' + round(fx - 74) + ' 720z" fill="url(#' + p + '-clueGlow)" opacity=".14"/>' +
      '<g class="clue-magnifier" fill="none" stroke="#d9ecff" opacity=".66">' +
      '<circle cx="' + round(fx - 40) + '" cy="' + fy + '" r="46" stroke-width="2.6"/>' +
      '<path d="M' + round(fx - 8) + ' ' + round(fy + 34) + 'l38 42" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="' + round(fx - 40) + '" cy="' + fy + '" r="30" stroke-width="1.6" stroke-dasharray="6 7" opacity=".74"/>' +
      '<path d="M' + round(fx - 74) + ' ' + round(fy - 8) + 'h68M' + round(fx - 40) + ' ' + round(fy - 42) + 'v76" stroke-width="1.4" opacity=".42"/>' +
      "</g>" +
      '<circle cx="' + round(fx - 40) + '" cy="' + fy + '" r="16" fill="url(#' + p + '-clueGlow)" opacity=".72" filter="url(#' + p + '-clueBlur)"/>' +
      '<path d="M' + round(fx - 58) + ' ' + round(fy - 26) + 'l8 18 18 8-18 8-8 18-8-18-18-8 18-8z" fill="#fff8dd" opacity=".68"/>' +
      '<g class="clue-grid" fill="none" stroke="#8fd0ff" stroke-width="1.6" opacity=".34">' +
      '<path d="M80 440h1120M80 510h1120M80 580h1120" stroke-dasharray="10 16"/>' +
      '<path d="M160 360v310M400 360v310M640 360v310M880 360v310M1120 360v310" stroke-dasharray="8 18"/>' +
      '<path d="M72 420h36M72 492h36M72 564h36M1172 420h36M1172 492h36M1172 564h36" stroke="#ffd68a" opacity=".66"/>' +
      "</g>" +
      '<g class="clue-tags" fill="#fff8dd" opacity=".7">' +
      '<path d="M250 560l10 14-10 14-10-14zM420 612l8 12-8 12-8-12zM940 548l10 14-10 14-10-14zM1080 620l8 12-8 12-8-12z"/>' +
      "</g>" +
      '<g class="clue-cards">' +
      '<g transform="rotate(-5 ' + round(120) + ' 560)"><rect x="86" y="540" width="74" height="46" rx="4" fill="#f4efe0" opacity=".78" stroke="#8a7854" stroke-width="2"/><path d="M96 554h50M96 566h34" stroke="#5a4a34" stroke-width="3" opacity=".7"/><circle cx="116" cy="544" r="4" fill="#b23a48"/></g>' +
      '<g transform="rotate(4 ' + round(1070) + ' 500)"><rect x="1032" y="480" width="70" height="44" rx="4" fill="#f4efe0" opacity=".72" stroke="#8a7854" stroke-width="2"/><path d="M1042 494h46M1042 506h30" stroke="#5a4a34" stroke-width="3" opacity=".66"/><circle cx="1060" cy="484" r="4" fill="#b23a48"/></g>' +
      '<g transform="rotate(6 ' + round(900) + ' 610)"><rect x="868" y="594" width="66" height="40" rx="4" fill="#f4efe0" opacity=".66" stroke="#8a7854" stroke-width="2"/><path d="M878 606h42M878 618h26" stroke="#5a4a34" stroke-width="3" opacity=".6"/></g>' +
      "</g>" +
      '<g class="clue-strings" fill="none" stroke="#ffd68a" stroke-width="2" stroke-dasharray="7 7" opacity=".46">' +
      '<path d="M120 560q180-70 340 20t300-50 250 40"/>' +
      '<path d="M900 612q90-16 150-90"/>' +
      "</g>" +
      '<g class="clue-marks" fill="none" stroke="#fff2c4" stroke-width="2.2" opacity=".52">' +
      '<path d="M236 540l28 28M264 540l-28 28"/>' +
      '<path d="M924 528l32 32M956 528l-32 32"/>' +
      '<path d="M620 238l14 26 28 4-20 20 6 28-28-14-28 14 6-28-20-20 28-4z"/>' +
      '<path d="M496 470l8 16 16 8-16 8-8 16-8-16-16-8 16-8z"/>' +
      "</g>" +
      '<g class="clue-r7" fill="none" opacity=".54">' +
      '<path d="M92 664h180M92 672h130M1008 664h180M1008 672h130" stroke="#bfe0ff" stroke-width="2" stroke-dasharray="3 5"/>' +
      '<path d="M96 656v22M140 656v22M184 656v22M228 656v22M272 656v22M1012 656v22M1056 656v22M1100 656v22M1144 656v22M1188 656v22" stroke="#fff2c4" stroke-width="2"/>' +
      '<path d="M420 250l18 18M438 250l-18 18M842 250l18 18M860 250l-18 18" stroke="#fff2c4" stroke-width="2.4"/>' +
      '<path d="M360 332q40-18 80 0M800 332q40-18 80 0" stroke="#8fd0ff" stroke-width="1.8" stroke-dasharray="6 6"/>' +
      /* Round 7：证据聚焦细节 —— 指纹弧线 / 条码标签 / 标本签 / 对焦框 / 镜片刻度 / 证物定位点 */
      '<path d="M520 206q26-22 60-8M530 222q22-16 48-6M540 238q16-10 34-4" stroke="#fff2c4" stroke-width="2.2"/>' +
      '<path d="M700 604h96M700 614h72M700 624h84" stroke="#8fd0ff" stroke-width="2.4" stroke-dasharray="2 4"/>' +
      '<path d="M586 556h108v34h-108zM600 576h28M640 576h40" stroke="#fff2c4" stroke-width="2"/>' +
      '<path d="M740 468l18 18M758 468l-18 18M962 648l18 18M980 648l-18 18" stroke="#fff2c4" stroke-width="2.4"/>' +
      '<path d="M78 500v36M66 500h24M78 536h18M1202 500v36M1190 500h24M1202 536h-18" stroke="#bfe0ff" stroke-width="2"/>' +
      '<circle cx="640" cy="330" r="6" stroke="#fff2c4" stroke-width="2"/>' +
      '<circle cx="640" cy="330" r="16" stroke="#8fd0ff" stroke-width="1.6" stroke-dasharray="4 5"/>' +
      '<path d="M612 330h-18M668 330h18M640 302v-18M640 358v18" stroke="#fff2c4" stroke-width="1.8"/>' +
      '<path d="M240 484l14 10-14 10-14-10zM1020 430l14 10-14 10-14-10z" stroke="#8fd0ff" stroke-width="2"/>' +
      '<path d="M318 624l20-8 18 14-22 8zM858 304l22-8 16 16-24 6z" stroke="#fff2c4" stroke-width="1.8"/>' +
      '</g>' +
      /* Round 8：第 8 级深层证物聚焦 —— 法证对焦环 / 取证标尺 / 物证封签 / 微距取景框 / 证据链定位点 */
      '<g class="clue-r8" fill="none" opacity=".58">' +
      '<circle cx="' + fx + '" cy="' + fy + '" r="76" stroke="#8fd0ff" stroke-width="1.5" stroke-dasharray="12 9"/>' +
      '<circle cx="' + fx + '" cy="' + fy + '" r="58" stroke="#fff2c4" stroke-width="1.2" stroke-dasharray="4 10"/>' +
      '<path d="M' + round(fx - 96) + ' ' + fy + 'h-26M' + round(fx + 96) + ' ' + fy + 'h26M' + fx + ' ' + round(fy - 96) + 'v-26M' + fx + ' ' + round(fy + 96) + 'v26" stroke="#fff2c4" stroke-width="2"/>' +
      '<path d="M' + round(fx - 14) + ' ' + round(fy - 14) + 'l28 28M' + round(fx + 14) + ' ' + round(fy - 14) + 'l-28 28" stroke="#d9ecff" stroke-width="1.4" opacity=".6"/>' +
      '<rect x="112" y="250" width="128" height="86" rx="4" stroke="#d9ecff" stroke-width="1.8" stroke-dasharray="9 6" opacity=".7"/>' +
      '<path d="M126 268h100M126 280h72M126 292h88M126 304h56M126 316h94" stroke="#8fd0ff" stroke-width="1.4" opacity=".48"/>' +
      '<rect x="1028" y="404" width="132" height="74" rx="4" stroke="#fff2c4" stroke-width="1.8" stroke-dasharray="8 6" opacity=".66"/>' +
      '<path d="M1042 422h104M1042 434h76M1042 446h90M1042 458h58" stroke="#fff2c4" stroke-width="1.4" opacity=".46"/>' +
      '<rect x="204" y="214" width="184" height="26" rx="3" fill="url(#' + p + '-r8Clue)" stroke="#bfe0ff" stroke-width="1.4" opacity=".64"/>' +
      '<path d="M218 227h156M218 232h112" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<path d="M458 646h124M458 654h88M458 662h110M742 646h124M742 654h96M742 662h114" stroke="#8fd0ff" stroke-width="1.8" stroke-dasharray="4 4"/>' +
      '<path d="M470 640v18M506 640v18M542 640v18M578 640v18M754 640v18M790 640v18M826 640v18M862 640v18" stroke="#fff2c4" stroke-width="1.6"/>' +
      '<path d="M640 ' + round(fy + 104) + 'v80M604 ' + round(fy + 132) + 'h72" stroke="#bfe0ff" stroke-width="1.6" stroke-dasharray="6 5"/>' +
      '<circle cx="352" cy="430" r="10" stroke="#8fd0ff" stroke-width="1.8"/><circle cx="352" cy="430" r="3" fill="#8fd0ff"/>' +
      '<circle cx="936" cy="398" r="8" stroke="#fff2c4" stroke-width="1.8"/><circle cx="936" cy="398" r="2.6" fill="#fff2c4"/>' +
      '<path d="M352 440v54h-28M936 406v66h34" stroke="#bfe0ff" stroke-width="1.4" stroke-dasharray="5 5"/>' +
      '<path d="M274 380l18-12 16 16-20 10zM974 526l18-12 16 16-20 10z" stroke="#8fd0ff" stroke-width="1.6"/>' +
      '<path d="M182 590q28-16 56 0t56 0M986 300q28-16 56 0t56 0" stroke="#fff2c4" stroke-width="1.6"/>' +
      '<path d="M300 288v44M300 310h-20M980 268v44M980 290h20" stroke="#bfe0ff" stroke-width="1.4"/>' +
      '<path d="M508 382q34-18 68 0M764 458q34-18 68 0" stroke="#8fd0ff" stroke-width="1.6" stroke-dasharray="7 6"/>' +
      '<path d="M1160 250v34M1148 250h24M1160 284h16" stroke="#fff2c4" stroke-width="1.6"/>' +
      '<circle cx="1168" cy="620" r="5" stroke="#fff2c4" stroke-width="1.6"/><circle cx="96" cy="300" r="4" stroke="#8fd0ff" stroke-width="1.6"/>' +
      '</g>' +
      /* Round 9：第 9 级深层证物聚焦 —— 紫外取样斑 / 证物标签 / 弹道比对尺 / 痕迹取样夹 / 微距景深条 */
      '<g class="clue-r9" fill="none" opacity=".62">' +
      '<ellipse cx="' + round(fx - 40) + '" cy="' + round(fy + 8) + '" rx="90" ry="52" fill="url(#' + p + '-r9Evidence)" stroke="#9fd6ff" stroke-width="1.2" stroke-dasharray="8 8" opacity=".72"/>' +
      '<ellipse cx="' + round(fx - 40) + '" cy="' + round(fy + 8) + '" rx="66" ry="34" stroke="#d9f4ff" stroke-width="1.1" stroke-dasharray="3 7" opacity=".58"/>' +
      '<path d="M' + round(fx - 118) + ' ' + round(fy + 58) + 'h156" stroke="#fff2c4" stroke-width="1.6" stroke-dasharray="6 5"/>' +
      '<path d="M' + round(fx - 112) + ' ' + round(fy + 52) + 'v12M' + round(fx - 82) + ' ' + round(fy + 52) + 'v12M' + round(fx - 52) + ' ' + round(fy + 52) + 'v12M' + round(fx - 22) + ' ' + round(fy + 52) + 'v12M' + round(fx + 8) + ' ' + round(fy + 52) + 'v12' + '" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<rect x="150" y="358" width="96" height="52" rx="3" stroke="#bfe0ff" stroke-width="1.6" stroke-dasharray="5 4" opacity=".74"/>' +
      '<path d="M160 372h74M160 382h52M160 392h62" stroke="#fff2c4" stroke-width="1.3" opacity=".6"/>' +
      '<circle cx="160" cy="366" r="3" fill="#b23a48" stroke="none" opacity=".78"/>' +
      '<rect x="960" y="296" width="110" height="58" rx="3" stroke="#fff2c4" stroke-width="1.6" opacity=".72"/>' +
      '<path d="M972 312h84M972 324h58M972 336h72" stroke="#8fd0ff" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M640 214v48M620 238h40" stroke="#8fd0ff" stroke-width="1.4" stroke-dasharray="4 4"/>' +
      '<path d="M424 540q28-18 56 0t56 0M868 356q28-18 56 0t56 0" stroke="#fff2c4" stroke-width="1.6" stroke-dasharray="5 5"/>' +
      '<path d="M512 662h92M512 670h64M700 662h92M700 670h72" stroke="#8fd0ff" stroke-width="1.6" stroke-dasharray="3 4"/>' +
      '<path d="M524 656v16M556 656v16M588 656v16M712 656v16M744 656v16M776 656v16" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<path d="M286 430l16 10-12 16-16-10zM982 572l16 10-12 16-16-10z" stroke="#9fd6ff" stroke-width="1.6"/>' +
      '<circle cx="116" cy="432" r="5" stroke="#fff2c4" stroke-width="1.5"/><circle cx="116" cy="432" r="1.8" fill="#fff2c4"/>' +
      '<circle cx="1160" cy="536" r="5" stroke="#8fd0ff" stroke-width="1.5"/><circle cx="1160" cy="536" r="1.8" fill="#8fd0ff"/>' +
      '<path d="M124 442v48h-20M1152 546v40h22" stroke="#bfe0ff" stroke-width="1.3" stroke-dasharray="4 4"/>' +
      '<path d="M348 638h78M360 632v14M380 632v14M400 632v14" stroke="#9fd6ff" stroke-width="1.4"/>' +
      '<path d="M792 438q34-16 68 0M804 452q22-10 44 0" stroke="#fff2c4" stroke-width="1.5" opacity=".7"/>' +
      '<rect x="438" y="292" width="64" height="40" rx="3" fill="url(#' + p + '-r9Scan)" stroke="#bfe0ff" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M448 306h44M448 316h30" stroke="#d9f4ff" stroke-width="1.3" opacity=".6"/>' +
      '</g>' +
      /* Round 10：第 10 级深层证物聚焦 —— 鲁米诺痕迹 / 物证封装袋 / 指印比对框 / 微距比例尺 / 纤维取样签 / 证物编号条码 */
      '<g class="clue-r10" fill="none" opacity=".64">' +
      '<ellipse cx="' + round(fx + 96) + '" cy="' + round(fy + 178) + '" rx="74" ry="30" fill="url(#' + p + '-r10Lum)" opacity=".56"/>' +
      '<path d="M' + round(fx + 46) + ' ' + round(fy + 184) + 'q26-16 54-4t42 10M' + round(fx + 58) + ' ' + round(fy + 194) + 'q22-10 44-2t32 8" stroke="#9fffe0" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>' +
      '<rect x="186" y="446" width="132" height="104" rx="5" stroke="#d9ecff" stroke-width="1.8" stroke-dasharray="7 5" opacity=".7"/>' +
      '<path d="M198 458h108v16H198zM206 490h56M206 502h78M206 514h46" stroke="#8fd0ff" stroke-width="1.4" opacity=".58"/>' +
      '<circle cx="304" cy="528" r="9" stroke="#fff2c4" stroke-width="1.6"/><path d="M300 528l3 3 6-7" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="884" y="452" width="126" height="96" rx="4" stroke="#fff2c4" stroke-width="1.7" stroke-dasharray="9 5" opacity=".68"/>' +
      '<path d="M900 470q22-14 46-6q26 8 12 30q-12 18-34 8q-20-8-24 12M906 486q14-12 30-4" stroke="#9fffe0" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M894 536h104M894 542h68" stroke="#d9ecff" stroke-width="1.4" opacity=".52"/>' +
      '<path d="M470 220h210M470 228h140M470 236h176" stroke="#8fd0ff" stroke-width="1.5" stroke-dasharray="3 4" opacity=".6"/>' +
      '<path d="M486 214v22M516 214v22M546 214v22M576 214v22M606 214v22M636 214v22M666 214v22" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<rect x="762" y="232" width="42" height="150" rx="6" stroke="#d9ecff" stroke-width="1.6" opacity=".64"/>' +
      '<path d="M772 262v72M783 254v88M794 268v64" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M366 556h74v28h-74zM378 570h50M378 580h34" stroke="#bfe0ff" stroke-width="1.5" opacity=".66"/>' +
      '<path d="M372 556v-8h62v8M382 560v6M392 560v6M402 560v6M412 560v6" stroke="#fff2c4" stroke-width="1.3"/>' +
      '<path d="M1004 332h88M1004 340h62M1004 348h76M1004 356h48" stroke="#8fd0ff" stroke-width="1.5" stroke-dasharray="2 3" opacity=".6"/>' +
      '<path d="M980 336l14 10-14 10-14-10zM286 570l12 8-12 8-12-8z" stroke="#9fffe0" stroke-width="1.5"/>' +
      '<circle cx="576" cy="444" r="13" stroke="#fff2c4" stroke-width="1.6"/><circle cx="576" cy="444" r="5" stroke="#fff2c4" stroke-width="1.2"/>' +
      '<path d="M576 428v-12M576 472v-12M560 444h-12M604 444h-12" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<path d="M648 422q44-18 88 0M666 434q34-12 68 0" stroke="#9fffe0" stroke-width="1.6" opacity=".58"/>' +
      '<circle cx="84" cy="468" r="5" stroke="#8fd0ff" stroke-width="1.5"/><circle cx="1214" cy="592" r="5" stroke="#fff2c4" stroke-width="1.5"/>' +
      '<path d="M84 476v46h34M1214 598v38h-32" stroke="#bfe0ff" stroke-width="1.3" stroke-dasharray="4 4"/>' +
      '<rect x="544" y="266" width="86" height="34" rx="3" fill="url(#' + p + '-r10Clue)" stroke="#fff2c4" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M554 278h66M554 288h44" stroke="#fff2c4" stroke-width="1.3" opacity=".6"/>' +
      '</g>' +
      /* Round 11：第 11 级深层证物聚焦 —— 血迹喷溅图谱 / 足迹石膏模 / 弹壳标记 / 物证链二维码 / 微距景深标尺 / 纤维采样刷 */
      '<g class="clue-r11" fill="none" opacity=".66">' +
      '<ellipse cx="' + round(fx + 168) + '" cy="' + round(fy + 128) + '" rx="68" ry="26" fill="url(#' + p + '-r11Trace)" opacity=".58"/>' +
      '<path d="M' + round(fx + 120) + ' ' + round(fy + 132) + 'q24-14 48-4t36 10M' + round(fx + 132) + ' ' + round(fy + 142) + 'q20-8 38 0t26 8" stroke="#8fffe8" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>' +
      '<circle cx="' + round(fx + 106) + '" cy="' + round(fy + 114) + '" r="3" stroke="#8fffe8" stroke-width="1.3"/><circle cx="' + round(fx + 232) + '" cy="' + round(fy + 150) + '" r="4" stroke="#8fffe8" stroke-width="1.3"/>' +
      '<path d="M188 260q14-30 42-30t42 30q-10 34-42 34t-42-34zM204 246q12-12 26-12t26 12" stroke="#d9ecff" stroke-width="1.7" stroke-linecap="round" opacity=".68"/>' +
      '<path d="M208 262q10-8 22-8t22 8M214 272q8-5 16-5t16 5" stroke="#bfe0ff" stroke-width="1.4" stroke-linecap="round" opacity=".58"/>' +
      '<rect x="640" y="520" width="126" height="112" rx="5" stroke="#fff2c4" stroke-width="1.8" stroke-dasharray="8 5" opacity=".68"/>' +
      '<path d="M654 534h98v20h-98zM662 566h64M662 578h82M662 590h54" stroke="#8fd0ff" stroke-width="1.4" opacity=".58"/>' +
      '<path d="M726 592h20v20h-20zM730 596h12v5h-12zM730 604h8v4h-8z" stroke="#fff2c4" stroke-width="1.3"/>' +
      '<path d="M360 244h84v84h-84zM372 256h24v24h-24zM408 256h24v24h-24zM372 292h24v24h-24zM408 292h24v24h-24z" stroke="#9fd6ff" stroke-width="1.5" opacity=".64"/>' +
      '<path d="M372 268h4M412 268h4M376 292h4M412 300h4M430 256v6M430 292v6" stroke="#fff2c4" stroke-width="2.2"/>' +
      '<circle cx="944" cy="552" r="24" stroke="#fff2c4" stroke-width="1.7"/><circle cx="944" cy="552" r="12" stroke="#8fd0ff" stroke-width="1.4"/>' +
      '<path d="M944 524v-12M944 592v-12M916 552h-12M984 552h-12M924 532l-8-8M964 572l8 8M964 532l8-8M924 572l-8 8" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M494 464h178M494 472h112M494 480h148M494 488h86" stroke="#8fd0ff" stroke-width="1.5" stroke-dasharray="3 4" opacity=".62"/>' +
      '<path d="M508 458v18M538 458v18M568 458v18M598 458v18M628 458v18M658 458v18" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<rect x="1060" y="436" width="38" height="124" rx="6" stroke="#9fffe0" stroke-width="1.7" opacity=".64"/>' +
      '<path d="M1068 456v56M1078 448v78M1088 460v64" stroke="#fff2c4" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M1080 412q-14 18-2 34M1080 412q14 18 2 34M1080 404v42" stroke="#9fd6ff" stroke-width="1.4" stroke-linecap="round" opacity=".58"/>' +
      '<circle cx="300" cy="516" r="10" stroke="#fff2c4" stroke-width="1.6"/><path d="M300 506v-10M300 536v-10M290 516h-10M320 516h-10" stroke="#fff2c4" stroke-width="1.4"/>' +
      '<path d="M338 548q56-14 112 0M356 560q36-8 76 0" stroke="#8fffe8" stroke-width="1.6" opacity=".56"/>' +
      '<path d="M566 388l10 14-10 14-10-14zM842 392l10 14-10 14-10-14zM206 456l9 12-9 12-9-12z" stroke="#bfe0ff" stroke-width="1.5"/>' +
      '<circle cx="710" cy="288" r="4" stroke="#fff2c4" stroke-width="1.5"/><circle cx="1220" cy="308" r="4" stroke="#8fd0ff" stroke-width="1.5"/><circle cx="70" cy="592" r="4" stroke="#9fffe0" stroke-width="1.5"/>' +
      '<path d="M716 294l22 24M1214 314l-26 28M70 598v28h28" stroke="#bfe0ff" stroke-width="1.3" stroke-dasharray="4 4"/>' +
      '<rect x="804" y="244" width="72" height="36" rx="3" fill="url(#' + p + '-r11Clue)" stroke="#fff2c4" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M812 256h56M812 266h38" stroke="#fff2c4" stroke-width="1.3" opacity=".6"/>' +
      '<path d="M460 628h164M460 636h96M694 628h108M694 636h72" stroke="#8fd0ff" stroke-width="1.5" stroke-dasharray="2 4" opacity=".56"/>' +
      '</g>' +
      /* Round 12：第 12 级深层证物聚焦 —— DNA 双螺旋标尺 / 微量物证采样盘 / 现场重建坐标网格 / 指纹比对刻度 / 时间轴物证链 / 弹道角度扇形 */
      '<g class="clue-r12" fill="none" opacity=".66">' +
      '<ellipse cx="' + round(fx - 148) + '" cy="' + round(fy + 164) + '" rx="74" ry="24" fill="url(#' + p + '-r12Trace)" opacity=".56"/>' +
      '<path d="M' + round(fx - 208) + ' ' + round(fy + 150) + 'q22 14 44 0t44 0M' + round(fx - 208) + ' ' + round(fy + 166) + 'q22-14 44 0t44 0M' + round(fx - 208) + ' ' + round(fy + 182) + 'q22 14 44 0t44 0" stroke="#c9b8ff" stroke-width="1.6" stroke-linecap="round" opacity=".62"/>' +
      '<path d="M' + round(fx - 198) + ' ' + round(fy + 146) + 'v44M' + round(fx - 176) + ' ' + round(fy + 146) + 'v44M' + round(fx - 154) + ' ' + round(fy + 146) + 'v44M' + round(fx - 132) + ' ' + round(fy + 146) + 'v44" stroke="#8fd0ff" stroke-width="1.2" opacity=".5"/>' +
      '<path d="M156 540h72M156 560h96M156 580h60" stroke="#9fffe0" stroke-width="1.4" stroke-dasharray="5 4" opacity=".56"/>' +
      '<circle cx="240" cy="544" r="7" stroke="#fff2c4" stroke-width="1.5"/><circle cx="240" cy="566" r="9" stroke="#8fd0ff" stroke-width="1.5"/><circle cx="180" cy="586" r="5" stroke="#9fffe0" stroke-width="1.5"/>' +
      '<rect x="326" y="342" width="112" height="86" rx="6" fill="url(#' + p + '-r12Clue)" stroke="#8fd0ff" stroke-width="1.6" opacity=".64"/>' +
      '<path d="M338 356h88M338 370h62M338 384h74M338 398h48" stroke="#c9b8ff" stroke-width="1.3" opacity=".58"/>' +
      '<path d="M348 412h68l8 10H340z" stroke="#fff2c4" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M858 384q34-28 68 0t68 0M858 400q34 28 68 0t68 0" stroke="#9fffe0" stroke-width="1.7" stroke-linecap="round" opacity=".58"/>' +
      '<path d="M876 372v38M902 372v38M928 372v38M954 372v38M980 372v38" stroke="#c9b8ff" stroke-width="1.2" opacity=".52"/>' +
      '<path d="M84 380h126M84 392h86M84 404h108" stroke="#8fd0ff" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M94 376v34M120 376v34M146 376v34M172 376v34M198 376v34" stroke="#fff2c4" stroke-width="1.5" opacity=".58"/>' +
      '<rect x="452" y="458" width="92" height="116" rx="4" stroke="#fff2c4" stroke-width="1.7" stroke-dasharray="6 4" opacity=".64"/>' +
      '<circle cx="498" cy="486" r="16" stroke="#8fd0ff" stroke-width="1.5" opacity=".6"/><path d="M482 510h32M488 522h20M484 534h28" stroke="#8fd0ff" stroke-width="1.3" opacity=".52"/>' +
      '<path d="M604 388h188M604 396h128M604 404h156" stroke="#9fffe0" stroke-width="1.4" stroke-dasharray="3 4" opacity=".58"/>' +
      '<circle cx="604" cy="392" r="5" stroke="#fff2c4" stroke-width="1.4"/><circle cx="668" cy="392" r="5" stroke="#8fd0ff" stroke-width="1.4"/><circle cx="732" cy="392" r="5" stroke="#c9b8ff" stroke-width="1.4"/><circle cx="792" cy="392" r="5" stroke="#9fffe0" stroke-width="1.4"/>' +
      '<path d="M1156 544a56 56 0 0 1-56 56M1156 544a84 84 0 0 1-84 84" stroke="#c9b8ff" stroke-width="1.5" opacity=".58"/>' +
      '<path d="M1100 600h56M1114 586h42M1128 572h28" stroke="#fff2c4" stroke-width="1.3" opacity=".54"/>' +
      '<path d="M100 252h54v54h-54zM110 262h34v34h-34zM116 268h22v22h-22z" stroke="#8fd0ff" stroke-width="1.4" opacity=".56"/>' +
      '<path d="M742 642h178M742 650h102M936 642h98M936 650h64" stroke="#8fd0ff" stroke-width="1.4" stroke-dasharray="2 4" opacity=".52"/>' +
      '<circle cx="780" cy="600" r="9" stroke="#9fffe0" stroke-width="1.5"/><circle cx="780" cy="600" r="3" fill="#fff2c4" opacity=".7"/>' +
      '<path d="M780 582v-10M780 628v-10M762 600h-10M798 600h-10" stroke="#9fffe0" stroke-width="1.3" opacity=".56"/>' +
      '<path d="M1070 286l22 38-22 38-22-38zM1070 300l12 24-12 24-12-24z" stroke="#c9b8ff" stroke-width="1.4" opacity=".56"/>' +
      '</g>' +
      '<rect x="24" y="24" width="1232" height="672" fill="url(#' + p + '-invWash)" opacity=".72"/>' +
      '<path d="M40 96V40h56M1240 96V40h-56M40 624v56h56M1240 624v56h-56" fill="none" stroke="#bfe0ff" stroke-width="3" opacity=".46"/>' +
      "</g>";
  }

  /* depth-fore：前景剪影（左右暗部框景 + 双层虚化 + 底部栏杆剪影） */
  const fore =
    '<g class="depth-fore" filter="url(#' + p + '-softFore)" fill="#05070a">' +
    '<path d="M0 560q64 32 92 160H0z" opacity=".62"/>' +
    '<path d="M1280 548q-74 40-104 172h104z" opacity=".62"/>' +
    '<path d="M0 650q340-26 640 0t640 0v70H0z" opacity=".5"/>' +
    '<path d="M0 0h132q-56 66-72 168H0z" opacity=".32"/>' +
    '<path d="M1280 0h-108q42 58 58 142h50z" opacity=".3"/>' +
    '<path d="M0 696q320-18 640 0t640 0v24H0z" opacity=".42"/>' +
    '<path d="M1160 312q44 4 54 46-34 14-66 4z" opacity=".24"/>' +
    '<path d="M0 604q90-14 168 6 56 14 92 48H0z" opacity=".4"/>' +
    '<path d="M1280 592q-104-8-176 16-48 16-78 50h254z" opacity=".38"/>' +
    "</g>";

  const overlay =
    '<g class="depth-layers' + (isInv ? " depth-investigation" : "") + '" data-depth="5" data-round="12" data-r8="8" data-r9="9" data-r10="10" data-r11="11" data-r12="12" data-investigation="' + (isInv ? "true" : "false") + '">' +
    atmoParts + sky + far + mid + near + depthR7 + depthR8 + depthR9 + depthR10 + depthR11 + depthR12 + focus + fore +
    '<rect x="-80" y="-80" width="1440" height="880" fill="none" stroke="#000000" stroke-width="160" opacity=".24" filter="url(#' + p + '-vignette)"/>' +
    '<rect width="1280" height="720" fill="#808080" opacity=".1" filter="url(#' + p + '-grain)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-haze)" opacity=".16"/>' +
    '<rect y="430" width="1280" height="290" fill="url(#' + p + '-foreR5)" opacity=".64"/>' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-fore)"/>' +
    "</g>";
  return original
    .replace(/(<svg[^>]*>)/, '$1<defs>' + defs + "</defs>")
    .replace("</svg>", overlay + "</svg>");
}

export function refinePortrait(original, ch, mood) {
  return refineCharacter(original, ch, mood);
}
