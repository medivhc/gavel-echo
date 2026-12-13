# gavel-echo

逆转裁判风格法庭剧游戏（Web 优先，Win/Android 浏览器可玩）。3 条不同风格剧情 × 每线 20 段反转。

- 引擎：纯 HTML5/JS（无构建链依赖），对话 / 证言询问 / 证物出示 / 威慑 / 矛盾指认 / 判决完整闭环
- 剧本：YAML 结构化，写作与引擎解耦，多路迭代
- 素材：SVG 代码生成（角色立绘、法庭背景、证物图）
- 品质标准：反转必须有公平伏笔（玩家可回溯发现线索），禁止天降设定

## 快速开始

```bash
cd /home/appen/repos/gavel-echo
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

> 必须通过 HTTP 访问：浏览器不允许 `file://` 页面 `fetch` 本地 YAML。

当前可玩内容：**Demo 第一章《停摆的第十二响》**（约 10–15 分钟）。
序章 → 现场调查（7 处）→ 三次证言（4 段反转，含 1 段章级大逆转）→ 判决 → 尾声。

## 操作

| 输入 | 行为 |
|---|---|
| 空格 / Enter / 点击画面 | 推进对话（打字中先显示全文） |
| ← / → | 证言上一句 / 下一句 |
| P / E | 威慑 / 出示证物 |
| 1–9 | 选项、调查点 |
| HUD | 法庭记录、快速存档、菜单 |

触屏：点击画面推进；证言底部 2×2 大按钮；证物与调查面板双列。

## 目录

```
index.html               入口
css/style.css            UI 主题与响应式
js/                      引擎（状态机 / UI / SVG / 音效 / 存档）
stories/schema.yaml      三线共用剧本 Schema v1
stories/demo/story.yaml  Demo 第一章
docs/schema.md           作者指南
docs/engine.md           引擎架构、存档、发布
docs/demo-walkthrough.md 验收路径（含剧透）
tools/validate-story.mjs 剧本校验器
```

## 剧本校验

```bash
node tools/validate-story.mjs
node tools/validate-story.mjs stories/<line>/story.yaml
```

校验结构、id 唯一性、所有角色/背景/证物/场景/证言/伏笔引用、嵌套步骤、反转 `hintRefs`。

## 发布

纯静态目录，直接把仓库根目录（或完整复制出的静态目录）放到 nexus `page-dir` / `.internal` 即可；无需构建、无需 Node 运行时。详见 [docs/engine.md](docs/engine.md#7-发布)。

## 第三方

- [js-yaml 4.1.0](https://github.com/nodeca/js-yaml)（MIT），仅用于解析剧本；许可证见 `vendor/js-yaml.LICENSE`。

## 分支

`wNN-<slug>`，只推分支，由协调者 squash 合并。详见 `AGENTS.md`。
