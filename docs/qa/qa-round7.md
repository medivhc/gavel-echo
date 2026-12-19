# gavel-echo · QA 独立验收报告（第 7 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round7`（从 `origin/main` 新建，rebase 到最新 `origin/main`） |
| 基线 | `origin/main` @ `85225e8`（`git fetch origin` 后确认；前序基线 `1194815`，验收期间上游合入素材 Round 6 精修 `85225e8`，仅素材/自检脚本变更，已 rebase 后全量回归） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=8` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=8` 全部 1408 个 URL、三线 18 / 19 / 41 场景完整通关、320 / 390 移动端与调查 / 证言 / 最终辩论存档恢复均通过。修复 **1 个 P1 阻断**、**2 个 P2 内容缺陷**；残余 P3 项已登记。 |

> 本轮未修改或推送 `main`；全部修改仅提交在 `w03-qa-round7`。

---

## 1. 全新克隆与必跑检查

独立全新克隆：

- `/tmp/opencode/gavel-qa-fresh-r7`（`origin/main` @ `1194815`，line-a ch8 / line-c ch9 素材 1249 SVG）
- `/tmp/opencode/gavel-qa-fresh-r7b`（最新 `origin/main` @ `85225e8`，素材 Round 6 精修）

| 命令 | 全新克隆基线（`85225e8`） | 修复后（`w03-qa-round7` @ `85225e8`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 18 / line-b 19 / line-c 41 / mechanisms 2） | 通过：同上 |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 63/63、27 人、324 立绘、5 背景、8/8 调查；line-b 49/49、23、276、11、7/7；line-c 145/145、29、348、28 背景、18/18 | 通过：同上（剧情素材 SVG 合计 948 立绘 + 257 证物 + 44 背景 = **1249**） |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；index 引用 / SW 预缓存 / manifest / 剧本齐全 | 通过：同上 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · 1595.0 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B | 通过：30 个文件 · 1596.1 KB；dist 自检通过；vendor 含 `js-yaml.min.js` + LICENSE |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

补充静态审计（脚本遍历 `add_evidence` / `add_profile` 与规则、门禁、话题、出示引用）：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案 |
|---|---|---|---|---|
| line-a | 63 | 63 | 0（修复后） | 27 |
| line-b | 49 | 49 | 0 | 23 |
| line-c | 145 | 103 | 42（均为 c1–c4 历史未引用条目，见 QA7-04） | 29 |

---

## 2. 静态服务 `?v=8` 资源核对

在待验收工作树启动 `python3 -m http.server 8801`，逐一请求所有资源并追加 `?v=8`：

- `index.html` 内全部 `src` / `href`、`sw.js` `CORE` 清单、`manifest.webmanifest` 图标
- 全部 `js/*.js`、`css/*.css`（含 `url()` 引用）、`vendor/`、`icons/`
- 全部 `stories/**/*.yaml`、全部 `assets/**`、根文件

结果：**1408 / 1408 个 URL 全部 HTTP 200，`bad=[]`，无 404/500**。

新章节背景全部命中并返回 200：

- line-c 第 9 章：`assets/backgrounds/line-c/bg_c9_atlas_archive.svg`、`bg_c9_appraisal_room.svg`、`bg_c9_final_court.svg`
- line-a 第 8 章沿用 `archive` / `courtroom` / `bellroom`；line-c 第 7/8 章既有背景继续命中

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 章节结构

- **line-a 第 8 章《伪证链的回声》**：`investigation8`（8 个调查点）→ 门禁（需 10 件证物）→ `trial8`（4 段证言 `t27`–`t30`，各 4 句 4 条规则，证人 `chen_jingmo` / `lu_yanqiu` / `duan_siyu`）→ `epilogue`。
- **line-b 第 7 章**（回归）：`investigation7` + 3 机制 + 2 话题；`trial7_day1` 5 段证言（含多证人 `he_mingchuan` / `shao_min` 等）；`trial7_day2` 感知机制 + 5 段证言 + 选择 + 最终辩论 5 轮 → `epilogue`。
- **line-c 第 9 章《证据图鉴》**：`c9_investigation_atlas` / `c9_investigation_appraisal` / `c9_investigation_finalcourt`（各 4 个调查点 + 1 个机制 + 话题 + 出示证物 + 门禁）→ `c9_trial_day1`（7 段证言 `c9_t1`–`c9_t7`）→ `c9_trial_day2`（3 段证言 `c9_t8`–`c9_t10` + 崩溃演出 + `m_c9_final_debate` 5 轮需 10 票）→ 判决 → `c9_epilogue`。

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

驱动方式：Playwright 在浏览器内按剧本 YAML 推进（调查点、证据卡、机制目标、证言“出示/追问/下一句”、证人切换、话题、咨询、选择、门禁返回等），并监听 `console` / `pageerror` / 失败网络请求；不使用调试加证物。

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 18 | `epilogue`「钟塔回声 · 完」：5526 ticks / 57.9s | 63 证物 / 12 档案 | 无 console / pageerror / 4xx |
| line-b | 19 | `epilogue`「潮退之后 · 完」：5395 ticks / 53.8s | 49 证物 / 11 档案 | 无 |
| line-c（修复后） | 41 | `c9_epilogue`「第九章完成 · 不被销量解释的证据编号」：5808 ticks / 63.9s | 103 证物 / 13 档案 | 无 |

修复前基线 line-a 在 `investigation8` 被门禁永久卡住，每轮 `INVEST-EXIT` 后仍缺 `p60_recusal_motion`，直至超时（见 QA7-01 与 `/tmp/opencode/qa7-walk-line-a.log`）；修复后 18 场景完整通关，`trial8` 4 段证言全部完成。

新章节交互实测：

- line-a 第 8 章：8 个调查点全部可点、无重叠/卡死；`trial8` 4 段证言全部规则可出示正确证物击穿并继续推进；`investigation8` 门禁在收集 10 件证物后正常放行。
- line-c 第 9 章：3 个调查场景各 4 个调查点、`mental_reorg` / `forensics` / `reconstruction` 三机制全部正确选择并确认；话题与出示证物正常；`c9_trial_day1` 7 段证言、`c9_trial_day2` 3 段证言与最终辩论 5 轮全部完成；修复后第 9 章 22/22 证物均可获得（含新增 4 件）。

---

## 4. 存档恢复定点探针

390×844 下真实保存槽位 → 刷新页面 → 读档，覆盖新章节调查段、证言段与最终辩论（最终分支结果）：

| 场景 | 探针结果 |
|---|---|
| line-a `investigation8` | 查 2 点（2/8）存档 → 读档恢复 2/8、done=2、调查层可见、`stepIndex` 保留 |
| line-a `trial8` `t27` / `t30` | `resolved=[0]`、当前句与证人 `chen_jingmo` 完整恢复并继续推进 |
| line-b `investigation7` | 查 2 点（2/7）存档 → 读档恢复 2/7、done=2、`stepIndex` 保留 |
| line-b `trial7_day1` `t7_he1` 多证人 | 切换证人 `shao_min`（当前 `t7_he1_s3`）存档 → 读档后活动证人、当前句、`resolved=[0]` 全部保留 |
| line-b `trial7_day2` `t7_du2` | `resolved=[0]`、证人 `du`、当前句完整恢复 |
| line-b `m_c7_final_debate`（5 轮） | 打开弹窗「1/5」存档读档通过；第 0 轮答对（2 票）后成功旁白中存档 → 读档恢复「2/5」、票数 2，继续完成第 1–4 轮到 `epilogue` |
| line-c `c9_investigation_atlas` / `_appraisal` / `_finalcourt` | 三场景各查 2 点（2/4）存档 → 读档恢复 2/4、done=2、`stepIndex` 保留 |
| line-c `trial_day1` `c9_t1` | `resolved=[0]`、证人 `tushen`、当前句完整恢复 |
| line-c `trial_day2` `c9_t10` | `resolved=[0]`、证人 `tushen`、当前句完整恢复 |
| line-c `m_c9_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对（2 票）后成功旁白中存档 → 读档恢复「2/5」、票数 2，`roundsSeenAfterResume=[2,3,4,5]`，推进到 `c9_epilogue` |

11 个探针场景全部通过，三线 `errors=[]`。最终辩论中存档恢复（第 5 轮修复）在 line-b / line-c 新章节均回归通过。

---

## 5. 移动视口与可及性实测

视口：`390×844`、`320×568`（Playwright mobile/touch，`service_workers=block`）。

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollWidth - innerWidth = 0` |
| 标题页布局 | 390×844：`.title-inner` y=201.2 h=450.6 bottom=651.8；320×568：y=101.7 h=372.9 bottom=474.6，均在视口内无横向溢出 |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环留在模态内；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁 |
| 新章节 320×568 尺寸 | line-a：调查点 124×80、证言操作按钮 127.5×44；line-c：调查点 124×97.3–131.4、机制目标 254×45–67、话题按钮 152–236×80、证言操作按钮 127.5×44；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | line-a `investigation8` / `trial8` / `epilogue`、line-c `c9_investigation_atlas` / `_appraisal` / `_finalcourt` / `c9_trial_day1` / `c9_trial_day2` / `c9_epilogue` 全部通过（390 走查 + 定点探针另覆盖） |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`），动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”42.9×32px、存档槽 `.mini-btn` 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值 |

---

## 6. 问题清单与修复

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA7-01 | **P1** | 内容 / 章节阻断 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 8 章门禁死锁**：`investigation8` 门禁要求 10 件证物，其中 `p60_recusal_motion`（回避申请书）在任何调查点均无 `add_evidence`，全流程在门禁处永久循环无法进入 `trial8`。修复：在 `investigation8` 的 `log` 调查点（庭审录音设备日志复核）补写档案袋内回避申请书对话，并 `add_evidence: p60_recusal_motion`；8 调查点与门禁全部打通 |
| QA7-02 | **P2** | 内容 / 人物档案 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 8 章新出场人物无档案获取**：`trial8` 使用证人/律师 `chen_jingmo`、`duan_siyu`，但全剧本 0 次 `add_profile`，档案库缺少两人。修复：在 `investigation8` 的 `email` 调查点（书记员邮件链）补 `add_profile: chen_jingmo` / `duan_siyu` |
| QA7-03 | **P2** | 内容 / 第 9 章证物不可获得 | ✅ 已修（`stories/line-c/story.yaml`） | **line-c 第 9 章 4 件证物不可获得**：`c9_review_record`、`c9_judge_note`、`c9_final_verdict_draft`、`c9_memory_record` 声明且被话题/出示引用，却无任何 `add_evidence`，导致 `tp_c9_judge` 话题与 `ask_evidence` 判决书草稿分支永久不可达。修复：在 `c9_investigation_finalcourt` 的 `edit_station` 调查点补写陈默/麦秆查阅主审卷宗的对话，并补 4 条 `add_evidence`；第 9 章 22/22 证物可收集，全流程收集数由 99 升至 103 |
| QA7-04 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则/门禁/话题/出示引用；不影响通关与规则（line-c 最多可收集 103/145），但声明数虚高。留待历史章节专项清理 |
| QA7-05 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复 |

本轮未发现其它可复现的 P1 / P2 级功能缺陷；新章节调查段、证言段、机制、最终辩论、移动端与存档恢复全部通过。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ 85225e8`）：

- `stories/line-a/story.yaml`（+9 行）：`investigation8` 补发 `p60_recusal_motion`，补 `chen_jingmo` / `duan_siyu` 人物档案
- `stories/line-c/story.yaml`（+14 行）：`c9_investigation_finalcourt` `edit_station` 补发 4 件第 9 章证物
- `docs/qa/qa-round7.md`（新增）：本报告

修复后回归（`/tmp/opencode/gavel-qa-round7`，基于 `origin/main @ 85225e8`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a18 / line-b19 / line-c41 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（63/63、49/49、145/145；324/276/348 立绘；5/11/28 背景；8/8、7/7、18/18 调查；1249 剧情 SVG）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 1596.1 KB，dist 自检通过，vendor 含 js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证（修复后最终分支）：`?v=8` 全量 1408 URL HTTP 200；三线完整通关（line-a 18 / line-b 19 / line-c 41 场景）无 console error / 失败请求；320×568 新章节场景与 390×844 移动探针、11 个存档恢复探针全部通过。

关键证据文件（`/tmp/opencode/`）：

- 全新克隆：`gavel-qa-fresh-r7/`（`1194815`）、`gavel-qa-fresh-r7b/`（`85225e8`）
- 基线阻断证据：`qa7-baseline-p1.txt`、`qa7-walk-line-a.log`（基线 line-a 超时日志）
- 静态资源：`qa7c-static.json`、`qa7c-static.log`
- 三线走查：`qa7b-walk-line-a.log`、`qa7b-walk-line-b.log`、`qa7c-walk-line-c.log`
- 320 场景审计：`qa7b-scene-line-a-320.json`、`qa7b-scene-line-c-320.json`、`qa7c-scene-line-c-320.json`
- 存档探针：`qa7b-probe-line-a.json`、`qa7c-probe-line-b.json`、`qa7c-probe-line-c.json`
- 移动端探针：`qa7b-mobile.json`、`qa7b-title.json`
- 必跑脚本与 E2E 日志：`qa7b-assets.log`、`qa7c-assets.log`、`qa7c-package.log`、`qa7c-e2e-{ui,demo,mech,release}.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`85225e8`）三线章节与 1249 剧情 SVG 素材齐备；必跑检查、`?v=8` 1408 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过。
- 本轮修复 line-a 第 8 章 P1 门禁死锁及 2 个 P2 内容缺陷后，所有可执行测试全绿；建议优先拦截 QA7-01（无此修复 line-a 第 8 章无法通关）。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的回归与音频 / PWA 路径。
