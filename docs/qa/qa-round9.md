# gavel-echo · QA 独立验收报告（第 9 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round9`（从 `origin/main` 新建，未改动 `main`） |
| 基线 | `origin/main` @ `5441724bbcac57f6aab85fc56badae5695b9303d`（`git fetch origin` 后） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=15` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=15` 全部 1798 个引用资源 URL、三线 22 / 25 / 53 场景完整通关、320 / 390 移动端与新章节调查 / 证言 / 最终辩论存档恢复均通过。修复 **1 个 P1 阻断**（line-a 第 10 章入口缺失）；残余 P3 项已登记。 |

> 本轮未修改或推送 `main`；全部修改仅提交在 `w03-qa-round9`。

---

## 1. 全新克隆与必跑检查

独立全新克隆：`/tmp/opencode/gavel-qa-fresh-r9`（`origin/main` @ `5441724`，line-a 第 1–10 章 / line-b 第 1–9 章 / line-c 第 1–11 章，剧情素材 **1639 SVG**）。

当前 `main` 实际章节与场景数：demo 6、line-a 22（至第 10 章）、line-b 25（至第 9 章）、line-c 53（至第 11 章）、mechanisms 2。

| 命令 | 全新克隆基线（`5441724`） | 修复后（`w03-qa-round9`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 22 / line-b 25 / line-c 53 / mechanisms 2） | 通过：同上 |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 91/91、35 人、420 立绘、5 背景、10/10 调查；line-b 70/70、32、384、11、9/9；line-c 190/190、36、432、36、24/24 | 通过：同上；剧情素材 SVG 合计 420+384+432 立绘 + 91+70+190 证物 + 5+11+36 背景 = **1639** |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；发布自检通过 | 通过：同上 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · **2365.9 KB**；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B | 通过：30 个文件 · **2365.9 KB**；dist 自检通过；包内含 `vendor/js-yaml.min.js` 与 LICENSE |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

补充静态审计（扫描证物 / 档案 / 规则 / 门禁 / 话题 / 出示 / 选项引用 / 场景跳转可达性）：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案（可获得） | 场景可达性（修复后） |
|---|---|---|---|---|---|
| line-a | 91 | 91 | 0 | 20 | 22 / 22 |
| line-b | 70 | 70 | 0 | 20 | 25 / 25 |
| line-c | 190 | 148 | 42（均为 c1–c4 历史未引用条目，见 QA9-02） | 20 | 53 / 53 |

素材总数说明：`assets/` 下全部 SVG 共 1737 个（含 demo / 顶层 / 历史遗留），其中三线剧情素材（portraits + evidence + backgrounds）合计 **1639** 个：立绘 1236、证物 351、背景 52。

---

## 2. 静态服务 `?v=15` 资源核对

在待验收工作树启动 `python3 -m http.server 8813`，逐一请求所有引用资源并追加 `?v=15`：

- `index.html` 内全部 `src` / `href`、`sw.js` `CORE` 清单、`manifest.webmanifest` 图标
- 全部 `css/*.css`（含 `url()` 引用）、`vendor/`、`icons/`、`assets/**`、`stories/**/*.yaml`、根文件

结果：**1798 / 1798 个 URL 全部 HTTP 200，`bad=[]`，无 404/500**。

新章节背景全部命中并返回 200：

- line-c 第 11 章：`assets/backgrounds/line-c/bg_c11_control_room.svg`、`bg_c11_hearing_hall.svg`、`bg_c11_master_vault.svg`、`bg_c11_review_room.svg`
- line-c 第 10 章：`bg_c10_theatre_dressing.svg`、`bg_c10_memory_studio.svg`、`bg_c10_board_archive.svg`、`bg_c10_supreme_court.svg`
- line-a 第 10 章沿用 `tower_night` / `courtroom` / `bellroom`；line-b 第 9 章沿用 `bg_c5_archive` / `court` / `north_dike`

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 章节结构（当前 `main` 实际章节）

- **line-a 第 10 章《第十钟的回声》**（主线到第 10 章；共 22 场景）：
  - `investigation10`：8 个调查点（`scene` / `shaft` / `timer` / `recorder` / `paint` / `oldcase` / `money` / `access`），发放 16 件新证物（`p75`–`p90`）与 4 个新人物档案（`song_zhixing` / `wen_shuhe` / `qiu_mingyuan` / `tang_wanzhen`），门禁要求 16 件证物 + 4 个档案 → goto `trial10`。
  - `trial10`：`m_c10_memory`（4 轮感官记忆机制）→ 16 段证言 `t43`–`t60`（其中 `t58` 为 `wen_shuhe` / `qiu_mingyuan` 双证人切换）→ `m_c10_final_debate`（5 轮 / 15 票最终辩论，每轮 3 票）→ 判决 → `epilogue`。
  - 基线问题：`trial9` 的 goto 仍指向 `epilogue`，绕过 `investigation10` 与 `trial10`，导致第 10 章整体不可达（QA9-01）。
- **line-b 第 9 章《证据复权》**（共 25 场景）：
  - `investigation9`：4 个调查点（`donggang_archive` / `training_center` / `studio_backup` / `donggang_village`），11 件新证物（`e60`–`e70`）与 3 个新档案（`wei_guoan` / `qiao_zhenbang` / `lin_haisheng`），机制 `m_c9_forensics` / `m_c9_logic` / `m_c9_recon`（2 轮）、话题、门禁 11 件证物 + 3 档案 → `trial9_day1`。
  - `trial9_day1`：入场 `add_profile: liang_suqin`，7 段多证人证言 `t9_qiao1` / `t9_wei1` / `t9_linhaisheng1` / `t9_xu1` / `t9_qian1` / `t9_lin2` / `t9_wei2` → `trial9_day2`。
  - `trial9_day2`：7 段证言 `t9_qiao2` / `t9_du1` / `t9_lu2` / `t9_zheng2` / `t9_sumu1` / `t9_bai1` / `t9_final` → `m_c9_memory`（2 轮）→ `m_c9_final`（5 轮 / 10 票）→ 判决 → `epilogue`。
- **line-c 第 11 章《零点八秒之后》**（共 53 场景）：
  - `c11_investigation_control` / `c11_investigation_review` / `c11_investigation_master`：各 3 个调查点、8 / 8 / 7 件新证物（合计 23 件，全部可获得）、机制 `m_c11_forensics` / `m_c11_reconstruction` / `m_c11_mental_reorg`、话题 / 出示证物步、8 / 8 / 7 件门禁；入场档案 `jimiao` / `zhengbo`。
  - `c11_trial_day1`：6 段证言 `c11_t1`–`c11_t6`（6 段均有对应证物规则）→ `c11_trial_day2`。
  - `c11_trial_day2`：`c11_t7` → `m_c11_memory`（5 轮）→ `c11_t8`–`c11_t12`（5 段证言）→ `m_c11_final_debate`（5 轮 / 10 票）→ 判决 → `c11_epilogue`。
  - 第 10 章及此前章节回归通过。

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

驱动方式：Playwright 在浏览器内按剧本 YAML 推进（调查点、证据卡、机制目标、证言“出示/追问/下一句”、证人切换、话题、咨询、选择、门禁返回等），并监听 `console` / `pageerror` / 失败网络请求；不使用调试加证物。

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 22 | `epilogue`「钟塔回声 · 完」：7764 ticks / 79.7s | 91 证物 / 20 档案 | 无 console / pageerror / 4xx |
| line-b | 25 | `epilogue`「潮退之后 · 完」：9321 ticks / 94.0s | 70 证物 / 20 档案 | 无 |
| line-c | 53 | `c11_epilogue`「第十一章完成 · 零点八秒之后」：8591 ticks / 90.8s | 148 证物 / 20 档案 | 无 |

基线全新克隆走查结果：

- **line-a 基线仅走完 20 / 22 场景**：`trial9` 结束后直接进入 `epilogue`，`investigation10`、`trial10` 未出现；最终仅 75 证物 / 16 档案（期望 91 / 20）。日志 `/tmp/opencode/qa9-walk-line-a.log` 第 351–354 行记录 `SCENE epilogue | 尾声 · 第十钟的回声`、`SCENES 20 [...] 'trial9', 'epilogue']`。修复后 22 场景全部走通，收集 91 / 20。
- **line-b 基线 25 / 25 场景、70 证物 / 20 档案**完整通关，无异常。
- **line-c 基线 53 / 53 场景、148 证物 / 20 档案**完整通关（148/190 为历史遗留 42 件未发放证物，见 QA9-02），无异常。

新章节交互实测：

- line-a 第 10 章：8 个调查点全部可点并发放 16/16 件证物与 4 个档案；门禁正常放行；`m_c10_memory` 4 轮、16 段证言（含 `t58` 双证人）与 `m_c10_final_debate` 5 轮 / 15 票全部完成并到达 `epilogue`。
- line-b 第 9 章：4 个调查点发放 11/11 件证物与 3 个档案；`m_c9_forensics` / `m_c9_logic` / 2 轮 `m_c9_recon`、话题与 11 件门禁正常；`trial9_day1` 入场档案 `liang_suqin`，7 段多证人证言（乔振邦 / 周秉坤、魏国安 / 叶蓁、林海生 / 林秀琴、唐丽 / 林秀琴 / 孙梅等切换）与 `trial9_day2` 7 段证言全部完成；`m_c9_memory` 2 轮与 `m_c9_final` 5 轮 / 10 票完成并通关。
- line-c 第 11 章：3 个调查场景共 9 个调查点，发放 23/23 件新证物；3 个机制、话题 / 出示证物、8 / 8 / 7 件门禁均正常；两日 12 段证言（含 5 轮 `m_c11_memory`）与 5 轮最终辩论全部完成；第 10 章回归通过。

---

## 4. 存档恢复定点探针

390×844 下真实保存槽位 → 刷新页面 → 读档，覆盖新章节调查段、证言段（含多证人切换）与最终辩论（最终分支结果）：

| 场景 | 探针结果 |
|---|---|
| line-a `investigation10` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined=['scene','shaft']` 保留、调查层可见、`sceneId` 保留 |
| line-a `trial10` `t43` | step 6 存档读档：`resolved=[0]`、证人 `medical`、当前句 `t43-s1`、规则列表一致 |
| line-a `trial10` `t58`（多证人） | step 21 切换证人 `qiu_mingyuan` 后存档，读档后证人 `qiu_mingyuan`、当前句 `t58-s1`、`resolved=[1]`、规则列表保持 |
| line-a `m_c10_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复到 `roundIndex=1`「2/5」，后续看到轮次 `['2','3','4','5']`，推进到 `epilogue` |
| line-b `investigation9` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['donggang_archive','training_center']` 保留、调查层可见 |
| line-b `trial9_day1` `t9_qiao1`（多证人） | step 3 切换证人 `zhou_bingkun` 后存档，读档后证人 / 当前句 `t9_qiao1_s2` / `resolved=[0]` / 规则列表保持 |
| line-b `trial9_day2` `t9_lu2`（多证人） | step 4 切换证人 `fang_lan` 后存档，读档后证人 / 当前句 `t9_lu2_s2` / `resolved=[0]` / 规则列表保持 |
| line-b `m_c9_final`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并通关 |
| line-c `c11_investigation_control` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['control_desk','soundproof_booth']` 保留、调查层可见 |
| line-c `c11_investigation_review` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['contract_cabinet','edit_desk']` 保留、调查层可见 |
| line-c `c11_investigation_master` | 查 2 点（2/3）存档 → 读档恢复 2/3、`examined=['access_host','maintenance_bench']` 保留、调查层可见 |
| line-c `c11_trial_day1` `c11_t1` | step 8：`resolved=[0]`、证人 `baodating`、当前句 `c11_t1_s1`、规则列表完整恢复 |
| line-c `c11_trial_day2` `c11_t7` | step 5：`resolved=[0]`、证人 `xiaoke`、当前句 `c11_t7_s1`、规则列表完整恢复 |
| line-c `m_c11_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并到达 `c11_epilogue` |

14 个探针全部通过，三线 `errors=[]`。

---

## 5. 移动视口与可及性实测

视口：`390×844`、`320×568`（Playwright mobile/touch，`service_workers=block`）。

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollWidth - innerWidth = 0` |
| 标题页布局 | 390×844：`.title-inner` y=200.4 h=450.6 bottom=651.0；320×568：y=99.8 h=372.9 bottom=472.7，均在视口内且 `scrollX=0` |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环后仍留在模态内（`.record-tab.active`）；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁，`errors=[]` |
| 新章节 320×568 尺寸 | line-a：调查点最小 124×80、机制目标 254×45、证言操作按钮 127.5×44；line-b：调查点 124×120.2、机制目标 254×45、证言操作按钮 127.5×44、话题按钮 152×80；line-c：调查点 124×97.3–113、机制目标 254×45–67、证言操作按钮 127.5×44、话题按钮 131–174.8×80；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | **13 个新章节场景**全部通过：line-a `investigation10` / `trial10` / `epilogue`；line-b `investigation9` / `trial9_day1` / `trial9_day2` / `epilogue`；line-c `c11_investigation_control` / `c11_investigation_review` / `c11_investigation_master` / `c11_trial_day1` / `c11_trial_day2` / `c11_epilogue` |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`），动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”约 42.9×32px、存档槽 `.mini-btn` 约 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值（相关 CSS 本轮未改动） |

13 个 320×568 场景均 `stuck=None`、无 console error、无失败请求；line-a `trial10`、line-b `trial9_day1` / `trial9_day2`、line-c 5 个调查 / 庭审场景记录到瞬态 `modal-body-hscroll`，动画结束后无持续溢出。

---

## 6. 问题清单与修复

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA9-01 | **P1** | 内容 / 章节可达性阻断 | ✅ 已修（`stories/line-a/story.yaml`） | **line-a 第 10 章整体不可达**：`trial9` 结尾 `goto` 仍指向 `epilogue`，没有进入 `investigation10` / `trial10`。基线实走只完成 20 / 22 场景、仅收集 75 证物 / 16 档案；第 10 章 8 个调查点、16 件证物、4 个档案、`m_c10_memory`、16 段证言与 5 轮最终辩论全部被跳过。场景可达性静态审计同样报告 `unreachable ['investigation10','trial10']`。修复：`trial9` 的 `goto` 改为 `investigation10`；修复后 22 / 22 场景可达并完整通关，91 证物 / 20 档案。 |
| QA9-02 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则 / 门禁 / 话题 / 出示引用；不影响通关与规则（line-c 最多可收集 148/190）。第 10 章 22 件与第 11 章新增 23 件证物均可获得；留待历史章节专项清理。 |
| QA9-03 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复。 |

本轮未发现其它可复现的 P1 / P2 级功能缺陷；修复后新章节调查段、证言段、机制、最终辩论、移动端与存档恢复全部通过。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ 5441724`）：

- `stories/line-a/story.yaml`（1 行）：`trial9` 结尾 `goto.scene` 由 `epilogue` 改为 `investigation10`
- `docs/qa/qa-round9.md`（新增）：本报告

修复后回归（`/tmp/opencode/gavel-qa-round9`，基于 `origin/main @ 5441724`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a22 / line-b25 / line-c53 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（91/91、70/70、190/190；420/384/432 立绘；5/11/36 背景；10/10、9/9、24/24 调查；剧情 SVG 1639）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 2365.9 KB，dist 自检通过，包内含 vendor/js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证（修复后最终分支）：`?v=15` 全量 1798 URL HTTP 200；三线完整通关（22 / 25 / 53 场景）无 console error / 失败请求；13 个 320×568 新章节场景审计、390/320 标题与焦点探针、14 个存档恢复探针全部通过；场景可达性审计 5 个剧本全部场景可达（demo 6/6、line-a 22/22、line-b 25/25、line-c 53/53、mechanisms 2/2）。

关键证据文件（`/tmp/opencode/`）：

- 全新克隆：`gavel-qa-fresh-r9/`（`5441724`）
- 基线走查阻断与报告证据：`qa9-walk-line-a.log`（20/22 场景、75 证物、16 档案）、`qa9-walk-line-b.log`、`qa9-walk-line-c.log`
- 静态资源：`qa9b-static.json`、`qa9b-static.log`（1798 / 1798 HTTP 200，`bad=[]`）
- 修复后走查：`qa9b-walk-line-a.log`、`qa9b-walk-line-b.log`、`qa9b-walk-line-c.log`
- 存档恢复探针：`qa9b-probe-line-a.json`、`qa9b-probe-line-b.json`、`qa9b-probe-line-c.json`
- 320 场景审计：`qa9b-scene-line-a-320.json`、`qa9b-scene-line-b-320.json`、`qa9b-scene-line-c-320.json`
- 移动端探针：`qa9b-mobile.json`、`qa9b-mobile.log`、`qa9b-title.json`、`qa9b-title.log`
- 必跑脚本与 E2E 日志：`qa9b-val.log`、`qa9b-mech.log`、`qa9b-assets.log`、`qa9b-build.log`、`qa9b-package.log`、`qa9b-e2e-ui.log`、`qa9b-e2e-demo.log`、`qa9b-e2e-mech.log`、`qa9b-e2e-release.log`
- 基线必跑日志：`qa9-assets.log`、`qa9-build.log`、`qa9-package.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`5441724`）包含 line-a 第 1–10 章、line-b 第 1–9 章、line-c 第 1–11 章、1639 个剧情 SVG 素材与 `?v=15` 静态资源版本；必跑检查、`?v=15` 1798 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过（修复后）。
- 本轮修复 line-a `trial9` 错误跳转导致第 10 章不可达的 P1 阻断后，三线所有场景均可达并完整通关，所有可执行测试全绿；建议优先拦截 QA9-01（无此修复 line-a 第 10 章无法进入）。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的入口跳转可达性与存档恢复回归。
