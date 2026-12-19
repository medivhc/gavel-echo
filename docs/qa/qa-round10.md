# gavel-echo · QA 独立验收报告（第 10 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round10`（从 `origin/main` 新建，未改动 `main`） |
| 基线 | `origin/main` @ `c0af90f120181fa427105ff62047c06e50b4964f`（`git fetch origin` 后） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 独立验证工作树（基于 `origin/main @ c0af90f`）+ `?v=16` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=16` 全部 1985 个引用资源 URL、三线 24 / 28 / 59 场景完整通关、320 / 390 移动端与新章节调查 / 证言 / 最终辩论存档恢复均通过。修复 **1 个 P1 阻断**（line-a 第 11 章入口缺失）；残余 P3 项已登记。 |

> 说明：`?v=16` 为本轮 QA 静态资源 / 页面缓存破坏参数（上一轮为 `?v=15`）；仓库源码本身不包含 `?v=` 引用。

---

## 1. 验证工作树与必跑检查

验证工作树：`/tmp/opencode/gavel-qa-r10-final`（`git worktree`，分支 `w03-qa-round10`，HEAD = `origin/main @ c0af90f`）。该树与基线内容一致，除下述 1 行修复与新增本报告外无其它改动。

| 命令 | 基线 `c0af90f` | 修复后 `w03-qa-round10` |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 24 / line-b 28 / line-c 59 / mechanisms 2） | 通过：同上（24 / 28 / 59） |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 105/105、39 人、468 立绘、5 背景、11/11 调查；line-b 81/81、36、432、11、10/10；line-c 216/216、39、468、40、27/27（W-06 Round 8 基线：320 path / ≥34 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态） | 通过：同上；剧情素材 SVG 合计 578 + 524 + 724 = **1826** |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；发布自检通过 | 通过：同上 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · **2832.3 KB**；dist 自检通过；包内含 `vendor/js-yaml.min.js` + `js-yaml.LICENSE` | 通过：同上 |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

素材与可达性汇总（修复后）：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案（可获得） | 场景可达性 |
|---|---|---|---|---|---|
| line-a | 105 | 105 | 0 | 24 | 24 / 24（修复前 22 / 24） |
| line-b | 81 | 81 | 0 | 24 | 28 / 28 |
| line-c | 216 | 174 | 42（均为 c1–c4 历史未引用条目，见 QA10-02） | 23 | 59 / 59 |

SVG 总量：`assets/` 下 1924 个 + 根 `favicon.svg` = **1925** 个；`assets/story-manifest.json` version 8。

---

## 2. 静态服务 `?v=16` 资源核对

| 检查项 | 结果 |
|---|---|
| 全量引用资源 URL | **1985 / 1985 HTTP 200**，`bad=[]`（含 HTML / JS / CSS / SVG / JSON / 音频 / vendor） |
| 三线剧情 SVG | line-a 578（468 立绘 + 105 证物 + 5 背景）、line-b 524（432 + 81 + 11）、line-c 724（468 + 216 + 40） |
| demo 首屏 `?v=16` | 标题「GAVEL ECHO · 法庭剧引擎 Demo」正常渲染；点击“开始新游戏”进入 `prologue`；无 console / pageerror / 4xx |
| 缓存破坏参数 | `?v=16` 仅用于本轮验证 URL，不进入仓库 |

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 新章节结构（当前 `main` 实际章节）

| 线路 / 章节 | 调查段 | 证物 / 档案 | 机制 | 庭审证言 / 结局 |
|---|---|---|---|---|
| line-a 第 11 章《倒走的潮汐钟》 | `investigation11` 7 个调查点（scene / autopsy / clock / recorder / drain / archive / fund） | `p91`–`p104` 共 14 件 + 4 档案（裴晚舟 / 顾南星 / 陆廷潮 / 纪怀霜） | `m_c11_memory` 4 轮；`m_c11_final_debate` 3 轮 | `t61`–`t76`（`t68` 双证人 `qi_ke` / `lu_tingchao`）→ verdict → `epilogue` |
| line-b 第 10 章《模板的下一版》 | `investigation10` 4 个节点 | `e71`–`e81` 共 11 件 + 4 档案（宋雅琴 / 齐明远 / 温丽平 / 林小满） | `m_c10_forensics` / `m_c10_logic` / `m_c10_recon`（各 2 轮）；`m_c10_final` 5 轮 | `trial10_day1` 7 段 → `trial10_day2` 7 段（`t10_qi2` / `t10_song4` / `t10_comp` / `t10_final` 多证人）→ verdict → `epilogue` |
| line-c 第 12 章《切片交易所》 | `c12_investigation_pod` 4 节点 → `slicing` 3 节点 → `bank` 2 节点 | 11 + 11 + 4 = 26 件 | `m_c12_forensics` / `m_c12_reconstruction` / `m_c12_mental_reorg` / `m_c12_memory` 5 轮 / `m_c12_final_debate` 5 轮 | `c12_trial_day1` 6 段（`c12_t2` 双证人 `miaoqie` / `abo`）→ `c12_trial_day2` 6 段 `c12_t7`–`c12_t12` → verdict → `c12_epilogue` |

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 24 | `epilogue`「钟塔回声 · 完」：8842 ticks / 92.6s | 105 证物 / 24 档案 | 无 console / pageerror / 4xx，`FAILED_REQS=[]` |
| line-b | 28 | `epilogue`「潮退之后 · 完」：11512 ticks / 115.6s | 81 证物 / 24 档案 | 无 |
| line-c | 59 | `c12_epilogue`「第十二章完成 · 每一帧都不再被剪掉」：9902 ticks / 105.0s | 174 证物 / 23 档案 | 无 |

基线（未修复）line-a 只走到 22 / 24 场景、91 证物 / 20 档案，第 11 章 `investigation11` / `trial11` 被跳过（静态可达性报告 `unreachable ['investigation11','trial11']`）；修复后完整通关。

---

## 4. 存档恢复定点探针

| 场景 | 探针结果 |
|---|---|
| line-a `investigation11` | 查 2 点（2/7）存档 → 读档恢复 2/7、`examined=['scene','autopsy']` 保留、调查层可见、`sceneId` / `stepIndex` 保留 |
| line-a `trial11` `t61` | step 6：`resolved=[0]`、证人 `medical`、当前句 `t61-s1`、规则列表一致 |
| line-a `trial11` `t68`（多证人） | step 13 切换证人 `lu_tingchao`（自 `qi_ke`）后存档，读档后证人 `lu_tingchao`、当前句 `t68-s2`、`resolved=[0]` |
| line-a `m_c11_final_debate`（3 轮） | 弹窗「1/3」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复到下一轮，后续看到轮次 `['2','3']` 并推进到 `epilogue` |
| line-b `investigation10` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['policy_draft','review_archive']` 保留、调查层可见 |
| line-b `trial10_day1` `t10_qi1`（多证人） | step 2 切换证人 `wen_liping` 后存档，读档后证人 / 当前句 `t10_qi1_s3` / `resolved=[0]` 保持 |
| line-b `trial10_day2` `t10_song4`（多证人） | step 5 切换证人 `wei_guoan` 后存档，读档后证人 / 当前句 `t10_song4_s3` / `resolved=[0]` 保持 |
| line-b `trial10_day2` `t10_comp`（多证人） | step 7 切换证人 `sun_mei` 后存档，读档后证人 / 当前句 `t10_comp_s2` / `resolved=[0]` 保持 |
| line-b `m_c10_final`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并通关 |
| line-c `c12_investigation_pod` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['pod_scene','control_room']` 保留、调查层可见 |
| line-c `c12_investigation_slicing` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['edit_desk','verdict_terminal']` 保留 |
| line-c `c12_investigation_bank` | 查 2 点（2/2）存档 → 读档恢复 2/2、`examined=['audit_desk','contract_vault']` 保留 |
| line-c `c12_trial_day1` `c12_t1` | step 8：`resolved=[0]`、证人 `baodating`、当前句 `c12_t1_s1`、规则列表完整恢复 |
| line-c `c12_trial_day1` `c12_t2`（多证人） | step 12 切换证人 `abo`（自 `miaoqie`）后存档，读档后证人 `abo`、当前句 `c12_t2_s2`、`resolved=[0]` |
| line-c `c12_trial_day2` `c12_t7` | step 5：`resolved=[0]`、证人 `xiaolu`、当前句 `c12_t7_s1`、规则列表完整恢复 |
| line-c `m_c12_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并到达 `c12_epilogue` |

15 个探针全部 `pass=true`，`ERRORS=[]`。

---

## 5. 移动视口与可及性实测

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollX=0` |
| 标题页布局 | 390×844：`.title-inner` y≈200.4 h≈450.6 bottom≈651.0；320×568：y≈101.3 h≈372.9 bottom≈474.2，均在视口内且无横向滚动 |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环后仍留在模态内（`.record-tab.active`）；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁，`errors=[]` |
| 新章节 320×568 尺寸 | line-a：调查点 124×80、机制目标 254×45、证言操作按钮 127.5×44；line-b：调查点 124×109、机制目标 254×45–64、话题/证物按钮 246.5×80；line-c：调查点 124×109–148.8、机制目标 254×64–67、话题/证物按钮 131–169.5×80、证言操作按钮 127.5×44；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | **13 个新章节场景**全部通过：line-a `investigation11` / `trial11` / `epilogue`；line-b `investigation10` / `trial10_day1` / `trial10_day2` / `epilogue`；line-c `c12_investigation_pod` / `c12_investigation_slicing` / `c12_investigation_bank` / `c12_trial_day1` / `c12_trial_day2` / `c12_epilogue`；均 `stuck=None`、无 console error、无失败请求 |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`）：`trial11`、`trial10_day1`、`trial10_day2`、`c12_investigation_pod` / `slicing` / `bank`、`c12_trial_day1` / `c12_trial_day2`；动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”约 42.9×32px、存档槽 `.mini-btn` 约 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值（相关 CSS 本轮未改动） |

---

## 6. 问题清单与修复

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA10-01 | **P1** | 内容 / 章节可达性阻断 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 11 章整体不可达**：`trial10` 结尾 `goto` 仍指向 `epilogue`，没有进入 `investigation11` / `trial11`。基线实走只完成 22 / 24 场景、仅收集 91 证物 / 20 档案；第 11 章 7 个调查点、14 件证物、4 个档案、`m_c11_memory`、`t61`–`t76` 共 16 段证言与 3 轮最终辩论全部被跳过。场景可达性静态审计同样报告 `unreachable ['investigation11','trial11']`。修复：`trial10` 的 `goto` 改为 `investigation11`；修复后 24 / 24 场景可达并完整通关，105 证物 / 24 档案。 |
| QA10-02 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章仍有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则 / 门禁 / 话题 / 出示引用；不影响通关与规则（line-c 最多可收集 174/216）。第 12 章新增 26 件证物均可获得；留待历史章节专项清理。 |
| QA10-03 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复（本轮在 8 个新章节场景记录到该瞬态）。 |

本轮未发现其它可复现的 P1 / P2 级功能缺陷；修复后新章节调查段、证言段、机制、最终辩论、移动端与存档恢复全部通过。line-b / line-c 新章节入口跳转（`trial9_day2 → investigation10`、`c11_epilogue → c12_investigation_pod`）经实走与静态可达性双重确认正常。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ c0af90f`）：

- `stories/line-a/story.yaml`（1 行）：`trial10` 结尾 `goto.scene` 由 `epilogue` 改为 `investigation11`
- `docs/qa/qa-round10.md`（新增）：本报告

修复后回归（`/tmp/opencode/gavel-qa-r10-final`，基于 `origin/main @ c0af90f`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a24 / line-b28 / line-c59 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（105/105、81/81、216/216；468/432/468 立绘；5/11/40 背景；11/11、10/10、27/27 调查；剧情 SVG 1826）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 2832.3 KB，dist 自检通过，包内含 vendor/js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证（修复后最终分支）：`?v=16` 全量 1985 URL HTTP 200；三线完整通关（24 / 28 / 59 场景）无 console error / 失败请求；13 个 320×568 新章节场景审计、390/320 标题与焦点探针、15 个存档恢复探针全部通过；场景可达性静态审计四线全部场景可达（demo 6/6、line-a 24/24、line-b 28/28、line-c 59/59）。

关键证据文件（`/tmp/opencode/`）：

- 基线走查阻断：`qa10/walk-baseline-line-a.log`（22/24 场景、91 证物、20 档案）
- 修复后走查：`qa10/final-walk-line-a.log`、`qa10/final-walk-line-b.log`、`qa10/final-walk-line-c.log`
- 静态资源：`qa10/static-final.log`、`qa10/static-final.json`（1985 / 1985 HTTP 200，`bad=[]`）
- 存档恢复探针：`qa10/final-probe-line-a.json`、`qa10/final-probe-line-b.json`、`qa10/final-probe-line-c.json` 及对应 `.log`
- 320 场景审计：`qa10/final-scene-line-a-320.json`、`qa10/final-scene-line-b-320.json`、`qa10/final-scene-line-c-320.json`
- 移动端探针：`qa10/final-mobile.json`、`qa10/final-mobile.log`、`qa10/final-title.json`、`qa10/final-title.log`
- 必跑脚本与 E2E 日志：`qa10/final-val.log`、`qa10/final-mech.log`、`qa10/final-assets.log`、`qa10/final-build.log`、`qa10/final-package.log`、`qa10/final-e2e-ui.log`、`qa10/final-e2e-demo.log`、`qa10/final-e2e-mech.log`、`qa10/final-e2e-release.log`
- demo `?v=16` 首屏日志：`qa10/final-demo.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`c0af90f`）包含 line-a 第 1–11 章、line-b 第 1–10 章、line-c 第 1–12 章、1826 个剧情 SVG 素材（总 SVG 1925）、`assets/story-manifest.json` v8 与 `?v=16` 静态资源版本；必跑检查、`?v=16` 1985 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过（修复后）。
- 本轮修复 line-a `trial10` 错误跳转导致第 11 章不可达的 P1 阻断后，三线所有场景均可达并完整通关，所有可执行测试全绿；建议优先拦截 QA10-01（无此修复 line-a 第 11 章无法进入）。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的入口跳转可达性与存档恢复回归。
