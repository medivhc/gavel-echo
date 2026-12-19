/* gavel-echo · 场景背景生成器
 * 6 张 1280×720 场景：3 线共用法庭 + 北堤 / 钟楼 / 档案馆 / 剧院后台。
 */
import { svgOpen, linear, radial, rng, round } from "./palette.mjs";
import { refineBackground } from "./refine.mjs";

const W = 1280;
const H = 720;

function wrap(id, title, desc, defs, body) {
  return (
    svgOpen("0 0 1280 720", title, desc, 'class="background" data-bg="' + id + '" preserveAspectRatio="xMidYMid slice"') +
    "<defs>" + defs + "</defs>" +
    body +
    "</svg>\n"
  );
}

function rain(seed, count, color, opacity, x1 = 0, y1 = 0, x2 = W, y2 = H) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = x1 + r() * (x2 - x1);
    const y = y1 + r() * (y2 - y1);
    const len = 14 + r() * 34;
    out += '<path d="M' + round(x) + " " + round(y) + "l-7 " + round(len) + '" stroke="' + color + '" stroke-opacity="' + round(opacity * (0.35 + r() * 0.65)) + '" stroke-width="' + round(1 + r() * 2) + '" stroke-linecap="round"/>';
  }
  return out;
}

function dust(seed, count, color, opacity, box = [80, 60, 1120, 500]) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = box[0] + r() * box[2];
    const y = box[1] + r() * box[3];
    const rad = 1 + r() * 3.2;
    out += '<circle cx="' + round(x) + '" cy="' + round(y) + '" r="' + round(rad) + '" fill="' + color + '" opacity="' + round(opacity * (0.25 + r() * 0.75)) + '"/>';
  }
  return out;
}

function crowd(seed, baseY, rows, color, opacity, skipCenter = false) {
  const r = rng(seed);
  let out = "";
  for (let row = 0; row < rows; row++) {
    const y = baseY + row * 42;
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 92 + (row % 2 ? 34 : 0) + r() * 12;
      if (skipCenter && x > 390 && x < 900) continue;
      const s = 0.82 + r() * 0.28;
      out +=
        '<g fill="' + color + '" opacity="' + round(opacity * (0.72 + r() * 0.28)) + '">' +
        '<circle cx="' + round(x) + '" cy="' + round(y) + '" r="' + round(17 * s) + '"/>' +
        '<path d="M' + round(x - 30 * s) + " " + round(y + 74) + "q" + round(8 * s) + " " + round(-42 * s) + " " + round(30 * s) + " " + round(-42 * s) + "q" + round(22 * s) + " 0 " + round(30 * s) + " " + round(42 * s) + 'z"/>' +
        "</g>";
    }
  }
  return out;
}

function woodLines(y0, y1, step, color, opacity) {
  let out = "";
  for (let y = y0; y <= y1; y += step) {
    out += '<path d="M0 ' + y + 'h1280" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="2"/>';
  }
  return out;
}

function scales(cx, cy, s, color) {
  return (
    '<g transform="translate(' + cx + " " + cy + ") scale(" + s + ')" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round">' +
    '<path d="M0-54v108M-54 54h108"/><path d="M-74 0h148"/><path d="M-74 0l-18 34a26 26 0 0052 0z"/>' +
    '<path d="M74 0l-18 34a26 26 0 0052 0z"/><circle cx="0" cy="-62" r="9" fill="' + color + '"/>' +
    "</g>"
  );
}

/* ------------------------------------------------------------------ */
/* 1. 刑事法庭（A/B 共用）                                             */
/* ------------------------------------------------------------------ */
function courtClassic() {
  const id = "court-classic";
  const defs =
    linear(id + "-wall", [[0, "#2b211c"], [0.55, "#1d1512"], [1, "#120d0b"]]) +
    linear(id + "-floor", [[0, "#3b2417"], [1, "#1b100b"]]) +
    linear(id + "-wood", [[0, "#7b4a29"], [1, "#3d2214"]]) +
    linear(id + "-rain", [[0, "#31465c"], [0.55, "#1b2b3d"], [1, "#0d1724"]]) +
    linear(id + "-gold", [[0, "#f3d48a"], [1, "#a77a2e"]]) +
    radial(id + "-glow", [[0, "#ffd894", 0.36], [1, "#ffd894", 0]]) +
    '<pattern id="' + id + '-panel" width="160" height="260" patternUnits="userSpaceOnUse">' +
    '<rect width="160" height="260" fill="#241a16"/><path d="M0 259h160M159 0v260" stroke="#120c0a" stroke-width="4"/>' +
    '<path d="M14 14h132v232H14z" fill="none" stroke="#4a3426" stroke-width="3"/>' +
    "</pattern>" +
    '<filter id="' + id + "-soft" + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>';
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
    '<rect width="1280" height="480" fill="url(#' + id + '-panel)" opacity=".85"/>' +
    // 高窗 + 雨
    [70, 960].map((x) =>
      '<g><rect x="' + x + '" y="54" width="250" height="330" rx="120" fill="#0c1118" stroke="#4f3524" stroke-width="10"/>' +
      '<rect x="' + (x + 14) + '" y="68" width="222" height="302" rx="108" fill="url(#' + id + '-rain)"/>' +
      '<path d="M' + (x + 125) + ' 68v302M' + (x + 14) + ' 220h222M' + (x + 14) + ' 150h222" stroke="#2b201a" stroke-width="9"/>' +
      rain(31 + x, 46, "#9fc4d8", 0.35, x + 18, 74, x + 234, 360) +
      '<path d="M' + (x + 125) + ' 68v302" stroke="#6d4d36" stroke-width="4"/>' +
      "</g>"
    ).join("") +
    // 侧柱
    '<g fill="#241915" stroke="#4e3626" stroke-width="6">' +
    '<rect x="-10" y="0" width="64" height="560"/><rect x="1226" y="0" width="64" height="560"/>' +
    '<rect x="50" y="0" width="18" height="560"/><rect x="1212" y="0" width="18" height="560"/>' +
    "</g>" +
    // 国徽位置：天平
    '<g><circle cx="640" cy="168" r="94" fill="#1a120f" stroke="#8f6a33" stroke-width="5"/>' +
    '<circle cx="640" cy="168" r="78" fill="none" stroke="#6b4a25" stroke-width="2"/>' +
    scales(640, 168, 1.05, "#d8b15c") + "</g>" +
    // 地板（先铺地，再放审判席/桌子，避免被地板盖住）
    '<rect y="470" width="1280" height="250" fill="url(#' + id + '-floor)"/>' +
    woodLines(490, 710, 22, "#2a170f", 0.55) +
    '<path d="M0 470h1280" stroke="#0f0907" stroke-width="8"/>' +
    // 审判席
    '<g>' +
    '<rect x="408" y="280" width="464" height="178" rx="10" fill="#3a2113" stroke="#20120b" stroke-width="8"/>' +
    '<rect x="430" y="300" width="420" height="130" rx="6" fill="url(#' + id + '-wood)" stroke="#2a170d" stroke-width="5"/>' +
    '<path d="M430 330h420M430 400h420" stroke="#2a170d" stroke-width="4" opacity=".7"/>' +
    '<rect x="386" y="448" width="508" height="32" rx="8" fill="#4c2c19" stroke="#24140c" stroke-width="6"/>' +
    '<path d="M410 480v58h460v-58" fill="#2a170e" stroke="#1c100a" stroke-width="6"/>' +
    '<rect x="548" y="356" width="184" height="18" rx="8" fill="#1c100a"/>' +
    '<rect x="566" y="338" width="24" height="38" rx="10" fill="#8a5a2f" stroke="#20120b" stroke-width="4"/>' +
    '<rect x="586" y="334" width="72" height="20" rx="10" fill="#a9743d" stroke="#20120b" stroke-width="4"/>' +
    '<rect x="584" y="444" width="112" height="18" rx="3" fill="#24150c" stroke="#8f6a33" stroke-width="2"/>' +
    '<text x="640" y="458" text-anchor="middle" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="12" fill="#d8b15c">审判长</text>' +
    "</g>" +
    // 证人席
    '<g>' +
    '<rect x="104" y="388" width="250" height="130" rx="8" fill="#3d2416" stroke="#20130c" stroke-width="7"/>' +
    '<rect x="124" y="408" width="210" height="72" rx="5" fill="#5a3520" stroke="#2a180e" stroke-width="4"/>' +
    '<path d="M124 438h210" stroke="#2a180e" stroke-width="3" opacity=".8"/>' +
    '<rect x="222" y="486" width="16" height="34" fill="#2b180f"/>' +
    '<g><rect x="302" y="392" width="6" height="42" fill="#1a1714"/><ellipse cx="305" cy="386" rx="9" ry="12" fill="#22201d" stroke="#0c0a09" stroke-width="3"/><path d="M296 392h18" stroke="#4a443a" stroke-width="3"/></g>' +
    "</g>" +
    // 辩护 / 公诉桌
    '<g>' +
    '<path d="M58 548h316v74H58z" fill="#3a2215" stroke="#1d110a" stroke-width="7"/>' +
    '<path d="M44 606h344v28H44z" fill="#5a3520" stroke="#24150c" stroke-width="6"/>' +
    '<rect x="104" y="520" width="70" height="28" rx="4" fill="#d8cdb4" transform="rotate(-4 139 534)"/>' +
    '<rect x="238" y="514" width="52" height="34" rx="3" fill="#3e2a1d" stroke="#1c110a" stroke-width="4"/>' +
    '<g><rect x="206" y="522" width="5" height="26" fill="#1a1714"/><ellipse cx="208" cy="518" rx="8" ry="10" fill="#22201d" stroke="#0c0a09" stroke-width="2"/></g>' +
    "</g>" +
    '<g>' +
    '<path d="M906 548h316v74H906z" fill="#3a2215" stroke="#1d110a" stroke-width="7"/>' +
    '<path d="M892 606h344v28H892z" fill="#5a3520" stroke="#24150c" stroke-width="6"/>' +
    '<rect x="1010" y="516" width="86" height="36" rx="4" fill="#d8cdb4" transform="rotate(3 1053 534)"/>' +
    '<rect x="940" y="520" width="46" height="30" rx="3" fill="#3e2a1d" stroke="#1c110a" stroke-width="4"/>' +
    '<g><rect x="1070" y="520" width="5" height="26" fill="#1a1714"/><ellipse cx="1072" cy="516" rx="8" ry="10" fill="#22201d" stroke="#0c0a09" stroke-width="2"/></g>' +
    "</g>" +
    // 旁听席（前景底部，避免遮挡左右辩护/公诉桌）
    '<g opacity=".6">' +
    crowd(91, 646, 1, "#0c0908", 0.62, true) +
    "</g>" +
    // 光
    '<g opacity=".9"><path d="M180 0l170 470h-88L120 0z" fill="#ffdf9e" opacity=".08"/>' +
    '<path d="M1100 0l-170 470h88L1160 0z" fill="#ffdf9e" opacity=".08"/>' +
    '<path d="M520 0l80 280h-44L470 0z" fill="#ffe7b8" opacity=".06"/>' +
    '<path d="M760 0l-80 280h44L810 0z" fill="#ffe7b8" opacity=".06"/></g>' +
    '<rect width="1280" height="720" fill="url(#' + id + '-glow)"/>' +
    '<rect width="1280" height="720" fill="#06080c" opacity=".16"/>' +
    dust(74, 40, "#ffe3b0", 0.35, [120, 40, 1040, 400]);
  return wrap(id, "回声市中级人民法院 · 刑事法庭", "暖木、雨窗与天平。A/B 线共用的庄严刑事法庭，中央审判席与左右辩护/公诉桌；人物立于前景。", defs, body);
}

/* ------------------------------------------------------------------ */
/* 2. 直播法庭（C 线）                                                 */
/* ------------------------------------------------------------------ */
function courtLive() {
  const id = "court-live";
  const defs =
    linear(id + "-wall", [[0, "#080b18"], [0.5, "#11132a"], [1, "#05060e"]]) +
    linear(id + "-screen", [[0, "#12313d"], [0.5, "#0b5b6b"], [1, "#08222c"]]) +
    linear(id + "-floor", [[0, "#111322"], [1, "#07080f"]]) +
    linear(id + "-bench", [[0, "#20253a"], [1, "#0d101c"]]) +
    radial(id + "-cyan", [[0, "#56e6ff", 0.32], [1, "#56e6ff", 0]]) +
    radial(id + "-magenta", [[0, "#ff4fa3", 0.26], [1, "#ff4fa3", 0]]) +
    '<filter id="' + id + '-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>' +
    '<pattern id="' + id + '-grid" width="52" height="52" patternUnits="userSpaceOnUse"><path d="M52 0H0v52" fill="none" stroke="#2b4a5c" stroke-opacity=".22" stroke-width="1.5"/></pattern>';
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
    '<rect width="1280" height="720" fill="url(#' + id + '-grid)"/>' +
    // 巨型屏
    '<g><rect x="150" y="34" width="980" height="300" rx="10" fill="#04060b" stroke="#1b2a3a" stroke-width="6"/>' +
    '<rect x="168" y="52" width="944" height="264" rx="4" fill="url(#' + id + '-screen)"/>' +
    '<g opacity=".35" stroke="#8df3ff" stroke-width="2">' +
    Array.from({ length: 9 }, (_, i) => '<path d="M168 ' + (70 + i * 28) + 'h944"/>').join("") +
    "</g>" +
    // 屏幕内容：收视率曲线 / 观众投票
    '<path d="M210 268q90-6 150-74 52-58 112-38 64 22 106-46 42-66 116-32 80 36 130-16 52-54 128-18" fill="none" stroke="#65f0ff" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M210 268q90-6 150-74 52-58 112-38 64 22 106-46 42-66 116-32 80 36 130-16 52-54 128-18v238H210z" fill="#65f0ff" opacity=".08"/>' +
    '<g font-family="Noto Sans SC,PingFang SC,Microsoft YaHei,sans-serif" fill="#bdf8ff">' +
    '<text x="206" y="104" font-size="44" font-weight="700" letter-spacing="8">庭审直播 · 收视率</text>' +
    '<text x="206" y="146" font-size="20" opacity=".7">COURTROOM LIVE / SEASON 20</text>' +
    "</g>" +
    '<g transform="translate(920 92)"><rect width="150" height="58" rx="8" fill="#d8263f"/><circle cx="28" cy="29" r="8" fill="#fff"/>' +
    '<text x="48" y="38" font-family="Arial Black,Arial,sans-serif" font-size="26" fill="#fff">LIVE</text></g>' +
    "</g>" +
    // 侧屏弹幕
    '<g opacity=".8">' +
    '<rect x="28" y="80" width="104" height="236" rx="6" fill="#0a0d18" stroke="#25344a" stroke-width="4"/>' +
    '<rect x="1148" y="80" width="104" height="236" rx="6" fill="#0a0d18" stroke="#25344a" stroke-width="4"/>' +
    Array.from({ length: 8 }, (_, i) =>
      '<rect x="40" y="' + (100 + i * 26) + '" width="' + (44 + (i * 13) % 38) + '" height="9" rx="4" fill="' + (i % 2 ? "#ff77b7" : "#58d7e8") + '" opacity=".65"/>' +
      '<rect x="1160" y="' + (100 + i * 26) + '" width="' + (40 + (i * 17) % 42) + '" height="9" rx="4" fill="' + (i % 2 ? "#58d7e8" : "#ff77b7") + '" opacity=".65"/>'
    ).join("") +
    "</g>" +
    // 地板（先铺地，再放审判席/桌子，避免被地板盖住）
    '<rect y="470" width="1280" height="250" fill="url(#' + id + '-floor)"/>' +
    woodLines(490, 710, 22, "#2a170f", 0.55) +
    '<path d="M0 470h1280" stroke="#0f0907" stroke-width="8"/>' +
    // 审判席
    '<g>' +
    '<path d="M392 404h496l38 146H354z" fill="url(#' + id + '-bench)" stroke="#0a0d16" stroke-width="7"/>' +
    '<path d="M410 420h460l22 92H388z" fill="#151a2c" stroke="#2d3a55" stroke-width="4"/>' +
    '<path d="M370 550h540v34H370z" fill="#0b0e18" stroke="#26334a" stroke-width="5"/>' +
    '<path d="M370 552h540" stroke="#5be8ff" stroke-width="4" opacity=".8"/>' +
    '<path d="M470 566v78h340v-78" fill="#0a0d16" stroke="#1c2638" stroke-width="5"/>' +
    '<rect x="584" y="486" width="112" height="12" rx="6" fill="#05070c"/>' +
    '<rect x="604" y="452" width="24" height="36" rx="8" fill="#b8793d" stroke="#05070c" stroke-width="4"/>' +
    '<rect x="622" y="448" width="58" height="18" rx="9" fill="#d99a52" stroke="#05070c" stroke-width="4"/>' +
    "</g>" +
    // 摄像机
    '<g fill="#0a0c14" stroke="#2a3850" stroke-width="5">' +
    '<rect x="66" y="420" width="150" height="86" rx="14"/><circle cx="104" cy="462" r="28" fill="#141b2a" stroke="#3a4d6a" stroke-width="5"/><circle cx="104" cy="462" r="10" fill="#5be8ff" opacity=".8"/>' +
    '<path d="M216 448h70l32 34-32 34h-70z"/><rect x="120" y="506" width="20" height="96"/>' +
    '<rect x="90" y="596" width="180" height="16" rx="8"/>' +
    '<rect x="1064" y="420" width="150" height="86" rx="14"/><circle cx="1176" cy="462" r="28" fill="#141b2a" stroke="#3a4d6a" stroke-width="5"/><circle cx="1176" cy="462" r="10" fill="#ff77b7" opacity=".8"/>' +
    '<path d="M994 448h70l32 34-32 34h-70z"/><rect x="1140" y="506" width="20" height="96"/>' +
    '<rect x="1010" y="596" width="180" height="16" rx="8"/>' +
    "</g>" +
    // 地板 + 光
    '<rect y="540" width="1280" height="180" fill="url(#' + id + '-floor)"/>' +
    '<path d="M0 540h1280" stroke="#26334a" stroke-width="4"/>' +
    '<ellipse cx="640" cy="470" rx="420" ry="54" fill="#59e6ff" opacity=".08"/>' +
    '<ellipse cx="640" cy="620" rx="520" ry="70" fill="#ff4fa3" opacity=".05"/>' +
    '<g opacity=".75">' +
    '<path d="M240 0l180 400h-90L160 0z" fill="#7ff3ff" opacity=".1"/>' +
    '<path d="M1040 0l-180 400h90L1120 0z" fill="#ff7fbd" opacity=".1"/>' +
    "</g>" +
    // 观众手机
    '<g opacity=".7">' +
    Array.from({ length: 18 }, (_, i) => {
      const x = 60 + i * 68;
      const y = 628 + (i % 3) * 10;
      return '<rect x="' + x + '" y="' + y + '" width="9" height="16" rx="2" fill="#9ff6ff" opacity="' + (0.4 + (i % 4) * 0.15) + '"/>';
    }).join("") +
    "</g>" +
    dust(118, 34, "#9ff6ff", 0.3, [120, 60, 1040, 460]);
  return wrap(id, "回声法院 · 第三法庭（庭审直播棚）", "C 线荒诞喜剧的直播法庭：巨型收视率屏、LIVE 灯、摄像机与手机观众。冷青与品红对撞。", defs, body);
}

/* ------------------------------------------------------------------ */
/* 3. 北堤雨夜（B 线）                                                 */
/* ------------------------------------------------------------------ */
function harborNight() {
  const id = "harbor-night";
  const defs =
    linear(id + "-sky", [[0, "#050b16"], [0.5, "#0a1a2a"], [1, "#153244"]]) +
    linear(id + "-sea", [[0, "#0b2230"], [1, "#041018"]]) +
    linear(id + "-pier", [[0, "#2a2724"], [1, "#100f0e"]]) +
    linear(id + "-lamp", [[0, "#ffe0a0", 0.55], [1, "#ffe0a0", 0]]) +
    radial(id + "-moon", [[0, "#d7e8f2", 0.4], [1, "#d7e8f2", 0]]) +
    '<pattern id="' + id + '-rain" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">' +
    '<path d="M10 0v26M42 20v26M70 6v22" stroke="#9ac4d8" stroke-opacity=".28" stroke-width="1.6"/>' +
    "</pattern>" +
    '<filter id="' + id + "-soft" + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>';
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-sky)"/>' +
    // 远处城市 / 吊机
    '<g fill="#0a141f">' +
    '<rect x="0" y="330" width="1280" height="80"/>' +
    '<rect x="70" y="286" width="34" height="126"/><rect x="120" y="300" width="22" height="112"/>' +
    '<rect x="880" y="292" width="28" height="120"/><rect x="930" y="312" width="18" height="100"/>' +
    "</g>" +
    '<g stroke="#0c1822" stroke-width="8" fill="none">' +
    '<path d="M190 344V236h150M340 236v42M250 344v-92"/><path d="M190 300l150-64"/>' +
    '<path d="M810 338V224h170M980 224v44M880 338v-96"/><path d="M810 286l170-62"/>' +
    "</g>" +
    '<g fill="#ffd68a" opacity=".55">' +
    [[84, 310], [128, 320], [894, 316], [944, 330], [200, 250], [826, 244]].map((p) =>
      '<rect x="' + p[0] + '" y="' + p[1] + '" width="8" height="10"/>'
    ).join("") +
    "</g>" +
    // 月亮
    '<circle cx="1030" cy="120" r="54" fill="#dcebf3" opacity=".78"/>' +
    '<circle cx="1030" cy="120" r="130" fill="url(#' + id + '-moon)"/>' +
    // 海
    '<rect y="372" width="1280" height="126" fill="url(#' + id + '-sea)"/>' +
    '<g stroke="#2f5c6c" stroke-width="2" opacity=".55">' +
    Array.from({ length: 11 }, (_, i) => '<path d="M' + (i * 128) + " " + (390 + (i % 4) * 22) + 'q40-6 80 0t80 0"/>').join("") +
    "</g>" +
    '<path d="M930 380q54 24 106 4" stroke="#dcebf3" stroke-width="4" opacity=".25"/>' +
    // 码头
    '<path d="M0 486h1280v234H0z" fill="url(#' + id + '-pier)"/>' +
    '<path d="M0 486h1280" stroke="#3b3732" stroke-width="8"/>' +
    '<g stroke="#171513" stroke-width="5" opacity=".8">' +
    Array.from({ length: 12 }, (_, i) => '<path d="M' + (i * 120 - 40) + ' 500v214"/>').join("") +
    "</g>" +
    '<g stroke="#4a443d" stroke-width="2" opacity=".5">' +
    Array.from({ length: 8 }, (_, i) => '<path d="M0 ' + (540 + i * 22) + 'h1280"/>').join("") +
    "</g>" +
    // 潮位尺
    '<g><rect x="1050" y="248" width="44" height="300" fill="#1e2a2d" stroke="#53696c" stroke-width="4"/>' +
    '<rect x="1060" y="260" width="24" height="278" fill="#c9d6d2" opacity=".85"/>' +
    Array.from({ length: 10 }, (_, i) => '<path d="M1060 ' + (280 + i * 25) + 'h24" stroke="#25302f" stroke-width="2" opacity=".7"/>').join("") +
    '<path d="M1082 420l-16 18h32z" fill="#d84a3a"/>' +
    '<text x="1058" y="238" font-family="Arial,sans-serif" font-size="14" fill="#9fb6b6">潮位</text></g>' +
    // 路灯
    '<g><rect x="228" y="214" width="12" height="272" fill="#1c2224"/>' +
    '<path d="M234 214q46-42 92 0" fill="none" stroke="#232b2c" stroke-width="10"/>' +
    '<circle cx="326" cy="214" r="16" fill="#ffe0a0" opacity=".95"/>' +
    '<circle cx="326" cy="214" r="46" fill="#ffe0a0" opacity=".18" filter="url(#' + id + '-soft)"/>' +
    '<path d="M326 230l-120 286h240z" fill="url(#' + id + '-lamp)" opacity=".35"/></g>' +
    // 警戒线
    '<g transform="rotate(-2 640 470)">' +
    '<path d="M0 456h1280v34H0z" fill="#d8b23a"/>' +
    '<path d="M0 456h1280v6H0zM0 484h1280v6H0z" fill="#8a6a18"/>' +
    Array.from({ length: 16 }, (_, i) => '<text x="' + (24 + i * 82) + '" y="480" font-family="Arial Black,Arial,sans-serif" font-size="15" fill="#2a2416" opacity=".8">POLICE LINE</text>').join("") +
    "</g>" +
    // 现场标记 / 手电
    '<g><path d="M540 630l-14 24h28z" fill="#e0c34a"/><text x="534" y="624" font-family="Arial,sans-serif" font-size="20" fill="#e0c34a">1</text></g>' +
    '<g><path d="M710 586l-14 24h28z" fill="#e0c34a"/><text x="704" y="580" font-family="Arial,sans-serif" font-size="20" fill="#e0c34a">2</text></g>' +
    '<g transform="rotate(-18 430 620)"><rect x="400" y="600" width="70" height="20" rx="7" fill="#3b4a4e" stroke="#0d1112" stroke-width="4"/>' +
    '<circle cx="470" cy="610" r="12" fill="#ffe9b0" opacity=".9"/><path d="M470 610l120 54-20 28-110-62z" fill="#ffe9b0" opacity=".18"/></g>' +
    // 雨
    '<rect width="1280" height="720" fill="url(#' + id + '-rain)" opacity=".8"/>' +
    rain(402, 150, "#a8cfe0", 0.38) +
    '<rect width="1280" height="720" fill="#06101a" opacity=".18"/>' +
    dust(733, 20, "#b9d6e2", 0.2, [260, 80, 760, 350]);
  return wrap(id, "鹭港 · 北堤潮位站（雨夜）", "B 线案发现场：雨夜北堤、警戒线、潮位尺、远处吊机与城市灯。冷蓝海面与暖黄路灯对撞。", defs, body);
}

/* ------------------------------------------------------------------ */
/* 4. 钟楼 / 钟表工坊（A 线）                                          */
/* ------------------------------------------------------------------ */
function clocktower() {
  const id = "clocktower";
  const defs =
    linear(id + "-wall", [[0, "#171b24"], [0.6, "#0d1017"], [1, "#08090d"]]) +
    linear(id + "-moon", [[0, "#9fc4dc"], [1, "#2c4b63"]]) +
    linear(id + "-wood", [[0, "#5c3a22"], [1, "#2a180e"]]) +
    radial(id + "-brass", [[0, "#e6c47a", 0.4], [1, "#8a6428", 0]]) +
    radial(id + "-beam", [[0, "#a8d0e6", 0.28], [1, "#a8d0e6", 0]]) +
    '<pattern id="' + id + '-brick" width="90" height="46" patternUnits="userSpaceOnUse">' +
    '<rect width="90" height="46" fill="#141822"/><path d="M0 45h90M45 0v22M0 22h90M0 22v24" stroke="#090b10" stroke-width="3"/>' +
    "</pattern>" +
    '<filter id="' + id + "-soft" + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>';
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
    '<rect width="1280" height="720" fill="url(#' + id + '-brick)" opacity=".55"/>' +
    // 拱窗
    '<g><path d="M500 60q140-94 280 0v300H500z" fill="url(#' + id + '-moon)" opacity=".55"/>' +
    '<path d="M500 60q140-94 280 0v300H500z" fill="none" stroke="#4d3524" stroke-width="10"/>' +
    '<path d="M640 14v346M500 190h280M500 280h280" stroke="#2a1d15" stroke-width="8"/>' +
    '<path d="M520 360h240" stroke="#1a110c" stroke-width="8"/></g>' +
    // 大钟
    '<g><circle cx="640" cy="270" r="218" fill="#100d0c" stroke="#6c4d2c" stroke-width="16"/>' +
    '<circle cx="640" cy="270" r="192" fill="#201711" stroke="#a47a3e" stroke-width="8"/>' +
    '<circle cx="640" cy="270" r="172" fill="#2a1d15" stroke="#513a24" stroke-width="4"/>' +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      const x = 640 + Math.sin(a) * 146;
      const y = 270 - Math.cos(a) * 146;
      const n = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i];
      return '<text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#d8b56c">' + n + "</text>";
    }).join("") +
    '<path d="M640 270l-108 19" stroke="#e7cf8a" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M640 270l-130 75" stroke="#e7cf8a" stroke-width="8" stroke-linecap="round"/>' +
    '<circle cx="640" cy="270" r="14" fill="#e7cf8a" stroke="#2a1d15" stroke-width="4"/>' +
    '<path d="M640 270l-108 19" stroke="#fff2c4" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
    "</g>" +
    // 齿轮
    '<g opacity=".9" transform="translate(1030 240)">' +
    '<circle r="110" fill="none" stroke="#8a6428" stroke-width="10"/>' +
    '<circle r="82" fill="none" stroke="#6b4c22" stroke-width="5"/>' +
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5 * Math.PI) / 180;
      return '<rect x="-12" y="-124" width="24" height="26" rx="4" fill="#8a6428" transform="rotate(' + (i * 22.5) + ')"/>';
    }).join("") +
    '<circle r="20" fill="#2a1d15" stroke="#c79a4e" stroke-width="5"/>' +
    "</g>" +
    '<g opacity=".7" transform="translate(1092 396) scale(.7)">' +
    '<circle r="86" fill="none" stroke="#6b4c22" stroke-width="8"/>' +
    Array.from({ length: 12 }, (_, i) => '<rect x="-9" y="-98" width="18" height="22" rx="3" fill="#6b4c22" transform="rotate(' + (i * 30) + ')"/>').join("") +
    "</g>" +
    // 摆锤
    '<g><path d="M280 70v330" stroke="#a47a3e" stroke-width="6"/>' +
    '<circle cx="280" cy="440" r="54" fill="#c79a4e" stroke="#3a2a18" stroke-width="8"/>' +
    '<circle cx="280" cy="440" r="34" fill="none" stroke="#f0d69a" stroke-width="3" opacity=".6"/>' +
    '<path d="M280 70v330" stroke="#ffe9b0" stroke-width="2" opacity=".4"/></g>' +
    // 木梁
    '<g fill="url(#' + id + '-wood)" stroke="#1a100a" stroke-width="6">' +
    '<rect x="0" y="28" width="1280" height="42"/><rect x="0" y="610" width="1280" height="36"/>' +
    '<rect x="60" y="0" width="34" height="220"/><rect x="1180" y="0" width="34" height="220"/>' +
    "</g>" +
    // 工作台
    '<g><rect x="60" y="540" width="480" height="34" rx="6" fill="#6b4528" stroke="#24150c" stroke-width="6"/>' +
    '<rect x="88" y="574" width="26" height="110" fill="#3a2416"/><rect x="486" y="574" width="26" height="110" fill="#3a2416"/>' +
    '<rect x="140" y="506" width="120" height="34" rx="4" fill="#c9b58e" transform="rotate(-5 200 523)"/>' +
    '<circle cx="330" cy="518" r="26" fill="none" stroke="#8a6428" stroke-width="6"/><circle cx="330" cy="518" r="8" fill="#2a1d15"/>' +
    '<path d="M400 520l60-18 10 22-62 16z" fill="#8a6b45" stroke="#2a1a10" stroke-width="4"/>' +
    '<path d="M450 512l16-42" stroke="#a47a3e" stroke-width="7" stroke-linecap="round"/>' +
    "</g>" +
    // 楼梯
    '<g fill="#2b1d15" stroke="#180f0a" stroke-width="5">' +
    Array.from({ length: 7 }, (_, i) => '<rect x="' + (1060 + i * 26) + '" y="' + (500 + i * 26) + '" width="180" height="26"/>').join("") +
    "</g>" +
    // 月光 / 尘埃
    '<path d="M560 60l-140 520h150l70-520z" fill="url(#' + id + '-beam)" opacity=".7"/>' +
    '<rect width="1280" height="720" fill="url(#' + id + '-brass)"/>' +
    dust(911, 54, "#ffe7b0", 0.42, [100, 60, 1080, 520]) +
    '<rect width="1280" height="720" fill="#05070b" opacity=".22"/>';
  return wrap(id, "海雾镇旧法院 · 钟楼机械层", "A 线核心场景：巨钟指向 20:40、裸露齿轮、摆锤、月光拱窗与钟表工坊工作台。黄铜与冷月光。", defs, body);
}

/* ------------------------------------------------------------------ */
/* 5. 档案馆（A/B 线）                                                 */
/* ------------------------------------------------------------------ */
function archive() {
  const id = "archive";
  const defs =
    linear(id + "-wall", [[0, "#22251f"], [1, "#0d0f0c"]]) +
    linear(id + "-floor", [[0, "#2b2a22"], [1, "#12110d"]]) +
    linear(id + "-shelf", [[0, "#3b3529"], [1, "#191610"]]) +
    radial(id + "-green", [[0, "#7dffb0", 0.32], [1, "#7dffb0", 0]]) +
    radial(id + "-beam", [[0, "#d8d2a8", 0.28], [1, "#d8d2a8", 0]]) +
    '<pattern id="' + id + '-files" width="30" height="22" patternUnits="userSpaceOnUse">' +
    '<rect width="30" height="22" fill="none"/><path d="M2 21V5h26v16" fill="#5b5240" stroke="#232018" stroke-width="1.5"/>' +
    "</pattern>" +
    '<filter id="' + id + "-soft" + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>';
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
    // 高窗光束
    '<g><rect x="900" y="20" width="300" height="160" fill="#d8d2a8" opacity=".16"/>' +
    '<path d="M900 20h300v160H900z" fill="none" stroke="#4a4433" stroke-width="6"/>' +
    '<path d="M1050 20v160M900 100h300" stroke="#3a3528" stroke-width="6"/>' +
    '<path d="M960 20l-360 700h520L1120 20z" fill="url(#' + id + '-beam)" opacity=".55"/></g>' +
    // 密集架：左
    '<g>' +
    [0, 1, 2].map((row) =>
      '<g transform="translate(' + (row * 10) + ' ' + (row * 6) + ')">' +
      '<rect x="' + (20 + row * 250) + '" y="70" width="230" height="500" fill="url(#' + id + '-shelf)" stroke="#14120e" stroke-width="6"/>' +
      Array.from({ length: 5 }, (_, i) => '<rect x="' + (32 + row * 250) + '" y="' + (86 + i * 96) + '" width="206" height="82" fill="#241f17" stroke="#100e0a" stroke-width="3"/>').join("") +
      Array.from({ length: 5 }, (_, i) =>
        '<rect x="' + (40 + row * 250) + '" y="' + (92 + i * 96) + '" width="190" height="68" fill="url(#' + id + '-files)" opacity=".8"/>'
      ).join("") +
      '<rect x="' + (20 + row * 250) + '" y="70" width="230" height="12" fill="#6b5f45"/>' +
      "</g>"
    ).join("") +
    "</g>" +
    // 密集架：右
    '<g>' +
    [0, 1].map((row) =>
      '<g>' +
      '<rect x="' + (760 + row * 250) + '" y="70" width="230" height="500" fill="url(#' + id + '-shelf)" stroke="#14120e" stroke-width="6"/>' +
      Array.from({ length: 5 }, (_, i) => '<rect x="' + (772 + row * 250) + '" y="' + (86 + i * 96) + '" width="206" height="82" fill="#241f17" stroke="#100e0a" stroke-width="3"/>').join("") +
      Array.from({ length: 5 }, (_, i) =>
        '<rect x="' + (780 + row * 250) + '" y="' + (92 + i * 96) + '" width="190" height="68" fill="url(#' + id + '-files)" opacity=".8"/>'
      ).join("") +
      '<rect x="' + (760 + row * 250) + '" y="70" width="230" height="12" fill="#6b5f45"/>' +
      "</g>"
    ).join("") +
    "</g>" +
    // 梯子
    '<g stroke="#6b5f45" stroke-width="10" stroke-linecap="round">' +
    '<path d="M700 680L760 120M790 680L850 120"/>' +
    Array.from({ length: 6 }, (_, i) => '<path d="M' + (716 + i * 10) + " " + (610 - i * 80) + "h" + (52 + i * 2) + '"/>').join("") +
    "</g>" +
    // 地板
    '<rect y="570" width="1280" height="150" fill="url(#' + id + '-floor)"/>' +
    '<path d="M0 570h1280" stroke="#0b0a07" stroke-width="8"/>' +
    woodLines(596, 710, 24, "#0e0c08", 0.5) +
    // 复印机绿光
    '<g><rect x="930" y="500" width="230" height="150" rx="10" fill="#1b1e18" stroke="#090a08" stroke-width="6"/>' +
    '<rect x="950" y="470" width="190" height="46" rx="6" fill="#2a2c22" stroke="#0b0c09" stroke-width="5"/>' +
    '<rect x="960" y="520" width="170" height="16" rx="4" fill="#52ff9a" opacity=".75"/>' +
    '<rect x="990" y="556" width="110" height="34" rx="4" fill="#12140f"/>' +
    '<circle cx="1130" cy="520" r="9" fill="#ff6b5a" opacity=".9"/>' +
    '<ellipse cx="1040" cy="540" rx="150" ry="60" fill="url(#' + id + '-green)" opacity=".55"/></g>' +
    // 前景桌与卷宗
    '<g><path d="M210 610h520v28H210z" fill="#4a3a24" stroke="#18120b" stroke-width="6"/>' +
    '<path d="M250 638v70M690 638v70" stroke="#241a10" stroke-width="18"/>' +
    '<g transform="rotate(-3 400 596)"><rect x="300" y="560" width="280" height="48" rx="4" fill="#d8c9a4" stroke="#6b5a3a" stroke-width="4"/>' +
    '<path d="M320 578h180M320 590h140" stroke="#8a7854" stroke-width="4"/>' +
    '<circle cx="548" cy="584" r="18" fill="none" stroke="#a33a32" stroke-width="4" opacity=".8"/></g>' +
    '<g transform="rotate(4 470 548)"><rect x="470" y="520" width="160" height="34" rx="3" fill="#c9b98e" stroke="#6b5a3a" stroke-width="3"/></g>' +
    '<rect x="760" y="586" width="34" height="48" rx="5" fill="#2a2418" stroke="#0f0d09" stroke-width="4"/>' +
    "</g>" +
    dust(555, 60, "#e8dfb8", 0.34, [160, 60, 960, 480]) +
    '<rect width="1280" height="720" fill="#050704" opacity=".18"/>';
  return wrap(id, "市档案馆 · 旧卷宗库", "A/B 线共用调查场景：密集架、灰尘、绿光复印机、梯子与摊开的卷宗。适合旧案比对与证据发现。", defs, body);
}

/* ------------------------------------------------------------------ */
/* 6. 剧院后台（C 线）                                                 */
/* ------------------------------------------------------------------ */
function theaterBackstage() {
  const id = "theater-backstage";
  const defs =
    linear(id + "-wall", [[0, "#2a1820"], [0.55, "#1a1017"], [1, "#0e080c"]]) +
    linear(id + "-floor", [[0, "#3a2317"], [1, "#170d09"]]) +
    linear(id + "-curtain", [[0, "#8e2434"], [0.5, "#5b1420"], [1, "#2a0910"]]) +
    linear(id + "-mirror", [[0, "#cfe6e0"], [0.5, "#7fa9a8"], [1, "#3f5d63"]]) +
    radial(id + "-bulb", [[0, "#ffe3a0", 0.55], [1, "#ffe3a0", 0]]) +
    radial(id + "-pink", [[0, "#ff67b0", 0.22], [1, "#ff67b0", 0]]) +
    '<filter id="' + id + "-soft" + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>' +
    '<pattern id="' + id + '-wood" width="120" height="30" patternUnits="userSpaceOnUse">' +
    '<rect width="120" height="30" fill="none"/><path d="M0 29h120" stroke="#160d08" stroke-width="3"/><path d="M30 0v30M90 0v30" stroke="#1d120b" stroke-width="2"/>' +
    "</pattern>";
  const body =
    '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
    // 地板
    '<rect y="540" width="1280" height="180" fill="url(#' + id + '-floor)"/>' +
    '<rect y="540" width="1280" height="180" fill="url(#' + id + '-wood)" opacity=".7"/>' +
    '<path d="M0 540h1280" stroke="#120a07" stroke-width="8"/>' +
    // 红幕
    '<g><path d="M880 0h400v720H880z" fill="url(#' + id + '-curtain)"/>' +
    Array.from({ length: 7 }, (_, i) => '<path d="M' + (900 + i * 54) + ' 0v720" stroke="#3a0b14" stroke-width="16" opacity=".55"/>').join("") +
    '<path d="M880 0q90 300 0 720" fill="none" stroke="#c8a24c" stroke-width="5" opacity=".35"/></g>' +
    // 化妆镜
    '<g><rect x="60" y="80" width="420" height="330" rx="18" fill="#3b2519" stroke="#140c08" stroke-width="10"/>' +
    '<rect x="84" y="104" width="372" height="282" rx="10" fill="url(#' + id + '-mirror)"/>' +
    '<path d="M84 104l372 282M456 104L84 386" stroke="#ffffff" stroke-width="4" opacity=".12"/>' +
    // 灯泡
    Array.from({ length: 9 }, (_, i) => '<circle cx="' + (90 + i * 44) + '" cy="92" r="9" fill="#ffe3a0"/>').join("") +
    Array.from({ length: 7 }, (_, i) => '<circle cx="' + (90 + i * 56) + '" cy="398" r="9" fill="#ffe3a0"/>').join("") +
    '<circle cx="270" cy="240" r="120" fill="url(#' + id + '-bulb)" opacity=".5"/>' +
    '<rect x="120" y="360" width="300" height="18" rx="4" fill="#6b4425" opacity=".8"/>' +
    "</g>" +
    // 双面镜提示：镜中窥视
    '<g opacity=".45"><rect x="300" y="170" width="120" height="130" rx="6" fill="#1a2528" stroke="#0a0f10" stroke-width="4"/>' +
    '<circle cx="340" cy="218" r="16" fill="#c9d6d0"/><circle cx="382" cy="218" r="16" fill="#c9d6d0"/>' +
    '<path d="M330 260q30 18 60 0" stroke="#c9d6d0" stroke-width="5" fill="none"/></g>' +
    // 服装架
    '<g><path d="M600 190v390M820 190v390M600 210h220" stroke="#8a7a5a" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M640 220q-18 90 8 160M700 220q-6 110 18 170M760 220q12 92-8 160" stroke="#6b5a3a" stroke-width="5" fill="none"/>' +
    '<g fill="#3b4a5a" stroke="#10151a" stroke-width="4"><path d="M620 220h44l-8 120h-28z"/></g>' +
    '<g fill="#7a3b4b" stroke="#1a0d12" stroke-width="4"><path d="M680 220h52l-10 148h-32z"/></g>' +
    '<g fill="#c9b98e" stroke="#3a2c1a" stroke-width="4"><path d="M744 220h40l-8 112h-24z"/></g>' +
    "</g>" +
    // 道具桌
    '<g><path d="M80 560h500v26H80z" fill="#6b4528" stroke="#1a0e08" stroke-width="6"/>' +
    '<path d="M116 586v90M544 586v90" stroke="#2a1a10" stroke-width="16"/>' +
    '<g transform="rotate(-10 180 540)"><rect x="136" y="520" width="90" height="42" rx="8" fill="#8a5a2f" stroke="#1a0e08" stroke-width="4"/>' +
    '<rect x="166" y="510" width="30" height="20" rx="6" fill="#b8793d" stroke="#1a0e08" stroke-width="3"/></g>' +
    '<circle cx="300" cy="534" r="30" fill="#d8c9a4" stroke="#3a2c1a" stroke-width="4"/>' +
    '<path d="M284 530q16 14 32 0M292 542q8 6 16 0" stroke="#3a2c1a" stroke-width="3" fill="none"/>' +
    '<rect x="390" y="512" width="80" height="34" rx="5" fill="#d8c9a4" stroke="#3a2c1a" stroke-width="4" transform="rotate(6 430 529)"/>' +
    '<path d="M400 524h58M400 534h42" stroke="#8a7854" stroke-width="3"/>' +
    "</g>" +
    // 鸽笼
    '<g><rect x="980" y="430" width="180" height="150" rx="8" fill="#2a2220" stroke="#0f0a09" stroke-width="6"/>' +
    Array.from({ length: 8 }, (_, i) => '<path d="M' + (990 + i * 22) + ' 432v146" stroke="#5b4a3a" stroke-width="3"/>').join("") +
    Array.from({ length: 4 }, (_, i) => '<path d="M982 ' + (456 + i * 34) + 'h176" stroke="#5b4a3a" stroke-width="3"/>').join("") +
    '<g fill="#c9d1d6"><ellipse cx="1040" cy="520" rx="26" ry="18"/><circle cx="1068" cy="506" r="11"/>' +
    '<path d="M1078 506l10 4-10 4z" fill="#e0a34a"/></g>' +
    '<circle cx="1071" cy="503" r="2.5" fill="#111"/></g>' +
    // 顶灯 / 电缆 / 光
    '<g><path d="M0 40h1280" stroke="#1a1014" stroke-width="6"/>' +
    Array.from({ length: 5 }, (_, i) => '<g><path d="M' + (160 + i * 240) + ' 40v90" stroke="#241820" stroke-width="4"/>' +
      '<path d="M' + (120 + i * 240) + ' 130h80l-14 26h-52z" fill="#2a1a20" stroke="#0f0a0c" stroke-width="4"/>' +
      '<circle cx="' + (160 + i * 240) + '" cy="164" r="12" fill="#ffe3a0"/>' +
      '<path d="M' + (160 + i * 240) + ' 176l-80 380h160z" fill="url(#' + id + '-bulb)" opacity=".18"/></g>').join("") +
    "</g>" +
    '<path d="M0 700q240-50 500 0t780-10" fill="none" stroke="#0d0807" stroke-width="8" opacity=".6"/>' +
    '<ellipse cx="300" cy="560" rx="280" ry="120" fill="url(#' + id + '-pink)" opacity=".5"/>' +
    dust(136, 36, "#ffd9a0", 0.32, [80, 60, 1040, 500]) +
    '<rect width="1280" height="720" fill="#08050a" opacity=".14"/>';
  return wrap(id, "回声大剧院 · 后台化妆间", "C 线调查场景：灯泡化妆镜、双面镜、红幕、服装架、道具桌与鸽笼。暖黄灯泡与品红舞台光。", defs, body);
}

export { courtClassic, courtLive, harborNight, clocktower, archive, theaterBackstage };

export const BACKGROUNDS = [
  {
    id: "court-classic",
    name: "刑事法庭（庄严）",
    line: "A/B",
    tags: ["法庭", "共用", "雨窗", "天平"],
    scenes: ["A 线旧法院审判庭", "B 线市中院刑一庭", "S09 市中院刑一庭"],
    file: "backgrounds/court-classic.svg",
    render: courtClassic
  },
  {
    id: "court-live",
    name: "直播法庭（综艺）",
    line: "C",
    tags: ["法庭", "直播", "收视率", "霓虹"],
    scenes: ["C 线回声法院·第三法庭", "C 线第四章 AI 法庭", "C bg_c3_court / bg_c4_ai_court"],
    file: "backgrounds/court-live.svg",
    render: courtLive
  },
  {
    id: "harbor-night",
    name: "北堤潮位站（雨夜）",
    line: "B",
    tags: ["调查", "雨夜", "海港", "警戒线"],
    scenes: ["S01 北堤（雨夜）", "S15 北堤（退潮）可调色复用"],
    file: "backgrounds/harbor-night.svg",
    render: harborNight
  },
  {
    id: "clocktower",
    name: "钟楼机械层",
    line: "A",
    tags: ["调查", "钟楼", "齿轮", "月光"],
    scenes: ["A 线回声钟楼", "A 线钟表工坊", "A 线旧翼火灾回忆"],
    file: "backgrounds/clocktower.svg",
    render: clocktower
  },
  {
    id: "archive",
    name: "档案馆旧卷宗库",
    line: "A/B",
    tags: ["调查", "档案", "灰尘", "复印机"],
    scenes: ["S10 市档案馆", "S08 潮声工作室资料墙可复用", "A 线旧档案室"],
    file: "backgrounds/archive.svg",
    render: archive
  },
  {
    id: "theater-backstage",
    name: "剧院后台化妆间",
    line: "C",
    tags: ["调查", "剧院", "化妆镜", "鸽笼"],
    scenes: ["C 线回声大剧院·化妆间", "C 线道具间", "C bg_c1_dressing / bg_c1_prop"],
    file: "backgrounds/theater-backstage.svg",
    render: theaterBackstage
  }
];

export function renderAllBackgrounds() {
  return BACKGROUNDS.map((b) => ({ path: b.file, content: refineBackground(b.render(), b.id) }));
}

export function backgroundManifest() {
  return BACKGROUNDS.map(({ render, ...rest }) => rest);
}
