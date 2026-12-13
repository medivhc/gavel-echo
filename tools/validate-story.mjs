#!/usr/bin/env node
/* gavel-echo · 剧本校验器
 * 用法：node tools/validate-story.mjs [stories/demo/story.yaml ...]
 * 默认校验 demo；复用 js/story.js 的引擎侧校验，再补充伏笔引用检查。
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const yaml = require("../vendor/js-yaml.min.js");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const storyPath = path.join(root, "js/story.js");
const source = fs.readFileSync(storyPath, "utf8");
const sandbox = { window: { Gavel: {} }, console };
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: "js/story.js" });
sandbox.window.jsyaml = yaml;
const { validate } = sandbox.window.Gavel.Story;

const files = process.argv.slice(2);
if (!files.length) files.push("stories/demo/story.yaml");

let failed = false;

for (const file of files) {
  const full = path.isAbsolute(file) ? file : path.join(root, file);
  process.stdout.write(`\n▶ ${path.relative(root, full) || file}\n`);
  let data;
  try {
    data = yaml.load(fs.readFileSync(full, "utf8"));
  } catch (e) {
    console.error(`  ✗ YAML 解析失败：${e.message}`);
    failed = true;
    continue;
  }

  // 1) 引擎侧结构校验
  try {
    validate(data);
  } catch (e) {
    console.error(`  ✗ ${e.message}`);
    failed = true;
    continue;
  }

  // 2) 伏笔引用检查（hintRefs / setupRefs）
  const evidence = new Set((data.evidence || []).map((e) => e.id));
  const scenes = new Set((data.scenes || []).map((s) => s.id));
  const statements = new Set();
  (data.scenes || []).forEach((s) => {
    (s.steps || []).forEach((st) => {
      if (st.type === "testimony") (st.statements || []).forEach((x) => statements.add(x.id));
    });
  });
  const hints = [];
  (data.turnabouts || []).forEach((t) => {
    [...(t.hintRefs || []), ...(t.setupRefs || [])].forEach((ref) => {
      const m = /^(evidence|scene|statement):(.+)$/.exec(ref);
      if (!m) {
        hints.push(`反转 ${t.id} 的伏笔引用格式错误：${ref}（应为 kind:id）`);
        return;
      }
      const [, kind, id] = m;
      if (kind === "evidence" && !evidence.has(id)) hints.push(`反转 ${t.id} 引用了不存在的证物：${ref}`);
      if (kind === "scene" && !scenes.has(id)) hints.push(`反转 ${t.id} 引用了不存在的场景：${ref}`);
      if (kind === "statement" && !statements.has(id)) hints.push(`反转 ${t.id} 引用了不存在的证言句：${ref}`);
    });
  });

  if (hints.length) {
    console.error("  ✗ 伏笔引用错误：\n    " + hints.join("\n    "));
    failed = true;
    continue;
  }

  // 3) 汇总与质量提示
  const turnabouts = data.turnabouts || [];
  const chapter = turnabouts.filter((t) => t.level === "chapter").length;
  const segment = turnabouts.length - chapter;
  const steps = (data.scenes || []).reduce((n, s) => n + (s.steps || []).length, 0);
  console.log(
    `  ✓ 结构合法：${data.scenes.length} 场景 / ${data.evidence.length} 证物 / ` +
    `${turnabouts.length} 逆转（章级 ${chapter} · 段级 ${segment}）/ ${steps} 顶层步骤`
  );
  if (!turnabouts.length) console.warn("  ! 没有登记任何 turnabout（反转）");
  if (turnabouts.length && chapter === 0) console.warn("  ! 没有 chapter 级大逆转");
  turnabouts.forEach((t, i) => {
    const no = String(i + 1).padStart(2, "0");
    console.log(`    No.${no} [${t.level}/${t.type}] ${t.title}  ← ${(t.hintRefs || []).length} 条伏笔`);
  });
}

if (failed) {
  console.error("\n校验失败。\n");
  process.exit(1);
} else {
  console.log("\n全部通过。\n");
}
