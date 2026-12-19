# gavel-echo · QA 独立验收报告（第 5 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w12-qa-round5`（从 `origin/main` 新建） |
| 基线 | `origin/main` @ `da74bf9`（`git fetch origin` 后确认） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=8` 静态资源全量核对 + 三线目标章节完整走查 + 线 A / 线 B 第 7 章远端分支走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线目标章节通过（修复后）**：`origin/main @ da74bf9` 已包含 line-a 第 6 章、line-b 第 6 章、line-c 第 7 章及对应素材；必跑检查、`?v=8` 全部 1001 个 URL、三线完整通关、320 / 390 移动端与存档恢复均通过。本轮修复 2 个问题（line-c 第 7 章重复机制 ID、最终辩论成功演出中存档导致读档重开本轮 / 重复计票 / 跳过辩论轮次）。**line-a 第 7 章与 line-b 第 7 章尚未合入 `origin/main`**，其远端分支可完整走查但素材自检失败（分别 16 / 13 项），见 QA5-03 ~ QA5-04 |

> 本轮未修改或推送 `main`；全部修改仅提交在 `w12-qa-round5`。第 4 轮修复（viewport 缩放、移动端调查网格、调查段存档恢复、320 标题页、模态焦点陷阱、SW 断言、line-a/b 尾声 `end`）在 `da74bf9` 基线上回归通过。

---

## 1. 全新克隆与必跑检查

全新独立克隆位于 `/tmp/opencode/gavel-qa-fresh-r5`（`git clone --branch main --single-branch file:///home/appen/repos/gavel-echo`，HEAD = `da74bf9`），未做任何修改的基线上执行；修复后在 `/tmp/opencode/gavel-qa-round5`（`w12-qa-round5`）复跑：

| 命令 | 基线结果（`da74bf9`） | 修复后结果（`w12-qa-round5`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 场景 / line-a 14 / line-b 16 / line-c 29 / mechanisms 2） | 通过：同上（增加重复机制 ID 校验后仍通过；line-b 13/13、line-c 19/19 机制 ID 唯一） |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 43/43、21 人、210 立绘、5 背景、6/6 调查；line-b 39/39、19、190、11、6/6；line-c 101/101、25、250、22 背景（含 3 个 `bg_c7_*`）、12/12 | 通过：同上（三线证物一一对应，三档哈希与背景调查聚焦层均达标） |
| `node tools/check-build.mjs` | 通过：26 个文件，`vendor/js-yaml.min.js`（含 LICENSE），index 引用 / SW 预缓存 / manifest / 剧本齐全 | 通过：26 个文件，vendor 含 LICENSE |
| `node tools/package.mjs <out>` | 通过：30 个文件 · 1111.6 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B | 通过：30 个文件 · 1112.4 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B |
| `python3 tests/e2e_ui.py` | 通过：`UI E2E: 47/47 passed` | 通过：`47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

补充验证：重复机制 ID 校验的负向测试——将 `js/story.js` 校验器用于未修复的基线 line-c 剧本时 `validate-stories` 报 2 条 `mechanism id 重复：m_c7_forensics / m_c7_rebuild` 并失败；修复后的 `stories/line-c/story.yaml` 与 line-b 均通过。

---

## 2. 静态服务 `?v=8` 资源核对

在全新克隆（`8794`）与修复分支（`8795`）分别启动 `python3 -m http.server`，逐一请求所有资源并追加 `?v=8`：

- `index.html` 内全部 17 个 `src` / `href`（2 CSS、11 JS、vendor、manifest、favicon、apple-touch-icon）
- `sw.js` `CORE` 清单 25 项、`manifest.webmanifest` 图标 3 项
- 全部 `js/*.js`（11）、`css/*.css`（2，CSS 内 `url()` 引用为 0）、`vendor/`（2）、`icons/`（4）、`stories/**/*.yaml`（7）、`assets/**`（971）
- 根文件 `index.html`、`favicon.svg`、`manifest.webmanifest`、`sw.js`

结果：**基线 1001 / 1001 个 URL 全部 HTTP 200，修复后 1001 / 1001 全部 HTTP 200，`bad=[]`，无 404/500**（分组：html 17、js 11、css 2、stories 7、assets 971、vendor 2）。

第 7 章新增背景全部命中并返回 200：

- `assets/backgrounds/line-c/bg_c7_clocktower.svg`（`c7_investigation_tower`）
- `assets/backgrounds/line-c/bg_c7_sound_lab.svg`（`c7_investigation_quiet`）
- `assets/backgrounds/line-c/bg_c7_hearing_hall.svg`（`c7_investigation_cityhall`）

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 基线与远端分支现状

`origin/main @ da74bf9` 包含：

- line-a：第 1–6 章（14 场景，含 `investigation6` → `trial6` → `epilogue`）
- line-b：第 1–6 章（16 场景，含 `investigation6` → `trial6_day1` → `trial6_day2` → `epilogue`）
- line-c：第 1–7 章（29 场景，含 `c7_investigation_tower` / `_quiet` / `_cityhall` → `c7_trial_day1` → `c7_trial_day2` → `c7_epilogue`）

**line-a 第 7 章与 line-b 第 7 章不在 `origin/main`**（`git merge-base --is-ancestor` 均返回 1），但在远端分支存在：

- line-a 第 7 章：`origin/ge-la-deepen-w04 @ 71f48c7`（仅改 `stories/line-a/story.yaml`，16 场景）
- line-b 第 7 章：`origin/w14-line-b-ch7 @ 94b517f`（仅改 `stories/line-b/story.yaml`，19 场景）

本轮分别在独立 worktree 中检出这两个分支，完成剧本校验、全流程走查、320 视口与定点存档恢复探针（见 3.3）。

### 3.2 主分支目标章节实测（`w12-qa-round5`）

驱动方式：Playwright 在浏览器内按剧本 YAML 逐交互推进（真实点击调查点、证据卡、机制目标、证言“出示/追问/下一句”、证人切换、选项、话题与咨询等），同时监听 `console` / `pageerror` / 失败网络请求；390×844、`?v=8`。修复前后均完整通关：

| 线路 | 场景数 | 结局与耗时（基线 → 修复后） | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 14 | `epilogue`「钟塔回声 · 完」：3981 ticks / 41.1s → 4637 ticks / 39.7s | 43 证物 / 6 档案 | 无 console / pageerror / 4xx |
| line-b | 16 | `epilogue`「潮退之后 · 完」：5028 ticks / 43.0s → 5062 ticks / 43.1s | 39 证物 / 7 档案 | 无 |
| line-c | 29 | `c7_epilogue`「第七章完成 · 零点八秒的呼吸」：3430 ticks / 35.9s → 3793 ticks / 33.6s | 59 证物 / 9 档案 | 无 |

目标章节交互实测全部跑通：

- **line-a 第 6 章**：`investigation6` 6 个调查点；`trial6` 6 段证言 `t15`–`t20`（4+4+4+4+4+5 句，规则 1+3+2+1+2+4 条），证据 / 人物规则逐条出示、追问、翻转并进入 `epilogue`。
- **line-b 第 6 章**：`investigation6` 6 个调查点 + `m_c6_logic`（logic）、`m_c6_recon`（reconstruction，2 轮）+ 2 个话题；`trial6_day1` `m_c6_perceive` + 3 段证言 `t6_luo` / `t6_xu`（多证人 `xu_jing` / `luo_qiming`）/ `t6_fang`；`trial6_day2` `m_c6_mood` + 证言 `t6_xu2` / `t6_zhou`（含 `update_testimony` 动态追加第 5 句 `t6_zhou_s5` 及规则）→ 法官选择 3 项 → `m_c6_final_debate` 4 轮（需 8 票）→ 判决 → `epilogue`。
- **line-c 第 7 章**：`c7_investigation_tower` 5 调查点 + 4 话题 + `ask_evidence` 3 答案 + `m_c7_forensics` / `m_c7_reorg`；`c7_investigation_quiet` 4 调查点 + 3 话题 + 3 答案 + `m_c7_lock`（红锁 `c7_lock_red` / 黑锁 `c7_lock_black`）/ `m_c7_rebuild`；`c7_investigation_cityhall` 4 调查点 + 3 话题 + 2 答案 + `m_c7_forensics_tape` / `m_c7_rebuild_tape`；`c7_trial_day1` 3 段证言 `c7_t1` / `c7_t2` / `c7_t3`；`c7_trial_day2` 3 段证言 `c7_t4` / `c7_t6` / `c7_t5` + `m_c7_final_debate` 5 轮（需 10 票）→ 判决 → `c7_epilogue` 结局屏。

### 3.3 远端分支第 7 章走查

| 分支章节 | 剧本校验 / 走查 / 存档 | 素材自检 | 结论 |
|---|---|---|---|
| line-a 第 7 章（`origin/ge-la-deepen-w04 @ 71f48c7`） | `validate-stories` 通过（16 场景）；`investigation7` 6 调查点 → `trial7` 6 段证言 `t21`–`t26` → `epilogue`，5249 ticks 抵达结局屏「钟塔回声 · 完」，53 证物 / 9 档案，无 console error / 失败请求；320×568 逐场景通过；`investigation7` 2/6 存档 → 2/6、`trial7` 两段证言 `resolved=[0]` 存档恢复通过 | **失败 16 项**：缺 10 个证物 `p43_balance_report`、`p44_replica_bob`、`p45_consignment_contract`、`p46_original_bob`、`p47_ice_latch`、`p48_puddle_sample`、`p49_bell_hammer_rope`、`p50_tower_access_log`、`p51_wen_notebook`、`p52_dinner_signin`（证物 43/53）；缺 3 个人物立绘 `wen_shoushi`、`qi_ke`、`he_bancheng`；`backgrounds/line-a/bellroom.svg` 缺 `data-investigation="true"`、证物聚焦层与 `depth-investigation` 标记 | **不可合并**（P1，QA5-03） |
| line-b 第 7 章（`origin/w14-line-b-ch7 @ 94b517f`） | `validate-stories` 通过（19 场景，18 个机制 ID 唯一）；`investigation7` 7 调查点 + `m_c7_forensics` / `m_c7_logic` / `m_c7_lock`（红锁 `c7_lock_red`）→ `trial7_day1` 4 段证言（含多证人 `t7_he1` 的 `he_mingchuan` / `shao_min`）→ `trial7_day2` 3 段证言 + 法官选择 + `m_c7_final_debate` 5 轮 → `epilogue`，5783 ticks 抵达结局屏「潮退之后 · 完」，49 证物 / 11 档案，无 console error / 失败请求；320×568 逐场景通过；`investigation7` 2/7 存档 → 2/7、`trial7_day1` 证人切换（`shao_min`，`t7_he1_s3`）与 `trial7_day2` 证言 `resolved=[0]` 存档恢复通过 | **失败 13 项**：缺 10 个证物 `e40_template_v2_manual`、`e41_pump_gas_log`、`e42_pump_report_2024`、`e43_meng_60w_nda`、`e44_antai_invoice_chain`、`e45_antai_client_list`、`e46_worker_roster_2024`、`e47_meng_hai_medical`、`e48_shao_voice_note`、`e49_2024_relief_voucher`（证物 39/49）；缺 4 个人物立绘 `tang_li`、`he_mingchuan`、`shao_min`、`meng_hai` | **不可合并**（P1，QA5-04） |

说明：运行期 `Gavel.art` 使用内联程序化 SVG 兜底，因此缺素材文件不会产生网络 404，但 `check-story-assets.mjs` 发布门禁会失败；两分支合入前必须补齐上述素材与背景调查聚焦层。两分支的走查与 320 视口均未发现剧情卡死或交互缺陷。

---

## 4. 存档恢复定点探针（新增 / 变更章节）

新建探针覆盖 390×844 下主分支目标章节的调查段、证言段与最终辩论，真实保存槽位 → 刷新页面 → 读档：

| 场景 | 探针结果（修复后） |
|---|---|
| line-a `investigation6` 调查中点 | 查 2 点（`bell`、`weapon`，2/6）存档 → 读档恢复 2/6、done=2、调查层可见、`stepIndex=3` |
| line-b `investigation6` 调查中点 | 查 2 点（`command_log`、`duty_backup`，2/6）存档 → 读档恢复 2/6、done=2、`stepIndex=4` |
| line-c `c7_investigation_tower` | 查 2 点（2/5）存档 → 读档恢复 2/5、done=2、`stepIndex=11` |
| line-c `c7_investigation_quiet` | 查 2 点（2/4）存档 → 读档恢复 2/4、done=2、`stepIndex=7` |
| line-c `c7_investigation_cityhall` | 查 2 点（2/4）存档 → 读档恢复 2/4、done=2、`stepIndex=7` |
| line-a `trial6` 证言中点 | `t16` `resolved=[0]`、4 句 / 3 条规则，读档后证言层、当前句与已翻转规则完整保留并继续推进 |
| line-b `trial6_day1` `t6_xu` 多证人 | 切换证人 `luo_qiming`（`t6_xu_s3`）存档 → 读档后活动证人、当前句、4 句 / 2 条规则、`resolved=[0]` 全部保留 |
| line-b `trial6_day2` `t6_zhou` 动态更新 | 触发 `update_testimony` 后（5 句 / 4 条规则，含 `t6_zhou_s5`）存档 → 读档恢复动态证词并继续推进到下一步 |
| line-c `c7_trial_day2` `c7_t4` | `resolved=[0]`、证人 `anjing`，读档后完整恢复 |
| line-b `trial6_day2` `m_c6_final_debate`（最终辩论 4 轮） | 打开机制弹窗 `/1 / 4` 存档读档通过；第 1 轮答对（2 票）后**在成功旁白演出中存档** → 读档重播本轮成功旁白后直接显示「最终辩论 · 2 / 4」、票数 2，继续完成剩余 3 轮（确认 3 次）推进到 step 10 |
| line-c `c7_trial_day2` `m_c7_final_debate`（最终辩论 5 轮） | 同上：恢复「2 / 5」、票数 2，完成剩余 4 轮（确认 4 次）推进到 step 23 |

修复前基线（`da74bf9`）在上述最终辩论的“成功演出中存档”场景可稳定复现 QA5-02：读档回到「1 / 4」或「1 / 5」重开第 0 轮并重复计票，line-b 只完成 3/4 轮、line-c 只完成 4/5 轮即结束；修复后 11 个探针场景全部通过，`errors=[]`。

---

## 5. 移动视口与可及性实测

视口：`390×844`、`320×568`（Playwright mobile/touch，`service_workers=block`）；目标章节另以 320×568 逐场景审计。

| 检查项 | 基线（`da74bf9`）与修复后（`w12-qa-round5`） |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 标题页与游戏页 `scrollWidth - innerWidth = 0` |
| 320×568 标题页（有存档） | `.title-inner` y=92.5、高 382.9、底边 475.5；存档摘要底边 465.5 < 页脚顶边 541；主按钮 254.4×42，次要按钮 2×2（124.2×42），无重叠 / 裁切 / 溢出 |
| 390×844 标题页 | 主按钮 318.8×46，次要按钮 155.4×46 两列，全部在视口内 |
| 调查面板 `#invest-spots` | 390：159×2 两列；320：124×2 两列；无横向溢出，目标章节 5/6/7 个调查点均可操作 |
| 调查段存档恢复 | Demo 2/7 → 2/7、done 保留且调查层保持可见；三线目标章节见第 4 节，全部通过 |
| 模态框焦点陷阱 | 打开法庭记录后焦点在 `.modal-box.record-box`；Tab / Shift+Tab 全程留在模态内（`escapedAt=null`）；Esc 关闭后焦点回 HUD 按钮，`ui.mode` 复位且无软锁 |
| 目标章节 320×568 尺寸 | 调查点 124×80（line-a/b）/ 124×84.3–113（line-c）、机制目标 254×45–67、话题按钮 ≥131×80、证言操作按钮 127.5×44、选项按钮 246×75；无越界 / 持续横向滚动 |
| 320×568 目标场景覆盖 | line-a `investigation6`/`trial6`/`epilogue`、line-b `investigation6`/`trial6_day1`/`trial6_day2`/`epilogue`、line-c `c7_investigation_tower`/`_quiet`/`_cityhall`/`c7_trial_day1`/`c7_trial_day2`/`c7_epilogue` 全部通过；分支第 7 章场景同样全部通过 |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`），动画结束后 `transform:none` 无持续溢出（同第 4 轮 QA4 记录） |
| 触控尺寸残余（P3） | HUD 记录/存档/菜单 42.9×32、存档槽 `.mini-btn` 41.6×25、模态关闭按钮约 38×38、记录分页 `.record-tab` 高 38，仍低于 44px 建议值（未在本轮扩大改动） |

---

## 6. 问题清单

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA5-01 | **P2** | 剧本数据 / 校验器 | ✅ 已修 | line-c 第 7 章 `c7_investigation_cityhall` 复用 `m_c7_forensics` / `m_c7_rebuild`，与 tower / quiet 场景重复机制 ID；已改名并加入校验器重复 ID 拒绝 |
| QA5-02 | **P2** | 引擎 / 机制存档 | ✅ 已修 | 最终辩论（及同类多轮机制）在答对后成功旁白演出中存档，读档会重开本轮、重复计票并跳过后续轮次；已用 `successFor` 持久化“本轮已答对、待播成功演出”状态 |
| QA5-03 | **P1** | 集成分支 / 素材 | 未解决（分支侧） | line-a 第 7 章未合入 `origin/main`；远端分支 `ge-la-deepen-w04` 剧本走查通过但 `check-story-assets` 失败 16 项（缺 10 证物 + 3 立绘 + bellroom 调查聚焦层） |
| QA5-04 | **P1** | 集成分支 / 素材 | 未解决（分支侧） | line-b 第 7 章未合入 `origin/main`；远端分支 `w14-line-b-ch7` 剧本走查通过但 `check-story-assets` 失败 13 项（缺 10 证物 + 4 立绘） |
| QA5-05 | **P3** | 前端 / 触控可及性 | 记录未修（第 4 轮残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸 |
| QA5-06 | **P3** | 前端 / 模态可用性 | 记录未修（第 4 轮残余） | 长记录列表底部按钮非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复 |
| QA5-07 | **P3** | 引擎 / 存档残余 | 记录未修（第 4 轮残余） | 调查点对话 / 机制进行中存档，读档会从该调查点开头重播（已完成点与证物保留）；本轮已覆盖调查段整体进度与证言 / 最终辩论恢复 |

### QA5-01（P2）line-c 第 7 章重复机制 ID — 已修复

- 复现：解析 `origin/main @ da74bf9` 的 `stories/line-c/story.yaml`：`m_c7_forensics` 同时用于 `c7_investigation_tower`（3 选目标 `t_lens,t_uv,t_metal`）与 `c7_investigation_cityhall`（2 选目标 `t_audio,t_meta`）；`m_c7_rebuild` 同时用于 `c7_investigation_quiet` 与 `c7_investigation_cityhall`（两组目标不同）。
- 影响：引擎按步骤实例渲染可通关，但按 ID 建索引的测试 / 工具 / 存档分析会被后一次定义覆盖；本轮走查器若直接按 ID 建索引即会把 `t_lens` 误映射为 `t_audio` 卡在机制中。
- 修复：将 `c7_investigation_cityhall` 中两个机制改名为唯一 ID `m_c7_forensics_tape`、`m_c7_rebuild_tape`；同时在 `js/story.js` 的 `mechanism` 校验中维护全局 `mechIds` 集合，重复时报错 `mechanism id 重复：<id>`。
- 修改：`stories/line-c/story.yaml`、`js/story.js`。
- 复验：line-b 13/13、line-c 19/19 机制 ID 唯一；`validate-stories` 通过 5 个剧本；未修复的基线 line-c 在增强校验器下报 2 条重复错误并失败；三线全流程走查与 `m_c7_forensics_tape` / `m_c7_rebuild_tape` 交互全部通过。

### QA5-02（P2）最终辩论成功演出中存档导致读档重开本轮 / 重复计票 / 跳轮 — 已修复

- 复现（基线 `da74bf9`）：line-b `trial6_day2` 的 `m_c6_final_debate`（4 轮，需 8 票）第 0 轮答对获得 2 票后进入 `success` 旁白，此时存档（快照 `cross.phase="mechanism"`、`roundIndex=0`、`votes=2`）并读档：重新打开第 0 轮弹窗；再次答对后票数被重复累计，且快速连点 / 推进导致只确认了第 0、1、2 轮就结束机制（缺失最后一轮）。line-c `c7_trial_day2` 的 `m_c7_final_debate`（5 轮）同样只完成第 0–3 轮。
- 原因：`runMechanism` 在 `addVotes` 与 `autoSave` 之后、`round.success` 演出期间，存档里的 `roundIndex` 仍指向当前轮；读档恢复时无法区分“本轮尚未作答”与“本轮已答对、正在/待播成功演出”，于是再次 `ui.mechanism` 重开本轮。
- 修复：`js/game.js` 在 `crossState` 记录 `successFor`（已答对并计票的轮次索引，`autoSave` 落盘），恢复时若 `resume.successFor === roundIndex` 则设置 `pendingSuccess`，跳过机制弹窗与判题计票，直接重播该轮 `round.success`，随后清理 `successFor`、`roundIndex++`、`autoSave` 再进入下一轮。
- 修改：`js/game.js`。
- 复验：见第 4 节；line-b 读档后重播本轮成功旁白 → 显示「最终辩论 · 2 / 4」、票数 2 → 剩余第 1/2/3 轮全部答对（确认 3 次）推进到 step 10；line-c 恢复「2 / 5」→ 剩余第 1/2/3/4 轮全部完成（确认 4 次）到 step 23；普通机制弹窗中存档 / 读档、调查段与证言段存档恢复均回归通过；三线全流程与四套 E2E 全部通过。

### QA5-03（P1）line-a 第 7 章未合入主分支且远端分支缺素材 — 未解决（非本分支范围）

- 现象：`origin/main @ da74bf9` 无 `investigation7` / `trial7`；`origin/ge-la-deepen-w04 @ 71f48c7` 不是 `origin/main` 祖先，且只修改了 `stories/line-a/story.yaml`。
- 分支走查：剧本校验通过（16 场景）；`investigation7` 6 调查点 → `trial7` 6 段证言 `t21`–`t26` → `epilogue` 可完整通关到结局屏「钟塔回声 · 完」（53 证物 / 9 档案，无 console error / 失败请求）；320×568 场景与调查 / 证言存档恢复均通过。
- 素材失败：`node tools/check-story-assets.mjs` 失败 16 项——缺 10 个证物 `p43_balance_report` ~ `p52_dinner_signin`（证物 43/53）及对应 SVG 文件与 evidence 目录项；缺 3 个人物立绘 `wen_shoushi`、`qi_ke`、`he_bancheng`；`backgrounds/line-a/bellroom.svg` 缺少 `data-investigation="true"`、`investigation-focus` 证物聚焦层与 `depth-investigation` 标记。
- 建议：补齐 `p43`–`52`、3 个新人物立绘及 `bellroom.svg` 调查聚焦层后重跑 `check-story-assets` / `check-build`，再合并到 `origin/main` 并执行主干回归。

### QA5-04（P1）line-b 第 7 章未合入主分支且远端分支缺素材 — 未解决（非本分支范围）

- 现象：`origin/main @ da74bf9` 无 `investigation7` / `trial7_day1` / `trial7_day2`；`origin/w14-line-b-ch7 @ 94b517f` 不是 `origin/main` 祖先，且只修改了 `stories/line-b/story.yaml`。
- 分支走查：剧本校验通过（19 场景，18 个机制 ID 唯一）；`investigation7`（7 调查点 + 3 机制）→ `trial7_day1` 4 段证言（含多证人）→ `trial7_day2` 3 段证言 + 法官选择 + `m_c7_final_debate` 5 轮 → `epilogue` 可完整通关到结局屏「潮退之后 · 完」（49 证物 / 11 档案，无 console error / 失败请求）；320×568 场景与调查 / 证言存档恢复均通过。
- 素材失败：`node tools/check-story-assets.mjs` 失败 13 项——缺 10 个证物 `e40_template_v2_manual` ~ `e49_2024_relief_voucher`（证物 39/49）及对应 SVG 文件与 evidence 目录项；缺 4 个人物立绘 `tang_li`、`he_mingchuan`、`shao_min`、`meng_hai`（10 表情哈希 19/23）。
- 建议：补齐 `e40`–`e49` 与 4 个新人物立绘后重跑素材自检与构建自检，再合并到 `origin/main` 并执行主干回归。

### QA5-05 ~ QA5-07（P3）移动端与存档残余 — 记录

- 触控目标：HUD“记录/存档/菜单”42.9×32px、存档槽 `.mini-btn` 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，低于 44px 移动触控建议值；可点击完成，建议后续统一增大并复测 320 宽度不溢出。
- 模态体验：长记录列表底部操作区仍非吸底；`.record-page` 0.32s 入场动画期间出现瞬态 `.modal-body` 横向滚动审计项，动画结束 `transform:none` 后无持续溢出。
- 调查点内部恢复：调查段整体进度（`examined`）已可恢复；若在单个调查点内部对话 / 机制尚未结束时存档，读档会从该调查点开头重播该点，已完成点保留且证物去重保护不会重复获得证物。彻底修复需持久化调查点内部步骤索引，本轮未扩大改动面。

---

## 7. 修复文件与测试回归

| 文件 | 修改 |
|---|---|
| `js/game.js` | 机制 `runMechanism` 增加 `crossState.successFor` / `pendingSuccess` 恢复语义，成功演出中存档读档后重播本轮成功旁白而不重开本轮、不重复计票、不跳轮 |
| `js/story.js` | 校验器新增全局机制 ID 唯一性校验（重复时报 `mechanism id 重复：<id>`） |
| `stories/line-c/story.yaml` | `c7_investigation_cityhall` 的重复机制 ID 改为 `m_c7_forensics_tape`、`m_c7_rebuild_tape` |
| `docs/qa/qa-round5.md` | 本报告 |

本轮未修改 `index.html`、`css/` 或其他剧本文件。

修复后回归（`/tmp/opencode/gavel-qa-round5`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a14 / line-b16 / line-c29 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（43/43、39/39、101/101；line-c 含 3 个 bg_c7_*，调查段 6/6、6/6、12/12）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 1112.4 KB，dist 自检通过，vendor 含 js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证：`?v=8` 全量 1001 URL HTTP 200（含 3 个 `bg_c7_*`）；三线完整通关（line-a 14 场景 / line-b 16 场景 / line-c 29 场景）无 console error / 失败请求；分支 line-a 16 场景 / line-b 19 场景同样完整通关；320×568 目标场景、390×844 移动探针与 11 个新增章节存档恢复探针全部通过。

关键证据文件（`/tmp/opencode/`）：

- 基线 / 修复后静态资源：`qa5-static-baseline.json`、`qa5-static-fixed.json`
- 三线走查：`qa5-walk-line-{a,b,c}.log`（基线）、`qa5-fixed-walk-line-{a,b,c}.log`（修复后）、`qa5-walk-line-{a,b}-ch7branch.log`
- 320 场景审计：`qa5-scene-line-{a,b,c}-320.json`、`qa5-fixed-scene-line-{a,b,c}-320.json`、`qa5-la7-scene-320.json`、`qa5-lb7-scene-320.json`
- 存档探针：`qa5-newchapters-probe-before.json`、`qa5-newchapters-probe-after.json`、`qa5-ch7-probe-line-{a,b}.json`
- 移动端探针：`qa5-probe-baseline.json`、`qa5-probe-fixed.json`
- 必跑脚本与 E2E 日志：`qa5-check-assets-after.log`、`qa5-check-build-after.log`、`qa5-package-fixed.log`、`qa5-e2e-{ui,demo,mech,release}-fixed.log`

---

## 8. 结论与建议

- `origin/main @ da74bf9` 的主线目标章节（line-a 第 6 章、line-b 第 6 章、line-c 第 7 章）已具备完整剧本与素材，必跑检查、`?v=8` 1001 个资源、三线完整通关、320 / 390 移动端与调查 / 证言 / 最终辩论存档恢复在修复后全部通过；所有可执行测试全绿。
- 本轮修复了 line-c 第 7 章重复机制 ID（并加校验防回归）与最终辩论成功演出中存档导致重开本轮 / 重复计票 / 跳过轮次的引擎缺陷。
- **剩余发布阻塞在分支集成**：line-a 第 7 章（`origin/ge-la-deepen-w04 @ 71f48c7`）与 line-b 第 7 章（`origin/w14-line-b-ch7 @ 94b517f`）尚未合入 `origin/main`，两分支剧本与运行时走查正常但素材自检分别失败 16 / 13 项（各缺 10 个证物及 3 / 4 个人物立绘，line-a 另缺 `bellroom.svg` 调查聚焦层）；需分支负责人补齐素材后按流程合并，再执行主干回归与重打包。
- 建议后续排期处理 QA5-05 ~ QA5-07 的移动端触控尺寸、长模态底部操作区与单项调查点级存档恢复残余。
