# gavel-echo · QA 独立验收报告（第 8 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round8`（从 `origin/main` 新建，未改动 `main`） |
| 基线 | `origin/main` @ `d8abca7cd601c8426fff7f3ffaa4bb7eea28cf09`（`git fetch origin` 后） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=13` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=13` 全部 1624 个 URL、三线 20 / 22 / 47 场景完整通关、320 / 390 移动端与新章节调查 / 证言 / 最终辩论存档恢复均通过。修复 **1 个 P1 阻断**、**1 个 P2 内容缺陷**；残余 P3 项已登记。 |

> 本轮未修改或推送 `main`；全部修改仅提交在 `w03-qa-round8`。

---

## 1. 全新克隆与必跑检查

独立全新克隆：`/tmp/opencode/gavel-qa-fresh-r8`（`origin/main` @ `d8abca7`，line-a ch1–9 / line-b ch1–8 / line-c ch1–10，素材 1465 SVG）。

| 命令 | 全新克隆基线（`d8abca7`） | 修复后（`w03-qa-round8`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 20 / line-b 22 / line-c 47 / mechanisms 2） | 通过：同上 |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 75/75、31 人、372 立绘、5 背景、9/9 调查；line-b 59/59、28、336、11、8/8；line-c 167/167、34、408、32、21/21 | 通过：同上（剧情素材 SVG 合计 372+336+408 立绘 + 75+59+167 证物 + 5+11+32 背景 = **1465**） |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；index 引用 / SW 预缓存 / manifest / 剧本齐全 | 通过：同上 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · 1958.6 KB；dist 自检通过；vendor 含 `js-yaml.min.js` + LICENSE | 通过：30 个文件 · 1958.7 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

补充静态审计（扫描 `add_evidence` / `add_profile` 与规则、门禁、话题、出示、选项引用）：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案（可获得） |
|---|---|---|---|---|
| line-a | 75 | 75 | 0 | 16 |
| line-b | 59 | 59 | 0 | 16（修复后；基线 15，缺 `lin_defu`） |
| line-c | 167 | 125 | 42（均为 c1–c4 历史未引用条目，见 QA8-03） | 18 |

---

## 2. 静态服务 `?v=13` 资源核对

在待验收工作树启动 `python3 -m http.server 8811`，逐一请求所有资源并追加 `?v=13`：

- `index.html` 内全部 `src` / `href`、`sw.js` `CORE` 清单、`manifest.webmanifest` 图标
- 全部 `js/*.js`、`css/*.css`（含 `url()` 引用）、`vendor/`、`icons/`
- 全部 `stories/**/*.yaml`、全部 `assets/**`、根文件

结果：**1624 / 1624 个 URL 全部 HTTP 200，`bad=[]`，无 404/500**（基线全新克隆同为 1624/1624 全通过）。

新章节背景全部命中并返回 200：

- line-c 第 10 章：`assets/backgrounds/line-c/bg_c10_theatre_dressing.svg`、`bg_c10_memory_studio.svg`、`bg_c10_board_archive.svg`、`bg_c10_supreme_court.svg`
- line-c 第 9 章：`bg_c9_atlas_archive.svg`、`bg_c9_appraisal_room.svg`、`bg_c9_final_court.svg`
- line-a 第 8–9 章沿用 `archive` / `courtroom` / `bellroom`；line-b 第 8 章沿用 `bg_c5_archive` / `court` / `north_dike`

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 章节结构（当前 `main` 实际章节）

- **line-a 第 9 章《被改写的临终记忆》**（主线到第 9 章；共 20 场景）：`investigation9`（8 个调查点）→ 门禁（需 12 件证物）→ `trial9`（`m_c9_memory` 4 轮感官记忆机制 + 12 段证言 `t31`–`t42` + `m_c9_final_debate` 4 轮 / 12 票最终辩论）→ `epilogue`。
- **line-b 第 8 章《模板的审判》**（共 22 场景）：`investigation8`（4 个调查点 + `m_c8_forensics` / `m_c8_logic` / `m_c8_recon` 2 轮重建 + 话题 + 门禁 10 件证物）→ `trial8_day1`（6 段多证人证言 `t8_qian1`–`t8_xu1`）→ `trial8_day2`（6 段证言 `t8_sun2`–`t8_victims` + `m_c8_final` 5 轮 / 10 票最终辩论）→ `epilogue`。
- **line-c 第 9–10 章**（共 47 场景）：第 9 章 3 个调查场景 + 2 日庭审 + 最终辩论（第 7 轮已验收）；第 10 章 `c10_investigation_theatre` / `_studio` / `_board`（4 / 4 / 3 个调查点，机制 `m_c10_forensics` / `m_c10_rebuild` / `m_c10_mental_reorg`，各含话题、出示证物与 8 / 8 / 6 件门禁）→ `c10_trial_day1`（`c10_t1`–`c10_t6`）→ `c10_trial_day2`（`c10_t7` + `m_c10_memory` 5 轮 + `c10_t8`–`c10_t12` + `m_c10_final_debate` 5 轮 / 10 票）→ `c10_epilogue`。

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

驱动方式：Playwright 在浏览器内按剧本 YAML 推进（调查点、证据卡、机制目标、证言“出示/追问/下一句”、证人切换、话题、咨询、选择、门禁返回等），并监听 `console` / `pageerror` / 失败网络请求；不使用调试加证物。

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 20 | `epilogue`「钟塔回声 · 完」：6410 ticks / 67.5s | 75 证物 / 16 档案 | 无 console / pageerror / 4xx |
| line-b | 22 | `epilogue`「潮退之后 · 完」：7273 ticks / 72.2s | 59 证物 / 16 档案 | 无 |
| line-c | 47 | `c10_epilogue`「第十章完成 · 最后一次返场的谢幕」：7089 ticks / 78.4s | 125 证物 / 18 档案 | 无 |

基线全新克隆走查结果：line-a（20 场景）与 line-c（47 场景）完整通关；**line-b 在 `trial8_day2` 最终辩论第 4/5 轮永久卡住**（见 QA8-01，`/tmp/opencode/qa8-walk-line-b.log`），仅到 21 场景、`profiles=15`。修复后 line-b 完整通关并到达 `epilogue`，`profiles` 升至 16。

新章节交互实测：

- line-a 第 9 章：8 个调查点全部可点并发放 12/12 件证物；门禁正常放行；`m_c9_memory` 4 轮感官题、12 段证言规则出示与 `m_c9_final_debate` 4 轮投票全部完成。
- line-b 第 8 章：4 个调查点发放 10/10 件证物及 5 个新档案；三类机制与 2 轮重建、话题、10 件门禁均正常；`trial8_day1` 6 段多证人证言（含 `lin_defu` / `lin_xiuqin` 切换）与 `trial8_day2` 6 段证言全部完成；修复后 `m_c8_final` 5 轮全部通过（第 4 轮可多选 `d10` + `d11`）。
- line-c 第 9–10 章：第 10 章 3 个调查场景、3 个机制、3 个话题/出示证物步、8 / 8 / 6 件门禁、两日 12 段证言（含 5 轮 `m_c10_memory`）与 5 轮最终辩论全部完成；第 9 章回归通过。

---

## 4. 存档恢复定点探针

390×844 下真实保存槽位 → 刷新页面 → 读档，覆盖新章节调查段、证言段（含多证人切换）与最终辩论（最终分支结果）：

| 场景 | 探针结果 |
|---|---|
| line-a `investigation9` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined` 保留、调查层可见、`sceneId` 保留 |
| line-a `trial9` `t31` / `t37` | `t31`（step 6）`resolved=[0]`、证人 `medical`、当前句 `t31-s1`；`t37`（step 12）切换证人 `watchmaker` 后存档，恢复后证人 / 当前句 `t37-s2` / `resolved=[0]` 保留 |
| line-a `m_c9_final_debate`（4 轮） | 弹窗「1/4」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复第 2 轮，`roundsSeenAfterResume=['2','3','4']` |
| line-b `investigation8` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined` 保留、调查层可见 |
| line-b `trial8_day1` `t8_lin1` | 切换证人 `lin_xiuqin`（step 4）存档 → 读档后证人、当前句 `t8_lin1_s2`、`resolved=[0]` 全部保留 |
| line-b `trial8_day2` `t8_lin2` | `t8_lin2`（step 3）`resolved=[0]`、证人 `lin_defu`、当前句 `t8_lin2_s1` 完整恢复 |
| line-b `m_c8_final`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复，`roundsSeenAfterResume=['2','3','4','5']`，第 4 轮多选正常推进到 `epilogue` |
| line-c `c10_investigation_theatre` / `_studio` / `_board` | 三场景各查 2 点（2/4、2/4、2/3）存档 → 读档恢复对应进度、`examined` 保留、调查层可见 |
| line-c `c10_trial_day1` `c10_t1` | `resolved=[0]`、证人 `baodating`、当前句 `c10_t1_s1` 完整恢复 |
| line-c `c10_trial_day2` `c10_t7` | `resolved=[0]`、证人 `xiaoke`、当前句 `c10_t7_s1` 完整恢复 |
| line-c `m_c10_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复 `['2','3','4','5']`，推进到 `c10_epilogue` |

14 个探针全部通过，三线 `errors=[]`。

---

## 5. 移动视口与可及性实测

视口：`390×844`、`320×568`（Playwright mobile/touch，`service_workers=block`）。

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollWidth - innerWidth = 0` |
| 标题页布局 | 390×844：`.title-inner` y=198.5 h=450.6 bottom=649.1；320×568：y=100.0 h=372.9 bottom=473.0，均在视口内且 `scrollX=0` |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环留在模态内；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁 |
| 新章节 320×568 尺寸 | line-a：调查点最小 124×80、机制目标 254×45、证言操作按钮 127.5×44；line-b：调查点 124×120.2、机制目标 254×45、证言操作按钮 127.5×44；line-c：调查点 124×113–131.4、机制目标 254×45–67、话题按钮 131–236×80、证言操作按钮 127.5×44；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | 21 个场景全部通过：line-a `investigation8` / `trial8` / `investigation9` / `trial9` / `epilogue`；line-b `investigation8` / `trial8_day1` / `trial8_day2` / `epilogue`；line-c `c9_investigation_atlas` / `_appraisal` / `_finalcourt` / `c9_trial_day1` / `c9_trial_day2` / `c9_epilogue` / `c10_investigation_theatre` / `_studio` / `_board` / `c10_trial_day1` / `c10_trial_day2` / `c10_epilogue` |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`），动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”约 42.9×32px、存档槽 `.mini-btn` 约 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值 |

320×568 全部 21 个场景均 `stuck=None`、无 console error、无失败请求；所有结局场景均到达 `ending=true`。

---

## 6. 问题清单与修复

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA8-01 | **P1** | 内容 / 章节阻断 | ✅ 已修（`stories/line-b/story.yaml`） | **line-b 第 8 章最终辩论第 4 轮不可完成**：`m_c8_final` 第 4 组同时需要选中 `d10` 与 `d11` 两项目标，`correct: [d10, d11]` 但该轮缺少 `select: 2`。UI 默认 `round.select || 1` 只允许选 1 项且确认按钮显示“已选 1 / 1”，而判定端默认按 `round.correct.length`（2）比对，永远失败并循环扣血，导致 `trial8_day2` 无法通过、无法进入 `epilogue`。修复：该轮补 `select: 2`；基线走查卡在 `m_c8_final:3`（`最终辩论 · 4 / 5`、`确定（已选 1 / 1）`），修复后 5 轮全部通过并通关。 |
| QA8-02 | **P2** | 内容 / 人物档案 | ✅ 已修（`stories/line-b/story.yaml`） | **line-b 第 8 章新证人林德福无人物档案获取**：`lin_defu` 在 `investigation8` 东湾渔港调查点作为船东/关键人物出现，并在 `trial8_day1`、`trial8_day2` 作为证人出庭，但全剧本 0 次 `add_profile: lin_defu`，档案库无法收录。修复：在 `investigation8` 的 `dongwan` 调查点 `add_profile: lin_defu`（与 `lin_xiuqin` 同处）；走查档案数由 15 升至 16。 |
| QA8-03 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则/门禁/话题/出示引用；不影响通关与规则（line-c 最多可收集 125/167）。第 9 章 22 件与第 10 章新增 22 件证物均可获得；留待历史章节专项清理。 |
| QA8-04 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复。 |

本轮未发现其它可复现的 P1 / P2 级功能缺陷；修复后新章节调查段、证言段、机制、最终辩论、移动端与存档恢复全部通过。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ d8abca7`）：

- `stories/line-b/story.yaml`（+3 行）：
  - `trial8_day2` `m_c8_final` 第 4 组补 `select: 2`
  - `investigation8` `dongwan` 调查点补 `add_profile: lin_defu`
- `docs/qa/qa-round8.md`（新增）：本报告

修复后回归（`/tmp/opencode/gavel-qa-round8`，基于 `origin/main @ d8abca7`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a20 / line-b22 / line-c47 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（75/75、59/59、167/167；372/336/408 立绘；5/11/32 背景；9/9、8/8、21/21 调查；1465 剧情 SVG）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 1958.7 KB，dist 自检通过，vendor 含 js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证（修复后最终分支）：`?v=13` 全量 1624 URL HTTP 200；三线完整通关（20 / 22 / 47 场景）无 console error / 失败请求；21 个 320×568 新章节场景审计、390/320 标题与焦点探针、14 个存档恢复探针全部通过。

关键证据文件（`/tmp/opencode/`）：

- 全新克隆：`gavel-qa-fresh-r8/`（`d8abca7`）
- 基线阻断与档案证据：`qa8-baseline-p1-p2.txt`、`qa8-walk-line-b.log`
- 静态资源：`qa8b-static.json`、`qa8b-static.log`
- 修复后走查：`qa8b-walk-line-a.log`、`qa8b-walk-line-b.log`、`qa8b-walk-line-c.log`
- 存档恢复探针：`qa8b-probe-line-a.json`、`qa8b-probe-line-b.json`、`qa8b-probe-line-c.json`
- 320 场景审计：`qa8b-scene-line-a-320.json`、`qa8b-scene-line-b-320.json`、`qa8b-scene-line-c-320.json`
- 移动端探针：`qa8b-mobile.json`、`qa8b-mobile.log`、`qa8b-title.json`、`qa8b-title.log`
- 必跑脚本与 E2E 日志：`qa8b-assets.log`、`qa8b-build.log`、`qa8b-package.log`、`qa8b-e2e-ui.log`、`qa8b-e2e-demo.log`、`qa8b-e2e-mech.log`、`qa8b-e2e-release.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`d8abca7`）包含 line-a 第 1–9 章、line-b 第 1–8 章、line-c 第 1–10 章与 1465 个剧情 SVG 素材；必跑检查、`?v=13` 1624 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过。
- 本轮修复 line-b 第 8 章最终辩论多选配置（P1 阻断）及林德福人物档案漏发（P2）后，三线均可完整通关，所有可执行测试全绿；建议优先拦截 QA8-01（无此修复 line-b 第 8 章无法结束）。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的回归与最终辩论多选配置检查。
