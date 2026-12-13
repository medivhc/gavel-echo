#!/usr/bin/env node
/* gavel-echo · 静态发布打包
 * 用法：node tools/package.mjs [输出目录，默认 dist]
 * 只复制运行期文件（含 vendor/），复制后执行 check-build 自检。
 * 不生成哈希、不压缩、不改写 HTML：产出目录可直接放 nexus page-dir / .internal。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(process.argv[2] || "dist");

const FILES = ["index.html", "favicon.svg", "manifest.webmanifest", "sw.js"];
const DIRS = ["css", "js", "vendor", "stories", "icons"];
/* W-05 素材包不参与运行时（引擎用 js/art.js 程序化生成）；如需发布素材预览页，单独拷贝 assets/。 */

if (out === root || out === path.dirname(root)) {
  console.error("拒绝覆盖仓库根目录，请指定子目录，例如 dist。");
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const rel of FILES) {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) {
    console.error("缺少发布文件：" + rel);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(out, rel));
}
for (const dir of DIRS) {
  const src = path.join(root, dir);
  if (!fs.existsSync(src)) {
    console.error("缺少发布目录：" + dir);
    process.exit(1);
  }
  fs.cpSync(src, path.join(out, dir), { recursive: true });
}

const files = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else files.push(path.relative(out, p));
  }
})(out);

const bytes = files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log("gavel-echo · 发布包");
console.log("  输出：" + out);
console.log("  文件：" + files.length + " 个 · " + (bytes / 1024).toFixed(1) + " KB");
console.log("  vendor：" + fs.readdirSync(path.join(out, "vendor")).filter((f) => f.endsWith(".min.js")).join(", "));

const check = spawnSync(process.execPath, [path.join(root, "tools/check-build.mjs"), out], { stdio: "inherit" });
if (check.status !== 0) {
  console.error("发布包自检失败，请勿上线。");
  process.exit(check.status || 1);
}
