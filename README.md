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
| R / L / S / M | 法庭记录 / 对话记录 / 存档读档 / 静音 |
| 1–9 | 选项、调查点 |
| HUD | 法庭记录、存档、菜单 |

触屏：点击推进；证言中**左滑追问、右滑出示、上滑记录**；底部 2×2 大按钮；证物/调查双列。
存档：自动存档 + 快速存档 + 3 个手动槽位；手机可「添加到主屏幕」离线游玩，横竖屏均可。

## 目录

```
index.html               入口 + PWA 元信息
css/style.css            引擎主题与响应式
css/presentation.css     W-01b 演出 / 血槽 / 记录 / 存档 / 手势 / PWA
js/                      引擎（状态机 / UI / SVG / 音效 / BGM / 存档）
js/music.js              W-01b 程序化 BGM（9 首循环曲，零音频文件）
js/presentation.js       W-01b 大字演出、血槽、手势、横竖屏
js/pwa.js                Service Worker 注册、安装与离线横幅
manifest.webmanifest     PWA 清单
sw.js                    离线缓存与更新
icons/                   代码生成的 PWA 图标
stories/schema.yaml      三线共用剧本 Schema v1
stories/demo/story.yaml  Demo 第一章
stories/mechanisms/story.yaml  机制试炼场（验收用）
docs/mechanisms.md       机制层写法与 ACCEPTANCE 对照
docs/schema.md           作者指南
docs/engine.md           引擎架构、存档、发布
docs/ui.md               UI/演出/移动端层说明与接口缺口
docs/audio.md            程序化 BGM / SFX 曲目、触发点与音量 API
docs/demo-walkthrough.md 验收路径（含剧透）
tools/validate-story.mjs 剧本校验器（旧版）
tools/make-icons.py      纯标准库生成 PWA 图标
tools/check-build.mjs    发布清单自检（含 vendor/SW/manifest）
tools/package.mjs        静态发布打包（含 vendor/）
tests/                   机制单测 / 全剧本校验 / CDP E2E
```

## 剧本校验

```bash
node tests/mechanism.test.js        # 机制判定纯逻辑
node tests/validate-stories.js      # 全部剧本 schema + 引用完整性
python3 tests/e2e_mechanisms.py     # Chrome CDP 通关机制试炼场（需本机 Chrome）
python3 tests/e2e_demo.py           # Chrome CDP 通关 Demo 第一章
python3 tests/e2e_ui.py             # Chrome CDP 移动端 UI / 手势 / 存档 / PWA
python3 tests/e2e_release.py        # 打包→清单自检→浏览器首屏（vendor 回归）
python3 tools/make-icons.py         # 重新生成 PWA 图标
```

也可对单个剧本校验：`node tests/validate-stories.js stories/<line>/story.yaml`。

机制写法与 ACCEPTANCE 对照见 [docs/mechanisms.md](docs/mechanisms.md)。

## 发布

纯静态目录，直接把仓库根目录（或完整复制出的静态目录）放到 nexus `page-dir` / `.internal` 即可；无需构建、无需 Node 运行时。详见 [docs/engine.md](docs/engine.md#7-发布)。

发布前建议用脚本生成只含运行期文件的小包，并做清单自检（显式包含 `vendor/js-yaml.min.js`）：

```bash
node tools/package.mjs dist          # 拷贝 + 自检
node tools/check-build.mjs dist      # 只自检已有目录
```

清单会校验 index.html 引用、vendor 加载顺序、SW 预缓存、PWA 图标与剧本；任一项缺失直接非零退出。

## 第三方

- [js-yaml 4.1.0](https://github.com/nodeca/js-yaml)（MIT），仅用于解析剧本；许可证见 `vendor/js-yaml.LICENSE`。

## 分支

`wNN-<slug>`，只推分支，由协调者 squash 合并。详见 `AGENTS.md`。
