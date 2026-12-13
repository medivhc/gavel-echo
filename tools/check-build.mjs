#!/usr/bin/env node
/* gavel-echo · 发布清单自检（零依赖，Node 18+）
 * 用法：
 *   node tools/check-build.mjs                 # 检查仓库
 *   node tools/check-build.mjs dist            # 检查打包目录
 *   node tools/check-build.mjs --root dist     # 同上
 *   node tools/check-build.mjs --json          # 机器可读
 *
 * 重点：vendor/js-yaml.min.js 与 LICENSE 必须存在，且必须在 js/story.js 前加载。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const argv = process.argv.slice(2);
const json = argv.includes("--json");
const rootIdx = argv.indexOf("--root");
const positional = argv.find((a, i) => !a.startsWith("-") && !(rootIdx >= 0 && i === rootIdx + 1));
const root = path.resolve(rootIdx >= 0 ? argv[rootIdx + 1] : (positional || REPO));

const errors = [];
const warnings = [];
const checked = new Set();

function abs(rel) { return path.join(root, rel); }
function exists(rel) { return fs.existsSync(abs(rel)); }
function read(rel) { return fs.readFileSync(abs(rel), "utf8"); }
function note(rel) {
  checked.add(rel);
  const full = abs(rel);
  if (!fs.existsSync(full)) { errors.push("缺少文件：" + rel); return null; }
  const st = fs.statSync(full);
  if (st.isFile() && st.size === 0) { errors.push("空文件：" + rel); return null; }
  return st;
}

/* 1. 运行期必需文件（显式白名单，vendor 在列） */
const REQUIRED = [
  "index.html", "favicon.svg", "manifest.webmanifest", "sw.js",
  "css/style.css", "css/presentation.css",
  "js/art.js", "js/audio.js", "js/music.js", "js/save.js", "js/presentation.js",
  "js/mechanism.js", "js/story.js", "js/ui.js", "js/game.js", "js/main.js", "js/pwa.js",
  "vendor/js-yaml.min.js", "vendor/js-yaml.LICENSE",
  "stories/schema.yaml", "stories/demo/story.yaml", "stories/mechanisms/story.yaml",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"
];
REQUIRED.forEach(note);

/* 2. index.html 引用与启动顺序 */
let html = "";
if (exists("index.html")) {
  html = read("index.html");
  const refs = [];
  const refRe = /\b(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = refRe.exec(html))) refs.push(m[1]);
  refs.forEach((ref) => {
    if (/^(https?:)?\/\//.test(ref) || ref.startsWith("data:") || ref.startsWith("#")) return;
    if (ref.startsWith("/")) { errors.push("使用了根路径（子目录部署会 404）：" + ref); return; }
    note(ref.split("?")[0].split("#")[0]);
  });

  const scripts = [];
  const scriptRe = /<script\b[^>]*\bsrc="([^"]+)"/g;
  while ((m = scriptRe.exec(html))) scripts.push(m[1].split("?")[0]);
  const vi = scripts.indexOf("vendor/js-yaml.min.js");
  if (vi < 0) errors.push("index.html 未加载 vendor/js-yaml.min.js（YAML 解析会失败）");
  else {
    ["js/story.js", "js/main.js"].forEach((after) => {
      const ai = scripts.indexOf(after);
      if (ai >= 0 && vi > ai) errors.push("vendor/js-yaml.min.js 必须在 " + after + " 之前加载");
    });
  }
  if (scripts.indexOf("js/main.js") < 0) errors.push("index.html 未加载 js/main.js");
}

/* 3. js/ 下所有脚本必须被 index.html 引用 */
if (exists("js")) {
  const scripts = [];
  const scriptRe = /<script\b[^>]*\bsrc="([^"]+)"/g;
  let m;
  while ((m = scriptRe.exec(html))) scripts.push(m[1].split("?")[0]);
  fs.readdirSync(abs("js")).filter((f) => f.endsWith(".js")).forEach((f) => {
    if (scripts.indexOf("js/" + f) < 0) errors.push("js/ 脚本未被引用（可能漏打包）：js/" + f);
  });
}

/* 4. sw.js CORE */
if (exists("sw.js")) {
  const sw = read("sw.js");
  const block = sw.match(/const CORE\s*=\s*\[([\s\S]*?)\];/);
  if (!block) errors.push("sw.js 未找到 CORE 预缓存清单");
  else {
    const urls = [...block[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    if (!urls.length) errors.push("sw.js CORE 为空");
    if (urls.indexOf("./vendor/js-yaml.min.js") < 0) errors.push("sw.js CORE 未包含 ./vendor/js-yaml.min.js");
    urls.forEach((u) => {
      if (/^(https?:)?\/\//.test(u)) return;
      const rel = u.replace(/^\.\//, "");
      if (!rel || rel === "/" || rel.endsWith("/")) return;
      note(rel);
    });
  }
}

/* 5. manifest 图标 */
if (exists("manifest.webmanifest")) {
  try {
    const manifest = JSON.parse(read("manifest.webmanifest"));
    (manifest.icons || []).forEach((icon) => note(icon.src));
    if (!(manifest.icons || []).length) errors.push("manifest 没有 icons");
    ["name", "short_name", "start_url", "display", "theme_color"].forEach((key) => {
      if (!manifest[key]) errors.push("manifest 缺少 " + key);
    });
    if (manifest.start_url && /^\//.test(manifest.start_url)) errors.push("manifest start_url 使用了根路径");
  } catch (e) {
    errors.push("manifest.webmanifest 不是合法 JSON：" + e.message);
  }
}

/* 6. vendor 内容 */
let vendorNames = [];
if (exists("vendor")) {
  vendorNames = fs.readdirSync(abs("vendor")).filter((f) => f.endsWith(".min.js"));
  if (!vendorNames.length) errors.push("vendor/ 下没有 *.min.js（YAML 解析会直接失败）");
  vendorNames.forEach((f) => {
    const rel = "vendor/" + f;
    const st = note(rel);
    if (st && st.size < 1024) errors.push("vendor 文件过小，可能被截断：" + rel);
    if (st && st.size >= 1024 && !/jsyaml/.test(read(rel))) errors.push("vendor 文件未检测到 jsyaml 导出：" + rel);
  });
  if (vendorNames.indexOf("js-yaml.min.js") >= 0 && !exists("vendor/js-yaml.LICENSE")) {
    errors.push("缺少 vendor/js-yaml.LICENSE");
  }
} else {
  errors.push("缺少 vendor/ 目录（js-yaml 与许可证必须一起发布）");
}

/* 7. 剧本最小结构 */
["stories/demo/story.yaml", "stories/mechanisms/story.yaml"].forEach((rel) => {
  if (!exists(rel)) return;
  const text = read(rel);
  ["meta:", "scenes:"].forEach((key) => {
    if (text.indexOf(key) < 0) errors.push("剧本缺少 " + key + "：" + rel);
  });
});

const result = {
  root,
  ok: errors.length === 0,
  checked: [...checked].sort(),
  errors,
  warnings
};
if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log("gavel-echo · 发布清单自检");
  console.log("  目录：" + (path.relative(REPO, root) || "."));
  console.log("  文件：" + result.checked.length + " 个");
  if (warnings.length) warnings.forEach((w) => console.log("  WARN " + w));
  if (errors.length) {
    errors.forEach((e) => console.log("  FAIL " + e));
    console.log("\n发布自检未通过：" + errors.length + " 项。");
  } else {
    console.log("  vendor：" + (vendorNames.join(", ") || "无") + "（含 LICENSE）");
    console.log("  index.html 引用、SW 预缓存、manifest、剧本：齐全");
    console.log("\n发布自检通过。");
  }
}
process.exit(errors.length ? 1 : 0);
