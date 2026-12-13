/* gavel-echo · SVG 素材生成器
 * 所有立绘 / 背景 / 证物图均由代码绘制，禁止外部版权素材。
 * 对外接口：Gavel.art.background(id, seed) / portrait(char, emotion) / evidence(ev)
 */
(function (global) {
  "use strict";
  const A = {};

  const HAIR = {
    spiky: "#252a38",
    long: "#3a2230",
    bob: "#2f2a29",
    short: "#3a3129",
    bald: "#c9c2b8",
    bun: "#33251f"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ------------------------------------------------------------------ */
  /* 背景                                                                */
  /* ------------------------------------------------------------------ */
  function defs(id) {
    return (
      '<defs>' +
      '<linearGradient id="' + id + '-wall" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2a211d"/><stop offset="1" stop-color="#171210"/></linearGradient>' +
      '<linearGradient id="' + id + '-wood" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#7a4c2c"/><stop offset="1" stop-color="#4a2a18"/></linearGradient>' +
      '<linearGradient id="' + id + '-light" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffdf9e" stop-opacity=".85"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + '-glow" cx="50%" cy="45%" r="55%">' +
      '<stop offset="0" stop-color="#ffdc9c" stop-opacity=".35"/><stop offset="1" stop-color="#ffdc9c" stop-opacity="0"/></radialGradient>' +
      '<pattern id="' + id + '-brick" width="64" height="36" patternUnits="userSpaceOnUse">' +
      '<rect width="64" height="36" fill="#221a18"/><path d="M0 35h64M32 0v18M0 18h64M0 18v18" stroke="#120d0c" stroke-width="3"/></pattern>' +
      "</defs>"
    );
  }

  function scales(cx, cy, s, color) {
    return (
      '<g transform="translate(' + cx + " " + cy + ") scale(" + s + ')" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round">' +
      '<path d="M0-40v80M-38 40h76"/><path d="M-52 0h104"/><path d="M-52 0l-14 28a20 20 0 0040 0z"/>' +
      '<path d="M52 0l-14 28a20 20 0 0040 0z"/><circle cx="0" cy="-46" r="7" fill="' + color + '"/></g>'
    );
  }

  A.background = function (kind, seed) {
    seed = seed || 7;
    const id = "bg" + seed + (kind || "room");
    let body = "";
    if (kind === "courtroom") {
      body =
        '<rect width="1280" height="720" fill="url(#' + id + '-wall)"/>' +
        '<rect width="1280" height="470" fill="#211814"/>' +
        '<g opacity=".9">' +
        [0, 1, 2, 3].map(function (i) {
          const x = 60 + i * 310;
          return '<g><rect x="' + x + '" y="80" width="190" height="300" fill="#14100f" stroke="#3a2b21" stroke-width="6"/>' +
            '<rect x="' + (x + 14) + '" y="94" width="162" height="272" fill="url(#' + id + '-light)" opacity=".4"/>' +
            '<path d="M' + (x + 95) + ' 94v272M' + (x + 14) + ' 230h162" stroke="#3a2b21" stroke-width="5"/></g>';
        }).join("") +
        "</g>" +
        '<rect y="360" width="1280" height="160" fill="url(#' + id + '-wood)"/>' +
        '<path d="M0 380h1280M0 420h1280M0 460h1280" stroke="#2c1810" stroke-width="4" opacity=".8"/>' +
        '<rect y="505" width="1280" height="215" fill="#3a2418"/>' +
        '<path d="M0 505h1280" stroke="#d8b45a" stroke-width="4" opacity=".35"/>' +
        '<g opacity=".45">' +
        Array.from({ length: 12 }, function (_, i) {
          return '<circle cx="' + (90 + i * 100) + '" cy="620" r="16" fill="#0e0a09"/>' +
            '<rect x="' + (66 + i * 100) + '" y="628" width="48" height="70" rx="16" fill="#0e0a09"/>';
        }).join("") +
        "</g>" +
        '<g>' +
        '<rect x="360" y="300" width="560" height="120" rx="10" fill="#4d2d1a" stroke="#27160e" stroke-width="6"/>' +
        '<rect x="390" y="270" width="500" height="55" rx="8" fill="#5c3620" stroke="#2c190f" stroke-width="5"/>' +
        scales(640, 385, 1.15, "#d8b45a") +
        "</g>" +
        '<rect width="1280" height="720" fill="url(#' + id + '-glow)"/>' +
        '<g opacity=".35">' +
        '<path d="M220 0l120 470h-60L200 0z" fill="#ffdf9e" opacity=".18"/>' +
        '<path d="M1060 0l-120 470h60L1080 0z" fill="#ffdf9e" opacity=".14"/>' +
        "</g>";
    } else if (kind === "workshop") {
      body =
        '<rect width="1280" height="720" fill="url(#' + id + '-brick)"/>' +
        '<rect width="1280" height="720" fill="#1a1412" opacity=".35"/>' +
        '<rect x="0" y="470" width="1280" height="250" fill="#2b1d16"/>' +
        '<path d="M0 470h1280" stroke="#523726" stroke-width="6"/>' +
        '<g>' +
        '<circle cx="960" cy="210" r="150" fill="#17120f" stroke="#7d6544" stroke-width="12"/>' +
        '<circle cx="960" cy="210" r="132" fill="#241b15" stroke="#4d3b27" stroke-width="4"/>' +
        Array.from({ length: 12 }, function (_, i) {
          const a = (i * 30 * Math.PI) / 180;
          const x1 = 960 + Math.sin(a) * 108, y1 = 210 - Math.cos(a) * 108;
          const x2 = 960 + Math.sin(a) * 88, y2 = 210 - Math.cos(a) * 88;
          return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#c8a24c" stroke-width="5"/>';
        }).join("") +
        '<line x1="960" y1="210" x2="960" y2="128" stroke="#e7cf8a" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="960" y1="210" x2="1024" y2="238" stroke="#e7cf8a" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="960" cy="210" r="8" fill="#e7cf8a"/>' +
        "</g>" +
        '<g stroke="#6b4a2f" stroke-width="2" opacity=".6">' +
        Array.from({ length: 9 }, function (_, i) {
          const y = 500 + i * 24;
          return '<path d="M0 ' + y + 'h1280"/>';
        }).join("") +
        "</g>" +
        '<g>' +
        '<rect x="90" y="300" width="360" height="26" rx="6" fill="#5b3b24"/>' +
        [0, 1, 2].map(function (i) {
          return '<circle cx="' + (150 + i * 110) + '" cy="278" r="26" fill="#4a3a2a" stroke="#8a6b45" stroke-width="4"/>' +
            '<circle cx="' + (150 + i * 110) + '" cy="278" r="9" fill="#c8a24c"/>';
        }).join("") +
        "</g>" +
        '<g>' +
        '<rect x="120" y="430" width="440" height="30" rx="6" fill="#6b472c" stroke="#3a2416" stroke-width="4"/>' +
        '<rect x="145" y="460" width="30" height="120" fill="#4a2e1c"/><rect x="505" y="460" width="30" height="120" fill="#4a2e1c"/>' +
        '<rect x="250" y="405" width="90" height="25" rx="4" fill="#8a6b45" transform="rotate(-8 295 417)"/>' +
        '<circle cx="420" cy="416" r="16" fill="#7d6544"/>' +
        "</g>" +
        '<g>' +
        '<rect x="760" y="120" width="14" height="240" fill="#2b1d16"/>' +
        '<path d="M730 120h74l-16 46h-42z" fill="#3a2a1d" stroke="#1a120e" stroke-width="3"/>' +
        '<circle cx="767" cy="178" r="10" fill="#ffd68a" opacity=".9"/>' +
        '<path d="M767 188v180" stroke="#ffd68a" stroke-opacity=".22" stroke-width="120"/>' +
        "</g>" +
        '<g opacity=".75">' +
        '<rect x="1120" y="330" width="140" height="170" fill="#0d1017" stroke="#2c211a" stroke-width="8"/>' +
        '<path d="M1190 330v170M1120 415h140" stroke="#2c211a" stroke-width="6"/>' +
        '<path d="M1120 330l140 170M1260 330l-140 170" stroke="#3d2c20" stroke-width="4"/>' +
        "</g>" +
        '<rect width="1280" height="720" fill="url(#' + id + '-glow)"/>';
    } else if (kind === "tower") {
      body =
        '<defs><linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#0a1026"/><stop offset=".6" stop-color="#1b2440"/><stop offset="1" stop-color="#3a2f35"/></linearGradient></defs>' +
        '<rect width="1280" height="720" fill="url(#' + id + '-sky)"/>' +
        '<circle cx="1040" cy="140" r="58" fill="#f4e5bd" opacity=".9"/>' +
        '<circle cx="1040" cy="140" r="120" fill="#f4e5bd" opacity=".08"/>' +
        Array.from({ length: 40 }, function (_, i) {
          const x = (i * 197 + seed * 31) % 1280, y = (i * 83 + seed * 17) % 300;
          return '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 === 0 ? 2 : 1.2) + '" fill="#cfe0ff" opacity="' + (0.3 + (i % 4) * 0.15) + '"/>';
        }).join("") +
        '<g fill="#0c101c" opacity=".95">' +
        '<rect x="0" y="500" width="260" height="220"/><rect x="300" y="545" width="200" height="175"/>' +
        '<rect x="820" y="520" width="230" height="200"/><rect x="1080" y="480" width="200" height="240"/>' +
        "</g>" +
        '<g fill="#ffd68a" opacity=".55">' +
        [[40, 540], [90, 540], [150, 600], [330, 590], [870, 560], [930, 620], [1130, 520], [1190, 580]].map(function (p) {
          return '<rect x="' + p[0] + '" y="' + p[1] + '" width="18" height="26"/>';
        }).join("") +
        "</g>" +
        '<g>' +
        '<rect x="470" y="120" width="340" height="440" fill="#2a2024" stroke="#171013" stroke-width="8"/>' +
        '<rect x="490" y="140" width="300" height="400" fill="#33262a"/>' +
        '<circle cx="640" cy="300" r="140" fill="#1a1418" stroke="#8f7448" stroke-width="12"/>' +
        '<circle cx="640" cy="300" r="118" fill="#241b1f" stroke="#4d3b27" stroke-width="4"/>' +
        Array.from({ length: 12 }, function (_, i) {
          const a = (i * 30 * Math.PI) / 180;
          const x1 = 640 + Math.sin(a) * 96, y1 = 300 - Math.cos(a) * 96;
          const x2 = 640 + Math.sin(a) * 78, y2 = 300 - Math.cos(a) * 78;
          return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#c8a24c" stroke-width="5"/>';
        }).join("") +
        '<line x1="640" y1="300" x2="640" y2="222" stroke="#f0dba0" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="640" y1="300" x2="704" y2="330" stroke="#f0dba0" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="640" cy="300" r="8" fill="#f0dba0"/>' +
        '<path d="M470 450h340l-40 60H510z" fill="#3d2c30"/>' +
        "</g>" +
        '<g stroke="#66504a" stroke-width="5" opacity=".7">' +
        '<path d="M520 490v230M760 490v230M520 540h240M520 610h240M520 680h240"/>' +
        "</g>";
    } else {
      body = '<rect width="1280" height="720" fill="#17131a"/>' + '<circle cx="640" cy="330" r="220" fill="url(#' + id + '-glow)"/>';
    }
    return '<svg class="bg-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' + defs(id) + body + "</svg>";
  };

  /* ------------------------------------------------------------------ */
  /* 立绘                                                                */
  /* ------------------------------------------------------------------ */
  function eye(cx, cy, r, mood, cls) {
    if (mood === "shock") {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (r + 4) + '" ry="' + (r + 7) + '" fill="#fff"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3) + '" fill="#2a1e1a"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="2" fill="#fff"/>';
    }
    const lidY = mood === "smug" || mood === "angry" ? cy - r * 0.5 : cy;
    const irisY = mood === "sad" ? cy + 2 : cy;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r + 1) + '" fill="#fff"/>' +
      '<circle cx="' + cx + '" cy="' + irisY + '" r="' + (r - 3) + '" fill="' + cls + '"/>' +
      '<circle cx="' + cx + '" cy="' + irisY + '" r="' + Math.max(2, r - 8) + '" fill="#171013"/>' +
      '<circle cx="' + (cx + 3) + '" cy="' + (irisY - 3) + '" r="2" fill="#fff"/>' +
      '<path d="M' + (cx - r - 1) + " " + lidY + "h" + (r * 2 + 2) + '" stroke="#3a2a24" stroke-width="3" stroke-linecap="round"/>';
  }

  function mouth(mood, cx, cy) {
    const p = {
      normal: "M" + (cx - 14) + " " + cy + "q14 8 28 0",
      smile: "M" + (cx - 18) + " " + (cy - 2) + "q18 18 36 0",
      angry: "M" + (cx - 18) + " " + (cy + 4) + "q18 -12 36 0",
      sad: "M" + (cx - 16) + " " + (cy + 4) + "q16 -10 32 0",
      shock: "M" + (cx - 12) + " " + cy + "q12 20 24 0q-12 -6 -24 0",
      smug: "M" + (cx - 18) + " " + cy + "q18 10 36 -4",
      sweat: "M" + (cx - 14) + " " + (cy + 2) + "q14 6 28 0",
      think: "M" + (cx - 14) + " " + cy + "h28"
    };
    return p[mood] || p.normal;
  }

  A.portrait = function (char, emotion) {
    const a = (char && char.art) || {};
    const c = {
      skin: a.skin || "#eac3a2",
      skinShade: "#c99a78",
      hair: HAIR[a.hair] || "#2c2523",
      outfit: a.outfit || "#39404a",
      accent: a.accent || "#c8a24c",
      hairStyle: a.hair || "short",
      accessory: a.accessory || "none"
    };
    const mood = emotion || "normal";
    const id = "p" + (char && char.id ? char.id : "x") + mood;
    const eyeColor = { normal: "#5b4636", angry: "#7a2d25", shock: "#3a2b22", sad: "#4a3a30", smug: "#5b4636", sweat: "#5b4636", smile: "#5b4636", think: "#5b4636" }[mood] || "#5b4636";

    let hairBack = "";
    if (c.hairStyle === "long") {
      hairBack = '<path d="M188 210q-46 190-30 390h96q-24-190 10-390z" fill="' + c.hair + '"/>' +
        '<path d="M332 210q46 190 30 390h-96q24-190-10-390z" fill="' + c.hair + '"/>';
    }
    if (c.hairStyle === "bob") {
      hairBack = '<path d="M176 250q-24 128 14 176h60q-30-92-12-176z" fill="' + c.hair + '"/>' +
        '<path d="M344 250q24 128-14 176h-60q30-92 12-176z" fill="' + c.hair + '"/>';
    }
    let hairFront = "";
    if (c.hairStyle === "spiky") {
      hairFront = '<path d="M196 202l-26-62 52 26 6-58 42 40 24-54 30 48 44-42 10 60 50-22-22 68q-28-24-104-20-84 4-106 16z" fill="' + c.hair + '"/>' +
        '<path d="M198 214q44-48 104-46 64 2 100 44l-18 30q-38-28-88-26-50 2-84 30z" fill="' + c.hair + '"/>';
    } else if (c.hairStyle === "long") {
      hairFront = '<path d="M188 232q6-94 72-112 82-24 144 22 44 34 32 106-34-26-70-30 6-34-18-46-12 32-52 36-54 6-108 24z" fill="' + c.hair + '"/>' +
        '<path d="M206 190q30-40 90-46 62-6 108 28" fill="none" stroke="#5a3542" stroke-width="6" opacity=".6"/>';
    } else if (c.hairStyle === "bob") {
      hairFront = '<path d="M186 258q-8-106 70-132 90-30 160 30 46 40 24 108-26-26-66-30 4-28-22-36-22 28-70 32-56 4-96 28z" fill="' + c.hair + '"/>';
    } else if (c.hairStyle === "bun") {
      hairFront = '<circle cx="336" cy="120" r="34" fill="' + c.hair + '"/>' +
        '<path d="M192 246q0-102 82-122 82-18 138 34 34 32 20 92-30-28-70-30 2-32-26-40-20 30-64 34-50 4-80 32z" fill="' + c.hair + '"/>';
    } else if (c.hairStyle === "bald") {
      hairFront = '<path d="M180 316q-8 26 6 44l14-26zM360 316q8 26-6 44l-14-26z" fill="' + c.hair + '" opacity=".85"/>';
    } else {
      hairFront = '<path d="M190 242q-14-96 66-124 82-30 150 26 42 34 30 100-36-26-74-28 2-24-24-30-22 24-60 28-52 6-88 28z" fill="' + c.hair + '"/>';
    }

    let accessory = "";
    if (c.accessory === "glasses") {
      accessory = '<g fill="none" stroke="#d8d2c4" stroke-width="5"><circle cx="268" cy="306" r="30"/><circle cx="352" cy="306" r="30"/><path d="M298 306h24M238 300l-18-8M382 300l18-8"/></g>';
    } else if (c.accessory === "cap") {
      accessory = '<path d="M196 214q10-72 92-80 88-8 112 66l-6 14-192 4z" fill="' + c.outfit + '" stroke="#1d2228" stroke-width="4"/>' +
        '<path d="M196 214h206l18 14H214z" fill="#262c34" stroke="#171b20" stroke-width="3"/>' +
        '<circle cx="292" cy="170" r="14" fill="' + c.accent + '"/>';
    } else if (c.accessory === "beard") {
      accessory = '<path d="M220 392q30 70 72 70 42 0 72-70-32 18-72 18-40 0-72-18z" fill="#d8d2c4"/>';
    } else if (c.accessory === "earring") {
      accessory = '<circle cx="184" cy="330" r="6" fill="' + c.accent + '"/><path d="M184 336v12" stroke="' + c.accent + '" stroke-width="3"/>';
    } else if (c.accessory === "ribbon") {
      accessory = '<path d="M214 200l-28-20v40zM214 200l28-20v40z" fill="' + c.accent + '"/><circle cx="214" cy="200" r="7" fill="' + c.accent + '"/>';
    }

    const browY = mood === "angry" ? 266 : mood === "sad" ? 276 : 270;
    const browTilt = mood === "angry" ? 10 : mood === "sad" ? -8 : 0;

    return (
      '<svg viewBox="0 0 540 720" xmlns="http://www.w3.org/2000/svg" class="sprite-svg" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '-coat" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + c.outfit + '"/><stop offset="1" stop-color="#14161c"/></linearGradient>' +
      '<radialGradient id="' + id + '-face" cx="48%" cy="40%" r="60%">' +
      '<stop offset="0" stop-color="' + c.skin + '"/><stop offset="1" stop-color="' + c.skinShade + '"/></radialGradient></defs>' +
      hairBack +
      // 身体
      '<path d="M96 720q4-190 86-238 34-20 88-20t88 20q82 48 86 238z" fill="url(#' + id + '-coat)"/>' +
      '<path d="M270 470v250" stroke="#0c0d10" stroke-width="4" opacity=".4"/>' +
      '<path d="M214 486l56 44 56-44 24 18-80 62-80-62z" fill="#e9e4d6" opacity=".92"/>' +
      '<path d="M258 526l12-24 12 24-12 76z" fill="' + c.accent + '"/>' +
      '<path d="M182 526q-20 66-12 128M358 526q20 66 12 128" fill="none" stroke="#0c0d10" stroke-width="4" opacity=".35"/>' +
      // 脖子
      '<path d="M232 420h76v78q-38 26-76 0z" fill="' + c.skinShade + '"/>' +
      '<path d="M232 420h76v30q-38 22-76 0z" fill="#a97b60" opacity=".5"/>' +
      // 头
      '<ellipse cx="270" cy="318" rx="96" ry="112" fill="url(#' + id + '-face)"/>' +
      '<ellipse cx="174" cy="328" rx="16" ry="24" fill="' + c.skinShade + '"/>' +
      '<ellipse cx="366" cy="328" rx="16" ry="24" fill="' + c.skinShade + '"/>' +
      hairFront +
      // 眉
      '<path d="M224 ' + browY + 'l44 ' + browTilt + 'M360 ' + browY + 'l-44 ' + browTilt + '" stroke="#3a2a24" stroke-width="7" stroke-linecap="round"/>' +
      // 眼
      eye(250, 312, 18, mood, eyeColor) +
      eye(334, 312, 18, mood, eyeColor) +
      // 鼻
      '<path d="M292 336l-8 26h16" fill="none" stroke="#b98a6c" stroke-width="4" stroke-linecap="round"/>' +
      // 嘴
      '<path d="' + mouth(mood, 292, 382) + '" fill="none" stroke="#8d5542" stroke-width="5" stroke-linecap="round"/>' +
      (mood === "smile" ? '<ellipse cx="232" cy="356" rx="17" ry="8" fill="#e08a7a" opacity=".35"/><ellipse cx="352" cy="356" rx="17" ry="8" fill="#e08a7a" opacity=".35"/>' : "") +
      (mood === "sweat" ? '<path d="M392 260q22 32 0 46-22-14 0-46z" fill="#9fd6e8" opacity=".85"/>' : "") +
      (mood === "shock" ? '<path d="M392 260q22 32 0 46-22-14 0-46z" fill="#9fd6e8" opacity=".85"/><path d="M150 246q-18 26 0 38 18-12 0-38z" fill="#9fd6e8" opacity=".7"/>' : "") +
      accessory +
      "</svg>"
    );
  };

  /* ------------------------------------------------------------------ */
  /* 证物图                                                              */
  /* ------------------------------------------------------------------ */
  A.evidence = function (ev) {
    const a = (ev && ev.art) || {};
    const kind = a.kind || "document";
    const color = a.palette || "#c8a24c";
    const wrap = function (inner) {
      return '<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="4" y="4" width="192" height="152" rx="14" fill="#1b1713" stroke="' + color + '" stroke-opacity=".55" stroke-width="2"/>' +
        inner + "</svg>";
    };
    if (kind === "document" || kind === "register") {
      return wrap(
        '<rect x="52" y="26" width="96" height="112" rx="6" fill="' + color + '"/>' +
        '<rect x="60" y="26" width="88" height="112" rx="4" fill="#efe6cf"/>' +
        '<path d="M72 52h64M72 66h64M72 80h44M72 94h52M72 108h36" stroke="#8b7a5c" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="134" cy="112" r="14" fill="none" stroke="#a3453f" stroke-width="3" opacity=".75"/>' +
        '<rect x="44" y="22" width="104" height="10" rx="4" fill="#8b7a5c" opacity=".45"/>'
      );
    }
    if (kind === "photo") {
      return wrap(
        '<rect x="34" y="28" width="132" height="100" rx="4" fill="#efe8d6"/>' +
        '<rect x="44" y="38" width="112" height="70" fill="#5c6a72"/>' +
        '<path d="M44 108l32-36 24 22 22-28 34 42z" fill="#34424a"/>' +
        '<circle cx="132" cy="56" r="9" fill="#d8d2c0" opacity=".8"/>' +
        '<path d="M84 112h32M44 122h112" stroke="#b6ab90" stroke-width="3"/>'
      );
    }
    if (kind === "tape") {
      return wrap(
        '<rect x="34" y="50" width="132" height="70" rx="10" fill="' + color + '"/>' +
        '<rect x="44" y="60" width="112" height="34" rx="4" fill="#1c2126"/>' +
        '<circle cx="82" cy="77" r="12" fill="#d8d2c0"/><circle cx="118" cy="77" r="12" fill="#d8d2c0"/>' +
        '<circle cx="82" cy="77" r="4" fill="#1c2126"/><circle cx="118" cy="77" r="4" fill="#1c2126"/>' +
        '<rect x="60" y="104" width="30" height="8" rx="3" fill="#0f1215"/><rect x="110" y="104" width="30" height="8" rx="3" fill="#0f1215"/>' +
        '<path d="M50 50l-10-18h20zM150 50l10-18h-20z" fill="#8d99a6"/>'
      );
    }
    if (kind === "clock") {
      return wrap(
        '<circle cx="100" cy="76" r="48" fill="#241b15" stroke="' + color + '" stroke-width="9"/>' +
        '<circle cx="100" cy="76" r="38" fill="#33261d" stroke="#7d6544" stroke-width="3"/>' +
        '<path d="M100 44v34l20 14" stroke="#f0dba0" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="100" cy="76" r="5" fill="#f0dba0"/>' +
        '<rect x="70" y="126" width="60" height="10" rx="3" fill="' + color + '"/>' +
        '<path d="M78 126v-8M122 126v-8" stroke="' + color + '" stroke-width="5"/>'
      );
    }
    if (kind === "ticket") {
      return wrap(
        '<path d="M40 50h120v22a10 10 0 000 20v22H40V92a10 10 0 000-20z" fill="#efe6cf" stroke="#b6ab90" stroke-width="2"/>' +
        '<path d="M40 66h120" stroke="#c98f6a" stroke-width="3" stroke-dasharray="6 5"/>' +
        '<path d="M54 82h46M54 96h70M54 110h28" stroke="#8b7a5c" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="138" cy="100" r="12" fill="none" stroke="#a3453f" stroke-width="3" opacity=".7"/>'
      );
    }
    if (kind === "wrench") {
      return wrap(
        '<path d="M62 118L126 54" stroke="#9aa6b2" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M62 118L126 54" stroke="#c7d0d8" stroke-width="7" stroke-linecap="round" opacity=".6"/>' +
        '<path d="M128 56a18 18 0 10 24-24l-8 12-10-2-2-10z" fill="#9aa6b2" transform="rotate(45 136 46)"/>' +
        '<circle cx="70" cy="110" r="9" fill="#6b7681"/><circle cx="70" cy="110" r="3" fill="#2a3037"/>' +
        '<path d="M84 96q10-12 24-8" stroke="#7c2b28" stroke-width="5" stroke-linecap="round" opacity=".75"/>'
      );
    }
    return wrap('<rect x="58" y="38" width="84" height="84" rx="8" fill="' + color + '"/>');
  };

  A.scales = scales;
  global.Gavel = global.Gavel || {};
  global.Gavel.art = A;
})(window);
