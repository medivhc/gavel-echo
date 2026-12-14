#!/usr/bin/env node
/* gavel-echo · W-05 素材包生成入口
 * 用法：node tools/gen-assets.mjs
 * 输出：assets/portraits/**、assets/backgrounds/**、assets/evidence/**、assets/manifest.json、assets/preview.html
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS, EMOTIONS, renderAllCharacters, characterManifest } from "./asset-gen/characters.mjs";
import { BACKGROUNDS, renderAllBackgrounds, backgroundManifest } from "./asset-gen/backgrounds.mjs";
import { EVIDENCE, renderAllEvidence, evidenceManifest } from "./asset-gen/evidence.mjs";
import { renderPreview } from "./asset-gen/preview.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");

function write(rel, content) {
  const file = path.join(assets, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

const portraitFiles = renderAllCharacters();
const backgroundFiles = renderAllBackgrounds();
const evidenceFiles = renderAllEvidence();

/* 保留 v1 的 8 张常态立绘用于 preview 新旧对比（仅首次生成时拷贝） */
const legacyDir = path.join(assets, "legacy-v1", "portraits");
if (!fs.existsSync(path.join(legacyDir, "lin-che", "lin-che-normal.svg"))) {
  for (const ch of CHARACTERS) {
    const from = path.join(assets, "portraits", ch.id, ch.id + "-normal.svg");
    if (!fs.existsSync(from)) continue;
    const to = path.join(legacyDir, ch.id, ch.id + "-normal.svg");
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
}

for (const f of [...portraitFiles, ...backgroundFiles, ...evidenceFiles]) write(f.path, f.content);

const manifest = {
  name: "gavel-echo asset pack",
  work: "W-05",
  version: "2.0.0",
  generatedAt: new Date().toISOString().slice(0, 10),
  generator: "node tools/gen-assets.mjs",
  license: "Original SVG, generated in-repo. No third-party image/font assets.",
  styleGuide: "style-guide.md",
  canvas: {
    portrait: [720, 960],
    background: [1280, 720],
    evidence: [480, 360]
  },
  quality: {
    portraitViewBox: [720, 960],
    minPathsPerPortrait: 80,
    emotionTiers: ["normal", "tense", "breakdown"],
    features: ["multiLayerGradients", "rimLight", "castShadow", "hairStrands", "clothFolds", "faceStructure", "filters", "backgroundDepth"]
  },
  counts: {
    characters: CHARACTERS.length,
    emotions: EMOTIONS.length,
    portraitFiles: portraitFiles.length,
    backgrounds: BACKGROUNDS.length,
    evidence: EVIDENCE.length,
    svgFiles: portraitFiles.length + backgroundFiles.length + evidenceFiles.length
  },
  emotions: EMOTIONS,
  characters: characterManifest(),
  backgrounds: backgroundManifest(),
  evidence: evidenceManifest()
};

write("manifest.json", JSON.stringify(manifest, null, 2) + "\n");
write("preview.html", renderPreview(manifest));

const total = manifest.counts.svgFiles;
console.log("gavel-echo W-05 assets");
console.log("  characters : " + manifest.counts.characters + " (" + manifest.counts.portraitFiles + " files)");
console.log("  backgrounds: " + manifest.counts.backgrounds);
console.log("  evidence   : " + manifest.counts.evidence);
console.log("  svg total  : " + total);
console.log("  preview    : assets/preview.html");
console.log("  manifest   : assets/manifest.json");
