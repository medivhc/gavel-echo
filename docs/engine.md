# 引擎说明 · W-01

> 目标：纯静态、无构建链，Windows / Android 浏览器可直接玩。
> 入口：`index.html`；剧本：`stories/<line>/story.yaml`。

## 1. 目录

```
index.html              页面骨架 + 图层
css/style.css           主题、布局、响应式、演出动画
js/main.js              启动：加载 YAML → 组装 Game/UI → 标题
js/story.js             fetch + js-yaml 解析 + 引用完整性校验
js/game.js              场景状态机、证言循环、存档快照、惩罚/败诉
js/ui.js                打字机、对话框、选项、调查、证物、档案、菜单、演出
js/art.js               SVG 生成：背景 / 立绘 / 证物图
js/audio.js             WebAudio 合成音效（无音频素材）
js/save.js              localStorage 双槽（auto / manual）+ 设置
vendor/js-yaml.min.js   js-yaml 4.1.0（MIT，见同目录 LICENSE）
stories/schema.yaml     三线共用 schema
stories/demo/story.yaml 一章可玩 Demo《停摆的第十二响》
tools/validate-story.mjs 剧本校验器（Node，仅开发期）
```

## 2. 运行

```bash
cd /home/appen/repos/gavel-echo
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

必须通过 HTTP 访问：`fetch()` 读取 YAML 在 `file://` 下会被浏览器安全策略拦截。发布时把**整个目录**原样放到静态服务器即可，无需构建、无需 Node 运行时。

## 3. 状态机

```
标题 ──开始/继续──▶ 场景步进
                    │
                    ├─ narration / dialogue ──▶ 等待推进
                    ├─ add_evidence / set_flag ─▶ 更新状态
                    ├─ choice ─────────────────▶ 选项分支（可 goto / 内联 steps）
                    ├─ investigation ──────────▶ 调查点循环（required 全查完才可结束）
                    ├─ testimony ──────────────▶ 证言询问循环
                    │                             ├─ 上一句 / 下一句
                    │                             ├─ 威慑 → press steps
                    │                             └─ 出示证物 → 规则匹配
                    │                                   ├─ 命中：逆转盖章 + reply
                    │                                   └─ 未命中：惩罚 -1
                    ├─ verdict ────────────────▶ 判决面板
                    ├─ goto ───────────────────▶ 另一场景（令牌 +1）
                    └─ end ────────────────────▶ 结案统计
```

实现要点：

- 使用 `async/await` 顺序执行 steps；所有交互步返回 Promise。
- 每次 `playScene` 递增 `token`，读档、返回标题、跳转场景都会让旧流程在下一个检查点退出，避免"幽灵回调"。
- 证言中途的状态单独存放在 `crossState`：`{ phase, testimonyId, statementIndex, resolved[], health }`，写入存档。
- 惩罚值默认 5；`testimony.health` 会在每段证言开始时恢复。归零显示"败诉"面板，可重试本段或回标题。
- 重试本段会清空本段已指出的矛盾并恢复惩罚值，但保留已获得的证物与已解明的逆转档案。

## 4. 存档

`localStorage` 键（前缀 `gavel-echo:v1:`）：

| 键 | 写入时机 |
|---|---|
| `auto` | 每个场景步骤、证言翻页/威慑/指认后自动写入 |
| `manual` | 菜单「快速存档」/ 保存并返回标题（兼容旧版） |
| `slot1`–`slot3` | 存档界面手动槽位（W-01b） |
| `settings` | 音效开关、文字速度 |

快照：

```json
{
  "version": 1,
  "storyId": "demo-echo",
  "sceneId": "trial1",
  "stepIndex": 6,
  "flags": {},
  "evidence": ["autopsy", "photo", "..."],
  "health": 5,
  "discovered": { "tb1": true },
  "cross": { "phase": "cross", "testimonyId": "t1", "statementIndex": 1, "resolved": [0], "health": 5 },
  "timestamp": 1760000000000
}
```

标题页「继续游戏」读取 `auto` / `manual` 中时间较新的一份。场景/剧情线 id 不匹配时拒绝读取。

## 5. 演出

| 能力 | 实现 |
|---|---|
| 打字机 | `UI.type()`，逐字定时；点击/空格可瞬间显示全文；标点自动加停顿 |
| 感叹 | `fx: objection / take_that / gavel / shock`，大字弹出 + 音效 + 震屏 |
| 闪烁 | `flash` 层白/红闪，配合判决、逆转 |
| 逆转盖章 | `turnabout` 规则命中时显示红色印章并写入档案 |
| 音效 | WebAudio 振荡器/噪声合成：点击、选择、异议、逆转、法槌、受击 |
| 立绘 | SVG 程序化生成，8 种表情，按角色站位切换 |
| 背景 | SVG 程序化生成，缓慢呼吸缩放 |

所有素材均为代码生成，无外部图片/音频/字体文件。

## 6. 操作

| 输入 | 行为 |
|---|---|
| 空格 / Enter / 点击画面 | 推进对话；打字中先瞬间显示全文 |
| ← / → | 证言上一句 / 下一句 |
| P | 威慑 |
| E | 出示证物 |
| 1–9 | 选择选项 / 调查地点 |
| Esc | 关闭弹窗 |
| HUD | 记录（证物+档案）、存档 / 读档、菜单 |

移动端：点击推进；证言动作按钮为 2×2 大按钮，左滑追问 / 右滑出示；调查点 2 列；证物 2 列；支持安全区 `env(safe-area-inset-*)`。

> UI / 演出 / 移动端细节与扩展点见 [docs/ui.md](ui.md)。

## 7. 发布

纯静态目录，可直接发布：

- nexus `page-dir`：把仓库根目录（或复制出的静态目录）指过去，入口 `index.html`；
- `.internal`：同上，使用 HTTP(S) 访问，不要用 `file://`；
- 也可以 `python3 -m http.server` / 任意 CDN / nginx 托管。

注意：

- 不要只上传 `index.html`，需要同时保留 `css/`、`js/`、`vendor/`、`stories/`、`icons/`、`manifest.webmanifest`、`sw.js`；
- `vendor/js-yaml.min.js` 是唯一第三方代码（MIT），**必须随发布包上传**，且必须先于 `js/story.js` / `js/main.js` 加载；漏掉会直接导致线上 YAML 解析失败、首屏停在加载页；
- 剧本路径可通过 `?story=stories/<line>/story.yaml` 覆盖，便于三线联调。

发布前执行（Node 仅开发期使用，产物仍是纯静态）：

```bash
node tools/package.mjs dist      # 只拷贝运行期文件 + 自检
node tools/check-build.mjs dist  # 或只检查已有目录
python3 tests/e2e_release.py     # 打包→托管→浏览器启动到标题（防 vendor 回归）
```

`tools/check-build.mjs` 会校验：index.html 引用、vendor/js-yaml.min.js 体积/内容/加载顺序、`js/` 无漏打包、SW 预缓存、manifest 图标、剧本文件。任一失败都会非零退出，禁止上线。

## 8. 验收自测

```bash
node tools/validate-story.mjs
node tools/check-build.mjs
python3 tests/e2e_release.py
python3 -m http.server 8765
```

手工路径（约 10–15 分钟）：

1. 开始新游戏 → 序章 → 现场调查；
2. 调查全部 7 处，确认 7 件证物入档、结束按钮解锁；
3. 第一次证言：第 2 句出示「大钟检修记录」→ 盖章 No.01；
4. 第二次证言：第 1 句出示「录音机与磁带」→ No.02；第 3 句出示「末班车票与便利店小票」→ No.03；
5. 第三次证言：第 1 句出示「户籍抄本」→ No.04（章级）；
6. 判决 → 尾声 → 结案统计 4/4、8 证物；
7. 中途点「存档」→ 刷新 → 标题「继续游戏」→ 证言句/已指认矛盾/惩罚值恢复；
8. 故意出示错误证物 5 次 → 败诉 → 重试本段（惩罚值恢复 5）；
9. 手机竖屏（390×844）完整走一遍，确认按钮不遮挡、可滚动。

## 9. 三线接入方式

W-02/03/04 只需要：

1. 复制 `stories/demo/story.yaml` 作为骨架；
2. 按 `docs/schema.md` 写 `stories/<line>/story.yaml`；
3. 运行 `node tools/validate-story.mjs stories/<line>/story.yaml`；
4. 本地用 `?story=stories/<line>/story.yaml` 预览。

引擎不需要为每条线改代码；新背景/立绘风格通过 `art.kind` 与新分支扩展，由 W-05 统一资产包补齐。
