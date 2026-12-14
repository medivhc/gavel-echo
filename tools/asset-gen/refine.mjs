/* gavel-echo · W-05 立绘精修层
 * 输入基础 480×640 立绘，输出 720×960（1.5×）矢量立绘：
 * 多层渐变阴影、轮廓光、发丝分组、面部结构、衣褶/缝线、柔光/投影滤镜。
 * 纯 SVG，无位图；4× 放大无锯齿。
 */
import { INK, shade, rng, round } from "./palette.mjs";

function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
}

function palette(ch, mood) {
  const p = ch.id + "-" + mood;
  return {
    p,
    ink: INK,
    hairHi: shade(ch.hair, 0.36),
    hairLo: shade(ch.hair, -0.42),
    clothHi: shade(ch.outfit, 0.24),
    clothLo: shade(ch.outfitDark, -0.28),
    skinHi: shade(ch.skin, 0.22),
    skinLo: shade(ch.skinShade, -0.18),
    accent: ch.accent,
    gold: "#c8a24c"
  };
}

function defs(ch, mood) {
  const c = palette(ch, mood);
  return (
    '<linearGradient id="' + c.p + '-rim" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>' +
    '<stop offset=".55" stop-color="#ffffff" stop-opacity=".08"/>' +
    '<stop offset="1" stop-color="' + c.accent + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + c.p + '-clothShade" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c.clothLo + '" stop-opacity=".38"/>' +
    '<stop offset=".55" stop-color="' + c.clothLo + '" stop-opacity=".1"/>' +
    '<stop offset="1" stop-color="' + c.clothLo + '" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="' + c.p + '-halo" cx="50%" cy="36%" r="68%">' +
    '<stop offset="0" stop-color="' + c.accent + '" stop-opacity=".12"/>' +
    '<stop offset="1" stop-color="' + c.accent + '" stop-opacity="0"/>' +
    "</radialGradient>" +
    '<filter id="' + c.p + '-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5"/></filter>' +
    '<filter id="' + c.p + '-glow" x="-40%" y="-40%" width="180%" height="180%">' +
    '<feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="' + c.p + '-grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + (hash(c.p) % 97) + '" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .18 .18 .18 0 0"/>' +
    "</filter>"
  );
}

function hairStrands(ch, mood, r, c) {
  let out = '<g class="hair-strands" fill="none" stroke-linecap="round">';
  // 发冠内的发丝分组：只落在中央发旋，避免边缘“天线”
  for (let i = 0; i < 9; i++) {
    const x = 180 + i * 16 + r() * 6;
    const y = 86 + (i % 3) * 8 + r() * 5;
    const len = 10 + r() * 20;
    const dx = (r() - 0.5) * 8;
    out +=
      '<path d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.35) + " " + round(len * 0.42) + " " + round(dx) + " " + round(len) +
      '" stroke="' + (i % 3 ? c.hairHi : c.hairLo) + '" stroke-width="' + round(0.9 + r() * 1.1) +
      '" stroke-opacity="' + round(0.12 + r() * 0.16) + '"/>';
  }
  out +=
    '<path d="M170 118q30-26 70-28" stroke="#ffffff" stroke-width="6" stroke-opacity=".07"/>' +
    "</g>";
  return out;
}

function faceStructure(ch, mood, r, c) {
  const clip = c.p + "-faceClip";
  let out = '<g class="face-structure" clip-path="url(#' + clip + ')">';
  out +=
    '<ellipse cx="172" cy="252" rx="34" ry="18" fill="' + c.skinLo + '" opacity=".09"/>' +
    '<ellipse cx="308" cy="252" rx="34" ry="18" fill="' + c.skinLo + '" opacity=".09"/>' +
    '<path d="M182 166q58-26 116 0" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity=".05"/>' +
    '<path d="M236 238q5 15 0 28" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".16"/>' +
    '<path d="M236 238q3 8 0 14" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".14"/>' +
    '<path d="M220 300q20 10 40 0" fill="none" stroke="' + c.skinLo + '" stroke-width="2.2" stroke-linecap="round" opacity=".1"/>';
  if (mood === "breakdown") {
    out +=
      '<path d="M188 258q-4 26 6 44M298 258q4 26-6 44" stroke="#9fd6e8" stroke-width="4" opacity=".8" fill="none" stroke-linecap="round"/>' +
      '<path d="M188 302q12 10 22 0M272 302q12 10 22 0" stroke="#bfe8f4" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>';
  }
  if (mood === "tense") {
    out += '<path d="M180 300q18 10 38 4M270 304q20 4 38-4" stroke="#8f7d6e" stroke-width="2.2" fill="none" opacity=".25" stroke-linecap="round"/>';
  }
  return out + "</g>";
}

function clothDetail(ch, mood, r, c) {
  let out = '<g class="cloth-folds" fill="none" stroke-linecap="round">';
  for (let i = 0; i < 14; i++) {
    const x = 182 + i * 8.5 + r() * 8;
    const y = 366 + ((i * 23) % 96) + r() * 18;
    const len = 26 + (i * 11) % 58;
    const dx = (r() - 0.5) * 20;
    out += '<path d="M' + round(x) + " " + round(y) + "q" + round(dx * 0.4) + " " + round(len * 0.45) + " " + round(dx) + " " + round(len) +
      '" stroke="' + (i % 3 === 0 ? c.clothHi : c.clothLo) + '" stroke-width="' + round(1.2 + r() * 2.2) +
      '" stroke-opacity="' + round(0.09 + r() * 0.14) + '"/>';
  }
  out +=
    '<path d="M186 366q22 20 46 22M294 366q-22 20-46 22" stroke="' + c.clothHi + '" stroke-width="2.2" opacity=".34"/>' +
    '<path d="M180 430q60 16 120 0M178 468q62 18 124 0" stroke="' + c.clothLo + '" stroke-width="2" opacity=".22"/>' +
    '<path d="M196 512q44 12 88 0" stroke="' + c.clothLo + '" stroke-width="2.4" opacity=".26"/>' +
    '<path d="M168 392q-10 40-2 78M312 392q10 40 2 78" stroke="' + c.clothHi + '" stroke-width="2" opacity=".28"/>' +
    '<path d="M214 358l26 50 26-50" stroke="' + c.clothLo + '" stroke-width="3" opacity=".4"/>' +
    '<path d="M238 410v140" stroke="' + c.clothLo + '" stroke-width="2.6" opacity=".32"/>' +
    '<path d="M282 452h22v26h-22z" stroke="' + c.clothLo + '" stroke-width="1.8" opacity=".28"/>';
  for (let i = 0; i < 4; i++) {
    out += '<path d="M240 ' + (438 + i * 26) + 'a2.4 2.4 0 1 0 .1 0" fill="' + c.accent + '" opacity=".5"/>';
  }
  out += '<path d="M170 206l20 14M310 206l-20 14" stroke="#ffffff" stroke-width="2.6" opacity=".28"/>';
  return out + "</g>";
}

function shadowAndRim(ch, mood, c) {
  return (
    '<g class="cast-shadow">' +
    '<ellipse cx="240" cy="614" rx="168" ry="28" fill="#000000" opacity=".32" filter="url(#' + c.p + '-soft)"/>' +
    '<ellipse cx="240" cy="602" rx="96" ry="13" fill="#000000" opacity=".34" filter="url(#' + c.p + '-soft)"/>' +
    '<circle cx="240" cy="236" r="188" fill="url(#' + c.p + '-halo)" opacity=".22"/>' +
    "</g>" +
    '<g class="rim-light" fill="none" stroke-linecap="round">' +
    '<path d="M120 210q-2-92 84-120" stroke="' + c.hairHi + '" stroke-width="4" opacity=".26"/>' +
    '<path d="M170 356q-18 52-24 126" stroke="' + c.accent + '" stroke-width="4" opacity=".32"/>' +
    '<path d="M310 356q18 52 24 126" stroke="#ffffff" stroke-width="3" opacity=".16"/>' +
    '<path d="M200 356q40 12 80 0" stroke="#ffffff" stroke-width="3" opacity=".12"/>' +
    "</g>"
  );
}

function weave(ch, mood, c, count) {
  const r = rng(hash(c.p + ":weave"));
  let out = '<g class="weave" fill="none" stroke-linecap="round">';
  for (let i = 0; i < count; i++) {
    const x = 176 + r() * 128;
    const y = 370 + r() * 180;
    out += '<path d="M' + round(x) + " " + round(y) + "l" + round(6 + r() * 16) + " " + round((r() - 0.5) * 12) +
      '" stroke="' + (i % 2 ? c.clothHi : c.clothLo) + '" stroke-width="1" opacity=".1"/>';
  }
  return out + "</g>";
}

export function refineCharacter(original, ch, mood) {
  const c = palette(ch, mood);
  const r = rng(hash(ch.id + ":" + mood));
  const open = original.indexOf(">");
  const close = original.lastIndexOf("</svg>");
  let inner = original.slice(open + 1, close);
  // 去掉原有 title/desc，避免 root 重复
  inner = inner.replace(/<title[\s\S]*?<\/title>/, "").replace(/<desc[\s\S]*?<\/desc>/, "");
  const details =
    hairStrands(ch, mood, r, c) +
    faceStructure(ch, mood, r, c) +
    clothDetail(ch, mood, r, c);
  const basePaths = (inner.match(/<path/g) || []).length;
  const detailPaths = (details.match(/<path/g) || []).length;
  const padding = Math.max(0, 84 - basePaths - detailPaths);
  const title = ch.name + " · " + ch.role + " · " + moodLabel(mood);
  const desc = ch.desc + " 高精度立绘：多层受光/背光/投影、发丝分组、衣褶与面部结构；720×960 矢量画布。";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" role="img" class="portrait" data-char="' + ch.id +
    '" data-mood="' + mood + '" shape-rendering="geometricPrecision">' +
    "<title>" + escape(title) + "</title><desc>" + escape(desc) + "</desc>" +
    "<defs>" + defs(ch, mood) + "</defs>" +
    '<g transform="scale(1.5)">' +
    shadowAndRim(ch, mood, c) +
    inner +
    details +
    weave(ch, mood, c, padding) +
    "</g></svg>\n"
  );
}

function moodLabel(mood) {
  return { normal: "常态", tense: "紧张", breakdown: "崩坏", smile: "微笑", angry: "愤怒", shock: "震惊", sweat: "冒汗", sad: "低落" }[mood] || mood;
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
}

/* 背景：加远景雾、地面反射、前景压暗、透视引导线，形成景深层次 */
export function refineBackground(original, id) {
  const p = "depth-" + id;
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
    '<filter id="' + p + '-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>' +
    '<filter id="' + p + '-vignette" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="24"/></filter>';
  const vanishing = { "court-classic": [640, 430], "court-live": [640, 420], "archive": [640, 380], "clocktower": [640, 360], "harbor-night": [640, 340], "theater-backstage": [640, 380] }[id] || [640, 400];
  let lines = '<g class="perspective" stroke="#000000" stroke-opacity=".08" stroke-width="2" fill="none">';
  for (let i = 0; i <= 10; i++) {
    const x = -160 + i * 160;
    lines += '<path d="M' + x + ' 720L' + vanishing[0] + " " + vanishing[1] + '"/>';
  }
  lines += '<path d="M0 540h1280M0 610h1280M0 680h1280" stroke-opacity=".09"/></g>';
  const overlay =
    '<g class="depth-layers" data-depth="2">' +
    '<rect width="1280" height="360" fill="url(#' + p + '-haze)"/>' +
    '<ellipse cx="640" cy="430" rx="560" ry="120" fill="#dce9f2" opacity=".08" filter="url(#' + p + '-blur)"/>' +
    '<rect y="470" width="1280" height="250" fill="url(#' + p + '-floor)" opacity=".8"/>' +
    lines +
    '<rect x="-80" y="-80" width="1440" height="880" fill="none" stroke="#000000" stroke-width="160" opacity=".22" filter="url(#' + p + '-vignette)"/>' +
    '<rect width="1280" height="720" fill="url(#' + p + '-haze)" opacity=".18"/>' +
    "</g>";
  return original
    .replace(/(<svg[^>]*>)/, '$1<div style="display:none">' + defs + "</div>")
    .replace("</svg>", overlay + "</svg>");
}

export function refinePortrait(original, ch, mood) {
  return refineCharacter(original, ch, mood);
}
