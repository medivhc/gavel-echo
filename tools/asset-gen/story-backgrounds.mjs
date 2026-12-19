/* gavel-echo · 剧情线场景背景生成器
 * 读取 story.yaml 的 backgrounds[]，为每条线生成 1280×720 背景。
 * 复用 W-05 的 6 张高精度场景，并为三线新增场景提供程序化分镜。
 * 所有场景经 refineBackground 叠加 5 级景深（大气/天光/远景/中景/近景/前景）与 Round 7/8/9/10/11/12 纵深层次增强，调查段追加 Round 12 第 12 级深层证物聚焦。
 */
import { svgOpen, linear, radial, rng, round, shade, esc } from "./palette.mjs";
import { refineBackground } from "./refine.mjs";
import { courtClassic, courtLive, harborNight, clocktower, archive, theaterBackstage } from "./backgrounds.mjs";

const W = 1280;
const H = 720;

const THEMES = {
  workshop: { wall: "#2a211c", floor: "#4a3222", accent: "#c8a24c", glow: "#ffcf7a", prop: "#7a5a3a" },
  yacht: { wall: "#162436", floor: "#5a4530", accent: "#c9d6df", glow: "#9fc4e0", prop: "#d8d2c2" },
  studio: { wall: "#1a1b25", floor: "#2a2d3a", accent: "#7a8cff", glow: "#9fb4ff", prop: "#3a4050" },
  village: { wall: "#2b2530", floor: "#3a312c", accent: "#d17b49", glow: "#ff9a5a", prop: "#5a4a40" },
  detention: { wall: "#3a3d40", floor: "#2a2c2e", accent: "#8a9aa6", glow: "#c9d6df", prop: "#5a6068" },
  hospital: { wall: "#cfdada", floor: "#7f9292", accent: "#3f8f8a", glow: "#d7f3f7", prop: "#9fb4b4" },
  evidence_room: { wall: "#2b2d33", floor: "#1e2024", accent: "#c8a24c", glow: "#ffd68a", prop: "#4a4e58" },
  stage: { wall: "#2a0d15", floor: "#3a1a16", accent: "#d9b44a", glow: "#ffcf7a", prop: "#8e2434" },
  prop_room: { wall: "#2a1d18", floor: "#3a2a20", accent: "#a0784f", glow: "#ffd68a", prop: "#5a4030" },
  bakery: { wall: "#3a2a20", floor: "#6a4a30", accent: "#d8b46a", glow: "#ffd68a", prop: "#8a5a35" },
  rooftop_set: { wall: "#1a2240", floor: "#4a463a", accent: "#b8c8e8", glow: "#e8ecff", prop: "#5a6478" },
  planetarium: { wall: "#0d1024", floor: "#161a30", accent: "#7a8cff", glow: "#9fb4ff", prop: "#2a3050" },
  jury_room: { wall: "#5a4a3a", floor: "#3a2a1c", accent: "#c9a24c", glow: "#ffe3a0", prop: "#7a5a35" },
  ai_courtroom: { wall: "#0a1620", floor: "#0e2028", accent: "#3b9fb2", glow: "#7ee8f0", prop: "#16303a" },
  gallery: { wall: "#3a2f28", floor: "#2a1e16", accent: "#c9a24c", glow: "#ffd68a", prop: "#5a4232" },
  morgue: { wall: "#cfd9dc", floor: "#8c9a9e", accent: "#3f8f8a", glow: "#c8f0ea", prop: "#aab6ba" },
  server_room: { wall: "#0c1218", floor: "#111a20", accent: "#3b9fb2", glow: "#7ee8f0", prop: "#1a262e" }
};

function wrapBg(id, title, desc, defs, body) {
  return (
    svgOpen("0 0 1280 720", title, desc, 'class="background" data-bg="' + id + '" preserveAspectRatio="xMidYMid slice"') +
    "<defs>" + defs + "</defs>" + body + "</svg>\n"
  );
}

function shellDefs(p, c, pattern) {
  let pat = "";
  if (pattern === "brick") {
    pat = '<pattern id="' + p + '-pat" width="72" height="40" patternUnits="userSpaceOnUse"><rect width="72" height="40" fill="none"/><path d="M0 39h72M36 0v20M0 20h72M0 20v20" stroke="' + shade(c.wall, -0.36) + '" stroke-width="3" opacity=".55"/></pattern>';
  } else if (pattern === "tile") {
    pat = '<pattern id="' + p + '-pat" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0v64" fill="none" stroke="' + shade(c.floor, 0.18) + '" stroke-width="3" opacity=".35"/></pattern>';
  } else if (pattern === "panel") {
    pat = '<pattern id="' + p + '-pat" width="180" height="240" patternUnits="userSpaceOnUse"><rect width="180" height="240" fill="none"/><rect x="12" y="12" width="156" height="216" fill="none" stroke="' + shade(c.wall, 0.16) + '" stroke-width="4" opacity=".5"/></pattern>';
  }
  return (
    linear(p + "-wall", [[0, shade(c.wall, 0.14)], [0.55, c.wall], [1, shade(c.wall, -0.28)]]) +
    linear(p + "-floor", [[0, shade(c.floor, 0.1)], [1, shade(c.floor, -0.45)]]) +
    linear(p + "-accent", [[0, shade(c.accent, 0.3)], [0.5, c.accent], [1, shade(c.accent, -0.38)]]) +
    linear(p + "-prop", [[0, shade(c.prop, 0.22)], [1, shade(c.prop, -0.34)]]) +
    radial(p + "-glow", [[0, c.glow, 0.55], [0.6, c.glow, 0.16], [1, c.glow, 0]]) +
    linear(p + "-cone", [[0, c.glow, 0.42], [1, c.glow, 0]]) +
    linear(p + "-sky", [[0, shade(c.wall, -0.1)], [0.55, c.wall], [1, shade(c.accent, 0.1)]]) +
    pat
  );
}

function shell(p, c, opts = {}) {
  const horizon = opts.horizon || 500;
  const pattern = opts.pattern || "panel";
  const lines = [];
  for (let i = 0; i <= 10; i++) {
    const x = -200 + i * 170;
    lines.push('<path d="M' + x + " 720L640 " + (horizon - 40) + '" stroke="#000000" stroke-opacity=".1" stroke-width="2" fill="none"/>');
  }
  let body =
    '<rect width="1280" height="720" fill="url(#' + p + '-wall)"/>' +
    (pattern && pattern !== "none" ? '<rect width="1280" height="' + (horizon + 20) + '" fill="url(#' + p + '-pat)" opacity=".75"/>' : "") +
    '<rect y="' + horizon + '" width="1280" height="' + (H - horizon) + '" fill="url(#' + p + '-floor)"/>' +
    (pattern === "tile" ? '<rect y="' + horizon + '" width="1280" height="' + (H - horizon) + '" fill="url(#' + p + '-pat)" opacity=".7"/>' : "") +
    '<path d="M0 ' + horizon + 'h1280" stroke="#08090c" stroke-width="7" opacity=".65"/>' +
    '<g class="floor-lines">' + lines.join("") +
    Array.from({ length: 5 }, (_, i) => '<path d="M0 ' + (horizon + 34 + i * 42) + 'h1280" stroke="#000000" stroke-opacity=".16" stroke-width="2"/>').join("") +
    "</g>";
  // 顶部灯带 / 梁
  body +=
    '<g opacity=".72"><rect y="0" width="1280" height="34" fill="' + shade(c.wall, -0.42) + '"/>' +
    Array.from({ length: 9 }, (_, i) => '<rect x="' + (40 + i * 140) + '" y="10" width="92" height="12" rx="5" fill="' + c.glow + '" opacity=".5"/>').join("") +
    "</g>";
  return body;
}

function dust(seed, count, color, opacity, box = [80, 60, 1120, 500]) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = box[0] + r() * box[2];
    const y = box[1] + r() * box[3];
    out += '<circle cx="' + round(x) + '" cy="' + round(y) + '" r="' + round(1 + r() * 3.2) + '" fill="' + color + '" opacity="' + round(opacity * (0.25 + r() * 0.75)) + '"/>';
  }
  return out;
}

function stars(seed, count, color, opacity, w = W, h = 360) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, rad = r() < 0.14 ? 2.6 : 1.4;
    out += '<circle cx="' + round(x) + '" cy="' + round(y) + '" r="' + round(rad) + '" fill="' + color + '" opacity="' + round(opacity * (0.3 + r() * 0.7)) + '"/>';
  }
  return out;
}

function rain(seed, count, color, opacity, box = [0, 0, W, H]) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = box[0] + r() * box[2], y = box[1] + r() * box[3], len = 16 + r() * 30;
    out += '<path d="M' + round(x) + " " + round(y) + "l-7 " + round(len) + '" stroke="' + color + '" stroke-opacity="' + round(opacity * (0.35 + r() * 0.65)) + '" stroke-width="' + round(1 + r() * 1.6) + '" stroke-linecap="round"/>';
  }
  return out;
}

function windows(p, c, xs, y, w, h, opts = {}) {
  return xs.map((x, idx) => {
    const arch = opts.arch ? 'rx="' + Math.round(w / 2) + '"' : 'rx="8"';
    return (
      '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + arch + ' fill="' + (opts.fill || "#101a26") + '" stroke="' + shade(c.wall, -0.4) + '" stroke-width="8"/>' +
      '<rect x="' + (x + 10) + '" y="' + (y + 10) + '" width="' + (w - 20) + '" height="' + (h - 20) + '" ' + (opts.arch ? 'rx="' + Math.round((w - 20) / 2) + '"' : 'rx="4"') + ' fill="url(#' + p + '-sky)" opacity=".9"/>' +
      '<path d="M' + (x + w / 2) + " " + (y + 10) + "v" + (h - 20) + 'M' + (x + 10) + " " + (y + h / 2) + "h" + (w - 20) + '" stroke="' + shade(c.wall, -0.35) + '" stroke-width="5"/>' +
      (opts.rain ? rain(idx + 9 + x, 22, "#9fc4d8", 0.4, [x + 12, y + 12, w - 24, h - 24]) : "") +
      "</g>"
    );
  }).join("");
}

function lamp(p, x, y, c, spread = 180) {
  return (
    '<g><path d="M' + x + ' 0v' + y + '" stroke="#17110d" stroke-width="5"/>' +
    '<path d="M' + (x - 34) + " " + y + 'h68l-12 26h-44z" fill="' + shade(c.prop, -0.2) + '" stroke="#0d0907" stroke-width="4"/>' +
    '<circle cx="' + x + '" cy="' + (y + 28) + '" r="11" fill="' + c.glow + '"/>' +
    '<path d="M' + x + " " + (y + 34) + "L" + (x - spread) + ' 720H' + (x + spread) + 'z" fill="url(#' + p + '-cone)" opacity=".22"/></g>'
  );
}

function shelves(p, c, x, y, w, h, rows, cols) {
  let out = '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + shade(c.prop, -0.3) + '" stroke="#0d0b09" stroke-width="6"/>';
  for (let r = 0; r < rows; r++) {
    const ry = y + 12 + (r * (h - 20)) / rows;
    const rh = (h - 20) / rows - 10;
    out += '<rect x="' + (x + 8) + '" y="' + round(ry) + '" width="' + (w - 16) + '" height="' + round(rh) + '" fill="' + shade(c.prop, -0.5) + '" opacity=".7"/>';
    for (let k = 0; k < cols; k++) {
      const bw = (w - 28) / cols * (0.62 + ((r + k) % 3) * 0.1);
      const bx = x + 14 + (k * (w - 28)) / cols;
      const col = [c.accent, c.prop, shade(c.wall, 0.2), "#c9b98e"][(r * 3 + k) % 4];
      out += '<rect x="' + round(bx) + '" y="' + round(ry + rh * 0.16) + '" width="' + round(bw) + '" height="' + round(rh * 0.72) + '" rx="2" fill="' + col + '" opacity=".78" stroke="#15110e" stroke-width="2"/>';
    }
  }
  return out + "</g>";
}

/* ------------------------- 16 类程序化场景 ------------------------- */

function customBody(kind, p, c, seed, name) {
  const all = (extra) => shell(p, c) + extra;
  if (kind === "workshop") {
    return all(
      windows(p, c, [70, 960], 70, 240, 320, { arch: true, rain: true }) +
      '<circle cx="640" cy="250" r="150" fill="#14100d" stroke="' + shade(c.accent, -0.2) + '" stroke-width="10"/>' +
      '<circle cx="640" cy="250" r="122" fill="#221a15" stroke="#6b5232" stroke-width="4"/>' +
      Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return '<line x1="' + round(640 + Math.sin(a) * 106) + '" y1="' + round(250 - Math.cos(a) * 106) + '" x2="' + round(640 + Math.sin(a) * 84) + '" y2="' + round(250 - Math.cos(a) * 84) + '" stroke="' + c.accent + '" stroke-width="5"/>'; }).join("") +
      '<line x1="640" y1="250" x2="640" y2="164" stroke="#f0dba0" stroke-width="8" stroke-linecap="round"/><line x1="640" y1="250" x2="704" y2="278" stroke="#f0dba0" stroke-width="6" stroke-linecap="round"/><circle cx="640" cy="250" r="10" fill="#f0dba0"/>' +
      shelves(p, c, 40, 330, 250, 190, 3, 4) + shelves(p, c, 990, 330, 250, 190, 3, 4) +
      '<g><rect x="300" y="500" width="680" height="34" rx="8" fill="url(#' + p + '-prop)" stroke="#1a0f09" stroke-width="6"/><rect x="340" y="534" width="36" height="140" fill="' + shade(c.prop, -0.35) + '"/><rect x="904" y="534" width="36" height="140" fill="' + shade(c.prop, -0.35) + '"/>' +
      [0, 1, 2, 3].map((i) => '<circle cx="' + (420 + i * 110) + '" cy="474" r="26" fill="' + shade(c.prop, 0.12) + '" stroke="' + c.accent + '" stroke-width="5"/><circle cx="' + (420 + i * 110) + '" cy="474" r="8" fill="#1a130d"/>').join("") +
      '<rect x="760" y="448" width="120" height="52" rx="5" fill="#efe6cf" stroke="#5a4a34" stroke-width="3" transform="rotate(-6 820 474)"/><path d="M778 468l84-9M782 480l58-6" stroke="#8a7854" stroke-width="3"/>' +
      "</g>" +
      lamp(p, 420, 180, c, 160) + lamp(p, 860, 180, c, 160) +
      dust(seed, 50, "#ffe3b0", 0.3) + '<rect width="1280" height="720" fill="#080604" opacity=".16"/>'
    );
  }
  if (kind === "yacht") {
    return (
      '<rect width="1280" height="720" fill="url(#' + p + '-sky)"/>' +
      stars(seed, 80, "#e8f0ff", 0.8, W, 300) +
      '<circle cx="1010" cy="150" r="64" fill="#f4e5bd" opacity=".92"/><circle cx="1010" cy="150" r="130" fill="#f4e5bd" opacity=".08"/>' +
      '<rect y="350" width="1280" height="200" fill="#132a3c"/>' +
      Array.from({ length: 12 }, (_, i) => '<path d="M0 ' + (366 + i * 15) + 'q160 ' + (i % 2 ? 12 : -12) + ' 320 0t320 0 320 0 320 0" fill="none" stroke="#7fa8c4" stroke-width="2" opacity="' + round(0.35 - i * 0.02) + '"/>').join("") +
      '<path d="M0 520L120 400h1040l120 120z" fill="url(#' + p + '-floor)"/>' +
      Array.from({ length: 8 }, (_, i) => '<path d="M' + (120 + i * 20) + ' 400L' + (i * 160) + ' 720M' + (1160 - i * 20) + ' 400L' + (1280 - i * 160) + ' 720" stroke="#2a1c12" stroke-width="3" opacity=".5"/>').join("") +
      '<g><rect x="380" y="170" width="520" height="240" rx="14" fill="#d8dde0" stroke="#3a4752" stroke-width="8"/><rect x="410" y="200" width="460" height="90" rx="8" fill="url(#' + p + '-sky)" stroke="#3a4752" stroke-width="5"/>' +
      Array.from({ length: 4 }, (_, i) => '<rect x="' + (428 + i * 108) + '" y="316" width="84" height="62" rx="6" fill="#26384a" stroke="#3a4752" stroke-width="4"/><path d="M428 340h84" stroke="#7fa8c4" stroke-width="2" opacity=".5"/>').join("") +
      '<rect x="560" y="110" width="160" height="70" rx="10" fill="#c9d6df" stroke="#3a4752" stroke-width="6"/><circle cx="640" cy="145" r="20" fill="' + c.accent + '" stroke="#3a4752" stroke-width="4"/>' +
      "</g>" +
      '<g stroke="#c9d6df" stroke-width="7" fill="none" opacity=".8"><path d="M0 470h1280M60 470v70M180 470v70M300 470v70M980 470v70M1100 470v70M1220 470v70"/></g>' +
      '<circle cx="220" cy="420" r="34" fill="none" stroke="#d96a4a" stroke-width="10"/><circle cx="1140" cy="470" r="10" fill="#ffd68a"/>' +
      dust(seed + 3, 30, "#cfe6ff", 0.3) + '<rect width="1280" height="720" fill="#050a12" opacity=".14"/>'
    );
  }
  if (kind === "studio") {
    return all(
      windows(p, c, [940], 80, 250, 300, { arch: true }) +
      '<g>' + Array.from({ length: 4 }, (_, i) => '<g><rect x="' + (70 + (i % 2) * 250) + '" y="' + (90 + Math.floor(i / 2) * 150) + '" width="220" height="126" rx="9" fill="#0e1218" stroke="' + c.accent + '" stroke-width="5"/>' +
        '<rect x="' + (82 + (i % 2) * 250) + '" y="' + (102 + Math.floor(i / 2) * 150) + '" width="196" height="102" rx="4" fill="#20303c"/>' +
        '<path d="M' + (108 + (i % 2) * 250) + " " + (176 + Math.floor(i / 2) * 150) + 'l44-30 34 20 42-36 38 46z" fill="#3a5a6c" opacity=".8"/>' +
        '<circle cx="' + (100 + (i % 2) * 250) + '" cy="' + (176 + Math.floor(i / 2) * 150) + '" r="6" fill="#e05a5a"/></g>').join("") + "</g>" +
      '<g><rect x="560" y="470" width="600" height="34" rx="8" fill="url(#' + p + '-prop)" stroke="#0d0f16" stroke-width="6"/><rect x="600" y="504" width="34" height="170" fill="#252b38"/><rect x="1086" y="504" width="34" height="170" fill="#252b38"/>' +
      '<rect x="660" y="398" width="160" height="72" rx="8" fill="#141821" stroke="' + c.accent + '" stroke-width="4"/><path d="M680 418h120M680 434h84" stroke="#8a96b8" stroke-width="4"/>' +
      '<rect x="900" y="360" width="70" height="110" rx="12" fill="#2a2f3c" stroke="#0d1018" stroke-width="5"/><rect x="914" y="346" width="42" height="24" rx="10" fill="#8a96b8"/>' +
      '<path d="M925 470v34M895 506h60" stroke="#8a96b8" stroke-width="6" stroke-linecap="round"/>' +
      "</g>" +
      '<g transform="rotate(-8 640 280)"><rect x="500" y="180" width="280" height="150" rx="8" fill="#efe6cf" stroke="#5a4a34" stroke-width="5"/>' +
      '<path d="M526 214h140M526 240h196M526 266h160M526 292h120" stroke="#8a7854" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="720" cy="292" r="22" fill="none" stroke="#a3453f" stroke-width="4"/></g>' +
      '<rect x="40" y="400" width="190" height="60" rx="10" fill="#7a3a8a" stroke="#2a1030" stroke-width="5"/><text x="74" y="438" font-family="Arial" font-size="26" fill="#ffe8ff" letter-spacing="3">ON AIR</text>' +
      lamp(p, 450, 150, c, 150) + dust(seed, 40, "#c8d0ff", 0.3) + '<rect width="1280" height="720" fill="#05060c" opacity=".18"/>'
    );
  }
  if (kind === "village") {
    return (
      '<rect width="1280" height="720" fill="url(#' + p + '-sky)"/>' +
      stars(seed, 50, "#ffe6d0", 0.65, W, 300) +
      '<circle cx="1060" cy="150" r="70" fill="#f0c48a" opacity=".55"/><circle cx="1060" cy="150" r="150" fill="#f0c48a" opacity=".08"/>' +
      '<path d="M0 430q180-70 360-20t330-40 300 30 290-30v250H0z" fill="#1a1620"/>' +
      '<g fill="#121018"><rect x="80" y="310" width="240" height="200"/><rect x="360" y="350" width="180" height="160"/><rect x="860" y="330" width="290" height="190"/></g>' +
      '<g fill="#26202a"><rect x="80" y="310" width="240" height="24"/><path d="M70 310l130-90 130 90zM350 350l100-70 100 70zM850 330l150-100 150 100z"/></g>' +
      '<g fill="#ffb86a" opacity=".6"><rect x="130" y="370" width="34" height="46"/><rect x="250" y="390" width="34" height="46"/><rect x="920" y="390" width="38" height="48"/><rect x="1040" y="370" width="38" height="48"/></g>' +
      // 化工罐区
      '<g><ellipse cx="720" cy="520" rx="140" ry="30" fill="#1a1418" opacity=".6"/>' +
      [0, 1, 2].map((i) => '<g><rect x="' + (630 + i * 62) + '" y="' + (360 - i * 14) + '" width="52" height="' + (160 + i * 14) + '" rx="20" fill="#5a5a60" stroke="#1a1a1e" stroke-width="5"/><path d="M' + (630 + i * 62) + ' ' + (410 - i * 12) + 'h52M' + (630 + i * 62) + ' ' + (450 - i * 12) + 'h52" stroke="#d8b44a" stroke-width="7" opacity=".8"/><rect x="' + (630 + i * 62) + '" y="' + (336 - i * 14) + '" width="52" height="14" rx="4" fill="#7a7a82"/></g>').join("") +
      '<rect x="600" y="520" width="260" height="20" rx="4" fill="#2a2a30"/><path d="M700 520v-110h80" fill="none" stroke="#3a3a42" stroke-width="9"/>' +
      "</g>" +
      // 烧焦榕树
      '<g stroke="#120d0c" fill="none" stroke-linecap="round"><path d="M210 520q20-120-10-210M200 420q-70-60-110-80M208 390q62-64 110-70M188 330q-20-60-10-110" stroke-width="22"/>' +
      '<path d="M200 420q-50-40-80-40M208 390q50-40 80-44" stroke-width="10"/>' +
      '<path d="M150 350q-20 20-28 50M260 330q22 20 30 50M176 250q-10 24-4 54M215 250q10 24 6 52" stroke-width="6" opacity=".7"/></g>' +
      // 断墙 / 瓦砾
      '<g fill="#3a3038" stroke="#1a1418" stroke-width="4"><path d="M0 560h360v40H0zM320 520h60v80h-60zM420 550h70v50h-70z"/><rect x="0" y="530" width="90" height="70"/></g>' +
      '<g fill="#6a5a52" opacity=".8"><path d="M420 690l60-40 80 20 60-30 80 20 70-15 90 25 90-20 90 15 100-10 80 20v80H0v-40z"/></g>' +
      dust(seed + 2, 60, "#ffb86a", 0.3, [80, 180, 1100, 420]) + '<rect width="1280" height="720" fill="#140a14" opacity=".22"/>'
    );
  }
  if (kind === "detention") {
    return all(
      '<g>' + [120, 520, 920].map((x, i) => '<g><rect x="' + x + '" y="90" width="190" height="250" rx="8" fill="#12161a" stroke="#20262c" stroke-width="8"/>' +
        Array.from({ length: 5 }, (_, k) => '<path d="M' + (x + 24 + k * 36) + ' 102v226" stroke="#8a96a0" stroke-width="6" opacity=".65"/>').join("") +
        '<path d="M' + x + ' 210h190" stroke="#20262c" stroke-width="7" opacity=".7"/></g>').join("") + "</g>" +
      // 隔断玻璃与桌
      '<g><rect x="250" y="350" width="780" height="30" rx="6" fill="#2a3036" stroke="#0d1014" stroke-width="5"/>' +
      '<rect x="300" y="380" width="680" height="150" rx="10" fill="#8fa8b4" fill-opacity=".22" stroke="#c9d6df" stroke-width="5"/>' +
      '<path d="M470 380v150M770 380v150" stroke="#c9d6df" stroke-width="3" opacity=".4"/>' +
      '<rect x="250" y="530" width="780" height="26" rx="6" fill="#4a525a" stroke="#15191d" stroke-width="5"/>' +
      '<rect x="320" y="556" width="30" height="120" fill="#2a3036"/><rect x="930" y="556" width="30" height="120" fill="#2a3036"/>' +
      '<rect x="440" y="486" width="110" height="40" rx="5" fill="#d8dde0" stroke="#5a6670" stroke-width="3" transform="rotate(-3 495 506)"/>' +
      '<rect x="640" y="492" width="86" height="34" rx="4" fill="#c9b98e" stroke="#5a4a34" stroke-width="3"/>' +
      "</g>" +
      // 会见椅
      '<g fill="#3a4048" stroke="#14181c" stroke-width="5"><rect x="450" y="592" width="90" height="58" rx="8"/><rect x="720" y="592" width="90" height="58" rx="8"/></g>' +
      '<g><circle cx="640" cy="150" r="46" fill="#d8dde0" stroke="#2a3036" stroke-width="7"/><path d="M640 150V122M640 150l20 14" stroke="#2a3036" stroke-width="5" stroke-linecap="round"/></g>' +
      '<path d="M110 500h1060" stroke="#0d1014" stroke-width="10" opacity=".55"/>' +
      dust(seed, 36, "#e8f0f4", 0.25) + '<rect width="1280" height="720" fill="#080c10" opacity=".18"/>'
    );
  }
  if (kind === "hospital") {
    return all(
      '<g>' + Array.from({ length: 3 }, (_, r) => Array.from({ length: 4 }, (_, k) => '<rect x="' + (70 + k * 130) + '" y="' + (120 + r * 128) + '" width="110" height="108" rx="5" fill="#b8c8c8" stroke="#5a7272" stroke-width="4"/><rect x="' + (88 + k * 130) + '" y="' + (150 + r * 128) + '" width="40" height="8" rx="4" fill="#4a6666"/><rect x="' + (82 + k * 130) + '" y="' + (188 + r * 128) + '" width="86" height="18" rx="3" fill="#d7e6e6" stroke="#7a9292" stroke-width="2"/>').join("")).join("") + "</g>" +
      // 红十字灯箱
      '<g><rect x="750" y="96" width="180" height="96" rx="12" fill="#f8fbfb" stroke="#4a7f7a" stroke-width="6"/><path d="M840 112v64M808 144h64" stroke="#c94a4a" stroke-width="18" stroke-linecap="round"/></g>' +
      // 病历柜
      shelves(p, c, 960, 250, 280, 300, 4, 3) +
      // 病床
      '<g><rect x="180" y="480" width="480" height="34" rx="10" fill="#d7e6e6" stroke="#4a6666" stroke-width="6"/><rect x="180" y="514" width="24" height="130" fill="#7a8e8e"/><rect x="636" y="514" width="24" height="130" fill="#7a8e8e"/>' +
      '<rect x="200" y="440" width="120" height="44" rx="12" fill="#f4f8f8" stroke="#6a8282" stroke-width="4"/><path d="M200 528h460v50H200z" fill="#c9e0e0" stroke="#6a8282" stroke-width="4"/>' +
      '<path d="M200 552h460" stroke="#8aa6a6" stroke-width="4" stroke-dasharray="10 8"/></g>' +
      lamp(p, 900, 120, c, 170) +
      dust(seed, 30, "#ffffff", 0.3) + '<rect width="1280" height="720" fill="#0d1a1a" opacity=".1"/>'
    );
  }
  if (kind === "evidence_room") {
    return all(
      shelves(p, c, 50, 120, 360, 430, 5, 4) + shelves(p, c, 870, 120, 360, 430, 5, 4) +
      '<g><rect x="460" y="470" width="360" height="34" rx="8" fill="url(#' + p + '-prop)" stroke="#0c0d10" stroke-width="6"/><rect x="490" y="504" width="30" height="160" fill="#2a2e36"/><rect x="760" y="504" width="30" height="160" fill="#2a2e36"/>' +
      '<rect x="520" y="418" width="110" height="52" rx="4" fill="#efe6cf" stroke="#5a4a34" stroke-width="4" transform="rotate(-4 575 444)"/><path d="M534 438l82-6M536 452l58-4" stroke="#8a7854" stroke-width="3"/>' +
      '<rect x="690" y="410" width="70" height="60" rx="8" fill="#2a303a" stroke="#8ea4b4" stroke-width="4"/><circle cx="725" cy="440" r="16" fill="#8ea4b4" opacity=".6"/>' +
      '<path d="M460 330h360" stroke="#8a96a4" stroke-width="3" stroke-dasharray="8 8" opacity=".5"/>' +
      "</g>" +
      '<g>' + [0, 1, 2, 3, 4].map((i) => '<circle cx="' + (340 + i * 150) + '" cy="74" r="10" fill="' + c.accent + '" opacity=".85"/>').join("") + "</g>" +
      // 证物编号牌
      '<g font-family="Arial" font-size="16" fill="' + c.accent + '" opacity=".8">' + [0, 1, 2, 3].map((i) => '<rect x="' + (100 + i * 280) + '" y="600" width="56" height="34" rx="5" fill="#14181e" stroke="' + c.accent + '" stroke-width="2"/><text x="' + (114 + i * 280) + '" y="623">E-0' + (i + 1) + "</text>").join("") + "</g>" +
      lamp(p, 640, 90, c, 220) + dust(seed, 44, "#ffe3b0", 0.28) + '<rect width="1280" height="720" fill="#07080c" opacity=".18"/>'
    );
  }
  if (kind === "stage") {
    return (
      '<rect width="1280" height="720" fill="url(#' + p + '-wall)"/>' +
      // 红幕
      Array.from({ length: 18 }, (_, i) => '<path d="M' + (i * 74) + ' 0h74v560h-74z" fill="' + (i % 2 ? shade(c.prop, 0.08) : shade(c.prop, -0.16)) + '" opacity=".95"/><path d="M' + (i * 74 + 37) + ' 0v560" stroke="#2a0a12" stroke-width="6" opacity=".55"/>').join("") +
      '<path d="M0 0h1280v110q-320 70-640 0T0 110z" fill="' + shade(c.prop, -0.28) + '" stroke="' + c.accent + '" stroke-width="6"/>' +
      // 舞台地台
      '<rect y="520" width="1280" height="200" fill="url(#' + p + '-floor)"/>' +
      '<path d="M0 520h1280" stroke="' + c.accent + '" stroke-width="6" opacity=".55"/>' +
      Array.from({ length: 9 }, (_, i) => '<path d="M' + (i * 160) + ' 720L' + (320 + i * 80) + ' 520" stroke="#1a0b0c" stroke-width="3" opacity=".45"/>').join("") +
      // 聚光
      [200, 640, 1080].map((x, i) => '<g><path d="M' + x + ' 0L' + (x - 160) + ' 560h320z" fill="url(#' + p + '-cone)" opacity=".4"/>' +
        '<circle cx="' + x + '" cy="60" r="20" fill="#ffe3a0" opacity=".9"/></g>').join("") +
      // 话筒
      '<g stroke="#d9b44a" stroke-width="6" stroke-linecap="round"><path d="M640 560V320"/><path d="M604 612h72M620 592l20-32 20 32"/></g><circle cx="640" cy="306" r="18" fill="#2a2226" stroke="#d9b44a" stroke-width="5"/>' +
      // 观众剪影
      '<g fill="#0e080b" opacity=".82">' + Array.from({ length: 12 }, (_, i) => '<circle cx="' + (70 + i * 104) + '" cy="660" r="30"/><path d="M' + (30 + i * 104) + ' 720q8-56 40-58 32 2 44 58z"/>').join("") + "</g>" +
      '<text x="70" y="88" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="42" fill="' + c.accent + '" opacity=".7" letter-spacing="8">' + esc(String(name).slice(0, 10)) + "</text>" +
      dust(seed, 50, "#ffe3b0", 0.38, [100, 50, 1080, 480]) + '<rect width="1280" height="720" fill="#0a0408" opacity=".2"/>'
    );
  }
  if (kind === "prop_room") {
    return all(
      shelves(p, c, 40, 110, 320, 420, 5, 3) + shelves(p, c, 920, 110, 320, 420, 5, 3) +
      // 服装架
      '<g><path d="M430 180v360M820 180v360M430 200h390" stroke="#9a8a6a" stroke-width="8" stroke-linecap="round"/>' +
      [0, 1, 2, 3].map((i) => '<path d="M' + (480 + i * 88) + ' 208q-20 90 6 160l54-6q-12-84 0-152z" fill="' + ["#6b4a8a", "#a04858", "#3f7a74", "#c9a24c"][i] + '" stroke="#1a1410" stroke-width="4"/>').join("") + "</g>" +
      // 木箱与面具
      '<g><rect x="420" y="560" width="180" height="120" rx="6" fill="#6b4a2f" stroke="#1f140c" stroke-width="6"/><path d="M420 590h180M420 640h180M460 560v120M560 560v120" stroke="#3a2514" stroke-width="4"/>' +
      '<rect x="650" y="590" width="150" height="92" rx="6" fill="#7a5636" stroke="#1f140c" stroke-width="5"/><path d="M650 616h150" stroke="#3a2514" stroke-width="4"/>' +
      '<g transform="translate(250 520)"><ellipse cx="0" cy="0" rx="44" ry="54" fill="#efe6cf" stroke="#3a2a18" stroke-width="5"/><circle cx="-16" cy="-8" r="7" fill="#241a12"/><circle cx="16" cy="-8" r="7" fill="#241a12"/><path d="M-16 20q16 14 32 0" stroke="#241a12" stroke-width="5" fill="none"/></g>' +
      "</g>" +
      lamp(p, 640, 100, c, 200) + dust(seed, 46, "#ffe3b0", 0.3) + '<rect width="1280" height="720" fill="#0b0705" opacity=".2"/>'
    );
  }
  if (kind === "bakery") {
    return all(
      windows(p, c, [80], 90, 230, 280, { arch: true }) +
      // 砖炉
      '<g><rect x="850" y="250" width="300" height="270" rx="18" fill="#6a3a28" stroke="#2a140d" stroke-width="8"/>' +
      '<path d="M850 290h300M850 350h300M850 410h300M850 470h300" stroke="#2a140d" stroke-width="4" opacity=".6"/>' +
      '<circle cx="1000" cy="400" r="86" fill="#1a0e0a" stroke="#c98a4a" stroke-width="10"/><circle cx="1000" cy="400" r="62" fill="url(#' + p + '-glow)"/>' +
      '<path d="M952 408q48 30 96 0" stroke="#ffb05a" stroke-width="10" fill="none" opacity=".75"/></g>' +
      // 面包架
      '<g>' + [0, 1, 2].map((r) => '<rect x="390" y="' + (170 + r * 130) + '" width="400" height="18" rx="6" fill="#8a5a35" stroke="#2a160c" stroke-width="4"/>' +
        [0, 1, 2, 3, 4].map((k) => '<ellipse cx="' + (440 + k * 78) + '" cy="' + (150 + r * 130) + '" rx="30" ry="20" fill="' + (k % 2 ? "#e0b06a" : "#c98f4a") + '" stroke="#6a3a1c" stroke-width="4"/><path d="M' + (426 + k * 78) + ' ' + (148 + r * 130) + 'l10-8 10 8 10-8" stroke="#8a5a2a" stroke-width="3" fill="none"/>').join("")).join("") + "</g>" +
      // 柜台
      '<g><rect x="60" y="500" width="760" height="40" rx="9" fill="url(#' + p + '-prop)" stroke="#1a0e08" stroke-width="6"/><rect x="100" y="540" width="680" height="150" fill="' + shade(c.prop, -0.28) + '" stroke="#1a0e08" stroke-width="6"/>' +
      '<rect x="180" y="566" width="150" height="70" rx="8" fill="#c9d6df" fill-opacity=".35" stroke="#6a5038" stroke-width="4"/><ellipse cx="430" cy="482" rx="46" ry="24" fill="#e0b06a" stroke="#6a3a1c" stroke-width="4"/><ellipse cx="560" cy="486" rx="34" ry="18" fill="#f4d6a8" stroke="#6a3a1c" stroke-width="3"/></g>' +
      lamp(p, 330, 110, c, 160) + lamp(p, 700, 110, c, 160) +
      dust(seed, 54, "#fff0c8", 0.42, [80, 80, 1100, 460]) + '<rect width="1280" height="720" fill="#140a04" opacity=".12"/>'
    );
  }
  if (kind === "rooftop_set") {
    return (
      '<rect width="1280" height="720" fill="#161a28"/>' +
      // 假天幕
      '<g><rect x="80" y="40" width="1120" height="430" rx="10" fill="url(#' + p + '-sky)" stroke="#3a4260" stroke-width="8"/>' +
      stars(seed, 70, "#e8ecff", 0.8, 1080, 360) +
      '<circle cx="940" cy="170" r="68" fill="#f4e5bd" opacity=".9"/><path d="M220 220q90-60 180 0t180 0" fill="none" stroke="#8a96c8" stroke-width="8" opacity=".4"/>' +
      // 天幕接缝
      Array.from({ length: 7 }, (_, i) => '<path d="M' + (180 + i * 150) + ' 40v430" stroke="#0c1020" stroke-width="3" opacity=".55"/>').join("") +
      '<path d="M80 300h1120" stroke="#0c1020" stroke-width="3" opacity=".4"/>' +
      "</g>" +
      // 木质支架
      '<g stroke="#7a5a38" stroke-width="14" stroke-linecap="round"><path d="M40 40v520M1240 40v520M60 470L160 560M1220 470L1120 560"/></g>' +
      // 地面（排水口）
      '<rect y="470" width="1280" height="250" fill="url(#' + p + '-floor)"/>' +
      '<g stroke="#2a2620" stroke-width="4" opacity=".65">' + Array.from({ length: 7 }, (_, i) => '<path d="M0 ' + (510 + i * 30) + 'h1280"/>').join("") + "</g>" +
      '<g><ellipse cx="420" cy="596" rx="66" ry="24" fill="#2a2e38" stroke="#8a96a8" stroke-width="6"/><rect x="376" y="586" width="88" height="20" rx="8" fill="#10131a" stroke="#8a96a8" stroke-width="3"/>' +
      Array.from({ length: 5 }, (_, i) => '<path d="M' + (392 + i * 16) + ' 588v16" stroke="#8a96a8" stroke-width="3"/>').join("") + "</g>" +
      // 摄影机三脚架 + 场记板
      '<g><rect x="800" y="360" width="112" height="70" rx="10" fill="#2a303c" stroke="#0d1018" stroke-width="5"/><circle cx="856" cy="394" r="24" fill="#141a24" stroke="' + c.accent + '" stroke-width="5"/><circle cx="856" cy="394" r="9" fill="' + c.glow + '"/>' +
      '<path d="M856 430v70M820 566l36-66 36 66M820 566h72" stroke="#8a96a8" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<g transform="rotate(-12 1080 470)"><rect x="1020" y="440" width="120" height="56" rx="5" fill="#1a1c22" stroke="#8a96a8" stroke-width="4"/><path d="M1032 456h96M1036 470h76" stroke="#e8ecff" stroke-width="4"/></g></g>' +
      dust(seed, 40, "#e8ecff", 0.3) + '<rect width="1280" height="720" fill="#060810" opacity=".18"/>'
    );
  }
  if (kind === "planetarium") {
    return (
      '<rect width="1280" height="720" fill="#080a1a"/>' +
      '<radialGradient id="' + p + '-dome" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="#1a2450"/><stop offset=".7" stop-color="#0d1230"/><stop offset="1" stop-color="#05060f"/></radialGradient>' +
      '<ellipse cx="640" cy="310" rx="640" ry="390" fill="url(#' + p + '-dome)"/>' +
      stars(seed, 170, "#dfe8ff", 0.95, W, 470) +
      // 星座连线
      '<g stroke="#7a8cff" stroke-width="2" opacity=".45" fill="none"><path d="M220 150l90 40 70-30 60 70M900 120l70 50 90-20 60 60M360 330l80-20 50 50 90-30M760 320l60-40 80 30 60-30"/></g>' +
      // 穹顶网格
      Array.from({ length: 6 }, (_, i) => '<ellipse cx="640" cy="360" rx="' + (180 + i * 110) + '" ry="' + (60 + i * 46) + '" fill="none" stroke="#3a4a80" stroke-width="2" opacity=".25" transform="translate(0 -' + (i * 20) + ')"/>').join("") +
      // 中央投影仪
      '<g><ellipse cx="640" cy="560" rx="160" ry="46" fill="#1a2040" stroke="#4a5a9a" stroke-width="6"/>' +
      '<rect x="588" y="430" width="104" height="120" rx="16" fill="#2a3260" stroke="#7a8cff" stroke-width="5"/><circle cx="640" cy="470" r="28" fill="' + c.glow + '" opacity=".8"/><circle cx="640" cy="470" r="12" fill="#ffffff"/>' +
      '<path d="M640 442L220 150M640 442V90M640 442L1060 140" stroke="' + c.glow + '" stroke-width="3" opacity=".22"/>' +
      '</g>' +
      // 控制台
      '<g><rect x="60" y="560" width="300" height="160" rx="12" fill="#141a34" stroke="#3a4a80" stroke-width="6"/>' +
      Array.from({ length: 10 }, (_, i) => '<rect x="' + (84 + (i % 5) * 52) + '" y="' + (584 + Math.floor(i / 5) * 44) + '" width="36" height="28" rx="4" fill="' + [c.glow, "#7a8cff", "#d17b49"][i % 3] + '" opacity=".75"/>').join("") + "</g>" +
      '<g><rect x="920" y="560" width="300" height="160" rx="12" fill="#141a34" stroke="#3a4a80" stroke-width="6"/>' +
      Array.from({ length: 8 }, (_, i) => '<circle cx="' + (962 + i * 34) + '" cy="610" r="10" fill="' + (i % 2 ? c.glow : "#7a8cff") + '" opacity=".8"/>').join("") +
      '<path d="M950 656h240M950 680h180" stroke="#5a6aa8" stroke-width="5" stroke-linecap="round"/></g>' +
      dust(seed + 4, 40, "#dfe8ff", 0.35) + '<rect width="1280" height="720" fill="#02030a" opacity=".18"/>'
    );
  }
  if (kind === "jury_room") {
    return all(
      windows(p, c, [100, 960], 80, 220, 280, { arch: true }) +
      // 会议长桌
      '<g><path d="M180 520h920l70 110H110z" fill="url(#' + p + '-prop)" stroke="#1a0f08" stroke-width="7"/>' +
      '<path d="M220 520h840v-24H220z" fill="' + shade(c.prop, 0.18) + '" stroke="#1a0f08" stroke-width="5"/>' +
      // 桌面文件
      [0, 1, 2, 3, 4, 5].map((i) => '<g transform="rotate(' + (i % 2 ? 4 : -4) + ' ' + (300 + i * 130) + ' 560)"><rect x="' + (270 + i * 130) + '" y="540" width="76" height="42" rx="3" fill="#efe6cf" stroke="#5a4a34" stroke-width="3"/><path d="M' + (282 + i * 130) + ' 554h48M' + (282 + i * 130) + ' 568h34" stroke="#8a7854" stroke-width="3"/></g>').join("") +
      // 12 把陪审椅
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const x = 130 + (i % 6) * 166, y = i < 6 ? 400 : 640; return '<g><rect x="' + x + '" y="' + y + '" width="92" height="70" rx="10" fill="#3a2a20" stroke="#120c08" stroke-width="5"/><rect x="' + (x + 10) + '" y="' + (y + 8) + '" width="72" height="34" rx="6" fill="#5a4030"/></g>'; }).join("") +
      "</g>" +
      // 证据板
      '<g><rect x="360" y="60" width="560" height="250" rx="10" fill="#d8cfb8" stroke="#6b4a2c" stroke-width="8"/>' +
      [0, 1, 2, 3, 4].map((i) => '<rect x="' + (400 + (i % 3) * 160) + '" y="' + (100 + Math.floor(i / 3) * 100) + '" width="110" height="72" rx="3" fill="#f4efe0" stroke="#8a7854" stroke-width="3" transform="rotate(' + (i % 2 ? 3 : -3) + ' 455 136)"/><circle cx="' + (455 + (i % 3) * 160) + '" cy="' + (100 + Math.floor(i / 3) * 100) + '" r="5" fill="#b23a48"/>').join("") +
      '<path d="M440 150l180 20 180-10M460 210l160-40 180 50" stroke="#b23a48" stroke-width="3" stroke-dasharray="7 6" fill="none" opacity=".7"/>' +
      "</g>" +
      lamp(p, 640, 60, c, 220) + dust(seed, 44, "#ffe3b0", 0.3) + '<rect width="1280" height="720" fill="#0c0704" opacity=".18"/>'
    );
  }
  if (kind === "ai_courtroom") {
    return (
      '<rect width="1280" height="720" fill="url(#' + p + '-wall)"/>' +
      // 巨型 AI 之眼
      '<g><rect x="380" y="60" width="520" height="300" rx="26" fill="#081018" stroke="' + c.accent + '" stroke-width="7"/>' +
      '<circle cx="640" cy="210" r="118" fill="#0e1c26" stroke="' + c.accent + '" stroke-width="8"/>' +
      Array.from({ length: 4 }, (_, i) => '<circle cx="640" cy="210" r="' + (96 - i * 22) + '" fill="none" stroke="' + c.accent + '" stroke-width="2" opacity="' + (0.55 - i * 0.1) + '"/>').join("") +
      '<circle cx="640" cy="210" r="42" fill="' + c.glow + '" opacity=".85"/><circle cx="640" cy="210" r="18" fill="#ffffff"/>' +
      '<path d="M470 90h80M730 90h80M470 330h80M730 330h80" stroke="' + c.accent + '" stroke-width="5" opacity=".6"/>' +
      '<text x="500" y="344" font-family="Arial" font-size="16" fill="' + c.accent + '" letter-spacing="3">AI JUDGE · LIVE 0.8s</text>' +
      "</g>" +
      // 审判席
      '<g><rect x="360" y="420" width="560" height="150" rx="16" fill="#10242e" stroke="' + c.accent + '" stroke-width="6"/>' +
      '<rect x="400" y="388" width="480" height="44" rx="10" fill="#16303a" stroke="' + c.accent + '" stroke-width="4"/>' +
      Array.from({ length: 7 }, (_, i) => '<rect x="' + (420 + i * 62) + '" y="452" width="42" height="80" rx="6" fill="#0a1820" stroke="' + c.accent + '" stroke-width="2" opacity=".8"/><circle cx="' + (441 + i * 62) + '" cy="472" r="6" fill="' + (i % 2 ? "#7ee8f0" : "#3b9fb2") + '"/>').join("") +
      "</g>" +
      // 两侧数据柱
      [40, 1040].map((x) => '<g>' + Array.from({ length: 5 }, (_, i) => '<rect x="' + x + '" y="' + (110 + i * 78) + '" width="200" height="62" rx="8" fill="#0c1820" stroke="' + c.accent + '" stroke-width="3" opacity=".75"/>' +
        Array.from({ length: 6 }, (_, k) => '<rect x="' + (x + 16 + k * 28) + '" y="' + (128 + i * 78) + '" width="12" height="26" rx="2" fill="' + (k % 3 ? c.accent : c.glow) + '" opacity=".6"/>').join("")).join("") + "</g>").join("") +
      // 地板网格
      '<rect y="540" width="1280" height="180" fill="url(#' + p + '-floor)"/>' +
      '<g stroke="' + c.accent + '" stroke-width="2" opacity=".35">' + Array.from({ length: 8 }, (_, i) => '<path d="M0 ' + (560 + i * 24) + 'h1280"/>').join("") +
      Array.from({ length: 13 }, (_, i) => '<path d="M' + (i * 106) + ' 540L' + (i * 130 - 140) + ' 720"/>').join("") + "</g>" +
      '<path d="M0 540h1280" stroke="' + c.accent + '" stroke-width="5" opacity=".7"/>' +
      dust(seed, 50, "#7ee8f0", 0.32) + '<rect width="1280" height="720" fill="#02060a" opacity=".22"/>'
    );
  }
  if (kind === "gallery") {
    return all(
      windows(p, c, [80, 500, 920], 70, 280, 330, { arch: true, rain: true }) +
      // 天平徽记
      '<g><circle cx="640" cy="150" r="86" fill="#1a120e" stroke="' + c.accent + '" stroke-width="5"/><circle cx="640" cy="150" r="70" fill="none" stroke="' + c.accent + '" stroke-width="2" opacity=".5"/>' +
      '<g transform="translate(640 150)" fill="none" stroke="' + c.accent + '" stroke-width="5" stroke-linecap="round"><path d="M0-38v76M-32 38h64M-48 0h96M-48 0l-12 24a16 16 0 0032 0zM48 0l-12 24a16 16 0 0032 0z"/><circle cx="0" cy="-46" r="7" fill="' + c.accent + '"/></g></g>' +
      // 旁听席长椅
      Array.from({ length: 3 }, (_, r) => '<g><rect x="80" y="' + (470 + r * 74) + '" width="1120" height="26" rx="8" fill="url(#' + p + '-prop)" stroke="#1a0f08" stroke-width="5"/><rect x="110" y="' + (496 + r * 74) + '" width="26" height="34" fill="' + shade(c.prop, -0.3) + '"/><rect x="1144" y="' + (496 + r * 74) + '" width="26" height="34" fill="' + shade(c.prop, -0.3) + '"/></g>' +
        Array.from({ length: 10 }, (_, i) => (i + r) % 3 === 0 ? '<circle cx="' + (150 + i * 104) + '" cy="' + (450 + r * 74) + '" r="20" fill="#160f0b" opacity=".8"/><path d="M' + (120 + i * 104) + ' ' + (504 + r * 74) + 'q30-40 60 0z" fill="#160f0b" opacity=".8"/>' : "").join("")).join("") +
      // 栏杆
      '<g stroke="' + c.accent + '" stroke-width="6" opacity=".7"><path d="M40 418h1200M90 418v430M170 418v430M1110 418v430M1190 418v430"/></g>' +
      dust(seed, 50, "#ffe3b0", 0.32) + '<rect width="1280" height="720" fill="#080503" opacity=".2"/>'
    );
  }
  if (kind === "morgue") {
    return all(
      // 冷藏抽屉
      '<g>' + Array.from({ length: 3 }, (_, r) => Array.from({ length: 4 }, (_, k) => '<rect x="' + (60 + k * 150) + '" y="' + (90 + r * 112) + '" width="132" height="96" rx="6" fill="#b8c4c8" stroke="#4a5a5e" stroke-width="5"/><rect x="' + (92 + k * 150) + '" y="' + (128 + r * 112) + '" width="68" height="16" rx="8" fill="#5a6a6e"/><rect x="' + (84 + k * 150) + '" y="' + (112 + r * 112) + '" width="86" height="22" rx="4" fill="#e8f0f0" stroke="#7a9094" stroke-width="2"/>').join("")).join("") + "</g>" +
      // 不锈钢解剖台
      '<g><rect x="260" y="470" width="760" height="42" rx="18" fill="#cfdadd" stroke="#4a5a5e" stroke-width="6"/><path d="M300 512v150M980 512v150" stroke="#5a6a6e" stroke-width="18"/><rect x="360" y="452" width="560" height="18" rx="8" fill="#e8f0f0"/>' +
      '<path d="M360 500h560" stroke="#7a9094" stroke-width="4" stroke-dasharray="10 8"/>' +
      "</g>" +
      // 手术灯
      '<g><path d="M640 0v150" stroke="#6a7a7e" stroke-width="8"/><ellipse cx="640" cy="190" rx="130" ry="42" fill="#3a4a4e" stroke="#1a2428" stroke-width="5"/>' +
      Array.from({ length: 5 }, (_, i) => '<circle cx="' + (540 + i * 50) + '" cy="190" r="13" fill="' + c.glow + '"/>').join("") +
      '<path d="M540 214L420 560h440L740 214z" fill="url(#' + p + '-cone)" opacity=".26"/></g>' +
      // 监测仪
      '<g><rect x="1060" y="280" width="170" height="140" rx="12" fill="#1a2428" stroke="#0a1012" stroke-width="5"/><path d="M1080 360l26-28 24 46 30-40 24 22h26" fill="none" stroke="#5ae0a0" stroke-width="5"/><rect x="1080" y="396" width="130" height="10" rx="4" fill="#3a4a4e"/></g>' +
      '<path d="M60 560q60-20 120 0M1100 580q60-20 120 0" stroke="#5a6a6e" stroke-width="3" fill="none" opacity=".4"/>' +
      dust(seed, 26, "#ffffff", 0.25) + '<rect width="1280" height="720" fill="#081012" opacity=".12"/>'
    );
  }
  if (kind === "server_room") {
    return (
      '<rect width="1280" height="720" fill="url(#' + p + '-wall)"/>' +
      // 天花板走线架
      Array.from({ length: 4 }, (_, i) => '<path d="M0 ' + (40 + i * 26) + 'h1280" stroke="#2a3a44" stroke-width="7" opacity=".8"/>').join("") +
      Array.from({ length: 9 }, (_, i) => '<path d="M' + (60 + i * 150) + ' 30v100" stroke="#1e2e36" stroke-width="4" opacity=".7"/>').join("") +
      // 服务器机柜
      [60, 340, 620, 900].map((x, row) =>
        '<g>' +
        Array.from({ length: 5 }, (_, k) => {
          const rx = x + k * 70, ry = k % 2 ? 120 : 100;
          return '<g><rect x="' + rx + '" y="' + ry + '" width="58" height="' + (k % 2 ? 430 : 470) + '" rx="7" fill="#0e1a20" stroke="' + c.accent + '" stroke-width="4"/>' +
            Array.from({ length: 13 }, (_, j) => '<rect x="' + (rx + 8) + '" y="' + (ry + 18 + j * 32) + '" width="42" height="18" rx="2" fill="#152a32" stroke="#1e3a44" stroke-width="1"/>' +
              '<circle cx="' + (rx + 16) + '" cy="' + (ry + 27 + j * 32) + '" r="3" fill="' + ((j + k) % 4 === 0 ? "#ff6b5a" : c.glow) + '" opacity=".85"/>' +
              '<rect x="' + (rx + 26) + '" y="' + (ry + 23 + j * 32) + '" width="18" height="6" rx="2" fill="' + c.accent + '" opacity=".55"/>').join("") +
            "</g>";
        }).join("") +
        "</g>"
      ).join("") +
      // 地板 + 中央控制台
      '<rect y="540" width="1280" height="180" fill="url(#' + p + '-floor)"/>' +
      '<g>'+ Array.from({ length: 10 }, (_, i) => '<path d="M0 ' + (560 + i * 16) + 'h1280" stroke="' + c.accent + '" stroke-width="2" opacity=".22"/>').join("") + "</g>" +
      '<g><rect x="420" y="560" width="440" height="130" rx="14" fill="#0e1a20" stroke="' + c.accent + '" stroke-width="5"/>' +
      Array.from({ length: 6 }, (_, i) => '<rect x="' + (444 + i * 68) + '" y="586" width="50" height="36" rx="4" fill="' + c.accent + '" opacity=".6"/>').join("") +
      '<path d="M450 650h380M450 672h260" stroke="#3a6a78" stroke-width="4" stroke-linecap="round"/></g>' +
      dust(seed, 40, "#7ee8f0", 0.35) + '<rect width="1280" height="720" fill="#02060a" opacity=".22"/>'
    );
  }
  // 兜底：通用房间
  return all(
    windows(p, c, [120, 920], 90, 240, 300, { arch: true }) +
    '<g><rect x="400" y="430" width="480" height="100" rx="12" fill="url(#' + p + '-prop)" stroke="#15100c" stroke-width="6"/></g>' +
    lamp(p, 640, 100, c, 220) + dust(seed, 30, "#ffe3b0", 0.25) + '<rect width="1280" height="720" fill="#06080a" opacity=".18"/>'
  );
}

/* B 线部分背景在剧本里用通用 kind 描述，这里按背景 id 落到具体分镜。 */
const KIND_BY_BG_ID = {
  b: {
    detention: "detention",
    yacht: "yacht",
    studio: "studio",
    village: "village",
    evidence_room: "evidence_room",
    hospital: "hospital"
  }
};

function effectiveKind(bg, lineKey) {
  const map = KIND_BY_BG_ID[lineKey];
  if (map && map[bg.id]) return map[bg.id];
  return (bg.art && bg.art.kind) || "room";
}

function customScene(bg, lineInfo, source, themeOverride) {
  const kind = effectiveKind(bg, source.line);
  const c = THEMES[kind] || THEMES.workshop;
  const p = "bg-" + lineInfo.key + "-" + bg.id;
  const seed = (bg.art && bg.art.seed) || 101;
  const title = bg.name || bg.id;
  const desc = "《" + source.title + "》调查/庭审场景：" + title + "；类 " + kind + "，1280×720 程序化 SVG，含五级景深、透视引导线、地面反射、纵深层次与前景压暗，调查段含 Round 12 第 12 级深层证物聚焦。";
  const defs = shellDefs(p, c, kind === "workshop" || kind === "bakery" || kind === "village" ? "brick" : (kind === "morgue" || kind === "hospital" || kind === "detention" || kind === "server_room" || kind === "ai_courtroom" ? "tile" : "panel"));
  const body = customBody(kind, p, c, seed, title);
  return wrapBg(p, title, desc, defs, body);
}

function retitleLegacy(svg, id, title, desc) {
  return svg
    .replace(/<title[^>]*>[\s\S]*?<\/title>/, "<title>" + esc(title) + "</title>")
    .replace(/<desc[^>]*>[\s\S]*?<\/desc>/, "<desc>" + esc(desc) + "</desc>")
    .replace(/data-bg="[^"]*"/, 'data-bg="' + id + '"');
}

/* 复用 W-05 场景时按语义挑选；其余走程序化分镜。 */
function legacyRender(bg, lineInfo, source) {
  const kind = effectiveKind(bg, source.line);
  const name = bg.name || "";
  const id = "bg-" + lineInfo.key + "-" + bg.id;
  if (lineInfo.key === "c") {
    if (kind === "theater") return theaterBackstage();
    if (kind === "courtroom") return courtLive();
    if (kind === "ai_courtroom") return null;
  }
  if (kind === "courtroom") {
    return courtClassic();
  }
  if (kind === "tower") {
    if (lineInfo.key === "b") {
      if (/北堤/.test(name)) return harborNight();
      return null;
    }
    return clocktower();
  }
  if (kind === "workshop") {
    if (lineInfo.key === "b") return null;
    return null;
  }
  if (kind === "archive") {
    if (lineInfo.key === "b" && /证物/.test(name)) return null;
    return archive();
  }
  if (lineInfo.key === "a" && bg.id === "courtroom") return courtClassic();
  if (lineInfo.key === "a" && (bg.id === "tower_night" || bg.id === "bellroom")) return clocktower();
  if (lineInfo.key === "a" && bg.id === "archive") return archive();
  if (lineInfo.key === "b" && bg.id === "north_dike") return harborNight();
  if (lineInfo.key === "b" && bg.id === "court") return courtClassic();
  if (lineInfo.key === "b" && bg.id === "archive") return archive();
  return null;
}

export function renderStoryBackgrounds(source) {
  const files = [];
  const manifest = [];
  const invByBg = {};
  for (const inv of source.investigations) {
    (invByBg[inv.background] = invByBg[inv.background] || []).push(inv);
  }
  for (const bg of source.backgrounds) {
    const id = "bg-" + source.line + "-" + bg.id;
    const title = bg.name || bg.id;
    const desc = "《" + source.title + "》场景：" + title + "；1280×720 程序化 SVG，含五级景深（大气透视/天光远景/体积光束/浮尘散景/地面倒影/前景虚化）与 Round 7/8/9/10/11/12 纵深层次增强，调查段追加第 12 级深层证物聚焦。";
    let raw = legacyRender(bg, { key: source.line, dir: source.dir }, source);
    if (raw) {
      raw = retitleLegacy(raw, id, title, desc);
    } else {
      raw = customScene(bg, { key: source.line, dir: source.dir }, source);
    }
    const content = refineBackground(raw, id, { investigation: Boolean((invByBg[bg.id] || []).length) });
    const rel = "backgrounds/" + source.dir + "/" + bg.id + ".svg";
    files.push({ path: rel, content });
    manifest.push({
      id: bg.id,
      name: title,
      art: bg.art || {},
      file: rel,
      investigationScenes: (invByBg[bg.id] || []).map((x) => ({ chapter: x.chapter, scene: x.scene, title: x.title }))
    });
  }
  return { files, manifest };
}
