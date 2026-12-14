#!/usr/bin/env node
/* gavel-echo · W-05 素材精度检查
 * 用法：node tools/check-assets.mjs
 * 红线：立绘 viewBox ≥600×900、path ≥80、渐变/滤镜、normal/tense/breakdown 三档；
 *       背景必须有景深层；preview 必须有新旧对比区。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");
const manifest = JSON.parse(fs.readFileSync(path.join(assets, "manifest.json"), "utf8"));
const errors = [];
const warnings = [];
let portraitChecks = 0;
let minPaths = Infinity;
let minW = Infinity;
let minH = Infinity;

function read(p) { return fs.readFileSync(p, "utf8"); }
function count(s, re) { return (s.match(re) || []).length; }

for (const ch of manifest.characters) {
  const ids = ch.emotions.map((e) => e.id);
  ["normal", "tense", "breakdown"].forEach((tier) => {
    if (ids.indexOf(tier) < 0) errors.push(ch.id + " 缺少三档表情：" + tier);
  });
  for (const e of ch.emotions) {
    const file = path.join(assets, e.file);
    if (!fs.existsSync(file)) { errors.push("缺少立绘：" + e.file); continue; }
    const svg = read(file);
    const vb = svg.match(/viewBox="([^"]+)"/);
    if (!vb) { errors.push("缺少 viewBox：" + e.file); continue; }
    const nums = vb[1].trim().split(/[\s,]+/).map(Number);
    const w = nums[2], h = nums[3];
    minW = Math.min(minW, w); minH = Math.min(minH, h);
    if (!(w >= 600 && h >= 900)) errors.push(e.file + " viewBox " + w + "×" + h + "（要求 ≥600×900）");
    const paths = count(svg, /<path\b/g);
    minPaths = Math.min(minPaths, paths);
    if (paths < 80) errors.push(e.file + " path " + paths + "（要求 ≥80）");
    if (count(svg, /<(?:linear|radial)Gradient\b/g) < 4) errors.push(e.file + " 渐变不足 4 个");
    if (count(svg, /<filter\b/g) < 1) errors.push(e.file + " 缺少 filter");
    if (/<image\b|data:image\//.test(svg)) errors.push(e.file + " 含位图/外部图像");
    portraitChecks++;
  }
}

for (const bg of manifest.backgrounds) {
  const file = path.join(assets, bg.file);
  if (!fs.existsSync(file)) { errors.push("缺少背景：" + bg.file); continue; }
  const svg = read(file);
  if (!/data-depth="2"/.test(svg)) errors.push(bg.file + " 缺少景深层 data-depth");
  if (!/class="perspective"|depth-layers/.test(svg)) errors.push(bg.file + " 缺少透视/景深图层");
  if (count(svg, /<filter\b/g) < 1) errors.push(bg.file + " 缺少滤镜");
}

const previewFile = path.join(assets, "preview.html");
if (!fs.existsSync(previewFile)) errors.push("缺少 preview.html");
else {
  const preview = read(previewFile);
  if (!/新旧精度对比|新旧对比/.test(preview)) errors.push("preview.html 缺少新旧对比区");
  if (!/zoom-overlay|4×/.test(preview)) warnings.push("preview.html 未检测到 4× 放大入口");
}

console.log("gavel-echo · W-05 素材精度检查");
console.log("  立绘：" + portraitChecks + " 份；最小 viewBox " + minW + "×" + minH + "；最小 path " + minPaths);
console.log("  背景：" + manifest.backgrounds.length + " 张；证物：" + manifest.evidence.length + " 件");
if (warnings.length) warnings.forEach((w) => console.log("  WARN " + w));
if (errors.length) {
  errors.slice(0, 40).forEach((e) => console.log("  FAIL " + e));
  if (errors.length > 40) console.log("  ... 其余 " + (errors.length - 40) + " 项");
  console.log("\n精度检查未通过：" + errors.length + " 项。");
  process.exit(1);
}
console.log("\n精度检查通过：三档表情齐全，viewBox ≥600×900，path ≥80，渐变/滤镜/景深/对比页齐全。");
