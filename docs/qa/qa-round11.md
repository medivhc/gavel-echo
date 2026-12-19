# gavel-echo · QA 独立验收报告（第 11 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round11`（独立 worktree `/home/appen/wt-w03`，从 `origin/main` 新建，未改动 `main`） |
| 基线 | `origin/main` @ `9a32c748ecb797da600d52a53b9ffe50a9154d7d`（`git fetch origin` 后） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新独立 worktree 验收 + `?v=17` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=17` 全部 2233 个引用资源 URL、三线 27 / 31 / 65 场景完整通关、320 / 390 移动端与新章节调查 / 证言 / 最终辩论存档恢复均通过。修复 **2 个 P1 阻断**（line-a 第 12 章入口缺失、终审第二日错误回跳调查段）；残余 P3 项已登记。 |

> 说明：`?v=17` 为本轮 QA 静态资源 / 页面缓存破坏参数（上一轮为 `?v=16`）；仓库源码本身不包含 `?v=` 引用。

---

## 1. 独立 worktree 与必跑检查

验证工作树：`/home/appen/wt-w03`（`git worktree`，分支 `w03-qa-round11`，HEAD = `origin/main @ 9a32c74`）。该树与基线内容一致，除下述 2 行修复与新增本报告外无其它改动。

| 命令 | 基线 `9a32c74` | 修复后 `w03-qa-round11` |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 27 / line-b 31 / line-c 65 / mechanisms 2） | 通过：同上（27 / 31 / 65） |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 121/121、45 人、540 立绘、5 背景、12/12 调查；line-b 100/100、42、504、13、11/11；line-c 235/235、43、516、40、30/30（path 352 / ≥38 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态） | 通过：同上；剧情素材 SVG 合计 666 + 617 + 791 = **2074** |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；发布自检通过 | 通过：同上 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · **3319.9 KB**；dist 自检通过；包内含 `vendor/js-yaml.min.js`（39,430 B）+ `js-yaml.LICENSE`（1,084 B） | 通过：同上 |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

> 注：与高并发走查/场景审计同时运行时，`e2e_ui` 的 Service Worker 激活用例与 `e2e_mechanisms` 的 devtools 连接各出现 1 次环境抖动；空闲后串行复跑均完整通过（47/47、65 ticks 无异常），非仓库缺陷。

素材与可达性汇总（修复后）：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案（可获得） | 场景可达性 |
|---|---|---|---|---|---|
| line-a | 121 | 121 | 0 | 30 | 27 / 27（修复前 24 / 27） |
| line-b | 100 | 100 | 0 | 30 | 31 / 31 |
| line-c | 235 | 193 | 42（均为 c1–c4 历史未引用条目，见 QA11-03） | 27 | 65 / 65 |

SVG 总量：`assets/` 下 **2172** 个 + 根 `favicon.svg` = **2173** 个；`assets/story-manifest.json` version 9。

---

## 2. 静态服务 `?v=17` 资源核对

| 检查项 | 结果 |
|---|---|
| 全量引用资源 URL | **2233 / 2233 HTTP 200**，`bad=[]`（含 HTML / JS / CSS / SVG / JSON / 音频 / vendor） |
| 三线剧情 SVG | line-a 666（540 立绘 + 121 证物 + 5 背景）、line-b 617（504 + 100 + 13）、line-c 791（516 + 235 + 40），合计 2074 |
| demo 首屏 `?v=17` | 标题「GAVEL ECHO · 法庭剧引擎 Demo」正常渲染；点击“开始新游戏”进入 `prologue`；无 console / pageerror / 4xx |
| 缓存破坏参数 | `?v=17` 仅用于本轮验证 URL，不进入仓库 |

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 新章节结构（当前 `main` 实际章节）

| 线路 / 章节 | 调查段 | 证物 / 档案 | 机制 | 庭审证言 / 结局 |
|---|---|---|---|---|
| line-a 第 12 章《零点十二响与失声的守夜钟》 | `investigation12` 8 个调查点（scene / autopsy / hammer / broadcast / tape / cam / access / fund） | `p105`–`p120` 共 16 件 + 6 档案（岑鹤年 / 阮桐 / 舒篱 / 贺汀 / 裴泓 / 罗岐） | `m_c12_memory` 4 轮；`m_c12_final_debate` 3 轮 | `trial12_day1` 8 段 `t77`–`t84`（多证人 `t77` 罗岐/老赵、`t80` 阮桐/陆听潮 等）→ `trial12_day2` 8 段 `t85`–`t92`（`t88` 三证人）→ verdict → `epilogue` |
| line-b 第 11 章《模板的源代码》 | `investigation11` 8 个调查点 | `e82`–`e100` 共 19 件 + 6 档案（岑晓 / 顾承安 / 陶静 / 罗守成 / 赵水根 / 邵文远） | `m_c11_forensics` / `m_c11_logic` / `m_c11_recon`（2 轮）；`m_c11_memory` 3 轮；`m_c11_final_debate` 5 轮 | `trial11_day1` 7 段 `t11_cen1`–`t11_qiao1` → `trial11_day2` 8 段（`t11_tao2` / `t11_zhao2` 三证人、`t11_final` 四证人）→ verdict → `epilogue` |
| line-c 第 13 章《盲审重审》 | `c13_investigation_jury` 4 节点 → `c13_investigation_audio` 3 节点 → `c13_investigation_booth` 3 节点 | 12 + 4 + 3 = 19 件证物 | `m_c13_forensics` / `m_c13_3d` / `m_c13_logic` / `m_c13_reorg` / `m_c13_lock` / `m_c13_rebuild` / `m_c13_perception` / `m_c13_mood` / `m_c13_memory` 5 轮 / `m_c13_final_debate` 6 轮 | `c13_trial_day1` 6 段 `c13_t1`–`c13_t6`（`c13_t1` / `c13_t6` 多证人）→ `c13_trial_day2` 6 段 `c13_t7`–`c13_t12`（含 breakdown）→ verdict → `c13_epilogue` |

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 27 | `epilogue`「钟塔回声 · 完」：10568 ticks / 102.5s | 121 证物 / 30 档案 | 无 console / pageerror / 4xx，`FAILED_REQS=[]` |
| line-b | 31 | `epilogue`「潮退之后 · 完」：14511 ticks / 137.9s | 100 证物 / 30 档案 | 无 |
| line-c | 65 | `c13_epilogue`「第十三章完成 · 十二人十二票，一票也不多」：11572 ticks / 117.2s | 193 证物 / 27 档案 | 无 |

基线（未修复）line-a 只走到 24 / 27 场景、105 证物 / 24 档案，第 12 章 `investigation12` / `trial12_day1` / `trial12_day2` 被跳过（静态可达性报告 `unreachable ['investigation12','trial12_day1','trial12_day2']`）；修复后完整通关。

---

## 4. 存档恢复定点探针

| 场景 | 探针结果 |
|---|---|
| line-a `investigation12` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined=['autopsy','scene']` 保留、调查层可见、`sceneId` / `stepIndex` 保留 |
| line-a `trial12_day1` `t77`（多证人） | step 5 切换证人 `guard`（自 `luo_qi`）后存档，读档后证人 `guard`、当前句 `t77-s2`、`resolved=[0]`、规则列表一致 |
| line-a `trial12_day1` `t80`（多证人） | step 8 切换证人 `lu_tingchao` 后存档，读档后证人 `lu_tingchao`、当前句 `t80-s4`、`resolved=[0]` 保持 |
| line-a `m_c12_final_debate`（3 轮） | 弹窗「1/3」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复到下一轮，后续看到轮次 `['2','3']` 并推进到 `epilogue` |
| line-b `investigation11` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined=['autopsy','coldstore_scene']` 保留、调查层可见 |
| line-b `trial11_day1` `t11_cen1`（多证人） | step 5 切换证人 `gu_chengan`（自 `cen_xiao`）后存档，读档后证人 / 当前句 `t11_cen1_s1` / `resolved=[1]` 保持 |
| line-b `trial11_day2` `t11_tao2`（三证人） | step 6 切换证人 `sun_mei` 后存档，读档后证人 / 当前句 `t11_tao2_s3` / `resolved=[1]` 保持 |
| line-b `trial11_day2` `t11_final`（四证人） | step 9 切换证人 `qiao_zhenbang` 后存档，读档后证人 / 当前句 `t11_final_s4` / `resolved=[0]` 保持 |
| line-b `m_c11_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并通关 |
| line-c `c13_investigation_jury` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['ballot_machine','jury_bench']` 保留、调查层可见 |
| line-c `c13_investigation_audio` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['key_cabinet','server_rack']` 保留 |
| line-c `c13_investigation_booth` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['autopsy_tray','report_safe']` 保留 |
| line-c `c13_trial_day1` `c13_t1`（多证人） | step 7 切换证人 `peishen` 后存档，读档后证人 `peishen`、当前句 `c13_t1_s2`、`resolved=[0]`、规则列表完整恢复 |
| line-c `c13_trial_day2` `c13_t9`（多证人） | step 10 切换证人 `adaisong` 后存档，读档后证人 `adaisong`、当前句 `c13_t9_s2`、`resolved=[0]` |
| line-c `c13_trial_day2` `c13_t12`（多证人） | step 17 切换证人 `peishen` 后存档，读档后证人 `peishen`、当前句 `c13_t12_s2`、`resolved=[0]` |
| line-c `m_c13_final_debate`（6 轮） | 弹窗「1/6」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/6」，后续轮次 `['2','3','4','5','6']` 完成并到达 `c13_epilogue` |

16 个探针全部 `pass=true`，`ERRORS=[]`。

---

## 5. 移动视口与可及性实测

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollX=0` |
| 标题页布局 | 390×844：`.title-inner` y≈200.4 h≈450.6 bottom≈651.0；320×568：y≈101.7 h≈372.9 bottom≈474.6，均在视口内且无横向滚动 |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环后仍留在模态内（`.record-tab.active`）；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁，`errors=[]` |
| 新章节 320×568 尺寸 | line-a：调查点 124×80、机制目标 254×64–67、证言操作按钮 127.5×44；line-b：调查点 124×80、机制目标 254×45–64、话题/证物按钮 137.8×80；line-c：调查点 124×113–128.8、机制目标 254×45–67、话题/证物按钮 120.5–151.2×80、证言操作按钮 127.5×44、选择按钮 246×75；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | **14 个新章节场景**全部通过：line-a `investigation12` / `trial12_day1` / `trial12_day2` / `epilogue`；line-b `investigation11` / `trial11_day1` / `trial11_day2` / `epilogue`；line-c `c13_investigation_jury` / `c13_investigation_audio` / `c13_investigation_booth` / `c13_trial_day1` / `c13_trial_day2` / `c13_epilogue`；均 `stuck=None`、无 console error、无失败请求 |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`）：`trial12_day1`、`trial12_day2`、`trial11_day1`、`trial11_day2`、`c13_investigation_jury`、`c13_investigation_audio`、`c13_trial_day1`、`c13_trial_day2`；动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”约 42.9×32px、存档槽 `.mini-btn` 约 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值（相关 CSS 本轮未改动） |

---

## 6. 问题清单与修复

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA11-01 | **P1** | 内容 / 章节可达性阻断 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 12 章整体不可达**：`trial11` 结尾 `goto` 仍指向 `epilogue`，没有进入 `investigation12` / `trial12_day1` / `trial12_day2`。基线实走只完成 24 / 27 场景、仅收集 105 证物 / 24 档案；第 12 章 8 个调查点、16 件证物、6 个档案、`m_c12_memory`、`t77`–`t92` 共 16 段证言与 3 轮最终辩论全部被跳过。场景可达性静态审计报告 `unreachable ['investigation12','trial12_day1','trial12_day2']`。修复：`trial11` 的 `goto` 改为 `investigation12`。 |
| QA11-02 | **P1** | 内容 / 章节流程阻断 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 12 章终审第二日终局回跳调查段形成死循环**：`trial12_day2` 结尾 `goto` 指向 `investigation12` 而非 `epilogue`。在 QA11-01 修复后该缺陷会立即暴露：通关第 12 章庭审后无法进入 `epilogue` 结局，而是被送回 `investigation12` 重新调查。修复：`trial12_day2` 的 `goto` 改为 `epilogue`；修复后 27 / 27 场景可达并完整通关，121 证物 / 30 档案。 |
| QA11-03 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章仍有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则 / 门禁 / 话题 / 出示引用；不影响通关与规则（line-c 最多可收集 193/235）。第 13 章新增 19 件证物均可获得；留待历史章节专项清理。 |
| QA11-04 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复（本轮在 8 个新章节场景记录到该瞬态）。 |

本轮未发现其它可复现的 P1 / P2 级功能缺陷；修复后新章节调查段、证言段、机制、最终辩论、移动端与存档恢复全部通过。line-b / line-c 新章节入口与出口跳转（`trial10_day2 → investigation11 → trial11_day1 → trial11_day2 → epilogue`、`c12_epilogue → c13_investigation_jury → … → c13_epilogue`）经实走与静态可达性双重确认正常。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ 9a32c74`）：

- `stories/line-a/story.yaml`（2 行）：`trial11` 结尾 `goto.scene` 由 `epilogue` 改为 `investigation12`；`trial12_day2` 结尾 `goto.scene` 由 `investigation12` 改为 `epilogue`
- `docs/qa/qa-round11.md`（新增）：本报告

修复后回归（`/home/appen/wt-w03`，基于 `origin/main @ 9a32c74`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a27 / line-b31 / line-c65 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（121/121、100/100、235/235；540/504/516 立绘；5/13/40 背景；12/12、11/11、30/30 调查；剧情 SVG 2074）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 3319.9 KB，dist 自检通过，包内含 vendor/js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证（修复后最终分支）：`?v=17` 全量 2233 URL HTTP 200；三线完整通关（27 / 31 / 65 场景）无 console error / 失败请求；14 个 320×568 新章节场景审计、390/320 标题与焦点探针、16 个存档恢复探针全部通过；场景可达性静态审计四线全部场景可达（demo 6/6、line-a 27/27、line-b 31/31、line-c 65/65）。

关键证据文件（`/tmp/opencode/qa11/`）：

- 基线走查阻断：`walk-baseline-line-a.log`（24/27 场景、105 证物、24 档案）
- 修复后走查：`final-walk-line-a.log`、`final-walk-line-b.log`、`final-walk-line-c.log`
- 静态资源：`static-final.log`、`static-final.json`（2233 / 2233 HTTP 200，`bad=[]`）
- 存档恢复探针：`final-probe-line-a.json`、`final-probe-line-b.json`、`final-probe-line-c.json` 及对应 `.log`
- 320 场景审计：`final-scene-line-a-320.json`、`final-scene-line-b-320.json`、`final-scene-line-c-320.json`
- 移动端探针：`final-mobile.json`、`final-mobile.log`、`final-title.log`
- 必跑脚本与 E2E 日志：`final-val.log`、`final-mech.log`、`final-assets.log`、`final-build.log`、`final-package.log`、`final-e2e-ui.log`、`final-e2e-demo.log`、`final-e2e-mech.log`、`final-e2e-release.log`
- demo `?v=17` 首屏日志：`final-demo.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`9a32c74`）包含 line-a 第 1–12 章、line-b 第 1–11 章、line-c 第 1–13 章、2074 个剧情 SVG 素材（`assets/` 下总 SVG 2172，含 favicon 共 2173）、`assets/story-manifest.json` v9 与 `?v=17` 静态资源版本；必跑检查、`?v=17` 2233 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过（修复后）。
- 本轮修复 line-a `trial11` 与 `trial12_day2` 两处错误 `goto` 导致第 12 章不可达及终局死循环的 P1 阻断后，三线所有场景均可达并完整通关，所有可执行测试全绿；建议优先拦截 QA11-01 / QA11-02（无此修复 line-a 第 12 章无法正常进入或结束）。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的入口 / 出口跳转可达性与存档恢复回归。
