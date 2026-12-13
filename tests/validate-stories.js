/* 剧本校验：node tests/validate-stories.js [file...] */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ctx = { console: console };
ctx.window = ctx;
ctx.jsyaml = require("../vendor/js-yaml.min.js");
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/story.js"), "utf8"), ctx);

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, out);
    else if (d.name === "story.yaml") out.push(p);
  });
  return out;
}

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : walk(path.join(__dirname, "../stories"), []);

let bad = 0;
files.forEach(function (file) {
  try {
    const data = ctx.jsyaml.load(fs.readFileSync(file, "utf8"));
    ctx.Gavel.Story.validate(data);
    console.log("  ok  " + path.relative(process.cwd(), file) + "  (" + data.scenes.length + " scenes)");
  } catch (e) {
    bad++;
    console.error("  FAIL " + file + "\n" + e.message);
  }
});
if (bad) process.exit(1);
console.log("stories valid: " + files.length);
