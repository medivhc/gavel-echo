#!/usr/bin/env node
/* gavel-echo · 剧情线素材包生成入口（证物 / 人物立绘 / 调查段背景）
 * 用法：node tools/gen-story-assets.mjs
 * 输入：stories/line-{a,b,c}/story.yaml
 * 输出：assets/evidence/line-a|b|c/、assets/portraits/line-a|b|c/、assets/backgrounds/line-a|b|c/、
 *       assets/story-manifest.json、assets/preview-story.html
 * 说明：证物 id 与 story.yaml 一一对应；立绘复用 W-05 高精度 rig；背景含景深层。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAllStories } from "./asset-gen/story-source.mjs";
import { renderStoryCharacters } from "./asset-gen/story-characters.mjs";
import { renderStoryEvidence } from "./asset-gen/story-evidence.mjs";
import { renderStoryBackgrounds } from "./asset-gen/story-backgrounds.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");
const stories = loadAllStories(root);

function write(rel, content) {
  const full = path.join(assets, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

/* 清理旧的剧情线生成目录，避免残留过期文件。 */
for (const cat of ["evidence", "portraits", "backgrounds"]) {
  for (const dir of ["line-a", "line-b", "line-c"]) {
    fs.rmSync(path.join(assets, cat, dir), { recursive: true, force: true });
  }
}

const manifest = {
  generator: "tools/gen-story-assets.mjs",
  version: 4,
  criteria: {
    evidencePerLineMin: 25,
    charactersPerLineMin: 12,
    emotionsPerCharacter: 10,
    portraitViewBox: "960x1280",
    portraitMinPaths: 224,
    portraitMinGradients: 23,
    portraitMinFilters: 7,
    tierDifferentiation: ["normal", "tense", "breakdown"],
    expressionVariants: ["normal", "smile", "angry", "shock", "sweat", "sad", "smug", "think", "tense", "breakdown"],
    poseVariants: "4 court roles × 10 moods",
    backgroundDepth: 4,
    investigationFocus: true,
    investigationBackgrounds: "every investigation scene must map to a declared background"
  },
  lines: []
};

let totalFiles = 0;
for (const source of stories) {
  const ev = renderStoryEvidence(source);
  const ch = renderStoryCharacters(source);
  const bg = renderStoryBackgrounds(source);
  for (const f of [...ev.files, ...ch.files, ...bg.files]) {
    write(f.path, f.content);
    totalFiles++;
  }
  const inv = source.investigations.map((x) => {
    const bgRec = bg.manifest.find((b) => b.id === x.background);
    return {
      chapter: x.chapter,
      scene: x.scene,
      title: x.title,
      location: x.location,
      background: x.background,
      file: bgRec ? bgRec.file : null
    };
  });
  manifest.lines.push({
    key: source.line,
    dir: source.dir,
    title: source.title,
    label: source.label,
    source: "stories/" + source.dir + "/story.yaml",
    counts: {
      evidence: ev.manifest.length,
      characters: ch.manifest.length,
      backgrounds: bg.manifest.length,
      investigations: inv.length,
      portraitFiles: ch.files.length
    },
    evidence: ev.manifest,
    characters: ch.manifest,
    backgrounds: bg.manifest,
    investigations: inv
  });
}

fs.writeFileSync(path.join(assets, "story-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function previewHtml(data) {
  const counts = data.lines.map((l) => l.counts);
  const rows = data.lines.map((l) =>
    '<tr><td>' + esc(l.label) + '</td><td>' + esc(l.title) + '</td><td>' + l.counts.evidence + '</td><td>' + l.counts.characters +
    '</td><td>' + l.counts.portraitFiles + '</td><td>' + l.counts.backgrounds + '</td><td>' + l.counts.investigations + '</td></tr>'
  ).join("");
  const sections = data.lines.map((l) => {
    const ev = l.evidence.map((e) =>
      '<figure class="ev"><img loading="lazy" src="' + esc(e.file) + '" alt="' + esc(e.name) + '"><figcaption><b>' + esc(e.name) + '</b><code>' + esc(e.id) + '</code></figcaption></figure>'
    ).join("");
    const chars = l.characters.map((c) => {
      const pick = (id) => (c.emotions.find((e) => e.id === id) || c.emotions[0]).file;
      return '<article class="char"><div class="moods">' +
        '<img loading="lazy" src="' + esc(pick("normal")) + '" alt="' + esc(c.name) + ' 常态">' +
        '<img loading="lazy" src="' + esc(pick("smug")) + '" alt="' + esc(c.name) + ' 得意">' +
        '<img loading="lazy" src="' + esc(pick("think")) + '" alt="' + esc(c.name) + ' 沉思">' +
        '<img loading="lazy" src="' + esc(pick("tense")) + '" alt="' + esc(c.name) + ' 紧张">' +
        '<img loading="lazy" src="' + esc(pick("breakdown")) + '" alt="' + esc(c.name) + ' 崩坏"></div>' +
        '<h4>' + esc(c.name) + ' <code>' + esc(c.id) + '</code></h4><p>' + esc(c.role) + '</p></article>';
    }).join("");
    const bgs = l.backgrounds.map((b) => {
      const inv = (b.investigationScenes || []).map((x) => "第 " + x.chapter + " 章 · " + x.scene).join(" / ");
      return '<figure class="bg"><img loading="lazy" src="' + esc(b.file) + '" alt="' + esc(b.name) + '"><figcaption><b>' + esc(b.name) + '</b> <code>' + esc(b.id) + '</code>' +
        (inv ? '<span>调查段：' + esc(inv) + '</span>' : '') + '</figcaption></figure>';
    }).join("");
    return (
      '<section id="line-' + l.key + '"><h2>' + esc(l.label) + ' · 《' + esc(l.title) + '》</h2>' +
      '<p class="meta">证物 ' + l.counts.evidence + ' · 人物 ' + l.counts.characters + '（立绘文件 ' + l.counts.portraitFiles + '）· 背景 ' + l.counts.backgrounds +
      ' · 调查段 ' + l.counts.investigations + ' 章</p>' +
      '<h3>证物 SVG（' + l.counts.evidence + '）</h3><div class="grid ev-grid">' + ev + '</div>' +
      '<h3>人物立绘（' + l.counts.characters + ' 人 × 10 表情，展示常态/得意/沉思/紧张/崩坏）</h3><div class="grid char-grid">' + chars + '</div>' +
      '<h3>场景背景（' + l.counts.backgrounds + '）</h3><div class="grid bg-grid">' + bgs + '</div>' +
      '</section>'
    );
  }).join("");
  return (
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>gavel-echo · 剧情线素材包预览（A/B/C 三线）</title><style>' +
    'body{margin:0;background:#14110f;color:#ece5d8;font:14px/1.6 Noto Sans SC,PingFang SC,Microsoft YaHei,sans-serif}header{padding:24px 32px;border-bottom:1px solid #3a3028;background:#1d1815}' +
    'h1{margin:0 0 6px;font-size:22px;color:#e8c878}h2{font-size:19px;color:#e8c878;margin:0 0 4px}h3{margin:26px 0 10px;font-size:15px;color:#c9b48a}' +
    'header p{margin:4px 0;color:#b8ad98}main{padding:20px 32px 60px}section{margin:0 0 44px;padding:22px 24px;border:1px solid #3a3028;border-radius:12px;background:#1a1512}' +
    'table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #3a3028;padding:5px 12px;text-align:center}th{background:#241c17;color:#d8c090}' +
    '.meta{color:#b8ad98;margin:0 0 8px}.grid{display:grid;gap:12px}.ev-grid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}' +
    '.char-grid{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}.bg-grid{grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}' +
    'figure{margin:0;background:#120f0d;border:1px solid #332a23;border-radius:8px;overflow:hidden}figure img{display:block;width:100%;height:auto}' +
    'figcaption{padding:7px 9px;font-size:12px;display:flex;flex-direction:column;gap:2px}code{color:#c9a24c;font-size:11px;word-break:break-all}' +
    'figcaption span{color:#9aa6b2}.char{padding:8px;background:#120f0d;border:1px solid #332a23;border-radius:10px}' +
    '.moods{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;background:#0a0807;border-radius:6px;overflow:hidden}.moods img{width:100%;height:auto;display:block}' +
    '.char h4{margin:8px 0 2px;font-size:13px;color:#f0e6d2}.char p{margin:0;font-size:11px;color:#a89d88}' +
    'nav a{color:#e8c878;margin-right:14px;text-decoration:none}a:hover{text-decoration:underline}</style></head><body>' +
    '<header><h1>gavel-echo · 剧情线素材包（W-06 assets v4 · Round 4 高精度立绘）</h1>' +
    '<p>生成入口 <code>node tools/gen-story-assets.mjs</code> · 自检 <code>node tools/check-story-assets.mjs</code> · 全部 SVG 代码绘制、无外部位图/字体。</p>' +
    '<p><nav><a href="#summary">覆盖率总览</a><a href="#line-a">A 线</a><a href="#line-b">B 线</a><a href="#line-c">C 线</a></nav></p></header><main>' +
    '<section id="summary"><h2>覆盖率总览</h2><table><thead><tr><th>线</th><th>标题</th><th>证物</th><th>人物</th><th>立绘文件</th><th>背景</th><th>调查段</th></tr></thead><tbody>' +
    rows + '</tbody></table><p class="meta">立绘：960×1280，单角色 10 表情（normal / tense / breakdown 三档核心 + smile / angry / shock / sweat / sad / smug / think），每份 ≥224 path、23 渐变、7 滤镜；4 类法庭身份 × 10 种姿态变体、5 种服装层次与法庭表情微差分，三档核心各有专属表情光效层。背景：1280×720，data-depth=4 四级景深（天光远景剪影/体积光束/浮尘散景/地面光池倒影/双层虚化前景），调查段追加 investigation-focus 证物聚焦层。证物：480×360，id 与 story.yaml 一一对应。</p></section>' +
    sections + '</main></body></html>\n'
  );
}

fs.writeFileSync(path.join(assets, "preview-story.html"), previewHtml(manifest));

console.log("gavel-echo · 剧情线素材生成完成");
for (const l of manifest.lines) {
  console.log(
    "  " + l.dir + "  《" + l.title + "》  证物 " + l.counts.evidence +
    " · 人物 " + l.counts.characters + "（立绘 " + l.counts.portraitFiles + "）· 背景 " +
    l.counts.backgrounds + " · 调查段 " + l.counts.investigations
  );
}
console.log("  共写入 " + totalFiles + " 个 SVG · assets/story-manifest.json · assets/preview-story.html");
