/* gavel-echo · 剧情线素材源加载器
 * 从 stories/line-{a,b,c}/story.yaml 读取证物 / 人物 / 背景 / 调查段清单，
 * 保证生成素材的 id 与剧本声明一一对应。
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const yaml = require("../../vendor/js-yaml.min.js");

export const LINES = [
  { key: "a", dir: "line-a", label: "A 线 · 本格推理" },
  { key: "b", dir: "line-b", label: "B 线 · 社会派" },
  { key: "c", dir: "line-c", label: "C 线 · 荒诞喜剧" }
];

/* line-c 剧本用色名；其余线直接用十六进制。 */
export const NAMED_PALETTES = {
  amber: "#d9a441",
  crimson: "#b23a48",
  gray: "#9aa6b2",
  yellow: "#e0c34a",
  brown: "#a0784f",
  orange: "#d17b49",
  olive: "#8a9a5b",
  silver: "#c9d6df",
  cyan: "#3b9fb2",
  wheat: "#d8b46a",
  golden: "#e0b84a",
  indigo: "#5b6fb0",
  teal: "#3f8f8a",
  slate: "#6b7a8f",
  tan: "#c9a06a",
  umber: "#8a6a4f",
  violet: "#7a5ea8",
  burgundy: "#8a3b48",
  green: "#4f9a6a"
};

export function resolveColor(value, fallback = "#c8a24c") {
  if (!value) return fallback;
  const v = String(value).trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v;
  return NAMED_PALETTES[v.toLowerCase()] || fallback;
}

export function loadStory(root, lineInfo) {
  const file = path.join(root, "stories", lineInfo.dir, "story.yaml");
  const story = yaml.load(fs.readFileSync(file, "utf8"));
  const scenes = story.scenes || [];
  const investigationScenes = scenes.filter((sc) => {
    return (
      (sc.steps || []).some((st) => st && st.type === "investigation") ||
      /investigation/i.test(sc.id || "") ||
      /^调查|调查段/.test(sc.title || "")
    );
  });
  const investigations = investigationScenes.map((sc, index) => ({
    chapter: index + 1,
    scene: sc.id,
    title: sc.title || sc.id,
    location: sc.location || sc.title || sc.id,
    background: sc.background,
    day: sc.day == null ? null : sc.day
  }));
  return {
    line: lineInfo.key,
    dir: lineInfo.dir,
    label: lineInfo.label,
    title: (story.meta && story.meta.title) || lineInfo.dir,
    story,
    evidence: story.evidence || [],
    characters: story.characters || [],
    backgrounds: story.backgrounds || [],
    scenes,
    investigations
  };
}

export function loadAllStories(root) {
  return LINES.map((info) => loadStory(root, info));
}
