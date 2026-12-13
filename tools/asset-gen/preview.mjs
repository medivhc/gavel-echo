/* gavel-echo · 素材预览页生成器（单文件，file:// 可直接打开） */
import { esc } from "./palette.mjs";

export function renderPreview(data) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const charCards = data.characters.map((ch) => {
    const emotions = ch.emotions.map((e, i) =>
      '<button class="emotion' + (i === 0 ? " is-active" : "") + '" type="button" data-emotion="' + e.id + '" title="' + esc(e.label) + '">' + esc(e.label) + "</button>"
    ).join("");
    return (
      '<article class="card char-card" data-kind="character" data-line="' + ch.line + '" data-search="' + esc((ch.name + " " + ch.role + " " + ch.line + " " + ch.desc).toLowerCase()) + '">' +
      '<div class="portrait-wrap"><img class="portrait-img" src="' + ch.emotions[0].file + '" alt="' + esc(ch.name + " · " + ch.emotions[0].label) + '"></div>' +
      '<div class="card-body">' +
      '<div class="eyebrow"><span class="line line-' + ch.line + '">' + ch.line + "</span> " + esc(ch.role) + " · " + esc(ch.lineName) + "</div>" +
      "<h3>" + esc(ch.name) + "</h3>" +
      '<p class="desc">' + esc(ch.desc) + "</p>" +
      '<div class="emotions" role="group" aria-label="表情切换">' + emotions + "</div>" +
      "</div></article>"
    );
  }).join("");

  const compareCards = data.characters.map((ch) => {
    const normal = ch.emotions.find((e) => e.id === "normal");
    const tense = ch.emotions.find((e) => e.id === "tense");
    const breakdown = ch.emotions.find((e) => e.id === "breakdown");
    return '<article class="compare-card" data-line="' + ch.line + '">' +
      '<div class="compare-head"><h3>' + esc(ch.name) + '</h3><span>' + esc(ch.role) + ' · ' + esc(ch.line) + ' 线</span></div>' +
      '<div class="compare-panes">' +
      '<figure class="compare-pane old"><img src="legacy-v1/portraits/' + ch.id + "/" + ch.id + '-normal.svg" alt="' + esc(ch.name) + ' v1"><figcaption>v1 · 480×640 · 简笔</figcaption></figure>' +
      '<figure class="compare-pane"><img src="' + normal.file + '" alt="' + esc(ch.name) + ' v2 normal"><figcaption>v2 · 常态</figcaption></figure>' +
      '<figure class="compare-pane"><img src="' + tense.file + '" alt="' + esc(ch.name) + ' v2 tense"><figcaption>v2 · 紧张</figcaption></figure>' +
      '<figure class="compare-pane"><img src="' + breakdown.file + '" alt="' + esc(ch.name) + ' v2 breakdown"><figcaption>v2 · 崩坏</figcaption></figure>' +
      '</div></article>';
  }).join("");

  const bgCards = data.backgrounds.map((bg) =>
    '<article class="card bg-card" data-kind="background" data-line="' + bg.line + '" data-search="' + esc((bg.name + " " + bg.tags.join(" ") + " " + bg.scenes.join(" ")).toLowerCase()) + '">' +
    '<div class="bg-wrap"><img src="' + bg.file + '" alt="' + esc(bg.name) + '"></div>' +
    '<div class="card-body"><div class="eyebrow"><span class="line line-' + (bg.line.includes("/") ? "AB" : bg.line) + '">' + esc(bg.line) + "</span> " + esc(bg.tags.join(" · ")) + "</div>" +
    "<h3>" + esc(bg.name) + "</h3>" +
    '<p class="desc small">' + esc(bg.scenes.join(" / ")) + "</p></div></article>"
  ).join("");

  const evCards = data.evidence.map((ev) =>
    '<article class="card ev-card" data-kind="evidence" data-line="' + ev.line + '" data-search="' + esc((ev.name + " " + ev.refs.join(" ") + " " + ev.desc).toLowerCase()) + '">' +
    '<div class="ev-wrap"><img src="' + ev.file + '" alt="' + esc(ev.name) + '"></div>' +
    '<div class="card-body"><div class="eyebrow"><span class="line line-' + ev.line + '">' + ev.line + "</span> " + esc(ev.kind.toUpperCase()) + "</div>" +
    "<h3>" + esc(ev.short || ev.name) + "</h3>" +
    '<p class="refs">' + esc(ev.refs.slice(0, 4).join(" · ")) + "</p></div></article>"
  ).join("");

  const counts = data.counts;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GAVEL ECHO · W-05 素材包</title>
<style>
:root{
  --bg:#070a10; --bg2:#0b1019; --panel:#111824; --panel2:#0d131d;
  --gold:#d8b45c; --gold2:#f1d99b; --text:#ece6d8; --muted:#94a0b2;
  --line:#253142; --red:#d85a5a; --cyan:#5fd7e8; --violet:#a98bd8;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;color:var(--text);background:
  radial-gradient(1100px 600px at 82% -12%, rgba(52,79,108,.42), transparent 62%),
  radial-gradient(900px 520px at -8% 18%, rgba(120,76,40,.22), transparent 60%),
  linear-gradient(180deg,var(--bg),var(--bg2) 55%,#05070b);
  font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  min-height:100vh}
body::before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.18;
  background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);
  background-size:48px 48px;mask-image:linear-gradient(180deg,#000,transparent 75%)}
a{color:var(--gold2)}
.wrap{width:min(1480px,92vw);margin:0 auto}
header{padding:58px 0 30px;border-bottom:1px solid var(--line);position:relative}
.kicker{display:flex;align-items:center;gap:12px;color:var(--gold);font-size:12px;letter-spacing:.32em;text-transform:uppercase}
.kicker::before{content:"";width:38px;height:1px;background:var(--gold)}
h1{font-family:"Noto Serif SC","Songti SC",Georgia,serif;font-size:clamp(30px,4.4vw,58px);line-height:1.08;margin:18px 0 12px;letter-spacing:.03em}
h1 span{color:var(--gold2)}
.sub{max-width:830px;color:var(--muted);line-height:1.85;font-size:15px;margin:0}
.stats{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 0}
.stat{border:1px solid var(--line);background:rgba(17,24,36,.7);border-radius:999px;padding:9px 15px;font-size:12px;color:var(--muted)}
.stat b{color:var(--text);font-size:15px;margin-right:4px}
.stat.accent{border-color:rgba(216,180,92,.45);color:var(--gold2)}
.toolbar{position:sticky;top:0;z-index:20;background:rgba(7,10,16,.82);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.toolbar-in{width:min(1480px,92vw);margin:0 auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:12px 0}
.tabs{display:flex;gap:6px;flex-wrap:wrap}
.tab,.chip,.emotion{appearance:none;border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:8px;padding:8px 12px;font:inherit;font-size:12px;cursor:pointer;transition:.18s}
.tab:hover,.chip:hover,.emotion:hover{border-color:#43536b;color:var(--text)}
.tab.is-active{background:var(--gold);border-color:var(--gold);color:#14100a;font-weight:700}
.chip.is-active{border-color:var(--gold);color:var(--gold2);background:rgba(216,180,92,.1)}
.spacer{flex:1}
.search{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:8px;padding:7px 11px;background:rgba(13,19,29,.8);min-width:230px}
.search input{appearance:none;border:0;outline:0;background:transparent;color:var(--text);font:inherit;font-size:13px;width:100%}
.search input::placeholder{color:#657182}
.count{font-size:12px;color:var(--muted);white-space:nowrap}
main{padding:34px 0 70px}
section{margin:0 0 52px;scroll-margin-top:84px}
.section-head{display:flex;align-items:end;justify-content:space-between;gap:18px;margin:0 0 18px;border-bottom:1px solid var(--line);padding-bottom:12px}
.section-head h2{font-family:"Noto Serif SC","Songti SC",Georgia,serif;font-size:26px;margin:0;letter-spacing:.04em}
.section-head p{margin:0;color:var(--muted);font-size:12px;line-height:1.7;max-width:680px}
.grid{display:grid;gap:18px}
.char-grid{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.bg-grid{grid-template-columns:repeat(auto-fill,minmax(360px,1fr))}
.ev-grid{grid-template-columns:repeat(auto-fill,minmax(238px,1fr))}
.card{border:1px solid var(--line);border-radius:14px;background:linear-gradient(180deg,rgba(17,24,36,.92),rgba(9,13,20,.96));overflow:hidden;position:relative;transition:.2s;cursor:pointer}
.card:hover{transform:translateY(-3px);border-color:rgba(216,180,92,.55);box-shadow:0 18px 46px rgba(0,0,0,.45)}
.card::after{content:"";position:absolute;inset:0;border-radius:14px;pointer-events:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.portrait-wrap{aspect-ratio:3/4;background:
  radial-gradient(80% 60% at 50% 32%,rgba(216,180,92,.13),transparent 70%),
  repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 2px,transparent 2px 10px),
  #0a0f17;
  display:grid;place-items:center;padding:8px}
.portrait-img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))}
.bg-wrap,.ev-wrap{background:#070b11;overflow:hidden}
.bg-wrap{aspect-ratio:16/9}
.ev-wrap{aspect-ratio:4/3}
.bg-wrap img,.ev-wrap img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s ease}
.card:hover .bg-wrap img,.card:hover .ev-wrap img{transform:scale(1.035)}
.card-body{padding:14px 15px 15px}
.eyebrow{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);display:flex;align-items:center;gap:7px; flex-wrap:wrap}
.line{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 5px;border-radius:4px;font-size:10px;font-weight:800;letter-spacing:.06em;color:#0d1118}
.line-A{background:#d8b45c}.line-B{background:#6fb6c9}.line-C{background:#d88a9d}.line-AB{background:#b9a6d8}
h3{margin:8px 0 6px;font-size:18px;letter-spacing:.02em;line-height:1.3}
.desc{margin:0;color:var(--muted);font-size:12px;line-height:1.7;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.desc.small{font-size:11px;-webkit-line-clamp:2}
.refs{margin:0;color:var(--gold);font-size:10.5px;letter-spacing:.03em;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.emotions{display:flex;flex-wrap:wrap;gap:5px;margin-top:12px}
.emotion{padding:5px 8px;font-size:11px;border-radius:6px}
.emotion.is-active{border-color:var(--gold);background:rgba(216,180,92,.14);color:var(--gold2)}
.footer{border-top:1px solid var(--line);padding:26px 0 44px;color:var(--muted);font-size:12px;line-height:1.8}
.footer code{color:var(--gold2);background:rgba(216,180,92,.08);padding:2px 6px;border-radius:4px}
.hidden{display:none!important}
.modal{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:24px}
.modal[hidden]{display:none}
.modal-bg{position:absolute;inset:0;background:rgba(3,5,9,.86);backdrop-filter:blur(8px)}
.modal-panel{position:relative;width:min(1120px,94vw);max-height:90vh;overflow:auto;border:1px solid rgba(216,180,92,.4);border-radius:16px;background:#0b1018;box-shadow:0 30px 90px rgba(0,0,0,.7)}
.modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(11,16,24,.95);z-index:2}
.modal-title{font-size:16px;font-weight:700}
.modal-sub{color:var(--muted);font-size:11px;margin-top:2px}
.modal-close{appearance:none;border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:6px;padding:6px 10px;cursor:pointer;font:inherit}
.modal-body{padding:18px}
.modal-body img{max-width:100%;display:block;margin:0 auto;border-radius:8px}
.modal-desc{color:var(--muted);font-size:12.5px;line-height:1.8;margin:14px 0 0}
.modal-refs{color:var(--gold);font-size:11px;margin-top:8px;letter-spacing:.04em}
.emotion-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.emotion-grid figure{margin:0;border:1px solid var(--line);border-radius:10px;background:#080c12;padding:8px}
.emotion-grid img{width:100%;display:block}
.emotion-grid figcaption{text-align:center;color:var(--muted);font-size:11px;padding-top:4px}
.modal-nav{display:flex;justify-content:space-between;gap:10px;padding:0 18px 18px}
.modal-nav button{appearance:none;border:1px solid var(--line);background:transparent;color:var(--text);border-radius:8px;padding:9px 14px;cursor:pointer;font:inherit}
@media (max-width:760px){
  header{padding-top:36px}
  .toolbar-in{padding:10px 0}
  .search{min-width:0;width:100%}
  .spacer{display:none}
  .char-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
  .bg-grid{grid-template-columns:1fr}
  .ev-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
  .section-head{display:block}
  .section-head p{margin-top:6px}
  .modal{padding:10px}
}
.compare-grid{display:grid;gap:16px}
.compare-card{border:1px solid var(--line);border-radius:14px;background:linear-gradient(180deg,rgba(17,24,36,.92),rgba(9,13,20,.96));padding:14px}
.compare-head{display:flex;align-items:baseline;gap:10px;margin-bottom:10px;flex-wrap:wrap}
.compare-head h3{margin:0;font-size:17px}
.compare-head span{color:var(--muted);font-size:11px;letter-spacing:.08em}
.compare-panes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.compare-pane{margin:0;border:1px solid var(--line);border-radius:10px;background:#080c12;padding:6px;text-align:center}
.compare-pane img{width:100%;display:block;cursor:zoom-in}
.compare-pane.old{opacity:.72;border-color:rgba(255,255,255,.12)}
.compare-pane figcaption{color:var(--muted);font-size:10px;padding-top:6px;line-height:1.5}
.zoom-overlay{position:fixed;inset:0;z-index:90;background:rgba(3,5,9,.96);overflow:auto;padding:30px;cursor:zoom-out}
.zoom-overlay img{width:400%;max-width:none;display:block;margin:0 auto;image-rendering:auto}
@media (max-width:760px){.compare-panes{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
</head>
<body>
<header>
  <div class="wrap">
    <div class="kicker">GAVEL ECHO · ASSET PACK W-05</div>
    <h1>法槌回声 <span>素材包</span></h1>
    <p class="sub">SVG 代码生成：8 名跨线角色 × 8 种演出表情（含常态/紧张/崩坏三档）、6 张带景深的法庭/调查场景、20 件对照三线大纲的证物。全部原创路径与渐变，无外部版权素材；可直接被 W-01 引擎与 W-06 集成页引用。</p>
    <div class="stats">
      <div class="stat accent"><b>${counts.characters}</b>角色</div>
      <div class="stat"><b>${counts.portraitFiles}</b>立绘文件</div>
      <div class="stat"><b>${counts.emotions}</b>表情/角色</div>
      <div class="stat"><b>${counts.backgrounds}</b>场景</div>
      <div class="stat"><b>${counts.evidence}</b>证物</div>
      <div class="stat"><b>${data.counts.svgFiles}</b>SVG 总计</div>
    </div>
  </div>
</header>
<div class="toolbar">
  <div class="toolbar-in">
    <div class="tabs" role="tablist">
      <button class="tab is-active" data-tab="all" type="button">全部</button>
      <button class="tab" data-tab="character" type="button">角色</button>
      <button class="tab" data-tab="compare" type="button">新旧对比</button>
      <button class="tab" data-tab="background" type="button">场景</button>
      <button class="tab" data-tab="evidence" type="button">证物</button>
    </div>
    <div class="tabs" style="margin-left:6px">
      <button class="chip is-active" data-line="all" type="button">三线</button>
      <button class="chip" data-line="A" type="button">A 本格</button>
      <button class="chip" data-line="B" type="button">B 社会派</button>
      <button class="chip" data-line="C" type="button">C 荒诞</button>
    </div>
    <div class="spacer"></div>
    <label class="search"><span style="color:#657182">⌕</span><input id="q" type="search" placeholder="搜索角色 / 证物 / 场景引用…" autocomplete="off"></label>
    <div class="count" id="count"></div>
  </div>
</div>
<main class="wrap">
  <section id="compare" data-section="compare">
    <div class="section-head"><h2>新旧精度对比</h2><p>左一为 v1（480×640，24–32 path）；后三为 v2（720×960，≥80 path，defs 渐变 + 滤镜 + 发丝/衣褶/面部结构）。点击任意立绘查看 4× 放大，检查矢量无锯齿。</p></div>
    <div class="grid compare-grid">${compareCards}</div>
  </section>
  <section id="characters" data-section="character">
    <div class="section-head"><h2>角色立绘</h2><p>Q 版全身，透明底；每个角色含常态 / 紧张 / 崩坏 / 微笑 / 愤怒 / 震惊 / 冒汗 / 低落 8 张；三档核心差分可直接用于演出。点击卡片查看全部表情，卡片内按钮可直接切换。</p></div>
    <div class="grid char-grid">${charCards}</div>
  </section>
  <section id="backgrounds" data-section="background">
    <div class="section-head"><h2>场景背景</h2><p>1280×720；A/B 共用庄严法庭，C 线直播法庭；北堤雨夜、钟楼、档案馆、剧院后台覆盖三线调查段。</p></div>
    <div class="grid bg-grid">${bgCards}</div>
  </section>
  <section id="evidence" data-section="evidence">
    <div class="section-head"><h2>证物图</h2><p>480×360 证物卡；角标为所属线，底部为大纲引用 ID。20 件覆盖 A 线钟楼密室、B 线北堤旧案、C 线荒诞四案的核心物证。</p></div>
    <div class="grid ev-grid">${evCards}</div>
  </section>
</main>
<div class="footer"><div class="wrap">
  <div>生成命令：<code>node tools/gen-assets.mjs</code>　｜　清单：<a href="manifest.json">manifest.json</a>　｜　说明：<a href="README.md">README.md</a></div>
  <div style="margin-top:8px">素材许可：本项目原创 SVG，随仓库分发；禁止替换为外部版权资源。角色造型、场景与证物均为代码绘制，可继续用同一生成器扩展。</div>
</div></div>

<div class="modal" id="modal" hidden>
  <div class="modal-bg" data-close></div>
  <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-head">
      <div><div class="modal-title" id="modal-title"></div><div class="modal-sub" id="modal-sub"></div></div>
      <button class="modal-close" type="button" data-close>关闭 Esc</button>
    </div>
    <div class="modal-body" id="modal-body"></div>
    <div class="modal-nav"><button type="button" id="prev">← 上一件</button><button type="button" id="next">下一件 →</button></div>
  </div>
</div>

<script>
const DATA = ${json};
const state = { tab: "all", line: "all", q: "" };
const cards = Array.from(document.querySelectorAll(".card"));
const sections = Array.from(document.querySelectorAll("main section"));
const countEl = document.getElementById("count");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalSub = document.getElementById("modal-sub");
const modalBody = document.getElementById("modal-body");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
let modalList = [];
let modalIndex = 0;

function cardVisible(card) {
  const kindOk = state.tab === "all" || card.dataset.kind === state.tab;
  const line = card.dataset.line || "";
  const lineOk = state.line === "all" || line === state.line || line.split("/").includes(state.line);
  const qOk = !state.q || (card.dataset.search || "").includes(state.q);
  return kindOk && lineOk && qOk;
}

function apply() {
  let shown = 0;
  cards.forEach((card) => {
    const ok = cardVisible(card);
    card.classList.toggle("hidden", !ok);
    if (ok) shown++;
  });
  sections.forEach((section) => {
    if (section.id === "compare") return;
    const visible = Array.from(section.querySelectorAll(".card")).some((c) => !c.classList.contains("hidden"));
    section.classList.toggle("hidden", !visible);
  });
  countEl.textContent = "显示 " + shown + " / " + cards.length;
}

document.querySelectorAll(".tab[data-tab]").forEach((btn) => btn.addEventListener("click", () => {
  state.tab = btn.dataset.tab;
  document.querySelectorAll(".tab[data-tab]").forEach((b) => b.classList.toggle("is-active", b === btn));
  apply();
}));
document.querySelectorAll(".chip[data-line]").forEach((btn) => btn.addEventListener("click", () => {
  state.line = btn.dataset.line;
  document.querySelectorAll(".chip[data-line]").forEach((b) => b.classList.toggle("is-active", b === btn));
  apply();
}));
document.getElementById("q").addEventListener("input", (e) => {
  state.q = e.target.value.trim().toLowerCase();
  apply();
});

document.querySelectorAll(".char-card").forEach((card) => {
  card.addEventListener("click", (e) => {
    if (e.target.closest(".emotion")) return;
    const ch = DATA.characters.find((c) => card.dataset.search.startsWith(c.name.toLowerCase()) || card.querySelector("h3").textContent === c.name);
    if (ch) openCharacter(ch);
  });
  card.querySelectorAll(".emotion").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const img = card.querySelector(".portrait-img");
      const ch = DATA.characters.find((c) => c.name === card.querySelector("h3").textContent);
      if (!ch) return;
      const emo = ch.emotions.find((x) => x.id === btn.dataset.emotion);
      if (!emo) return;
      img.src = emo.file;
      img.alt = ch.name + " · " + emo.label;
      card.querySelectorAll(".emotion").forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });
});

document.querySelectorAll(".bg-card,.ev-card").forEach((card) => {
  card.addEventListener("click", () => {
    const name = card.querySelector("h3").textContent;
    const list = Array.from(document.querySelectorAll(card.classList.contains("bg-card") ? ".bg-card" : ".ev-card")).filter((c) => !c.classList.contains("hidden"));
    const idx = list.indexOf(card);
    const item = card.classList.contains("bg-card")
      ? DATA.backgrounds.find((x) => x.name === name)
      : DATA.evidence.find((x) => (x.short || x.name) === name);
    if (!item) return;
    openSingle(item, card.classList.contains("bg-card") ? "background" : "evidence", list, idx);
  });
});

function openCharacter(ch) {
  modalTitle.textContent = ch.name + " · " + ch.role;
  modalSub.textContent = ch.line + " 线 · " + ch.lineName + " · " + ch.emotions.length + " 种演出表情";
  modalBody.innerHTML = '<div class="emotion-grid">' + ch.emotions.map((e) =>
    '<figure><img src="' + e.file + '" alt="' + ch.name + " " + e.label + '"><figcaption>' + e.label + "</figcaption></figure>"
  ).join("") + '</div><p class="modal-desc">' + ch.desc + '</p><p class="modal-refs">' + ch.emotions.map((e) => e.file).join(" · ") + "</p>";
  modalList = []; modalIndex = 0;
  prevBtn.classList.add("hidden"); nextBtn.classList.add("hidden");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function openSingle(item, kind, list, idx) {
  modalList = list; modalIndex = idx;
  modalTitle.textContent = item.name;
  modalSub.textContent = kind === "background"
    ? (item.line + " 线 · " + item.tags.join(" · "))
    : (item.line + " 线 · " + item.kind.toUpperCase() + " · " + item.refs.join(" · "));
  modalBody.innerHTML = '<img src="' + item.file + '" alt="' + item.name + '"><p class="modal-desc">' + (item.desc || item.scenes.join(" / ")) + '</p>' +
    '<p class="modal-refs">' + (kind === "background" ? item.scenes.join(" / ") : item.refs.join(" · ")) + "</p>";
  prevBtn.classList.remove("hidden"); nextBtn.classList.remove("hidden");
  prevBtn.disabled = modalIndex <= 0; nextBtn.disabled = modalIndex >= modalList.length - 1;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  modalList = []; modalIndex = 0;
}
modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
prevBtn.addEventListener("click", () => { if (modalIndex > 0) { modalList[modalIndex - 1].click(); } });
nextBtn.addEventListener("click", () => { if (modalIndex < modalList.length - 1) { modalList[modalIndex + 1].click(); } });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") prevBtn.click();
  if (e.key === "ArrowRight") nextBtn.click();
});
document.querySelectorAll(".compare-pane img").forEach((img) => img.addEventListener("click", () => {
  const overlay = document.createElement("div");
  overlay.className = "zoom-overlay";
  overlay.innerHTML = '<img src="' + img.src + '" alt="' + img.alt + '">';
  overlay.addEventListener("click", () => overlay.remove());
  document.body.appendChild(overlay);
}));
apply();
</script>
</body>
</html>
`;
}
