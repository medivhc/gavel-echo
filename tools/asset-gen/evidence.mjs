/* gavel-echo · 证物图生成器
 * 20 件跨线证物，480×360 证物卡；全部路径/渐变绘制。
 */
import { esc, shade, svgOpen, linear, radial } from "./palette.mjs";

export const EVIDENCE = [
  {
    id: "a-scene-photo",
    name: "现场照片 P-03 / P-07",
    short: "现场照片",
    line: "A",
    refs: ["A-P03", "A-P07", "A-R01", "A-R05", "A-R11"],
    kind: "photo",
    palette: "#c8a24c",
    desc: "钟楼现场照片：倒下的钟面、短了两厘米的时针、单侧血迹与证物标记。A 线密室与凶器反转的视觉锚点。"
  },
  {
    id: "a-paper-knife",
    name: "裁纸刀（伪装凶器）",
    short: "裁纸刀",
    line: "A",
    refs: ["A-R01", "A-R11", "A-R20"],
    kind: "knife",
    palette: "#b9c2c8",
    desc: "检方认定的凶器。刀身血迹只附着单侧，刀尖铜绿与三角创口不吻合。"
  },
  {
    id: "a-clock-hand",
    name: "钟面旧时针（真凶器）",
    short: "钟面时针",
    line: "A",
    refs: ["A-R11", "A-R12", "A-R19"],
    kind: "hand",
    palette: "#d9b44a",
    desc: "黄铜三角截面的旧时针，与伤口断面吻合。钟面上那根短针是后装备用件。"
  },
  {
    id: "a-punch-tape",
    name: "钟楼打点纸带",
    short: "打点纸带",
    line: "A",
    refs: ["A-R07", "A-R12"],
    kind: "tape",
    palette: "#d8c9a4",
    desc: "显示 23:00 准点报时的纸带，孔距与新齿轮不匹配，整卷被替换；背面有法院大钟维修编号。"
  },
  {
    id: "a-echo-cylinder",
    name: "回声管蜡筒",
    short: "回声蜡筒",
    line: "A",
    refs: ["A-R10", "A-R16", "A-R20"],
    kind: "cylinder",
    palette: "#b8793d",
    desc: "藏在证物升降机井道检修口的蜡筒，标签“回声·勿动”。录下 20:40 的消防警报与杀人命令。"
  },
  {
    id: "a-fire-log",
    name: "二十年前火灾值班记录",
    short: "火灾值班记录",
    line: "A",
    refs: ["A-R13", "A-R16", "A-R17"],
    kind: "ledger",
    palette: "#c46a3a",
    desc: "旧翼火灾当晚的钟楼值班记录，缺最后一页；缺失页记录着纵火分工，被藏在回声管检修口。"
  },
  {
    id: "b-flashlight",
    name: "沈知微的修车灯",
    short: "修车手电",
    line: "B",
    refs: ["B-E01", "B-R01"],
    kind: "flashlight",
    palette: "#8aa6b2",
    desc: "表面是凶器，苏木指纹为下午修车所留；灯罩内残留链条油。"
  },
  {
    id: "b-autopsy",
    name: "尸检报告（含附页）",
    short: "尸检报告",
    line: "B",
    refs: ["B-E02", "B-R05", "B-R19"],
    kind: "report",
    palette: "#9aa6b2",
    desc: "肺水硅藻、船底漆与柴油证明移尸；附页被压在原始报告下面。"
  },
  {
    id: "b-watch",
    name: "停摆的手表（3:17）",
    short: "停摆手表",
    line: "B",
    refs: ["B-E11", "B-R08"],
    kind: "watch",
    palette: "#c8a24c",
    desc: "沈知微的手表停在 3:17，她把时间调成了母亲遇难的时刻。"
  },
  {
    id: "b-water-sample",
    name: "水样瓶与 2011 化验单",
    short: "水样瓶",
    line: "B",
    refs: ["B-E15", "B-R12", "B-R14"],
    kind: "bottle",
    palette: "#6fae8a",
    desc: "何秀莲铁盒里的地下水样，瓶身标签写着望潮村 2011；与化工仓库排污记录对应。"
  },
  {
    id: "b-necklace-cam",
    name: "项链摄像头",
    short: "项链摄像头",
    line: "B",
    refs: ["B-E19", "B-R16", "B-R17"],
    kind: "necklace",
    palette: "#d8b44a",
    desc: "损坏的吊坠，落水后仍工作 11 分钟；录下韩峙与陆鸿年的通话。"
  },
  {
    id: "b-letters",
    name: "四封信",
    short: "四封信",
    line: "B",
    refs: ["B-E20", "B-R20"],
    kind: "letters",
    palette: "#d8c9a4",
    desc: "分别给苏木、郑砚秋、白晓、林澈；日期留空的最后一封，是沈知微的死后证据链。"
  },
  {
    id: "b-sd-card",
    name: "游艇航行 SD 卡",
    short: "航行 SD 卡",
    line: "B",
    refs: ["B-E09", "B-R06", "B-R19"],
    kind: "sdcard",
    palette: "#6fc8e0",
    desc: "藏在白鹭号救生衣里的航行记录，证明案发夜游艇停泊在北堤外海。"
  },
  {
    id: "c-bar-receipt",
    name: "剧院酒吧小票",
    short: "酒吧小票",
    line: "C",
    refs: ["c1_bar_receipt", "C-R01", "C-R19"],
    kind: "receipt",
    palette: "#e0b45c",
    desc: "21:02，包打听点了一杯“处女莫吉托”。背面促销码 COINCIDENCE-04，最终与严丝的购物清单对上。"
  },
  {
    id: "c-prop-hammer",
    name: "道具锤",
    short: "道具锤",
    line: "C",
    refs: ["c1_prop_hammer", "C-R02", "C-R19"],
    kind: "hammer",
    palette: "#d85a5a",
    desc: "血迹是樱桃味舞台糖浆，伤口是死后化妆。锤柄小字：“请勿真的敲人”。"
  },
  {
    id: "c-pigeon-feather",
    name: "通风口鸽羽",
    short: "通风口鸽羽",
    line: "C",
    refs: ["c1_vent_feather", "C-R03", "C-R05"],
    kind: "feather",
    palette: "#b9c2c8",
    desc: "化妆间通风口少一颗螺丝，边缘有鸽羽与谷物饲料；通风管通向道具间的空鸽笼。"
  },
  {
    id: "c-mascot-suit",
    name: "小K人偶服",
    short: "小K人偶服",
    line: "C",
    refs: ["c1_mascot_suit", "C-R04"],
    kind: "mascot",
    palette: "#e08a4a",
    desc: "拉链在背后、嘴部缝死、内衬有汗渍与哮喘吸入器；鞋底是运动鞋纹。被告不是人偶，是人偶服里的女儿。"
  },
  {
    id: "c-dog-whistle",
    name: "狗哨",
    short: "狗哨",
    line: "C",
    refs: ["c1_dog_whistle", "C-R05", "C-R20"],
    kind: "whistle",
    palette: "#c9d6df",
    desc: "人听不见，鸽子听得见。频率与舞台监听回路里 20:45 的异常信号一致。"
  },
  {
    id: "c-mooncake",
    name: "“月岩”月饼",
    short: "月岩月饼",
    line: "C",
    refs: ["c2_mooncake", "C-R07"],
    kind: "mooncake",
    palette: "#d9a441",
    desc: "莲蓉、咸蛋黄、保质期至下周三。所谓月球碎片，是满记的新品试吃。"
  },
  {
    id: "c-peanut",
    name: "花生（过敏友好售货机）",
    short: "花生",
    line: "C",
    refs: ["c3_peanut", "C-R12", "C-R15"],
    kind: "peanut",
    palette: "#c9a06a",
    desc: "来自“过敏友好”售货机，包装标签被换过；真正的成分表上写着“含花生”。"
  }
];

function cardDefs(ev) {
  const p = ev.id;
  return (
    linear(p + "-bg", [[0, "#171d27"], [0.58, "#0d1118"], [1, "#070a0e"]], 0, 0, 1, 1) +
    linear(p + "-rim", [[0, shade(ev.palette, 0.25)], [0.5, ev.palette], [1, shade(ev.palette, -0.45)]], 0, 0, 1, 1) +
    radial(p + "-glow", [[0, ev.palette, 0.22], [1, ev.palette, 0]]) +
    '<pattern id="' + p + '-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" fill="none" stroke="' + ev.palette + '" stroke-opacity=".07" stroke-width="1"/></pattern>'
  );
}

export function card(ev, inner) {
  const p = ev.id;
  const tag = ev.line + " · " + ev.id.toUpperCase();
  return (
    svgOpen("0 0 480 360", ev.name + " · 证物图", ev.desc, 'class="evidence-card" data-ev="' + ev.id + '"') +
    "<defs>" + cardDefs(ev) + "</defs>" +
    '<rect width="480" height="360" rx="22" fill="url(#' + p + '-bg)"/>' +
    '<rect width="480" height="360" rx="22" fill="url(#' + p + '-grid)"/>' +
    '<rect x="1.5" y="1.5" width="477" height="357" rx="21" fill="none" stroke="url(#' + p + '-rim)" stroke-width="3" stroke-opacity=".55"/>' +
    '<path d="M18 44V18h26M436 18h26v26M462 316v26h-26M44 342H18v-26" fill="none" stroke="' + ev.palette + '" stroke-width="4" stroke-linecap="round" opacity=".85"/>' +
    '<text x="32" y="44" font-family="Arial,Helvetica,sans-serif" font-size="13" letter-spacing="2" fill="' + ev.palette + '" opacity=".9">' + esc(tag) + "</text>" +
    '<g transform="translate(40 68)">' + inner + "</g>" +
    '<path d="M32 326h416" stroke="' + ev.palette + '" stroke-opacity=".28" stroke-width="1"/>' +
    '<text x="32" y="344" font-family="Noto Sans SC,PingFang SC,Microsoft YaHei,sans-serif" font-size="11" fill="#c9c2b4" opacity=".62">' + esc(ev.refs.join("  ·  ")) + "</text>" +
    '<g transform="translate(410 326)" opacity=".5">' +
    Array.from({ length: 10 }, (_, i) => '<rect x="' + (i * 5) + '" y="0" width="' + (i % 3 ? 2 : 4) + '" height="12" fill="' + ev.palette + '"/>').join("") +
    "</g>" +
    '<ellipse cx="380" cy="60" rx="150" ry="90" fill="url(#' + p + '-glow)" opacity=".5"/>' +
    "</svg>\n"
  );
}

/* ------------------------------------------------------------------ */
/* 证物插画（坐标 400×260）                                            */
/* ------------------------------------------------------------------ */
function photoScene() {
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<rect x="34" y="16" width="332" height="222" rx="4" fill="#efe8d6" stroke="#3a342c" stroke-width="3"/>' +
    '<rect x="48" y="30" width="304" height="176" fill="#26333c"/>' +
    '<rect x="48" y="30" width="304" height="176" fill="url(#photo-vignette)"/>' +
    '<defs><radialGradient id="photo-vignette" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#425a66"/><stop offset="1" stop-color="#101a20"/></radialGradient></defs>' +
    // 钟面
    '<circle cx="200" cy="112" r="58" fill="#1a1714" stroke="#a9864a" stroke-width="7"/>' +
    '<circle cx="200" cy="112" r="48" fill="#2a211a"/>' +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return '<line x1="' + (200 + Math.sin(a) * 38) + '" y1="' + (112 - Math.cos(a) * 38) + '" x2="' + (200 + Math.sin(a) * 44) + '" y2="' + (112 - Math.cos(a) * 44) + '" stroke="#c8a24c" stroke-width="2"/>';
    }).join("") +
    '<path d="M200 112l-16-22" stroke="#e7cf8a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M200 112l13 20" stroke="#e7cf8a" stroke-width="4" stroke-linecap="round"/>' +
    // 现场标记
    '<path d="M110 168l-8 14h16z" fill="#e0c34a"/><text x="104" y="164" font-family="Arial" font-size="11" fill="#e0c34a">1</text>' +
    '<path d="M294 156l-8 14h16z" fill="#e0c34a"/><text x="288" y="152" font-family="Arial" font-size="11" fill="#e0c34a">2</text>' +
    // 单侧血迹 + 铜绿
    '<path d="M160 178q22-8 44 2 16 8 4 16-26 6-48-4z" fill="#6d1f1c" opacity=".75"/>' +
    '<path d="M282 70l8 14-14 6z" fill="#4f8a6a" opacity=".8"/>' +
    // 胶带
    '<path d="M28 34l30-10 6 18-30 10zM316 210l28 10-8 18-28-10z" fill="#d8c9a4" opacity=".85"/>' +
    '<path d="M108 218h76M236 218h60" stroke="#8a7854" stroke-width="2" opacity=".6"/>' +
    "</g>"
  );
}

function knife() {
  return (
    '<g transform="rotate(-16 200 130)">' +
    '<rect x="36" y="174" width="330" height="54" rx="27" fill="#1c2028" stroke="#0b0d11" stroke-width="4"/>' +
    '<path d="M84 132h212l38 28-38 28H84l-26-28z" fill="#c4ccd2" stroke="#2a2d33" stroke-width="4"/>' +
    '<path d="M84 140h204l24 20-24 20H84l-18-20z" fill="#e2e8eb" opacity=".55"/>' +
    '<path d="M306 132l28 28-28 28-18-28z" fill="#8fa3a8" stroke="#2a2d33" stroke-width="3"/>' +
    '<path d="M284 146l20 14-20 14-8-14z" fill="#4f8a6a" opacity=".85"/>' +
    '<path d="M118 154q80 10 150 2" stroke="#7d2320" stroke-width="7" stroke-linecap="round" opacity=".75"/>' +
    '<path d="M118 154q80 10 150 2" stroke="#b43a33" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="38" y="184" width="52" height="34" rx="12" fill="#5a3a24" stroke="#24150c" stroke-width="3"/>' +
    '<circle cx="64" cy="200" r="5" fill="#c8a24c"/>' +
    "</g>"
  );
}

function hand() {
  return (
    '<rect x="46" y="38" width="308" height="184" rx="12" fill="#3a1518" stroke="#160809" stroke-width="4"/>' +
    '<rect x="58" y="50" width="284" height="160" rx="8" fill="#571d24"/>' +
    '<path d="M58 50h284v160H58z" fill="url(#hand-sheen)" opacity=".5"/>' +
    '<defs><linearGradient id="hand-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>' +
    '<g transform="rotate(-18 200 130)">' +
    '<path d="M70 130h244v26H70z" fill="#c8a24c" stroke="#4a3312" stroke-width="4"/>' +
    '<path d="M70 136h244v8H70z" fill="#f0dba0" opacity=".6"/>' +
    '<circle cx="92" cy="143" r="18" fill="#c8a24c" stroke="#4a3312" stroke-width="4"/><circle cx="92" cy="143" r="7" fill="#2a1d15"/>' +
    '<path d="M314 116l46 27-46 27-22-27z" fill="#c8a24c" stroke="#4a3312" stroke-width="4"/>' +
    '<path d="M314 124l32 19-32 19-14-19z" fill="#4f8a6a" opacity=".85"/>' +
    '<path d="M108 130h150" stroke="#f6e2a8" stroke-width="3" opacity=".55"/>' +
    "</g>" +
    '<g transform="rotate(6 324 210)"><rect x="270" y="196" width="94" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="280" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">旧时针 · 黄铜</text></g>'
  );
}

function tape() {
  return (
    '<g transform="rotate(-3 200 130)">' +
    '<circle cx="112" cy="132" r="72" fill="#2b2419" stroke="#0f0c08" stroke-width="5"/>' +
    '<circle cx="112" cy="132" r="52" fill="#d8c9a4" stroke="#8a7854" stroke-width="4"/>' +
    '<circle cx="112" cy="132" r="20" fill="#1a1610" stroke="#8a7854" stroke-width="3"/>' +
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5 * Math.PI) / 180;
      return '<circle cx="' + (112 + Math.sin(a) * 34) + '" cy="' + (132 - Math.cos(a) * 34) + '" r="4" fill="#8a7854"/>';
    }).join("") +
    '<path d="M112 132q90 4 136 68" fill="none" stroke="#d8c9a4" stroke-width="24"/>' +
    '<path d="M112 132q90 4 136 68" fill="none" stroke="#8a7854" stroke-width="1" opacity=".5"/>' +
    Array.from({ length: 9 }, (_, i) => '<circle cx="' + (126 + i * 14) + '" cy="' + (140 + i * 7) + '" r="3.4" fill="#5a4a30"/>').join("") +
    '<g transform="rotate(8 300 214)"><rect x="244" y="196" width="112" height="34" rx="4" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="254" y="210" font-family="Arial" font-size="9" fill="#6b5a3a">COURT CLOCK No.4</text>' +
    '<text x="254" y="222" font-family="Arial" font-size="12" fill="#9a2f2a">23:00 整卷替换</text></g>' +
    "</g>"
  );
}

function cylinder() {
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<rect x="38" y="58" width="196" height="150" rx="10" fill="#4a2d1c" stroke="#1a0e07" stroke-width="5"/>' +
    '<rect x="52" y="72" width="168" height="122" rx="6" fill="#2a1a10"/>' +
    '<rect x="66" y="88" width="140" height="90" rx="6" fill="#c9b98e" stroke="#6b5a3a" stroke-width="3"/>' +
    '<rect x="86" y="104" width="100" height="28" rx="4" fill="#8a6b45" opacity=".8"/>' +
    '<text x="98" y="123" font-family="Noto Sans SC,sans-serif" font-size="14" fill="#3a2a18">回声 · 勿动</text>' +
    '<text x="96" y="154" font-family="Arial" font-size="9" fill="#5a4a30">WAX CYLINDER · 20:40</text>' +
    // 蜡筒
    '<g transform="rotate(-8 310 142)">' +
    '<rect x="230" y="106" width="138" height="62" rx="28" fill="#b8793d" stroke="#3a2410" stroke-width="4"/>' +
    Array.from({ length: 12 }, (_, i) => '<path d="M' + (244 + i * 10) + " 112v50\" stroke=\"" + (i % 2 ? "#8a5426" : "#d99a52") + '" stroke-width="2" opacity=".7"/>').join("") +
    '<ellipse cx="368" cy="137" rx="16" ry="31" fill="#d99a52" stroke="#3a2410" stroke-width="4"/>' +
    '<ellipse cx="368" cy="137" rx="7" ry="14" fill="#2a1a10"/>' +
    "</g>" +
    // 喇叭
    '<g><path d="M226 196q34-20 70 0" fill="none" stroke="#8a6b45" stroke-width="8"/>' +
    '<path d="M292 196l58-34 18 30-62 34z" fill="#c8a24c" stroke="#4a3312" stroke-width="4"/>' +
    '<ellipse cx="368" cy="180" rx="18" ry="30" fill="#e0c37a" stroke="#4a3312" stroke-width="4" transform="rotate(30 368 180)"/></g>' +
    "</g>"
  );
}

function ledger() {
  return (
    '<g transform="rotate(-6 200 130)">' +
    '<path d="M64 40h272v184H64z" fill="#4a3826" stroke="#1a120a" stroke-width="4"/>' +
    '<path d="M76 52h248v160H76z" fill="#d8c9a4"/>' +
    '<path d="M76 52h248v160H76z" fill="none" stroke="#8a7854" stroke-width="2"/>' +
    '<path d="M92 78h150M92 96h180M92 114h160M92 132h186M92 150h120" stroke="#6b5a3a" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M228 168h78" stroke="#9a2f2a" stroke-width="5"/>' +
    // 烧焦边
    '<path d="M76 52q22 10 10 34-12 24 6 36-20 18-4 38 14 20-2 42h-8z" fill="#24140c"/>' +
    '<path d="M324 52q-30 20-16 52 10 22-8 42 22 20 8 46h-14z" fill="#24140c" opacity=".85"/>' +
    // 缺页
    '<path d="M248 52h76v70l-38-8-38 8z" fill="#1a120a" opacity=".75"/>' +
    '<path d="M248 52h76v70l-38-8-38 8z" fill="none" stroke="#8a7854" stroke-width="2" stroke-dasharray="6 5"/>' +
    '<g transform="rotate(8 300 214)"><rect x="244" y="194" width="112" height="34" rx="4" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="252" y="208" font-family="Arial" font-size="9" fill="#6b5a3a">2011.08.14 NIGHT</text>' +
    '<text x="252" y="221" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#9a2f2a">缺最后一页</text></g>' +
    "</g>"
  );
}

function flashlight() {
  return (
    '<g transform="rotate(-14 200 130)">' +
    '<rect x="48" y="170" width="300" height="52" rx="26" fill="#1a2228" stroke="#080b0d" stroke-width="4"/>' +
    '<rect x="72" y="108" width="176" height="58" rx="22" fill="#53666e" stroke="#151b1e" stroke-width="5"/>' +
    '<path d="M80 118h160v10H80z" fill="#9ab0b8" opacity=".5"/>' +
    '<path d="M248 108l64 20v38l-64 20z" fill="#8fa3aa" stroke="#151b1e" stroke-width="4"/>' +
    '<ellipse cx="314" cy="137" rx="18" ry="40" fill="#ffe9b0" stroke="#3a2a16" stroke-width="4"/>' +
    '<ellipse cx="314" cy="137" rx="10" ry="28" fill="#fff6d8"/>' +
    '<path d="M314 137l76-24 18 34-82 26z" fill="#ffe9b0" opacity=".22"/>' +
    '<path d="M94 166q56 12 112 0" stroke="#2a3a40" stroke-width="4" opacity=".8"/>' +
    // 指纹
    '<g stroke="#c8a24c" stroke-width="2" fill="none" opacity=".7"><path d="M118 132q26-8 52 0M124 140q20-6 40 0M132 148q12-4 24 0"/></g>' +
    // 链条油
    '<path d="M76 198q28 12 54 4" stroke="#3a2a10" stroke-width="8" stroke-linecap="round" opacity=".7"/>' +
    '<g transform="rotate(6 300 220)"><rect x="238" y="196" width="116" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="248" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">灯罩内 · 链条油</text></g>' +
    "</g>"
  );
}

function report() {
  return (
    '<g transform="rotate(-3 200 130)">' +
    '<rect x="56" y="20" width="292" height="224" rx="6" fill="#d8c9a4" stroke="#5a4a30" stroke-width="4"/>' +
    '<rect x="72" y="38" width="260" height="18" fill="#8a7854" opacity=".35"/>' +
    '<text x="82" y="52" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#3a2a18">司法解剖报告 · 附页</text>' +
    // 人体轮廓
    '<g transform="translate(110 126)"><circle cx="0" cy="-34" r="15" fill="none" stroke="#6b5a3a" stroke-width="3"/>' +
    '<path d="M0-18v54M-24-4l24 12 24-12M0 36l-20 34M0 36l20 34" fill="none" stroke="#6b5a3a" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="0" cy="-34" r="23" fill="none" stroke="#9a2f2a" stroke-width="2" stroke-dasharray="4 4"/></g>' +
    '<path d="M176 76h136M176 94h136M176 112h112M176 130h128M176 148h96M176 166h120" stroke="#6b5a3a" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M176 190h80" stroke="#9a2f2a" stroke-width="4"/>' +
    '<g transform="rotate(-10 286 202)"><rect x="232" y="188" width="112" height="40" rx="4" fill="#efe6cf" stroke="#9a2f2a" stroke-width="3"/>' +
    '<text x="242" y="204" font-family="Arial" font-size="9" fill="#9a2f2a">CAUSE OF DEATH</text>' +
    '<text x="242" y="220" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a1f1c">溺水 · 附页待检</text></g>' +
    '<circle cx="320" cy="60" r="22" fill="none" stroke="#9a2f2a" stroke-width="3" opacity=".65"/>' +
    "</g>"
  );
}

function watch() {
  return (
    '<g transform="rotate(-8 200 130)">' +
    '<path d="M98 92q20-34 54-34t54 34v88q-20 34-54 34t-54-34z" fill="#3a2418" stroke="#170d08" stroke-width="4"/>' +
    '<rect x="122" y="30" width="60" height="52" rx="10" fill="#5a3a24" stroke="#170d08" stroke-width="4"/>' +
    '<rect x="122" y="194" width="60" height="46" rx="10" fill="#5a3a24" stroke="#170d08" stroke-width="4"/>' +
    '<circle cx="152" cy="134" r="66" fill="#1a1714" stroke="#c8a24c" stroke-width="8"/>' +
    '<circle cx="152" cy="134" r="52" fill="#2a211a"/>' +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return '<line x1="' + (152 + Math.sin(a) * 40) + '" y1="' + (134 - Math.cos(a) * 40) + '" x2="' + (152 + Math.sin(a) * 47) + '" y2="' + (134 - Math.cos(a) * 47) + '" stroke="#c8a24c" stroke-width="2"/>';
    }).join("") +
    '<path d="M152 134l-4-30" stroke="#e7cf8a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M152 134l-24 14" stroke="#e7cf8a" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="152" cy="134" r="4" fill="#e7cf8a"/>' +
    '<path d="M110 72l22 30M196 76l-24 28M108 190l26-28M198 188l-24-26" stroke="#cfe3ea" stroke-width="2" opacity=".55"/>' +
    '<text x="132" y="226" font-family="Arial" font-size="9" fill="#c8a24c">3:17</text>' +
    '<g transform="rotate(8 320 210)"><rect x="266" y="192" width="96" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="276" y="214" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">表盘停在 3:17</text></g>' +
    "</g>"
  );
}

function bottle() {
  return (
    '<g transform="rotate(-5 200 130)">' +
    '<path d="M146 52h48v46l22 34v100q0 18-18 18h-56q-18 0-18-18V132l22-34z" fill="#cfe3e6" fill-opacity=".55" stroke="#2a4a4a" stroke-width="4"/>' +
    '<path d="M136 140h68v92q0 12-14 12h-40q-14 0-14-12z" fill="#6f8f5a" opacity=".55"/>' +
    '<path d="M136 140h68v20h-68z" fill="#7fae8a" opacity=".55"/>' +
    '<rect x="142" y="38" width="56" height="22" rx="6" fill="#8a6b45" stroke="#3a2410" stroke-width="4"/>' +
    '<path d="M132 148q36-8 76 0" stroke="#ffffff" stroke-width="3" opacity=".3"/>' +
    '<rect x="166" y="150" width="70" height="46" rx="3" fill="#efe6cf" stroke="#6b5a3a" stroke-width="2" transform="rotate(-4 201 173)"/>' +
    '<text x="174" y="166" font-family="Noto Sans SC,sans-serif" font-size="9" fill="#5a4a30">望潮村 · 2011</text>' +
    '<text x="174" y="180" font-family="Arial" font-size="8" fill="#9a2f2a">H2O SAMPLE</text>' +
    '<g transform="rotate(6 312 210)"><rect x="254" y="192" width="106" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="264" y="214" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">地下水样 · 铁盒</text></g>' +
    "</g>"
  );
}

function necklace() {
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<path d="M96 44q104 92 208 0" fill="none" stroke="#d8b44a" stroke-width="4" stroke-dasharray="3 3"/>' +
    '<path d="M98 42q102 96 204 0" fill="none" stroke="#f0dba0" stroke-width="1.5" opacity=".55"/>' +
    '<g transform="rotate(-6 200 148)">' +
    '<rect x="160" y="80" width="80" height="104" rx="18" fill="#2a2d33" stroke="#0b0d11" stroke-width="5"/>' +
    '<circle cx="200" cy="120" r="24" fill="#14171c" stroke="#8fa3aa" stroke-width="4"/>' +
    '<circle cx="200" cy="120" r="12" fill="#6fc8e0" opacity=".8"/>' +
    '<circle cx="200" cy="120" r="5" fill="#0b0d11"/>' +
    '<circle cx="180" cy="96" r="3" fill="#ff5a5a"/><circle cx="220" cy="96" r="3" fill="#ff5a5a"/>' +
    '<path d="M176 152h48M184 164h32" stroke="#8a949a" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M160 96q-14 22 0 44" fill="none" stroke="#3a4048" stroke-width="4"/>' +
    "</g>" +
    '<path d="M166 54l-10 12M234 54l10 12" stroke="#d8b44a" stroke-width="4" stroke-linecap="round"/>' +
    '<g transform="rotate(7 318 210)"><rect x="258" y="192" width="110" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="268" y="214" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">落水后 11 分钟</text></g>' +
    "</g>"
  );
}

function letters() {
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<g transform="rotate(-8 200 130)"><rect x="74" y="46" width="252" height="150" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<path d="M74 46l126 78 126-78" fill="none" stroke="#b6a67e" stroke-width="3"/></g>' +
    '<g transform="rotate(4 200 140)"><rect x="88" y="58" width="240" height="146" rx="4" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<path d="M88 58l120 76 120-76" fill="none" stroke="#b6a67e" stroke-width="3"/>' +
    '<circle cx="208" cy="132" r="18" fill="#9a2f2a" opacity=".85"/><path d="M208 122l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="#e0b45c"/></g>' +
    '<g transform="rotate(10 200 130)"><rect x="104" y="72" width="226" height="132" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<path d="M104 72l113 68 113-68" fill="none" stroke="#b6a67e" stroke-width="3"/></g>' +
    '<path d="M116 196q84 18 168 0" fill="none" stroke="#8a6b45" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M284 194l18-10-4 22z" fill="#8a6b45"/>' +
    '<g transform="rotate(7 318 218)"><rect x="256" y="202" width="112" height="32" rx="4" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="266" y="223" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">四封信 · 日期留空</text></g>' +
    "</g>"
  );
}

function sdcard() {
  return (
    '<g transform="rotate(-5 200 130)">' +
    '<rect x="78" y="34" width="244" height="192" rx="8" fill="#d8e2e0" fill-opacity=".16" stroke="#6fc8e0" stroke-width="3" stroke-dasharray="8 6"/>' +
    '<g transform="rotate(-8 200 130)">' +
    '<path d="M142 62h116v132a10 10 0 01-10 10h-96a10 10 0 01-10-10z" fill="#1f2a30" stroke="#0b0f12" stroke-width="4"/>' +
    '<path d="M142 62l26-20h90v20z" fill="#2f3d45" stroke="#0b0f12" stroke-width="4"/>' +
    Array.from({ length: 8 }, (_, i) => '<rect x="' + (154 + i * 12) + '" y="66" width="8" height="12" fill="#d8b44a"/>').join("") +
    '<text x="162" y="112" font-family="Arial" font-size="10" fill="#b9c2c8">WHITE EGRET</text>' +
    '<text x="162" y="130" font-family="Arial" font-size="9" fill="#8fa3aa">NAV LOG · 09/18</text>' +
    '<path d="M158 150h64M158 162h48M158 174h56" stroke="#4f6068" stroke-width="2"/>' +
    '<path d="M158 190h64" stroke="#6fc8e0" stroke-width="2" opacity=".7"/>' +
    "</g>" +
    '<g transform="rotate(7 320 210)"><rect x="258" y="194" width="112" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="268" y="216" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">救生衣内衬</text></g>' +
    "</g>"
  );
}

function receipt() {
  return (
    '<g transform="rotate(4 200 130)">' +
    '<path d="M132 22h156v212l-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16-8z" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="150" y="48" font-family="Arial Black,Arial,sans-serif" font-size="14" fill="#3a2a18">THEATER BAR</text>' +
    '<text x="150" y="64" font-family="Arial" font-size="9" fill="#6b5a3a">回声大剧院 · 酒吧</text>' +
    '<path d="M150 76h120" stroke="#b6a67e" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<text x="150" y="96" font-family="Noto Sans SC,sans-serif" font-size="11" fill="#3a2a18">21:02  处女莫吉托</text>' +
    '<text x="150" y="114" font-family="Noto Sans SC,sans-serif" font-size="11" fill="#3a2a18">包打听 · 吧台</text>' +
    '<text x="150" y="136" font-family="Arial" font-size="10" fill="#6b5a3a">COINCIDENCE-04</text>' +
    '<path d="M150 148h120" stroke="#b6a67e" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<text x="150" y="168" font-family="Arial" font-size="10" fill="#3a2a18">TOTAL  0.00</text>' +
    '<text x="150" y="186" font-family="Noto Sans SC,sans-serif" font-size="9" fill="#6b5a3a">谢谢惠顾 · 巧合部</text>' +
    '<g transform="rotate(-8 300 210)"><rect x="244" y="188" width="128" height="42" rx="4" fill="#efe6cf" stroke="#9a2f2a" stroke-width="3"/>' +
    '<text x="254" y="204" font-family="Arial" font-size="9" fill="#9a2f2a">PROMO CODE</text>' +
    '<text x="254" y="220" font-family="Arial Black,Arial,sans-serif" font-size="12" fill="#5a1f1c">COINCIDENCE-04</text></g>' +
    "</g>"
  );
}

function hammer() {
  return (
    '<g transform="rotate(-12 200 130)">' +
    '<rect x="96" y="168" width="224" height="34" rx="16" fill="#8a5a2f" stroke="#2a180e" stroke-width="4"/>' +
    '<rect x="156" y="94" width="130" height="88" rx="20" fill="#c94a3f" stroke="#3a1412" stroke-width="5"/>' +
    '<rect x="170" y="106" width="102" height="22" rx="10" fill="#e86a5a" opacity=".7"/>' +
    '<path d="M196 134l10 18 20-2-14 16 8 20-24-10-18 14 2-22-18-12 22-2z" fill="#f2c14e" stroke="#7a4a10" stroke-width="3"/>' +
    '<text x="200" y="174" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="15" fill="#7a2a20">BONK!</text>' +
    '<path d="M110 182q62 12 118 4" stroke="#7d1f1c" stroke-width="6" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M122 190q50 8 92 2" stroke="#b43a33" stroke-width="2" stroke-linecap="round" opacity=".65"/>' +
    '<circle cx="318" cy="168" r="12" fill="#2a180e"/><path d="M318 156v24" stroke="#c8a24c" stroke-width="3"/>' +
    '<g transform="rotate(8 318 214)"><rect x="256" y="196" width="114" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="266" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">道具 · 樱桃糖浆</text></g>' +
    "</g>"
  );
}

function feather() {
  return (
    '<g transform="rotate(-18 200 130)">' +
    '<path d="M118 210q22-92 96-150 34 34 18 92-16 60-88 76z" fill="#c9d1d6" stroke="#3a454c" stroke-width="3"/>' +
    '<path d="M118 210q34-86 96-150" fill="none" stroke="#f2f6f7" stroke-width="4" stroke-linecap="round"/>' +
    Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      return '<path d="M' + (128 + t * 84) + " " + (198 - t * 134) + 'q26-10 40-28" fill="none" stroke="#8fa3aa" stroke-width="2" opacity=".8"/>';
    }).join("") +
    '<path d="M118 210q22-92 96-150" stroke="#6fc8e0" stroke-width="3" opacity=".35"/>' +
    '<path d="M142 180q20-20 24-42" stroke="#a878c8" stroke-width="2" opacity=".4"/>' +
    '<g transform="rotate(6 318 210)"><rect x="252" y="194" width="120" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="262" y="216" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">通风口 · 鸽羽</text></g>' +
    "</g>"
  );
}

function mascot() {
  return (
    '<g transform="rotate(-5 200 130)">' +
    // 衣架
    '<path d="M200 8v20q0 10 12 10" fill="none" stroke="#8a6b45" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M136 54h128" stroke="#8a6b45" stroke-width="4" stroke-linecap="round"/>' +
    // 袖子
    '<path d="M84 84q-26 22-24 62l-8 34 40 8 18-82z" fill="#e08a4a" stroke="#3a1a0c" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M316 84q26 22 24 62l8 34-40 8-18-82z" fill="#e08a4a" stroke="#3a1a0c" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M54 176q18 8 36 0M346 176q-18 8-36 0" stroke="#3a1a0c" stroke-width="4" fill="none" opacity=".6"/>' +
    // 身体
    '<path d="M78 54q122-38 244 0l-24 164q-98 26-196 0z" fill="#e08a4a" stroke="#3a1a0c" stroke-width="5"/>' +
    '<path d="M100 64q100-28 200 0l-18 140q-82 20-164 0z" fill="#f0a866" opacity=".55"/>' +
    '<ellipse cx="200" cy="112" rx="82" ry="62" fill="#f6d8b8" stroke="#3a1a0c" stroke-width="4"/>' +
    '<ellipse cx="172" cy="102" rx="18" ry="22" fill="#241a18"/><ellipse cx="228" cy="102" rx="18" ry="22" fill="#241a18"/>' +
    '<circle cx="168" cy="98" r="4" fill="#fff" opacity=".7"/><circle cx="224" cy="98" r="4" fill="#fff" opacity=".7"/>' +
    '<path d="M168 132q32 12 64 0" fill="none" stroke="#3a1a0c" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 4"/>' +
    '<path d="M200 130v26" stroke="#3a1a0c" stroke-width="4"/>' +
    // 背后拉链 + 汗渍
    '<path d="M246 150v76" stroke="#8a5a2f" stroke-width="4" stroke-dasharray="6 4"/>' +
    '<circle cx="246" cy="150" r="8" fill="#c8a24c" stroke="#3a1a0c" stroke-width="3"/>' +
    '<path d="M120 196q38 18 80 0" stroke="#2a6a8a" stroke-width="6" opacity=".5"/>' +
    // 运动鞋
    '<g transform="translate(258 234) rotate(-8)"><path d="M-30 12q0-12 14-12l18 2 16-8 8 10 12 4q10 4 8 14H-30z" fill="#e8e2d4" stroke="#2a2220" stroke-width="4"/>' +
    '<path d="M-16 16h50M-8 8l8 8M4 6l8 8" stroke="#3b6a8a" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="rotate(8 318 214)"><rect x="252" y="196" width="120" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="262" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">背后拉链 · 汗渍</text></g>' +
    "</g>"
  );
}

function whistle() {
  return (
    '<g transform="rotate(-10 200 130)">' +
    '<path d="M122 116q58-28 116 0v34q-58 28-116 0z" fill="#c9d6df" stroke="#2a343a" stroke-width="4"/>' +
    '<ellipse cx="122" cy="133" rx="18" ry="30" fill="#dde7ec" stroke="#2a343a" stroke-width="4"/>' +
    '<ellipse cx="238" cy="133" rx="18" ry="30" fill="#aebcc4" stroke="#2a343a" stroke-width="4"/>' +
    '<rect x="184" y="104" width="30" height="58" rx="8" fill="#8fa3aa" stroke="#2a343a" stroke-width="3"/>' +
    '<circle cx="154" cy="132" r="9" fill="#2a343a"/><path d="M154 123v18" stroke="#c9d6df" stroke-width="2"/>' +
    '<path d="M178 96q22-10 44 0" fill="none" stroke="#8a6b45" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M178 96l-10-34M222 96l14-32" stroke="#8a6b45" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="none" stroke="#6fc8e0" stroke-width="3" opacity=".7">' +
    '<path d="M276 112q18 22 0 44"/><path d="M292 100q28 34 0 68"/><path d="M308 88q38 46 0 92"/>' +
    "</g>" +
    '<g transform="rotate(8 318 214)"><rect x="252" y="196" width="120" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="262" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">20:45 · 异常高频</text></g>' +
    "</g>"
  );
}

function mooncake() {
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<ellipse cx="182" cy="142" rx="104" ry="88" fill="#b97a2c" stroke="#3a220c" stroke-width="5"/>' +
    '<ellipse cx="182" cy="134" rx="96" ry="80" fill="#d9a441" stroke="#3a220c" stroke-width="4"/>' +
    '<g fill="none" stroke="#8a5a1c" stroke-width="3" opacity=".8">' +
    '<path d="M134 96q48-24 96 0M122 120q60-28 120 0M120 148q62-26 124 0M132 176q50-22 100 0"/>' +
    '<path d="M154 82v112M182 76v120M210 82v112"/>' +
    "</g>" +
    '<text x="182" y="146" text-anchor="middle" font-family="Noto Sans SC,sans-serif" font-size="22" fill="#7a4a10">月岩</text>' +
    // 切块
    '<g transform="rotate(12 318 154)">' +
    '<path d="M284 120l72 34-32 66-72-34z" fill="#e0b45c" stroke="#3a220c" stroke-width="4"/>' +
    '<path d="M284 120l72 34-40 22-32-56z" fill="#f0cf8a"/>' +
    '<circle cx="314" cy="164" r="18" fill="#e8a83a" stroke="#8a4a10" stroke-width="3"/>' +
    '<path d="M296 186q18 10 36 0" stroke="#b97a2c" stroke-width="3" fill="none"/>' +
    "</g>" +
    '<g transform="rotate(7 320 214)"><rect x="252" y="196" width="122" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="262" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">莲蓉 · 咸蛋黄</text></g>' +
    "</g>"
  );
}

function peanut() {
  return (
    '<g transform="rotate(-8 200 130)">' +
    '<g transform="rotate(-18 166 142)"><path d="M126 142q0-34 30-34 20 0 26 22 6-22 26-22 30 0 30 34 0 34-30 34-20 0-26-22-6 22-26 22-30 0-30-34z" fill="#c9a06a" stroke="#4a2e10" stroke-width="4"/>' +
    '<path d="M136 142q0-22 20-22M196 142q0-22 20-22" fill="none" stroke="#8a6a3a" stroke-width="3" opacity=".7"/>' +
    '<path d="M140 156q16 8 32 0M180 156q16 8 32 0" fill="none" stroke="#8a6a3a" stroke-width="2" opacity=".6"/></g>' +
    '<g transform="rotate(22 268 176)"><path d="M230 176q0-28 24-28 16 0 20 18 4-18 20-18 24 0 24 28 0 28-24 28-16 0-20-18-4 18-20 18-24 0-24-28z" fill="#d8b47a" stroke="#4a2e10" stroke-width="3"/></g>' +
    // 被换的标签
    '<g transform="rotate(8 286 92)"><rect x="232" y="62" width="132" height="64" rx="5" fill="#efe6cf" stroke="#9a2f2a" stroke-width="3"/>' +
    '<text x="242" y="80" font-family="Noto Sans SC,sans-serif" font-size="11" fill="#3a2a18">过敏友好</text>' +
    '<text x="242" y="96" font-family="Arial" font-size="9" fill="#6b5a3a">ALLERGY FRIENDLY</text>' +
    '<path d="M242 104h82" stroke="#9a2f2a" stroke-width="4"/>' +
    '<text x="242" y="118" font-family="Noto Sans SC,sans-serif" font-size="11" fill="#9a2f2a">成分：含花生</text></g>' +
    '<g transform="rotate(8 318 214)"><rect x="252" y="196" width="120" height="34" rx="4" fill="#e8ddc0" stroke="#6b5a3a" stroke-width="3"/>' +
    '<text x="262" y="218" font-family="Noto Sans SC,sans-serif" font-size="12" fill="#5a4a30">售货机 · 标签被换</text></g>' +
    "</g>"
  );
}

export const RENDER = {
  photo: photoScene,
  knife,
  hand,
  tape,
  cylinder,
  ledger,
  flashlight,
  report,
  watch,
  bottle,
  necklace,
  letters,
  sdcard,
  receipt,
  hammer,
  feather,
  mascot,
  whistle,
  mooncake,
  peanut
};

export function renderEvidence(ev) {
  const fn = RENDER[ev.kind];
  if (!fn) throw new Error("unknown evidence kind: " + ev.kind);
  return card(ev, fn());
}

export function renderAllEvidence() {
  return EVIDENCE.map((ev) => ({ path: "evidence/" + ev.id + ".svg", content: renderEvidence(ev) }));
}

export function evidenceManifest() {
  return EVIDENCE.map((ev) => ({
    id: ev.id,
    name: ev.name,
    short: ev.short,
    line: ev.line,
    refs: ev.refs,
    kind: ev.kind,
    palette: ev.palette,
    desc: ev.desc,
    file: "evidence/" + ev.id + ".svg"
  }));
}
