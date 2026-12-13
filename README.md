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

机制验收试炼场（ACCEPTANCE A5/A7–A11、B7–B10、B13）：
`http://127.0.0.1:8765/index.html?story=stories/mechanisms/story.yaml`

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
stories/mechanisms/story.yaml  机制试炼场（验收用）
docs/mechanisms.md       机制层写法与 ACCEPTANCE 对照
docs/schema.md           作者指南
docs/engine.md           引擎架构、存档、发布
docs/demo-walkthrough.md 验收路径（含剧透）
tools/validate-story.mjs 剧本校验器（旧版）
tests/                   机制单测 / 全剧本校验 / CDP E2E
```

## 剧本校验

```bash
node tests/mechanism.test.js        # 机制判定纯逻辑
node tests/validate-stories.js      # 全部剧本 schema + 引用完整性
python3 tests/e2e_mechanisms.py     # Chrome CDP 通关机制试炼场（需本机 Chrome）
python3 tests/e2e_demo.py           # Chrome CDP 通关 Demo 第一章
```

也可对单个剧本校验：`node tests/validate-stories.js stories/<line>/story.yaml`。

机制写法与 ACCEPTANCE 对照见 [docs/mechanisms.md](docs/mechanisms.md)。

## 发布

纯静态目录，直接把仓库根目录（或完整复制出的静态目录）放到 nexus `page-dir` / `.internal` 即可；无需构建、无需 Node 运行时。详见 [docs/engine.md](docs/engine.md#7-发布)。

## 第三方

- [js-yaml 4.1.0](https://github.com/nodeca/js-yaml)（MIT），仅用于解析剧本；许可证见 `vendor/js-yaml.LICENSE`。

## 分支

`wNN-<slug>`，只推分支，由协调者 squash 合并。详见 `AGENTS.md`。
