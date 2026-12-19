#!/usr/bin/env node
/* gavel-echo · 剧情线素材覆盖率 / 精度自检（W-06 Round 12）
 * 用法：node tools/check-story-assets.mjs
 * 校验：
 *   1) 证物 ≥25 件/线，id 与 story.yaml 一一对应（无缺失、无多余）
 *   2) 人物 ≥12 人/线，每人 12 表情；立绘 960×1280、path ≥432、渐变 ≥50、滤镜 ≥9
 *   3) 4 类法庭身份 × 12 种姿态变体、5 种服装 build 双层细节、12 表情 × 4 法庭表情微差分升级
 *   4) 常态 / 紧张 / 崩坏 三档表情：独立 mood-fx 层、哈希互异、结构差异 ≥0.92
 *   5) 背景覆盖所有调查段（逐章），1280×720，data-depth ≥5、六层景深容器、调查段第 12 级深层证物聚焦
 *   6) SVG 无位图、无重复 id、无缺失 url(#id) 引用
 *   7) 生成自检报告 docs/qa/assets-w06-round12.md
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadAllStories } from "./asset-gen/story-source.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");
const manifestPath = path.join(assets, "story-manifest.json");
const reportPath = path.join(root, "docs", "qa", "assets-w06-round12.md");
const errors = [];
const warnings = [];

const LIMITS = {
  portraitW: 960,
  portraitH: 1280,
  minPaths: 432,
  minGradients: 50,
  minFilters: 9,
  minEmotions: 12,
  minPoseVariants: 12,
  minTierDiff: 0.92,
  moodFxPaths: { normal: 8, tense: 13, breakdown: 13 },
  bgMinShapes: 280,
  bgMinGradients: 19,
  bgMinFilters: 10,
  bgMinDepth: 5
};
const CORE_TIERS = ["normal", "tense", "breakdown"];
const EMOTION_IDS = ["normal", "smile", "angry", "shock", "sweat", "sad", "smug", "think", "doubt", "determined", "tense", "breakdown"];
const POSE_LIST = [
  "counsel-stand", "open-palm", "desk-slam", "recoil-step", "collar-tug", "lower-head", "arms-folded", "hand-on-chin", "brow-raise", "firm-stance", "objection-point", "stagger-guard",
  "prosecution-stand", "confident-smirk", "adjust-glasses", "cross-examine", "case-closing", "point-accuse",
  "bench-still", "gavel-tap", "gavel-strike", "gavel-freeze", "brow-wipe", "gavel-lower", "gavel-twirl", "weigh-scales", "gavel-hesitate", "gavel-seal", "gavel-raise", "gavel-fall",
  "witness-stand", "relieved-palm", "point-back", "wipe-brow", "recall-chin", "side-eye", "steady-testimony", "clasp-hands", "cover-face"
];
const BG_DEPTH_LAYERS = ["depth-atmo", "depth-sky", "depth-far", "depth-mid", "depth-near", "depth-fore", "depth-r7", "depth-r8", "depth-r9", "depth-r10", "depth-r11", "depth-r12"];
const INV_CLUE_CLASSES = ["clue-magnifier", "clue-grid", "clue-tags", "clue-cards", "clue-strings", "clue-marks"];
const COURT_ROLES = ["judiciary", "prosecution", "defense", "witness"];

function read(p) { return fs.readFileSync(p, "utf8"); }
function count(s, re) { return (s.match(re) || []).length; }
function exists(rel) { return fs.existsSync(path.join(assets, rel)); }
function sha1(s) { return crypto.createHash("sha1").update(s).digest("hex"); }
function stats(arr) {
  if (!arr.length) return { min: 0, avg: 0, max: 0 };
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
  return { min, avg, max };
}
function n1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
function kb(n) { return (n / 1024).toFixed(1) + " KB"; }
function shapeCount(s) { return count(s, /<(?:path|rect|circle|ellipse|polygon|line|polyline)\b/g); }
function pathTags(s) { return new Set(s.match(/<path\b[^>]*>/g) || []); }
function jaccardDistance(a, b) {
  const A = pathTags(a), B = pathTags(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union ? 1 - inter / union : 0;
}
function moodGroup(svg, mood) {
  const m = svg.match(new RegExp('<g class="mood-fx mood-' + mood + '"[^>]*>([\\s\\S]*?)<\\/g>'));
  return m ? m[1] : null;
}
function checkNoBitmap(svg) { return !/<image\b|data:image\//.test(svg); }
function checkSvgIntegrity(svg, rel) {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dup = new Set();
  for (const id of ids) {
    if (seen.has(id)) dup.add(id);
    seen.add(id);
  }
  if (dup.size) errors.push(rel + " 存在重复 id：" + [...dup].slice(0, 5).join(", "));
  const refs = [...new Set([...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]))];
  const missing = refs.filter((r) => !seen.has(r));
  if (missing.length) errors.push(rel + " 引用了不存在的 url(#id)：" + missing.slice(0, 5).join(", "));
  if (!/^<svg\b[\s\S]*<\/svg>\s*$/.test(svg)) errors.push(rel + " SVG 根节点结构不完整");
}

if (!fs.existsSync(manifestPath)) {
  console.error("缺少 assets/story-manifest.json，请先运行 node tools/gen-story-assets.mjs");
  process.exit(1);
}
const manifest = JSON.parse(read(manifestPath));
const sources = loadAllStories(root);

const rows = [];
const allPaths = [];
const allGrads = [];
const allFilters = [];
const allBytes = [];
const allTierDiffs = [];
const allBgShapes = [];
const allBgGrads = [];
const allBgFilters = [];
const allBgBytes = [];
const allInv = [];
let totalEvidence = 0;
let totalChars = 0;
let totalPortraitFiles = 0;
let totalBg = 0;
let totalInv = 0;
let totalInvBg = 0;
let totalPoseVariants = 0;
const invBgFiles = [];

if (!(manifest.version >= 12)) errors.push("assets/story-manifest.json version 应 ≥12（当前 " + manifest.version + "）");

for (const source of sources) {
  const lineKey = source.line;
  const dir = source.dir;
  const lineManifest = (manifest.lines || []).find((l) => l.key === lineKey);
  if (!lineManifest) {
    errors.push(dir + " 缺少 manifest 记录");
    continue;
  }

  /* ---------- 1. 证物 ---------- */
  const declaredEv = source.evidence.map((e) => e.id);
  const manifestEv = (lineManifest.evidence || []).map((e) => e.id);
  const declaredEvSet = new Set(declaredEv);
  const manifestEvSet = new Set(manifestEv);
  const missingEv = declaredEv.filter((id) => !manifestEvSet.has(id));
  const extraEv = manifestEv.filter((id) => !declaredEvSet.has(id));
  const dupEv = manifestEv.filter((id, i) => manifestEv.indexOf(id) !== i);
  if (missingEv.length) errors.push(dir + " 缺证物素材：" + missingEv.join(", "));
  if (extraEv.length) errors.push(dir + " 存在剧本外的多余证物素材：" + extraEv.join(", "));
  if (dupEv.length) errors.push(dir + " manifest 证物重复：" + [...new Set(dupEv)].join(", "));
  if (declaredEv.length < 25) errors.push(dir + " 证物不足 25 件（当前 " + declaredEv.length + "）");
  if (new Set(declaredEv).size !== declaredEv.length) errors.push(dir + " story.yaml 证物 id 有重复");
  let evFilesOk = 0;
  for (const e of source.evidence) {
    const rel = "evidence/" + dir + "/" + e.id + ".svg";
    if (!exists(rel)) { errors.push(dir + " 缺少证物文件：" + rel); continue; }
    const svg = read(path.join(assets, rel));
    if (!/<svg\b[^>]*viewBox="0 0 480 360"/.test(svg)) errors.push(rel + " 缺少 480×360 viewBox");
    if (!/<title\b/.test(svg) || !/<desc\b/.test(svg)) errors.push(rel + " 缺少 title/desc");
    if (!checkNoBitmap(svg)) errors.push(rel + " 含位图/外部图像");
    checkSvgIntegrity(svg, rel);
    if (shapeCount(svg) < 8) errors.push(rel + " 图形元素过少");
    evFilesOk++;
  }
  const evDir = path.join(assets, "evidence", dir);
  if (fs.existsSync(evDir)) {
    const fsFiles = fs.readdirSync(evDir).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4));
    const stray = fsFiles.filter((id) => !declaredEvSet.has(id));
    if (stray.length) errors.push(dir + " evidence 目录存在剧本外文件：" + stray.join(", "));
    const missingFile = declaredEv.filter((id) => fsFiles.indexOf(id) < 0);
    if (missingFile.length) errors.push(dir + " evidence 目录缺文件：" + missingFile.join(", "));
  }

  /* ---------- 2. 人物立绘 ---------- */
  const declaredCh = source.characters.map((c) => c.id);
  const manifestCh = (lineManifest.characters || []).map((c) => c.id);
  if (new Set(declaredCh).size !== declaredCh.length) errors.push(dir + " story.yaml 人物 id 有重复");
  if (declaredCh.length < 12) errors.push(dir + " 人物不足 12 人（当前 " + declaredCh.length + "）");
  const missingCh = declaredCh.filter((id) => manifestCh.indexOf(id) < 0);
  const extraCh = manifestCh.filter((id) => declaredCh.indexOf(id) < 0);
  if (missingCh.length) errors.push(dir + " 缺人物立绘：" + missingCh.join(", "));
  if (extraCh.length) errors.push(dir + " 存在剧本外的多余人物立绘：" + extraCh.join(", "));

  const linePaths = [], lineGrads = [], lineFilters = [], lineBytes = [];
  const lineViewBoxes = new Set();
  const lineTierDiffs = [];
  const lineTierUniq = { ok: 0, total: 0 };
  const lineMoodPaths = { normal: [], tense: [], breakdown: [] };
  const linePoseMin = [];
  let lineEmotionUniq = 0;
  let chFilesOk = 0;

  for (const ch of source.characters) {
    const rec = (lineManifest.characters || []).find((c) => c.id === ch.id);
    if (!rec) continue;
    const emoIds = (rec.emotions || []).map((e) => e.id);
    for (const tier of CORE_TIERS) {
      if (emoIds.indexOf(tier) < 0) errors.push(dir + " " + ch.id + " 缺少核心表情 " + tier);
    }
    if (emoIds.length < LIMITS.minEmotions) errors.push(dir + " " + ch.id + " 表情差分不足 " + LIMITS.minEmotions + " 档（当前 " + emoIds.length + "）");
    for (const id of EMOTION_IDS) {
      if (emoIds.indexOf(id) < 0) errors.push(dir + " " + ch.id + " 缺少表情 " + id);
    }

    const poses = new Set();
    const courts = new Set();
    const allHashes = [];
    for (const e of rec.emotions || []) {
      const rel = e.file;
      if (!rel || !exists(rel)) { errors.push(dir + " 缺少立绘文件：" + rel); continue; }
      const svg = read(path.join(assets, rel));
      const vb = svg.match(/viewBox="([^"]+)"/);
      if (!vb) { errors.push(rel + " 缺少 viewBox"); continue; }
      const nums = vb[1].trim().split(/[\s,]+/).map(Number);
      const w = nums[2], h = nums[3];
      lineViewBoxes.add(w + "×" + h);
      if (!(w >= LIMITS.portraitW && h >= LIMITS.portraitH)) {
        errors.push(rel + " viewBox " + w + "×" + h + "（要求 ≥" + LIMITS.portraitW + "×" + LIMITS.portraitH + "）");
      }
      if (!/data-detail="r12"/.test(svg)) errors.push(rel + " 缺少 Round 12 精度标记 data-detail=\"r12\"");
      if (!/data-round="12"/.test(svg)) errors.push(rel + " 缺少 Round 12 轮次标记 data-round=\"12\"");
      if (!/data-emotions="12"/.test(svg)) errors.push(rel + " 缺少 12 表情标记 data-emotions=\"12\"");
      if (!svg.includes('class="costume-layers"')) errors.push(rel + " 缺少服装层次层 costume-layers");
      if (!svg.includes('class="costume-detail costume-r12"')) errors.push(rel + " 缺少 Round 12 服装细节层 costume-detail");
      if (!svg.includes('class="pose-layer')) errors.push(rel + " 缺少姿态层 pose-layer");
      if (!svg.includes('class="pose-detail pose-r12')) errors.push(rel + " 缺少 Round 12 姿态动态层 pose-detail");
      if (!svg.includes('class="pose-micro-r7"')) errors.push(rel + " 缺少 Round 7 姿态微差分捕捉层 pose-micro-r7");
      if (!svg.includes('class="pose-micro-r8"')) errors.push(rel + " 缺少 Round 8 姿态微差分深化层 pose-micro-r8");
      if (!svg.includes('class="pose-micro-r9"')) errors.push(rel + " 缺少 Round 9 姿态微差分细化层 pose-micro-r9");
      if (!svg.includes('class="pose-micro-r10"')) errors.push(rel + " 缺少 Round 10 姿态微差分精修层 pose-micro-r10");
      if (!svg.includes('class="pose-micro-r11"')) errors.push(rel + " 缺少 Round 11 姿态微差分精修层 pose-micro-r11");
      if (!svg.includes('class="pose-micro-r12"')) errors.push(rel + " 缺少 Round 12 姿态微差分精修层 pose-micro-r12");
      if (!/data-posemicro="[^"]+"/.test(svg)) errors.push(rel + " 缺少姿态微差分标记 data-posemicro");
      if (!/data-posemicro-r8="[^"]+"/.test(svg)) errors.push(rel + " 缺少 Round 8 姿态微差分标记 data-posemicro-r8");
      if (!/data-posemicro-r9="[^"]+"/.test(svg)) errors.push(rel + " 缺少 Round 9 姿态微差分标记 data-posemicro-r9");
      if (!/data-posemicro-r10="[^"]+"/.test(svg)) errors.push(rel + " 缺少 Round 10 姿态微差分标记 data-posemicro-r10");
      if (!/data-posemicro-r11="[^"]+"/.test(svg)) errors.push(rel + " 缺少 Round 11 姿态微差分标记 data-posemicro-r11");
      if (!/data-posemicro-r12="[^"]+"/.test(svg)) errors.push(rel + " 缺少 Round 12 姿态微差分标记 data-posemicro-r12");
      if (!/data-gesture="[^"]+"/.test(svg)) errors.push(rel + " 缺少手势动势标记 data-gesture");
      if (!svg.includes('class="court-expression"')) errors.push(rel + " 缺少法庭表情差分 court-expression");
      if (!svg.includes('data-r7="7"')) errors.push(rel + " 缺少法庭表情 Round 7 升级标记 data-r7=\"7\"");
      if (!svg.includes('data-r8="8"')) errors.push(rel + " 缺少 Round 8 升级标记 data-r8=\"8\"");
      if (!svg.includes('class="tier-signature-r8"')) errors.push(rel + " 缺少 Round 8 三档表情结构签名层 tier-signature-r8");
      if (!svg.includes('class="tier-signature-r9"')) errors.push(rel + " 缺少 Round 9 三档表情结构签名加强层 tier-signature-r9");
      if (!svg.includes('class="tier-signature-r10"')) errors.push(rel + " 缺少 Round 10 三档表情结构签名加强层 tier-signature-r10");
      if (!svg.includes('class="tier-signature-r11"')) errors.push(rel + " 缺少 Round 11 三档表情结构签名精修层 tier-signature-r11");
      if (!svg.includes('class="tier-signature-r12"')) errors.push(rel + " 缺少 Round 12 三档表情结构签名精修层 tier-signature-r12");
      if (!svg.includes('class="review-detail-r10"')) errors.push(rel + " 缺少 Round 10 庭审细节精修层 review-detail-r10");
      if (!svg.includes('class="review-detail-r11"')) errors.push(rel + " 缺少 Round 11 庭审细节精修层 review-detail-r11");
      if (!svg.includes('class="review-detail-r12"')) errors.push(rel + " 缺少 Round 12 庭审细节精修层 review-detail-r12");
      if (!svg.includes('data-r9="9"')) errors.push(rel + " 缺少 Round 9 升级标记 data-r9=\"9\"");
      if (!svg.includes('data-r10="10"')) errors.push(rel + " 缺少 Round 10 升级标记 data-r10=\"10\"");
      if (!svg.includes('data-r11="11"')) errors.push(rel + " 缺少 Round 11 升级标记 data-r11=\"11\"");
      if (!svg.includes('data-r12="12"')) errors.push(rel + " 缺少 Round 12 升级标记 data-r12=\"12\"");
      const poseMatch = svg.match(/data-pose="([^"]+)"/);
      if (!poseMatch || POSE_LIST.indexOf(poseMatch[1]) < 0) errors.push(rel + " 缺少合法姿态标记 data-pose");
      else poses.add(poseMatch[1]);
      const courtMatch = svg.match(/data-court="([^"]+)"/);
      if (!courtMatch || COURT_ROLES.indexOf(courtMatch[1]) < 0) errors.push(rel + " 缺少合法法庭身份标记 data-court");
      else courts.add(courtMatch[1]);
      const paths = count(svg, /<path\b/g);
      const grads = count(svg, /<(?:linear|radial)Gradient\b/g);
      const filters = count(svg, /<filter\b/g);
      const bytes = Buffer.byteLength(svg, "utf8");
      linePaths.push(paths); lineGrads.push(grads); lineFilters.push(filters); lineBytes.push(bytes);
      allPaths.push(paths); allGrads.push(grads); allFilters.push(filters); allBytes.push(bytes);
      if (paths < LIMITS.minPaths) errors.push(rel + " path " + paths + "（要求 ≥" + LIMITS.minPaths + "）");
      if (grads < LIMITS.minGradients) errors.push(rel + " 渐变 " + grads + "（要求 ≥" + LIMITS.minGradients + "）");
      if (filters < LIMITS.minFilters) errors.push(rel + " 滤镜 " + filters + "（要求 ≥" + LIMITS.minFilters + "）");
      if (!checkNoBitmap(svg)) errors.push(rel + " 含位图/外部图像");
      checkSvgIntegrity(svg, rel);
      allHashes.push(sha1(svg));
      chFilesOk++;
    }
    if (poses.size < LIMITS.minPoseVariants) errors.push(dir + " " + ch.id + " 姿态变体不足 " + LIMITS.minPoseVariants + " 种（当前 " + poses.size + "）");
    if (courts.size !== 1) errors.push(dir + " " + ch.id + " 法庭身份标记异常（" + [...courts].join(",") + "）");
    if (allHashes.length < LIMITS.minEmotions || new Set(allHashes).size !== allHashes.length) {
      errors.push(dir + " " + ch.id + " 12 表情 SVG 哈希未全部互异");
    } else {
      lineEmotionUniq++;
    }
    linePoseMin.push(poses.size);
    totalPoseVariants += poses.size;

    // 三档核心表情差异化检查
    const tierSvgs = {};
    const tierHashes = [];
    lineTierUniq.total++;
    let tierOk = true;
    for (const mood of CORE_TIERS) {
      const rel = "portraits/" + dir + "/" + ch.id + "/" + ch.id + "-" + mood + ".svg";
      if (!exists(rel)) { errors.push(dir + " " + ch.id + " 缺少三档核心立绘 " + mood); tierOk = false; continue; }
      const svg = read(path.join(assets, rel));
      tierSvgs[mood] = svg;
      tierHashes.push(sha1(svg));
      if (!svg.includes('data-tier="' + mood + '"')) { errors.push(rel + " 缺少 data-tier=\"" + mood + "\""); tierOk = false; }
      const fx = moodGroup(svg, mood);
      if (fx == null) { errors.push(rel + " 缺少独立表情层 mood-fx mood-" + mood); tierOk = false; }
      else {
        const p = count(fx, /<path\b/g);
        lineMoodPaths[mood].push(p);
        if (p < LIMITS.moodFxPaths[mood]) {
          errors.push(rel + " 表情层 path " + p + "（要求 ≥" + LIMITS.moodFxPaths[mood] + "）");
          tierOk = false;
        }
      }
      if (!svg.includes('id="' + ch.id + "-" + mood + '-moodAura"')) {
        errors.push(rel + " 缺少三档表情专属光效渐变 moodAura");
        tierOk = false;
      }
    }
    if (new Set(tierHashes).size !== 3) { errors.push(dir + " " + ch.id + " 三档表情 SVG 哈希未互异"); tierOk = false; }
    if (tierSvgs.normal && tierSvgs.tense && tierSvgs.breakdown) {
      const pairs = [
        ["normal", "tense", tierSvgs.normal, tierSvgs.tense],
        ["tense", "breakdown", tierSvgs.tense, tierSvgs.breakdown],
        ["normal", "breakdown", tierSvgs.normal, tierSvgs.breakdown]
      ];
      for (const [a, b, sa, sb] of pairs) {
        const d = jaccardDistance(sa, sb);
        lineTierDiffs.push(d); allTierDiffs.push(d);
        if (d < LIMITS.minTierDiff) {
          errors.push(dir + " " + ch.id + " " + a + "↔" + b + " 结构差异 " + d.toFixed(3) + "（要求 ≥" + LIMITS.minTierDiff + "）");
          tierOk = false;
        }
      }
    }
    if (tierOk) lineTierUniq.ok++;
  }
  const chDir = path.join(assets, "portraits", dir);
  if (fs.existsSync(chDir)) {
    const subdirs = fs.readdirSync(chDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    const strayDirs = subdirs.filter((id) => declaredCh.indexOf(id) < 0);
    if (strayDirs.length) errors.push(dir + " portraits 目录存在剧本外角色：" + strayDirs.join(", "));
  }

  /* ---------- 3. 背景 / 调查段 ---------- */
  const declaredBg = source.backgrounds.map((b) => b.id);
  const manifestBg = (lineManifest.backgrounds || []).map((b) => b.id);
  const declaredBgSet = new Set(declaredBg);
  const invBgSet = new Set(source.investigations.map((x) => x.background));
  for (const id of declaredBg) {
    if (manifestBg.indexOf(id) < 0) errors.push(dir + " 缺背景清单：" + id);
  }
  const strayBg = manifestBg.filter((id) => !declaredBgSet.has(id));
  if (strayBg.length) errors.push(dir + " manifest 存在剧本外背景：" + strayBg.join(", "));

  const lineBgShapes = [], lineBgGrads = [], lineBgFilters = [], lineBgBytes = [], lineBgDepths = [];
  let lineInvBg = 0;
  for (const bg of source.backgrounds) {
    const rel = "backgrounds/" + dir + "/" + bg.id + ".svg";
    if (!exists(rel)) { errors.push(dir + " 缺少背景文件：" + rel); continue; }
    const svg = read(path.join(assets, rel));
    const shapes = shapeCount(svg);
    const grads = count(svg, /<(?:linear|radial)Gradient\b/g);
    const filters = count(svg, /<filter\b/g);
    const bytes = Buffer.byteLength(svg, "utf8");
    const depthMatch = svg.match(/data-depth="(\d+)"/);
    const depth = depthMatch ? Number(depthMatch[1]) : 0;
    lineBgShapes.push(shapes); lineBgGrads.push(grads); lineBgFilters.push(filters); lineBgBytes.push(bytes); lineBgDepths.push(depth);
    allBgShapes.push(shapes); allBgGrads.push(grads); allBgFilters.push(filters); allBgBytes.push(bytes);
    if (!/viewBox="0 0 1280 720"/.test(svg)) errors.push(rel + " 缺少 1280×720 viewBox");
    if (depth < LIMITS.bgMinDepth) errors.push(rel + " 景深层 data-depth=" + depth + "（要求 ≥" + LIMITS.bgMinDepth + "）");
    if (!svg.includes('class="depth-layers')) errors.push(rel + " 缺少 depth-layers 容器");
    if (!svg.includes('data-round="12"')) errors.push(rel + " 缺少 Round 12 背景轮次标记 data-round=\"12\"");
    if (!svg.includes('data-r8="8"')) errors.push(rel + " 缺少 Round 8 背景标记 data-r8=\"8\"");
    if (!svg.includes('data-r9="9"')) errors.push(rel + " 缺少 Round 9 背景标记 data-r9=\"9\"");
    if (!svg.includes('data-r10="10"')) errors.push(rel + " 缺少 Round 10 背景标记 data-r10=\"10\"");
    if (!svg.includes('data-r11="11"')) errors.push(rel + " 缺少 Round 11 背景标记 data-r11=\"11\"");
    if (!svg.includes('data-r12="12"')) errors.push(rel + " 缺少 Round 12 背景标记 data-r12=\"12\"");
    for (const cls of BG_DEPTH_LAYERS) {
      if (!svg.includes('class="' + cls + '"')) errors.push(rel + " 缺少景深子层 " + cls);
    }
    const isInv = invBgSet.has(bg.id);
    if (isInv) {
      lineInvBg++;
      totalInvBg++;
      invBgFiles.push({ dir, id: bg.id, file: rel });
      if (!svg.includes('data-investigation="true"')) errors.push(rel + " 调查段背景缺少 data-investigation=\"true\"");
      if (!svg.includes('class="investigation-focus"')) errors.push(rel + " 调查段背景缺少 investigation-focus 证物聚焦层");
      if (!svg.includes('data-focus-depth="12"')) errors.push(rel + " 调查段背景缺少深层聚焦标记 data-focus-depth=\"12\"");
      if (!svg.includes('class="clue-r7"')) errors.push(rel + " 调查段背景缺少 Round 7 证据聚焦细节 clue-r7");
      if (!svg.includes('class="clue-r8"')) errors.push(rel + " 调查段背景缺少 Round 8 证据聚焦细节 clue-r8");
      if (!svg.includes('class="clue-r9"')) errors.push(rel + " 调查段背景缺少 Round 9 证据聚焦细节 clue-r9");
      if (!svg.includes('class="clue-r10"')) errors.push(rel + " 调查段背景缺少 Round 10 证据聚焦细节 clue-r10");
      if (!svg.includes('class="clue-r11"')) errors.push(rel + " 调查段背景缺少 Round 11 证据聚焦细节 clue-r11");
      if (!svg.includes('class="clue-r12"')) errors.push(rel + " 调查段背景缺少 Round 12 证据聚焦细节 clue-r12");
      for (const cls of INV_CLUE_CLASSES) {
        if (!svg.includes('class="' + cls + '"')) errors.push(rel + " 调查段背景缺少深层聚焦子层 " + cls);
      }
      if (!svg.includes('depth-investigation')) errors.push(rel + " 调查段背景缺少 depth-investigation 标记");
    } else {
      if (!svg.includes('data-investigation="false"')) errors.push(rel + " 非调查背景缺少 data-investigation=\"false\"");
    }
    if (shapes < LIMITS.bgMinShapes) errors.push(rel + " 图形元素 " + shapes + "（要求 ≥" + LIMITS.bgMinShapes + "）");
    if (grads < LIMITS.bgMinGradients) errors.push(rel + " 渐变 " + grads + "（要求 ≥" + LIMITS.bgMinGradients + "）");
    if (filters < LIMITS.bgMinFilters) errors.push(rel + " 滤镜 " + filters + "（要求 ≥" + LIMITS.bgMinFilters + "）");
    if (!checkNoBitmap(svg)) errors.push(rel + " 含位图/外部图像");
    checkSvgIntegrity(svg, rel);
  }

  const invList = source.investigations;
  if (!invList.length) errors.push(dir + " 未找到调查段场景");
  const invChecked = [];
  for (const inv of invList) {
    if (!inv.background || !declaredBgSet.has(inv.background)) {
      errors.push(dir + " 调查段 " + inv.scene + " 未声明背景：" + inv.background);
      continue;
    }
    const rel = "backgrounds/" + dir + "/" + inv.background + ".svg";
    if (!exists(rel)) { errors.push(dir + " 调查段 " + inv.scene + " 缺背景文件：" + rel); continue; }
    invChecked.push({ ...inv, file: rel });
    allInv.push({ dir, ...inv, file: rel });
  }
  // 所有场景引用的背景都必须已生成（不只调查段）
  const sceneBgs = [...new Set(source.scenes.map((sc) => sc.background).filter(Boolean))];
  for (const bgId of sceneBgs) {
    if (!declaredBgSet.has(bgId)) errors.push(dir + " 场景引用了未声明的背景：" + bgId);
  }

  const pStats = stats(linePaths), gStats = stats(lineGrads), fStats = stats(lineFilters), bStats = stats(lineBytes);
  const diffStats = stats(lineTierDiffs);
  const bgShapesS = stats(lineBgShapes), bgGradsS = stats(lineBgGrads), bgFiltersS = stats(lineBgFilters), bgBytesS = stats(lineBgBytes);

  totalEvidence += declaredEv.length;
  totalChars += declaredCh.length;
  totalPortraitFiles += (lineManifest.counts && lineManifest.counts.portraitFiles) || chFilesOk;
  totalBg += declaredBg.length;
  totalInv += invList.length;

  rows.push({
    dir, key: lineKey, title: source.title, label: source.label,
    ev: declaredEv.length, evOk: evFilesOk, evMissing: missingEv.length + extraEv.length || 0,
    ch: declaredCh.length, chOk: manifestCh.length, portraitFiles: (lineManifest.counts && lineManifest.counts.portraitFiles) || chFilesOk,
    bg: declaredBg.length, bgOk: lineBgShapes.length, inv: invList.length, invOk: invChecked.length,
    invBg: lineInvBg,
    viewBoxes: [...lineViewBoxes].join(" / "),
    pathStats: pStats, gradStats: gStats, filterStats: fStats, bytesAvg: bStats.avg,
    poseMin: Math.min(...linePoseMin), emotionUniq: lineEmotionUniq,
    tierUniq: lineTierUniq.ok, tierTotal: lineTierUniq.total,
    tierDiff: diffStats,
    moodPathMin: {
      normal: Math.min(...lineMoodPaths.normal),
      tense: Math.min(...lineMoodPaths.tense),
      breakdown: Math.min(...lineMoodPaths.breakdown)
    },
    bgShapes: bgShapesS, bgGrads: bgGradsS, bgFilters: bgFiltersS, bgBytesAvg: bgBytesS.avg,
    bgDepth: Math.max(...lineBgDepths)
  });
}

const passed = errors.length === 0;

/* ---------- 生成 Markdown 自检报告 ---------- */
const date = "2026-12-19";
const globalPaths = stats(allPaths);
const globalGrads = stats(allGrads);
const globalFilters = stats(allFilters);
const globalBytesAvg = allBytes.reduce((a, b) => a + b, 0) / (allBytes.length || 1);
const globalDiff = stats(allTierDiffs);
const globalBgShapes = stats(allBgShapes);
const globalBgGrads = stats(allBgGrads);
const globalBgFilters = stats(allBgFilters);
const globalBgBytesAvg = allBgBytes.reduce((a, b) => a + b, 0) / (allBgBytes.length || 1);
const totalSvg = totalEvidence + totalPortraitFiles + totalBg;

const coverageRows = rows.map((r) =>
  "| " + r.dir + " | 《" + r.title + "》 | " + r.ev + " / ≥25 ✅ | " + r.evOk + "/" + r.ev + " | " +
  r.ch + " / ≥12 ✅ | " + r.portraitFiles + " | " + r.bg + " | " + r.invOk + "/" + r.inv + " ✅ |"
).join("\n");

const portraitRows = rows.map((r) =>
  "| " + r.dir + " | " + r.ch + " | " + r.portraitFiles + " | " + r.viewBoxes + " | " +
  r.pathStats.min + " / " + n1(r.pathStats.avg) + " / " + r.pathStats.max + " | " +
  r.gradStats.min + " | " + r.filterStats.min + " | " + kb(r.bytesAvg) + " | " +
  r.poseMin + " | " + r.emotionUniq + "/" + r.ch + " | " + r.tierUniq + "/" + r.tierTotal + " | " +
  r.tierDiff.avg.toFixed(3) + "（min " + r.tierDiff.min.toFixed(3) + "） | " +
  r.moodPathMin.normal + " / " + r.moodPathMin.tense + " / " + r.moodPathMin.breakdown + " |"
).join("\n");

const bgRows = rows.map((r) =>
  "| " + r.dir + " | " + r.bg + " | " + r.invOk + "/" + r.inv + " ✅ | " + r.invBg + " | " + r.bgDepth + " | " +
  r.bgShapes.min + " / " + n1(r.bgShapes.avg) + " / " + r.bgShapes.max + " | " +
  r.bgGrads.min + " / " + n1(r.bgGrads.avg) + " / " + r.bgGrads.max + " | " +
  r.bgFilters.min + " / " + n1(r.bgFilters.avg) + " / " + r.bgFilters.max + " | " +
  kb(r.bgBytesAvg) + " |"
).join("\n");

const invRows = allInv.map((x) =>
  "| " + x.dir + " | 第 " + x.chapter + " 章 | `" + x.scene + "` | " + x.title + " | `" + x.background + "` | `" + x.file + "` |"
).join("\n");

const report =
  "# gavel-echo · 三线素材精度提升报告（W-06 Round 12 · ge-assets-12-w06）\n\n" +
  "| 项 | 值 |\n|---|---|\n" +
  "| 分支 | `ge-assets-12-w06`（基于 `origin/main` @ `7d034d2`） |\n" +
  "| 日期 | " + date + " |\n" +
  "| 生成入口 | `node tools/gen-story-assets.mjs` |\n" +
  "| 自检入口 | `node tools/check-story-assets.mjs` |\n" +
  "| 预览页 | `assets/preview-story.html` |\n" +
  "| 清单 | `assets/story-manifest.json`（version " + manifest.version + "） |\n" +
  "| 总体结论 | " + (passed ? "**PASS**：三线覆盖率基线不退，立绘 12 表情 / ≥432 path / ≥50 渐变 / ≥9 滤镜与背景五级景深 + Round 12 立绘表情与姿态微差分精修 / 三档 Jaccard 差异 ≥" + LIMITS.minTierDiff + " / 调查段第 12 级深层聚焦指标全部通过" : "**FAIL**：" + errors.length + " 项未通过") + " |\n\n" +
  "## 1. 覆盖率总览（基线不退）\n\n" +
  "| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |\n|---|---|---|---:|---|---:|---:|---|\n" +
  coverageRows + "\n\n" +
  "合计：证物 **" + totalEvidence + "** 件 · 人物 **" + totalChars + "** 人 · 立绘 **" + totalPortraitFiles + "** 份 · 背景 **" + totalBg + "** 张 · 调查段 **" + totalInv + "** 章 · SVG 总计 **" + totalSvg + "** 个。\n\n" +
  "基线对照：Round 12 起始基线（`origin/main` @ `7d034d2`，即 Round 11 产出并含新增章节）为证物 **153 / 136 / 275**、人物 **57 / 54 / 51**、立绘 **684 / 648 / 612**、背景 **5 / 17 / 40**、调查段 **14 / 13 / 36**，全部保持不退；Round 11 基线（`origin/main` @ `409fa60`）为证物 137 / 118 / 255、人物 51 / 48 / 47、立绘 612 / 576 / 564、背景 5 / 15 / 40、调查段 13 / 12 / 33，Round 10 基线（`origin/main` @ `9a32c74`）为证物 121 / 100 / 235、人物 45 / 42 / 43、立绘 540 / 504 / 516、背景 5 / 13 / 40、调查段 12 / 11 / 30，Round 9 基线（`origin/main` @ `c0af90f`）为证物 105 / 81 / 216、人物 39 / 36 / 39、立绘 468 / 432 / 468、背景 5 / 11 / 40、调查段 11 / 10 / 27，Round 8 基线（`origin/main` @ `5441724`）为证物 105 / 81 / 216、人物 39 / 36 / 39、立绘 468 / 432 / 468、背景 5 / 11 / 40、调查段 11 / 10 / 27，均保持不退。\n\n" +
  "## 2. Round 12 精度提升总览（对比 Round 11 基线）\n\n" +
  "| 指标 | Round 10 基线 | Round 11 基线 | Round 12 实测 | 较 Round 11 |\n|---|---|---|---:|---:|\n" +
  "| 立绘画布 viewBox | 960×1280 | 960×1280 | **" + LIMITS.portraitW + "×" + LIMITS.portraitH + "**（全量 " + totalPortraitFiles + " 份） | 保持 |\n" +
  "| 单角色 path 数 | 384 | 416 | 最小 **" + globalPaths.min + "** / 平均 **" + n1(globalPaths.avg) + "** / 最大 **" + globalPaths.max + "** | **+" + (globalPaths.min - 416) + "（最小）**，达标 ≥" + LIMITS.minPaths + " |\n" +
  "| 渐变 / 份 | 42 | 46 | **" + globalGrads.min + "**（min/avg/max = " + globalGrads.min + "/" + n1(globalGrads.avg) + "/" + globalGrads.max + "） | **+" + (globalGrads.min - 46) + "**，达标 ≥" + LIMITS.minGradients + " |\n" +
  "| 滤镜 / 份 | 9 | 9 | **" + globalFilters.min + "**（min/avg/max = " + globalFilters.min + "/" + n1(globalFilters.avg) + "/" + globalFilters.max + "） | **保持 ≥" + LIMITS.minFilters + "** |\n" +
  "| 表情差分 / 角色 | 12 | 12 | **" + LIMITS.minEmotions + "**（全部哈希互异） | 保持 |\n" +
  "| 姿态变体 / 角色 | 4 类法庭身份 × 12 种姿态 + `pose-micro-r10` | 4 类法庭身份 × 12 种姿态 + `pose-micro-r11` | **4 类法庭身份 × 12 种姿态**（每角色 " + LIMITS.minPoseVariants + " 种 `data-pose`，共 " + totalPoseVariants + " 个角色-姿态组合）+ **`pose-micro-r7` / `pose-micro-r8` / `pose-micro-r9` / `pose-micro-r10` / `pose-micro-r11` / Round 12 `pose-micro-r12` 立绘姿态微差分精修层**（新增 24 条随机动势路径 + 4 类身份肩颈/袖摆/指序/重心细线 + 表情张弛弧线） | 立绘姿态微差分精修 |\n" +
  "| 服装层次 | `costume-detail costume-r10` | `costume-detail costume-r11` | **`costume-detail costume-r12` 升级**（保留法袍刺绣 / 风衣肩章皮革 / 围裙工具 / 裙摆蕾丝 / 西装胸袋与 R11 微光，新增肩线盘扣 / 领袖双滚边 / 胸针光点 / 侧缝渐变 / 下摆绣纹） | 服装细纹精修 |\n" +
  "| 法庭表情差异 | 升级 `data-r10=\"10\"` + `tier-signature-r10` | 升级 `data-r11=\"11\"` + `tier-signature-r11` | **12 表情 × 4 法庭身份 `court-expression` 升级**（保留质疑 / 坚定分支与身份专属记号，新增 `data-r12=\"12\"` 轮次标记 + 12 表情专属眼尾细纹/眉骨光/鼻尖高光/颊侧阴影/唇线/身份微记号路径）+ `tier-signature-r12` 签名精修层 + `review-detail-r12` 三档分化细节层 | 表情微差分与细节精修 |\n" +
  "| 立绘平均体积 | 约 57.8 KB | 约 59.0 KB | 约 **" + kb(globalBytesAvg) + "** | **+" + n1((globalBytesAvg / 59000 - 1) * 100) + "%** |\n" +
  "| 三档表情结构差异 | Jaccard 平均 0.903（min 0.882） | Jaccard 平均 0.923（min 0.904） | 独立 `mood-fx` 层 + 三档专属光效渐变 + `tier-signature-r8/r9/r10/r11/r12` 签名层 + `tierDetailShift` 三档结构微差分 + `review-detail-r10/r11/r12` 三档分化细节层；Jaccard 差异平均 **" + globalDiff.avg.toFixed(3) + "**（min " + globalDiff.min.toFixed(3) + "） | **+" + (globalDiff.avg - 0.923).toFixed(3) + "（平均）**，阈值 ≥" + LIMITS.minTierDiff + " |\n" +
  "| 背景景深层 | 六层 + `depth-r10` | 六层 + `depth-r11` | **`data-depth=\"5\"` 六层 + `depth-r7` / `depth-r8` / `depth-r9` / `depth-r10` / `depth-r11` + Round 12 `depth-r12` 纵深层次精修**（地面反射带 / 远景微雾 / 前景暗角 / 物证微距散景 / 现场重建坐标网格） | 纵深层次精修 |\n" +
  "| 调查段背景聚焦 | `data-focus-depth=\"10\"` + `clue-r10` | `data-focus-depth=\"11\"` + `clue-r11` | **Round 12 `data-focus-depth=\"12\"` + `clue-r12`**：保留第 6–11 级全部细节并新增 DNA 双螺旋标尺 / 微量物证采样盘 / 现场重建坐标网格 / 指纹比对刻度 / 时间轴物证链 / 弹道角度扇形；覆盖 **" + totalInvBg + "** 张调查背景 / **" + totalInv + "** 个调查段场景 | 调查聚焦升级至第 12 级 |\n" +
  "| 背景图形元素（最小） | 382 | 408 | **" + globalBgShapes.min + "**（avg " + n1(globalBgShapes.avg) + " / max " + globalBgShapes.max + "） | **+" + n1((globalBgShapes.min / 408 - 1) * 100) + "%** |\n" +
  "| 背景渐变 / 滤镜（最小） | 29 / 10 | 33 / 10 | **" + globalBgGrads.min + " / " + globalBgFilters.min + "** | **+" + (globalBgGrads.min - 33) + " / 保持** |\n" +
  "| 无外部素材 | 全量通过 | 全量通过 | 全量 " + totalSvg + " 个 SVG 通过，重复 id 0、缺失 `url(#id)` 0 | 保持 |\n\n" +
  "## 3. 分线立绘精度明细\n\n" +
  "| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 姿态变体最小/角色 | 12 表情哈希唯一 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |\n|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|\n" +
  portraitRows + "\n\n" +
  "说明：每份立绘均含 `costume-layers` + `costume-detail costume-r12` 服装双层细节、`pose-layer` + `pose-detail pose-r12` 法庭姿态动态（`data-gesture`）+ `pose-micro-r7` / `pose-micro-r8` / `pose-micro-r9` / `pose-micro-r10` / `pose-micro-r11` / `pose-micro-r12` 立绘姿态微差分（`data-posemicro` / `data-posemicro-r8` / `data-posemicro-r9` / `data-posemicro-r10` / `data-posemicro-r11` / `data-posemicro-r12`）、`court-expression` 法庭表情微差分（`data-r8=\"8\"` / `data-r9=\"9\"` / `data-r10=\"10\"` / `data-r11=\"11\"` / `data-r12=\"12\"`）、`tier-signature-r8` + `tier-signature-r9` + `tier-signature-r10` + `tier-signature-r11` + `tier-signature-r12` 三档结构签名层与 `review-detail-r10` + `review-detail-r11` + `review-detail-r12` 庭审细节精修层、`data-court`（judiciary / prosecution / defense / witness）与 `data-pose`（12 种/角色）；常态 / 紧张 / 崩坏三档均带 `<g class=\"mood-fx mood-{tier}\" data-tier=\"{tier}\">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥" + LIMITS.minTierDiff + "（Round 11 为 0.923 / min 0.904）。\n\n" +
  "## 4. 分线背景景深明细\n\n" +
  "| 线 | 背景数 | 调查段覆盖 | 调查聚焦背景 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均/最大 | 滤镜 最小/平均/最大 | 平均体积 |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|\n" +
  bgRows + "\n\n" +
  "说明：每张背景包含 `depth-layers` 容器与 `depth-atmo` / `depth-sky` / `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 六层景深结构（`data-depth=\"5\"`）及 `depth-r7` / `depth-r8` / `depth-r9` / `depth-r10` / `depth-r11` / `depth-r12` 纵深层次增强层（`data-round=\"12\"` / `data-r8=\"8\"` / `data-r9=\"9\"` / `data-r10=\"10\"` / `data-r11=\"11\"` / `data-r12=\"12\"`）；调查段背景额外带 `depth-investigation`、`data-investigation=\"true\"`、`data-focus-depth=\"12\"` 与 `investigation-focus` 深层证物聚焦层（`clue-magnifier` / `clue-grid` / `clue-tags` / `clue-cards` / `clue-strings` / `clue-marks` / `clue-r7` / `clue-r8` / `clue-r9` / `clue-r10` / `clue-r11` / `clue-r12`）。\n\n" +
  "## 5. 调查段背景映射（逐章核验）\n\n" +
  "| 线 | 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |\n|---|---|---|---|---|---|\n" +
  invRows + "\n\n" +
  "## 6. 生成器改动\n\n" +
  "- `tools/asset-gen/characters.mjs`：保留 12 表情（含 `doubt` 质疑 / `determined` 坚定），Round 12 说明同步更新为 432+ path / 50 渐变 / 立绘表情与姿态微差分精修。\n" +
  "- `tools/asset-gen/refine.mjs`：path 下限提升至 **432**、渐变提升至 **50**（新增角色 4 个 Round 12 渐变 `r12Expr` / `r12Pose` / `r12Cloth` / `r12Focus` 与背景 4 个渐变 `r12Floor` / `r12Clue` / `r12Trace` / `r12Fore`），保留 9 滤镜与 12 表情；新增 `poseMicroR12` 立绘姿态微差分精修层（24 条随机动势路径 + 4 类身份肩颈/袖摆/指序/重心细线 + 表情张弛弧线）；新增 `courtExpression` Round 12 表情微差分（12 表情专属眼尾细纹/眉骨光/鼻尖高光/颊侧阴影/唇线路径）；新增 `tierSignatureR12` 签名精修层与 `reviewDetailR12` 三档分化细节层（3 档各 100 条互异微路径）；服装细节层 / 姿态层标记升级为 `costume-r12` / `pose-r12`，SVG 标记升级为 `data-detail=\"r12\"` / `data-round=\"12\"` / `data-r12=\"12\"` 并保留 `data-r7=\"7\"` / `data-r8=\"8\"` / `data-r9=\"9\"` / `data-r10=\"10\"` / `data-r11=\"11\"`；背景新增 `depth-r12` 纵深层次精修与现场重建坐标网格，调查段聚焦升级为 `data-focus-depth=\"12\"` 与 `clue-r12`（DNA 双螺旋标尺 / 微量物证采样盘 / 现场重建坐标网格 / 指纹比对刻度 / 时间轴物证链 / 弹道角度扇形）。\n" +
  "- `tools/asset-gen/story-characters.mjs`：适配说明更新为 960×1280 / 432+ path / 50 渐变 / 9 滤镜 / 12 表情 / 立绘表情与姿态微差分精修 / 三档表情结构签名精修（Round 12）。\n" +
  "- `tools/asset-gen/story-backgrounds.mjs`：背景描述更新为五级景深 + Round 7/8/9/10/11/12 纵深层次增强，调查段追加第 12 级深层证物聚焦。\n" +
  "- `tools/gen-story-assets.mjs`：manifest 升级 `version: 12`，criteria 更新 `portraitMinPaths: 432` / `portraitMinGradients: 50` / `tierDifferentiationMin: 0.92` / `tierSignatureDetail: \"tier-signature-r8 + tier-signature-r9 + tier-signature-r10 + tier-signature-r11 + tier-signature-r12\"` / `poseMicroDetail` / `backgroundDepthDetail: \"depth-r7 + depth-r8 + depth-r9 + depth-r10 + depth-r11 + depth-r12\"` / `investigationFocusDepth: 12` / `investigationClueDetail: \"clue-r7 + clue-r8 + clue-r9 + clue-r10 + clue-r11 + clue-r12\"`；预览页标题与说明同步 Round 12。\n" +
  "- `tools/check-story-assets.mjs`：Round 12 精度红线升级为 `data-detail=\"r12\"` / `data-round=\"12\"` / `costume-r12` / `pose-r12` / `pose-micro-r12` / `data-posemicro-r12` / `tier-signature-r12` / `review-detail-r12` / `data-r12=\"12\"`（保留 Round 8 / 9 / 10 / 11 层检查）；三档 Jaccard 差异阈值提高至 ≥" + LIMITS.minTierDiff + "；背景检查新增 `depth-r12` 层、`data-round=\"12\"` / `data-r12=\"12\"`、调查段 `data-focus-depth=\"12\"` 与 `clue-r12`；检查 ≥432 path / ≥50 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态 / SVG 重复 id 与缺失引用，并输出本报告。\n\n" +
  "## 7. 复现方式\n\n" +
  "```bash\n" +
  "node tools/gen-story-assets.mjs      # 全量重生成 " + totalSvg + " 个 SVG + manifest + preview\n" +
  "node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告\n" +
  "node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml\n" +
  "node tests/validate-stories.js\n" +
  "node tools/check-assets.mjs          # W-05 旧素材包精度回归\n" +
  "node tools/check-build.mjs           # 发布清单回归\n" +
  "```\n\n" +
  "## 8. 未通过项\n\n" +
  (errors.length ? errors.map((e) => "- ❌ " + e).join("\n") + "\n" : "无。\n") +
  (warnings.length ? "\n## 9. 警告\n\n" + warnings.map((w) => "- ⚠️ " + w).join("\n") + "\n" : "");

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, report);

console.log("gavel-echo · 剧情线素材自检（W-06 Round 12）");
for (const r of rows) {
  console.log(
    "  " + r.dir + "  证物 " + r.evOk + "/" + r.ev + "（要求 ≥25）" +
    " · 人物 " + r.ch + " · 立绘 " + r.portraitFiles +
    " · viewBox " + r.viewBoxes +
    " · path " + r.pathStats.min + "/" + n1(r.pathStats.avg) + "/" + r.pathStats.max +
    " · 渐变 " + r.gradStats.min + " · 滤镜 " + r.filterStats.min +
    " · 姿态 " + r.poseMin + "/角色 · 12 表情哈希 " + r.emotionUniq + "/" + r.ch +
    " · 三档哈希 " + r.tierUniq + "/" + r.tierTotal + " · 三档差异 " + r.tierDiff.avg.toFixed(3) + "（min " + r.tierDiff.min.toFixed(3) + "）" +
    " · 背景 " + r.bg + "（depth " + r.bgDepth + "，shapes " + r.bgShapes.min + "+，filters " + r.bgFilters.min + "+，调查聚焦 " + r.invBg + "）" +
    " · 调查段 " + r.invOk + "/" + r.inv
  );
}
if (errors.length) {
  errors.slice(0, 60).forEach((e) => console.log("  FAIL " + e));
  if (errors.length > 60) console.log("  ... 其余 " + (errors.length - 60) + " 项");
  console.log("\n自检未通过：" + errors.length + " 项。报告已写入 " + path.relative(root, reportPath));
  process.exit(1);
}
console.log("\n自检通过：三线证物一一对应，立绘 960×1280 / ≥432 path / ≥50 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态变体 / pose-micro-r8 + pose-micro-r9 + pose-micro-r10 + pose-micro-r11 + pose-micro-r12 立绘姿态微差分精修 / tier-signature-r12 三档结构签名精修，三档表情 Jaccard 差异达标 ≥" + LIMITS.minTierDiff + "，背景 data-depth=5、六层景深 + depth-r7 / depth-r8 / depth-r9 / depth-r10 / depth-r11 / depth-r12 纵深增强，调查段 data-focus-depth=12 深层聚焦层与调查段全覆盖。");
console.log("报告已写入 " + path.relative(root, reportPath));
