# gavel-echo · QA 独立验收报告（第 3 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w12-qa-round3`（从 `origin/main` 新建） |
| 基线 | `origin/main` @ `2f98a69` |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright |
| 方式 | 全新克隆验收 + `python3 -m http.server` 静态服务 + 移动端 / 调查段浏览器实测 |
| 总体结论 | **通过**：干净基线全部必跑检查为绿；移动端 CSS、调查段读档与模态框键盘焦点问题已修复并复验；剩余仅 P3 体验项 |

> 本轮未直接修改或推送 `main`；所有变更位于 `w12-qa-round3`。

---

## 1. 全新克隆与必跑检查

全新克隆位于 `/tmp/opencode/gavel-qa-fresh`（`git clone --branch main --single-branch`，HEAD = `2f98a69`），在未做任何修改的基线上执行：

| 命令 | 结果 |
|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 场景 / line-a 10 / line-b 10 / line-c 17 / mechanisms 2） |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 证物 28/25、人物 15、立绘 120、调查段 4/4；line-b 25/25、12、96、4/4；line-c 61/25、19、152、6/6；最小 path 88 |
| `node tools/check-build.mjs` | 通过：检查 26 个文件，`vendor/js-yaml.min.js`（含 LICENSE）存在，index 引用 / SW 预缓存 / manifest / 剧本齐全 |
| `node tools/package.mjs <out>` | 通过：输出 30 个文件 · 692.1 KB；`dist/vendor/js-yaml.min.js`（39,430 B）与 `vendor/js-yaml.LICENSE`（1,084 B）均在包内；`check-build` 对包目录复检通过 |

包内运行期文件核对：`index.html`、`favicon.svg`、`manifest.webmanifest`、`sw.js`、`css/`（2）、`js/`（11）、`vendor/`（2）、`icons/`（4）、`stories/`（7 个 YAML，含 schema/demo/mechanisms 与三线正文）齐全。

修复后在本分支再次执行同一组命令，结果仍全部通过（打包体积 695.1 KB，30 个文件；`dist` 自检 26 项通过）。

---

## 2. 静态服务资源检查

在仓库根目录与打包目录启动静态服务，逐一请求：

- `index.html` 内全部 `src` / `href`（CSS、11 个 JS、vendor、图标、manifest、favicon）
- `sw.js` `CORE` 清单、`manifest.webmanifest` 图标、`stories/schema.yaml`
- 全部 `stories/**/*.yaml`（demo / line-a / line-b / line-c / mechanisms / outline / schema）与 `js/*.js`

结果：**30 个 URL 全部 HTTP 200，服务日志无 404/500**；浏览器内 `fetch` 复核同样全部 200。五个剧本入口（demo、line-a、line-b、line-c、mechanisms）在 390×844 移动视口实际加载并开局，无 `pageerror`、无 console error、无失败网络请求。

---

## 3. 移动端 viewport / CSS 实测

视口：`390×844`（主流竖屏）、`320×568`（小屏竖屏）、`844×390`（横屏）。

| 检查项 | 结果 |
|---|---|
| 页面横向溢出 | 三个视口 `scrollWidth - innerWidth = 0` |
| 标题页按钮在视口内 | 修复后三个视口均无按钮越界/裁切；320×568 有存档时不再与页脚重叠 |
| 调查面板 | 修复后 390 / 320 为 2 列、横屏为 4 列；390 与横屏 7 个调查点全部可见，320 可滚动不必横向滚动 |
| 对话框 / 证言面板 | 390、320、横屏均无越界；证言 4 个操作按钮均在视口内 |
| 证言面板按钮高度 | 44–46px，达标 |
| HUD / 存档小按钮 | HUD 按钮高 32px、存档槽小按钮高 25px，低于 44px 建议值（P3，见 QA3-07） |
| 模态框 | 390 / 320 / 横屏下 box 在视口内，无横向溢出；底部操作按钮在小屏位于模态滚动区末尾（P3，见 QA3-06） |

---

## 4. 调查段交互路径实测

1. **Demo 调查段（390×844 移动视口）**：点击调查点 → 播放该点对话 → 自动回到调查面板；进度 `0/7 → 1/7`，已查点加 `done` 且再次点击提示“这里已经调查过了”；依次查完 7 处关键点后“结束调查”由禁用变为可点，退出后继续后续剧情，无 JS 异常。
2. **线 B 调查段内嵌机制**：`investigation1` 点击带 `forensics` 机制的“手电筒”调查点，弹出指纹比对机制 → 选择 `fp_chain_oil` → 确认 → 继续对话并回到调查面板；进度 `1/8`，获得 `e01_flashlight`，无异常。
3. **调查段存读档**：修复前查到 2/7 后快速存档再读档会回到 `0/7`；修复后读档恢复 `2/7` 与 2 个 `done` 标记（详见 QA3-02）。

---

## 5. 问题清单

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA3-01 | **P2** | 前端 / 移动端 CSS | ✅ 已修 | 末尾通用规则覆盖 `#invest-spots` 响应式列数，手机/横屏退化为单列 |
| QA3-02 | **P2** | 引擎 / 调查段 | ✅ 已修（延续 report-1 QA-06） | 调查段中途存档/读档丢失已调查进度（2/7 → 0/7） |
| QA3-03 | **P2** | 前端 / 移动端 CSS | ✅ 已修 | 320×568 标题页有存档时纵向溢出、存档摘要与页脚重叠，按钮全部单列 |
| QA3-04 | **P2** | 前端 / viewport 可及性 | ✅ 已修 | viewport 禁用缩放（`maximum-scale=1, user-scalable=no`） |
| QA3-05 | **P2** | 引擎 / 键盘 | ✅ 已修（延续 report-1 QA-07） | 模态框不接管焦点，Tab 可到 HUD，Enter 可触发 HUD 叠加模态导致软锁 |
| QA3-06 | **P3** | 前端 / 移动端可用性 | 记录未修 | 小屏下模态框底部按钮位于滚动区末尾，非吸底，需滚动后可见 |
| QA3-07 | **P3** | 前端 / 触控可及性 | 记录未修 | HUD 按钮高 32px、存档槽小按钮高 25px，低于 44px 触控建议 |
| QA3-08 | **P3** | 引擎 / 存档细节 | 记录残余 | 在某个调查点对话进行中存档，读档后该点从对话开头重播（已完成点保留，证物重复获取有保护） |
| QA3-09 | **P3** | 测试 / 回归 | ✅ 已修 | 既有 `tests/e2e_ui.py` 断言旧 SW 缓存键 `gavel-echo-w01b`，当前 `sw.js` 的 `VERSION` 为 `gavel-echo-w07-v3` |

### QA3-01（P2）调查面板移动端列数被末尾规则覆盖 — 已修复

- 复现：390×844 进入任意调查段，`#invest-spots` 实际 `grid-template-columns` 为 `328px`（单列），7 个调查点纵向排满并截断在滚动区；844×390 横屏为单列 `736.7px`，应有 4 列却需长距离滚动。
- 原因：`css/style.css` 末尾追加的 W-08/QA-08 规则 `.spots-grid, #invest-spots { display:grid; grid-template-columns:1fr; gap:8px; }` 位于媒体查询之后，且 `#invest-spots` 同为 ID 选择器，覆盖了前面的移动端 2 列 / 横屏 4 列规则。
- 修复：将该规则收窄为仅 `.spots-grid`，保留 `#invest-spots` 原有 3 列 / 移动 2 列 / 横屏 4 列。
- 修改：`css/style.css`。
- 复验：390 竖屏 `159px 159px` 两列、7 点全部可见；320 竖屏 `124px 124px` 两列（6 点可见，剩余可在面板内滚动）；844 横屏 `178.9px × 4` 两行、7 点全部可见。

### QA3-02（P2）调查段读档丢失已调查进度 — 已修复

- 复现：Demo 调查段查完 2 处（进度 `关键线索 2 / 7`）→ 快速存档 → 读档；修复前进度变为 `0/7`、`done` 标记 0 个，必须重查全部地点。
- 原因：`Game.snapshot()` 只保存顶层 `stepIndex` 与证言状态，未保存调查段内部 `examined`，读档后重新进入调查 step 时 `examined = {}`。
- 修复：`js/game.js` 增加 `investState` / `resumeInvest`，`snapshot()` 写入 `invest: { key, examined }`，`loadSave()` 恢复 `resumeInvest`；调查步进入时按 key 恢复 `examined`，每个调查点步骤完成后再标记 `examined` 并自动存档，退出/异常返回时清理状态。
- 修改：`js/game.js`。
- 复验：2/7 存档 → 读档后 `关键线索 2 / 7`，`done` 标记 `[true, true, false, …]`；继续查完 7/7 后结束调查按钮可用、剧情继续；Demo E2E 236 ticks 通过、无 JS 异常。
- 残余（QA3-08）：若在某个调查点对话/机制尚未结束的瞬间存档，读档从该点开头重播；已完成调查点不丢失，重复获得的证物由 `giveEvidence` 去重保护。

### QA3-03（P2）320×568 标题页溢出与页脚重叠 — 已修复

- 复现：320×568 且存在存档时，`.title-inner` 高 579.6px（顶边 y=-5.3，底边 574.3 > 568），`#title-save` 底边 554.3 与 `.title-foot` 顶边 541 重叠；5 个按钮全部单列。
- 原因：移动端 `.title-actions button` 的 `min-width: 132px` 在 320 宽下使两列按钮换行，叠加存档摘要后超出短屏高度。
- 修复：`css/style.css` 新增 `@media (max-width: 760px) and (max-height: 620px)`：收紧标题间距与字号，按钮 `min-width: 0` 允许两列，保留 42px 最小高度。
- 修改：`css/style.css`。
- 复验：320×568 有存档时（入场动画结束后）`.title-inner` y=92.5、高 382.9、底边 475.5；`#title-save` 底边 465.5 < `.title-foot` 顶边 541；无按钮裁切，4 个次要按钮为 2×2 排列（124.2×42px）；390 与横屏布局未受影响。

### QA3-04（P2）viewport 禁止缩放 — 已修复

- 复现：`index.html` 的 viewport 为 `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`，移动端无法双指缩放。
- 修复：改为 `width=device-width, initial-scale=1, viewport-fit=cover`；交互缩放手势由既有 `touch-action` 与游戏输入层处理。
- 修改：`index.html`。
- 复验：三个移动视口无横向溢出，触摸滑动证言 / 点击调查点路径正常。

### QA3-05（P2）模态框焦点未接管，可触发后台 HUD 软锁 — 已修复

- 复现：打开存档 / 菜单 / 移动模态框后连按 Tab，焦点序列为 `btn-record → btn-save → btn-menu → modal-close…`，可聚焦遮罩后的 HUD；对 HUD 按钮按 Enter 可在模态上叠加另一个模态，关闭后原模态流程悬挂（report-1 QA-07 复现路径仍存在）。
- 修复：`js/ui.js` 在 `openModalShell()` 记录原焦点并聚焦 `.modal-box[tabindex="-1"]`，`onKey()` 在 `mode === "modal"` 时接管 Tab/Shift+Tab 做焦点循环，`focusin` 将逃逸焦点拉回模态框，`closeModal()` 恢复原焦点；`css/style.css` 去除模态框聚焦轮廓。
- 修改：`js/ui.js`、`css/style.css`。
- 复验：打开存档框后初始焦点在 `.modal-box`，连按 12 次 Tab 全程留在模态框内（`modal-close` → 记录分页 → 存档槽按钮循环），Shift+Tab 不逃逸；程序化聚焦 HUD 会被拉回；Esc 关闭后 `mode` 回到 `advance`；打开菜单按 Tab 不离开模态；Demo E2E 236 ticks 通过、无异常。

### QA3-06（P3）模态框底部操作按钮非吸底 — 记录

- 现象：390×844 记录页（9 件证物）`.modal-body` 可视高 670px、内容高 947px，关闭按钮在滚动区末尾；320×568 与横屏的存档 / 帮助 / 档案弹窗同样需滚动到底才能看到主操作按钮。
- 影响：可滚动操作，不阻塞；建议后续将 `.modal-foot` 固定在模态底部或提供吸底操作区。
- 所属：前端 UI。

### QA3-07（P3）小屏触控目标偏小 — 记录

- 现象：390 / 320 下 HUD“记录 / 存档 / 菜单”按钮实测约 42.9×32px；存档槽 `.mini-btn` 高约 25px。
- 影响：可点击完成操作，但低于 44px 移动触控建议值；建议后续在移动媒体查询中增大内边距/最小高度，并复测 320 宽度下 HUD 不溢出。
- 所属：前端 UI。

### QA3-08（P3）调查点对话进行中存档会重播该点 — 记录残余

- 现象：修复 QA3-02 后，已完成调查点进度可恢复；但若在某个调查点的对话或内嵌机制尚未结束时存档，读档会回到该调查点开头重新播放。
- 影响：无进度丢失、无重复证物（`giveEvidence` 幂等）；仅需多推进一次对话。彻底修复需持久化调查点内部步骤索引，本轮未扩大改动面。
- 所属：引擎。

### QA3-09（P3）既有 UI E2E 的 SW 缓存键断言过期 — 已修复

- 复现：在干净基线或修复分支执行 `python3 tests/e2e_ui.py`，46/47 通过，仅“离线缓存已写入”失败：测试仍写死 `gavel-echo-w01b`，而 `sw.js` 当前 `VERSION = "gavel-echo-w07-v3"`，实际缓存键正确写入 `gavel-echo-w07-v3`。
- 原因：Service Worker 版本号在后续迭代中更新，测试断言未同步。
- 修复：`tests/e2e_ui.py` 读取 `sw.js` 的 `const VERSION = "..."` 作为期望缓存键，不再写死旧版本号。
- 修改：`tests/e2e_ui.py`（仅测试）。
- 复验：`python3 tests/e2e_ui.py` 47/47 通过，退出码 0。

---

## 6. 修复文件与测试回归

| 文件 | 修改 |
|---|---|
| `index.html` | viewport 去掉 `maximum-scale=1, user-scalable=no` |
| `css/style.css` | `#invest-spots` 响应式列数修复；短屏竖屏标题页适配；`.modal-box:focus` 去轮廓 |
| `js/game.js` | 调查段 `investState` / `examined` 存档恢复；调查点完成后落盘 |
| `js/ui.js` | 模态框焦点接管、Tab 焦点陷阱、focusin 回收、关闭后焦点恢复 |
| `tests/e2e_ui.py` | SW 缓存键断言改为读取 `sw.js` 当前 `VERSION` |

修复后回归（同一工作树）：

```text
node tests/validate-stories.js        # stories valid: 5
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（28/25/61 证物）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor 含 LICENSE）
node tools/package.mjs                # 30 文件 · 695.1 KB，dist 自检通过
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
```

浏览器补充验证（Playwright）：五剧本移动视口加载无错；Demo 7/7 调查与退出；线 B 调查点内嵌指纹机制完成并回收道具；390 / 320 / 844×390 布局复测；调查段存读档复测；模态框键盘焦点复测。全部通过。

---

## 7. 结论与建议

- 干净 `origin/main @ 2f98a69` 上引擎、剧本、素材、发布清单与打包全部通过，`vendor/js-yaml.min.js` 与 LICENSE 随包发布且加载顺序正确。
- 移动端调查面板布局、短屏标题页、调查段读档、viewport 缩放与模态焦点这 5 个可复现问题，以及 1 个过期的 UI E2E 缓存断言已修复，回归测试全绿（含 `tests/e2e_ui.py` 47/47、`tests/e2e_demo.py` 完整通关）。
- 后续建议排期处理 QA3-06 / QA3-07 两类 P3 体验项；若后续剧本出现“调查点长流程中途存档”的高频场景，可再补 QA3-08 的调查点内部步骤级恢复。
