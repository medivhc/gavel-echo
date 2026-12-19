# gavel-echo · QA 独立验收报告（第 4 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w12-qa-round4`（从 `origin/main` 新建） |
| 基线 | `origin/main` @ `911a4b1`（`git fetch origin` 后确认） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=7` 静态资源全量核对 + 三线全流程与目标章节交互走查 + 390 / 320 / 844×390 移动视口实测 |
| 总体结论 | **主分支通过（修复后）**：必跑检查、`?v=7` 资源、三线完整通关、目标章节交互与移动端 / 焦点问题均验证通过；**线 A 第 6 章、线 C 第 7 章尚未合入 `origin/main`**，其远端分支仅有剧本、缺少素材（另有重复机制 ID），见 QA4-11 ~ QA4-14 |

> 本轮未修改或推送 `main`；主分支修复仅提交在 `w12-qa-round4`。第 3 轮（`w12-qa-round3`）未合入当前基线，其修复在 `911a4b1` 上仍可复现，本轮重新修复并复验；另新增结局收束修复。

---

## 1. 全新克隆与必跑检查

全新独立克隆位于 `/tmp/opencode/gavel-qa-fresh-r4`（`git clone --branch main --single-branch file:///home/appen/repos/gavel-echo`，HEAD = `911a4b1`），未做任何修改的基线上执行：

| 命令 | 基线结果（`911a4b1`） | 修复后结果（`w12-qa-round4`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 场景 / line-a 12 / line-b 13 / line-c 23 / mechanisms 2） | 通过：同上 |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 34/34、18 人、144 立绘、5 背景、5/5 调查；line-b 33/33、16、128、11、5/5；line-c 81/81、22、176、19、9/9 | 通过：同上（三线 631 SVG / 三档哈希与背景深度均达标） |
| `node tools/check-build.mjs` | 通过：26 个文件，`vendor/js-yaml.min.js`（含 LICENSE）存在，index 引用 / SW 预缓存 / manifest / 剧本齐全 | 通过：26 个文件，vendor 含 LICENSE |
| `node tools/package.mjs <out>` | 通过：30 个文件 · 875.2 KB；dist 自检通过 | 通过：30 个文件 · 878.8 KB（新增两个结局步骤）；dist 自检通过 |
| `python3 tests/e2e_demo.py` | — | 通过：demo ending after 236 ticks，无 JS 异常 |
| `python3 tests/e2e_ui.py` | **46/47 失败 1 项**：离线缓存断言写死旧键 `gavel-echo-w01b`，实际缓存键 `gavel-echo-w07-v3`（见 QA4-07） | **47/47 passed** |
| `python3 tests/e2e_mechanisms.py` | — | 通过：reached ending after 65 ticks，all mechanisms completed，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 8/8 |

发布包核对：`dist/vendor/js-yaml.min.js`（39,430 B）与 `dist/vendor/js-yaml.LICENSE`（1,084 B）均在包内；`index.html`、`favicon.svg`、`manifest.webmanifest`、`sw.js`、`css/`（2）、`js/`（11）、`vendor/`（2）、`icons/`（4）、`stories/`（7 个 YAML）齐全。

---

## 2. 静态服务 `?v=7` 资源核对

在全新克隆与修复分支分别启动 `python3 -m http.server`，逐一请求所有资源并追加 `?v=7`：

- `index.html` 内全部 17 个 `src` / `href`（2 CSS、11 JS、vendor、manifest、favicon、apple-touch-icon）
- `sw.js` `CORE` 清单 25 项、`manifest.webmanifest` 图标 3 项
- 全部 `js/*.js`（11）、`css/*.css`（2，CSS 内 `url()` 引用为 0）、`vendor/`（2）、`icons/`（4）、`stories/**/*.yaml`（7）、`assets/**`（731）
- 根文件 `index.html`、`favicon.svg`、`manifest.webmanifest`、`sw.js`

结果：**基线 761 / 761 个 URL 全部 HTTP 200，修复后 761 / 761 全部 HTTP 200，无 404/500**。

浏览器内复核五个剧本入口（`index.html?story=stories/{demo,line-a,line-b,line-c,mechanisms}/story.yaml&v=7`，390×844）：全部标题页渲染、点击“开始新游戏”进入 HUD 与首个场景，无 `pageerror`、无 console error、无失败网络请求。

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 基线与远端分支现状

`origin/main @ 911a4b1` 仅包含：

- line-a：第 1–5 章（12 场景），**无第 6 章**
- line-b：第 1–5 章（13 场景）
- line-c：第 1–6 章（23 场景），**无第 7 章**

目标新章节在远端分支存在但**均未合入 `origin/main`**（`git merge-base --is-ancestor` 均返回 1）：

- line-a 第 6 章：`origin/ge-la-deepen-w03 @ 4f92776`（仅改 `stories/line-a/story.yaml`，14 场景）
- line-c 第 7 章：`origin/ge-lc-deepen-w04-ch7 @ 09083b1`（仅改 `stories/line-c/story.yaml`，29 场景）

本轮在独立 worktree 中分别检出这两个分支，完成全流程走查与素材自检（见 3.3 与 QA4-11 ~ QA4-14）。

### 3.2 主分支目标章节实测（`w12-qa-round4`）

驱动方式：Playwright 在浏览器内按剧本 YAML 逐交互推进（真实点击调查点、证据卡、机制目标、证言“出示/追问/下一句”、选项、话题与咨询等），同时监听 `console` / `pageerror` / 失败网络请求。修复后三线完整通关记录：

| 线路 | 场景数 | 目标章节内容（实测全部完成） | 结局 | 翻转 / 收集 | 异常 |
|---|---|---|---|---|---|
| line-a | 12 | 第 5 章：`investigation5` 6 调查点（p28–p33 证物 + 3 人物档案）→ `trial5` 5 段证言 t10–t14（共 22 句证言、11 条规则，逐条核对并出示/追问）→ gate 通过 | `epilogue` 结局屏「钟塔回声 · 完」3822 ticks | 34 证物 / 3 档案 | 无 console / pageerror / 4xx |
| line-b | 13 | 第 5 章：`investigation5` 8 调查点 + `forensics`/`mental_reorg`/`psyche_lock` 三机制 + 3 话题 + `ask_evidence`（3 答案）→ `trial5_day1` 2 段证言 + 法官选择题 → `trial5_day2` 死者记忆 4 轮 + 1 段证言 + 最终辩论 5 轮 + 判决 | `epilogue` 结局屏「潮退之后 · 完」3990 ticks | 33 证物 / 4 档案 | 无 |
| line-c | 23 | 第 6 章：`c6_investigation` 5 点 + `forensics`/`mental_reorg`；`c6_investigation_notary` 4 点 + `psyche_lock`/`reconstruction`；`c6_investigation_platform` 4 点 + `mental_reorg`；3 场景各 3 话题与 `ask_evidence` → `c6_trial_day1` 3 段证言 → `c6_trial_day2` 2 段证言 + 最终辩论 5 轮 + 判决 | `c6_epilogue` 结局屏「第六章完成 · 法槌不刷好评」2443 ticks | 39 证物 / 6 档案 | 无 |

目标交互细节补充（Playwright 定点复验）：

- **line-b 法官选择题（`trial5_day1` step 6）**：选择错误项「2011 年 7 月的望潮村拆迁公告」→ 惩罚值 5→4，播放错误说明后重新回到同一题；随后选正确项「2011 年 8 月 20 日市长办公会纪要」→ 进入 step 7 下一段证言。
- **line-b 证言错误出示（`trial5_day1` `t5_zhou1_s1`）**：持 `e01_flashlight` 错误出示 → 惩罚值 5→4，证言层保持 `cross`，可继续作答。
- **line-b 机制 / 话题 / 询问**：`m_c5_forensics`、`m_c5_reorg`、`m_c5_lock`（红锁用 `e30_gate_log` 打开）、`ask_evidence`（`e26_2011_meeting_minutes`）、`m_c5_memory` 4 轮、`m_c5_final_debate` 5 轮均正常完成并推进。
- **line-c 第 6 章机制链**：`m_c6_forensics`、`m_c6_reorg`、`m_c6_lock`（红锁 `c6_notary_contract`）、`m_c6_rebuild`、`m_c6_final_prep`、`m_c6_final_debate` 及全部话题 / 询问 / 证言均通过，无卡死。
- **结论闭合修复**：修复前 line-a / line-b 的 `epilogue` 末尾只有 `narration`，没有 `end` 步骤，推进到最后一句话后输入层停留 `advance`（继续点击无反应、不出现结局屏）；补 `end` 步骤后两条线均正常显示结局屏与统计（见 QA4-01）。

### 3.3 远端分支目标新章节走查

| 分支章节 | 剧本校验 / 走查 | 素材自检 | 结论 |
|---|---|---|---|
| line-a 第 6 章（`ge-la-deepen-w03`） | `validate-stories` 通过（14 场景）；`investigation6` 6 调查点 → `trial6` 6 段证言 t15–t20（证据/人物规则全部跑通）→ `epilogue`；全程 43 证物 / 6 档案，无 console error / 无失败请求 | **失败 12 项**：缺 9 个证物素材（`p34_bell_core`、`p35_cast_contract`、`p36_clapper`、`p37_iron_ear`、`p38_strike_log`、`p39_fake_donation`、`p40_iron_invoice`、`p41_visitor_log`、`p42_master_note`）与 3 个人物立绘（`liang_shouzhong`、`ling_xiaoman`、`shao_huaijin`）；证物计数 34/43 | **不可合并**（P1，QA4-12）；另 `epilogue` 同样缺 `end`，走查停在最后一句旁白 |
| line-c 第 7 章（`ge-lc-deepen-w04-ch7`） | `validate-stories` 通过（29 场景）；`c7_investigation_tower` / `_quiet` / `_cityhall` 三调查段（5+4+4 点，含 `forensics`、`mental_reorg`、`psyche_lock`、`reconstruction`、话题与询问）→ `c7_trial_day1` 3 段证言 → `c7_trial_day2` 3 段证言 + 最终辩论 5 轮 + 判决 → `c7_epilogue`；3849 ticks 抵达结局屏「第七章完成 · 零点八秒的呼吸」，59 证物 / 9 档案，无 console error / 无失败请求 | **失败 32 项**：缺 20 个证物素材（`c7_autopsy` 等全部 `c7_*` 证物）、3 个人物立绘（`laozhong`、`xiaoling`、`anjing`）、3 个背景（`bg_c7_clocktower`、`bg_c7_sound_lab`、`bg_c7_hearing_hall`）及 3 个调查段背景映射；证物 81/101、人物 25、背景 22、调查段 9/12 | **不可合并**（P1，QA4-13）；且存在重复机制 ID（P2，QA4-14） |

说明：运行期 `Gavel.art` 使用内联程序化 SVG 兜底，因此缺素材文件不会产生网络 404，但 `check-story-assets.mjs` 的发布门禁会失败；合入前必须补齐素材与背景。line-c 第 7 章走查时需按“场景 + 步骤”区分同 ID 机制，直接按机制 ID 建索引会被第二个 `m_c7_forensics` / `m_c7_rebuild` 覆盖。

---

## 4. 移动视口与可及性实测

视口：`390×844`、`320×568`、`844×390`（Playwright mobile/touch，`service_workers=block`）。

| 检查项 | 基线（`911a4b1`） | 修复后（`w12-qa-round4`） |
|---|---|---|
| `meta viewport` | `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`（禁止缩放） | `width=device-width, initial-scale=1, viewport-fit=cover` |
| 页面横向溢出 | 三视口均为 0 | 三视口均为 0 |
| 320×568 标题页（有存档） | `.title-inner` y=-5.8、高 579.6、底边 573.8 > 568；存档摘要底边 553.8 与页脚顶边 541 重叠；5 个按钮全部单列（254.4px） | `.title-inner` y=92.5、高 382.9、底边 475.5；存档摘要底边 465.5 < 页脚顶边 541；4 个次要按钮 2×2（124.2×42px），无重叠/裁切 |
| 390×844 标题页 | 正常（保留两列） | 不变：`开始新游戏` 318.8×46，次要按钮 155.4×46 |
| 844×390 标题页 | 正常（红屏横排/两行） | 不变，无越界 |
| 调查面板 `#invest-spots` | 390：单列 328px；320：单列 258px；844×390：单列 736.7px | 390：`159px 159px` 两列；320：`124px 124px` 两列；844×390：`178.9px × 4` 四列；无横向溢出，7 个调查点可完整操作 |
| 调查段 2/7 存档 → 读档 | 2/7 → **0/7**，done 标记 0，已查点全部丢失 | 2/7 → **2/7**，2 个 done 保留，可继续查完并退出 |
| 模态焦点 | 打开法庭记录后 `activeElement` 仍为 `BODY`；第 1 次 Tab 即逃出 `#modal`，可聚焦到 HUD `#btn-menu` | 打开后焦点落在 `.modal-box`；连续 16 次 Tab 与 8 次 Shift+Tab 全程留在模态内；程序化 `#btn-menu.focus()` 被 `focusin` 拉回 `.modal-box`；Esc 后回到 `#btn-record`，`mode` 复位且无残留模态 |
| 模态框边界 / 溢出 | — | 三视口下模态框均在视口内；`.record-page` 0.32s 入场动画期间出现临时 6px 横向偏移，动画结束 `transform:none` 后 `scrollWidth == clientWidth`，无持续溢出 |
| 目标章节 320×568 走查尺寸 | — | 机制目标 254×45px、调查点 124×80（line-b）/ 124×84.3（line-c）、话题按钮 120.5–137.8×80、证言操作按钮 127.5×44、选项按钮 246×56；全程无边界越界/横向滚动 |

---

## 5. 问题清单

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA4-01 | **P2** | 剧本 / 结局 | ✅ 已修 | line-a / line-b 尾声缺少 `end` 步骤，通关后停在最后一句旁白，不出现结局屏 |
| QA4-02 | **P2** | 前端 / 移动端 CSS | ✅ 已修（第 3 轮回归） | 末尾通用规则覆盖 `#invest-spots`，手机 / 横屏调查面板退化为单列 |
| QA4-03 | **P2** | 引擎 / 调查段 | ✅ 已修（第 3 轮回归） | 调查段中途存档 / 读档丢失已调查进度（2/7 → 0/7） |
| QA4-04 | **P2** | 前端 / 移动端 CSS | ✅ 已修（第 3 轮回归） | 320×568 有存档时标题页纵向溢出、存档摘要与页脚重叠、按钮全部单列 |
| QA4-05 | **P2** | 前端 / viewport 可及性 | ✅ 已修（第 3 轮回归） | viewport 禁用双指缩放（`maximum-scale=1, user-scalable=no`） |
| QA4-06 | **P2** | 引擎 / 键盘焦点 | ✅ 已修（第 3 轮回归） | 模态框不接管焦点，Tab 可逃逸到 HUD 并触发后台按钮 |
| QA4-07 | **P3** | 测试 / 回归 | ✅ 已修（第 3 轮回归） | `tests/e2e_ui.py` 写死旧 SW 缓存键 `gavel-echo-w01b`，基线 46/47 |
| QA4-08 | **P3** | 前端 / 触控可及性 | 记录未修 | HUD 按钮 42.9×32px、存档槽 `.mini-btn` 41.6×25px、模态关闭 38×38px、记录分页高 38px，低于 44px 建议值 |
| QA4-09 | **P3** | 前端 / 模态可用性 | 记录未修 | 长记录列表底部按钮非吸底：line-b 全证物记录 390 下 body 可视 670 / 内容 2901px、320 下 417 / 2895px，关闭/返回按钮在滚动区末尾 |
| QA4-10 | **P3** | 引擎 / 存档残余 | 记录残余 | 调查点对话/机制进行中存档，读档会从该点开头重播（已完成点保留、证物去重保护）；未扩大修复范围 |
| QA4-11 | **P1** | 集成分支 / 目标章节 | 未解决（非本分支范围） | 目标 line-a 第 6 章与 line-c 第 7 章均未合入 `origin/main @ 911a4b1`，主线无法验收这两章 |
| QA4-12 | **P1** | 素材 / line-a 第 6 章分支 | 未解决（分支侧） | `origin/ge-la-deepen-w03` 缺少 9 个证物 + 3 个人物立绘，`check-story-assets` 12 项失败；epilogue 缺 `end` |
| QA4-13 | **P1** | 素材 / line-c 第 7 章分支 | 未解决（分支侧） | `origin/ge-lc-deepen-w04-ch7` 缺少 20 个证物 + 3 个人物立绘 + 3 个背景，`check-story-assets` 32 项失败 |
| QA4-14 | **P2** | 剧本数据 / line-c 第 7 章分支 | 未解决（分支侧） | 同一剧本内机制 ID 重复：`m_c7_forensics` 出现 2 次、`m_c7_rebuild` 出现 2 次（不同场景） |

### QA4-01（P2）line-a / line-b 尾声缺少结局步骤 — 已修复

- 复现：沿 line-a 或 line-b 正常通关至 `epilogue`，最后一句旁白推进后 `ui.mode` 仍为 `advance`、`ending-screen` 保持隐藏，继续点击/键盘无响应，只能菜单返回标题；同一基线的 demo 与 line-c `c6_epilogue` 都在最后包含 `end` 步骤并显示结局屏。
- 原因：`stories/line-a/story.yaml`（epilogue 第 7 句）与 `stories/line-b/story.yaml`（epilogue 第 6 句）均以 `narration` 结尾，缺少 `end`。
- 修复：在两个 `epilogue` 末尾各追加一个 `type: end` 步骤，含标题、`ending: true_end` 与结语（line-a「钟塔回声 · 完」、line-b「潮退之后 · 完」）。
- 修改：`stories/line-a/story.yaml`、`stories/line-b/story.yaml`。
- 复验：line-a 在 3822 ticks 到达结局屏「钟塔回声 · 完」（34 证物 / 3 档案）；line-b 在 3990 ticks 到达结局屏「潮退之后 · 完」（33 证物 / 4 档案）；`validate-stories` 仍通过。

### QA4-02（P2）调查面板移动端列数被末尾规则覆盖 — 已修复（第 3 轮回归）

- 复现：基线 911a4b1 上 390×844 / 320×568 / 844×390 进入 Demo 调查段，`#invest-spots` 的 `grid-template-columns` 分别为 `328px` / `258px` / `736.734px`（单列），手机纵向排满、横屏需长滚动。
- 原因：`css/style.css` 末尾 `.spots-grid, #invest-spots { grid-template-columns: 1fr; }` 位于媒体查询之后，覆盖了 `#invest-spots` 的响应式列数规则。
- 修复：将末尾规则收窄为仅 `.spots-grid`，恢复 `#invest-spots` 自身 3 列 / 移动 2 列 / 横屏 4 列规则。
- 修改：`css/style.css`。
- 复验：390 为 `159px 159px`、320 为 `124px 124px`、844×390 为 `178.9px × 4`；三视口 `scrollWidth - innerWidth = 0`，`#invest-spots` 自身无横向溢出。

### QA4-03（P2）调查段读档丢失已调查进度 — 已修复（第 3 轮回归）

- 复现：Demo 调查段查完 2 处（`关键线索 2 / 7`、done=2）→ `snapshot()` → `loadSave()`；基线快照无 `invest` 字段，读档后回到 `关键线索 0 / 7`、done=0。
- 原因：`Game.snapshot()` 未保存调查段内部 `examined`，重新进入 investigation step 时 `examined = {}`。
- 修复：`js/game.js` 新增 `investState` / `resumeInvest`，`snapshot()` 写入 `invest: { key, examined }`，`loadSave()` 恢复 `resumeInvest`；investigation 步按 key 恢复 `examined`，每个调查点步骤完成后再标记并自动存档，退出/异常返回时清理。
- 修改：`js/game.js`。
- 复验：同上 2/7 存档 → 读档后 `关键线索 2 / 7`、done=2，调查层保持可见可继续；line-a/b/c 全流程走查与 Demo E2E（236 ticks）通过。

### QA4-04（P2）320×568 标题页溢出与页脚重叠 — 已修复（第 3 轮回归）

- 复现：320×568 注入有效存档后，基线 `.title-inner` 顶边 -5.8、高 579.6、底边 573.8；`#title-save` 底边 553.8 与 `.title-foot` 顶边 541 重叠；5 个标题按钮全部单列 254.4px。
- 原因：移动端 `.title-actions button` 的 `min-width: 132px` 在 320 宽下导致两列换行，叠加存档摘要后超出短屏高度。
- 修复：`css/style.css` 新增 `@media (max-width: 760px) and (max-height: 620px)`，收紧标题间距/字号并将按钮 `min-width: 0` 允许多列，保留 42px 最小高度。
- 修改：`css/style.css`。
- 复验：320×568 有存档时 `.title-inner` y=92.5、高 382.9、底边 475.5；存档摘要底边 465.5 < 页脚顶边 541；次要按钮 2×2（124.2×42px）；390 与 844×390 标题布局不变且无按钮越界。

### QA4-05（P2）viewport 禁止缩放 — 已修复（第 3 轮回归）

- 复现：基线 `index.html` viewport 含 `maximum-scale=1, user-scalable=no`。
- 修复：改为 `width=device-width, initial-scale=1, viewport-fit=cover`。
- 修改：`index.html`。
- 复验：三移动视口无横向溢出，标题 / 调查 / 庭审交互路径正常。

### QA4-06（P2）模态框焦点未接管、Tab 可逃逸至 HUD — 已修复（第 3 轮回归）

- 复现：基线 390×844 打开法庭记录后 `document.activeElement` 为 `BODY`（不在 `#modal`）；第 1 次 Tab 即逃出模态，继续 Tab 可聚焦 `#btn-menu` 等 HUD 按钮。
- 原因：`openModalShell()` 不聚焦模态、`onKey()` 未在 `mode === "modal"` 时拦截 Tab、关闭后不恢复焦点。
- 修复：`js/ui.js` 在 `openModalShell()` 记录原焦点并聚焦 `.modal-box[tabindex="-1"]`；`onKey()` 在 `mode === "modal"` 时对 Tab / Shift+Tab 做可见控件循环；`focusin` 将逃逸焦点拉回 `.modal-box`；`closeModal()` 恢复原焦点；`css/style.css` 去模态聚焦轮廓。
- 修改：`js/ui.js`、`css/style.css`。
- 复验：初始焦点为 `.modal-box.record-box`；16 次 Tab + 8 次 Shift+Tab 全程在模态内（`modal-close` → `record-tab` → `ev-card` → `ghost-btn` 循环）；程序化聚焦 `#btn-menu` 被拉回 `.modal-box`；Esc 后焦点恢复到 `#btn-record`，`mode` 复位为 `invest`（当前场景）、`modal` 隐藏，无残留模态。

### QA4-07（P3）既有 UI E2E 的 SW 缓存键断言过期 — 已修复（第 3 轮回归）

- 复现：基线执行 `python3 tests/e2e_ui.py` 得 `46/47 passed`，唯一失败项为“离线缓存已写入”，实际 `caches.keys()` 为 `gavel-echo-w07-v3`，测试仍断言 `gavel-echo-w01b`。
- 原因：`sw.js` 的 `VERSION` 已升级，测试硬编码未同步。
- 修复：`tests/e2e_ui.py` 读取 `sw.js` 中 `const VERSION = "..."` 作为期望缓存键。
- 修改：`tests/e2e_ui.py`。
- 复验：`python3 tests/e2e_ui.py` → `47/47 passed`，退出码 0。

### QA4-08（P3）小屏触控目标偏小 — 记录

- 现象：390 / 320 下 HUD“记录/存档/菜单”按钮约 42.9×32px；存档槽 `.mini-btn` 约 41.6×25px；模态关闭按钮 38×38px、记录分页 `.record-tab` 高 38px。
- 影响：可点击完成操作，但低于 44px 移动触控建议值；目标章节 320 走查中的机制目标 / 选项 / 证言操作按钮均已达 44px 以上。建议后续统一增大 HUD、存档槽与模态小按钮的最小触控尺寸并复测 320 宽度不溢出。
- 所属：前端 UI。

### QA4-09（P3）长模态底部操作区非吸底 — 记录

- 现象：以 line-b 全 33 件证物打开法庭记录为例，390×844 下 `.modal-body` 可视高 670px、内容高 2901px；320×568 下可视高 417px、内容高 2895px；`.modal-foot` 的 y 分别约 2959.8 / 2942.7，位于滚动区最末，需长距离滚动才能看到返回/关闭按钮（顶部 × 仍可用）。
- 影响：可操作但体验欠佳；建议固定 `.modal-foot` 吸底或分页 / 虚拟滚动。
- 所属：前端 UI。

### QA4-10（P3）调查点进行中存档会重播该点 — 记录残余

- 现象：修复 QA4-03 后已完成调查点可恢复；若在某个调查点对话/内嵌机制尚未结束时存档，读档回到该调查点开头重播该点，已完成点不丢失，`giveEvidence` 去重保护不会重复获得证物。彻底修复需持久化调查点内部步骤索引，本轮未扩大改动面。
- 所属：引擎。

### QA4-11（P1）目标新章节未合入 main — 未解决（非本分支范围）

- 现象：`origin/main @ 911a4b1` 无 line-a 第 6 章与 line-c 第 7 章；`origin/ge-la-deepen-w03 @ 4f92776` 与 `origin/ge-lc-deepen-w04-ch7 @ 09083b1` 均不是 `origin/main` 的祖先，且各自只修改对应 `story.yaml`。因此主干发布包与 `?v=7` 静态验收不包含这两章。
- 建议：分支负责人补齐素材并修复下述问题后，按流程合并到 `origin/main`，再执行一次主干回归与重打包。

### QA4-12（P1）line-a 第 6 章分支缺少素材与结局收束 — 未解决（分支侧）

- 复现：在 `origin/ge-la-deepen-w03` 检出后执行 `node tools/check-story-assets.mjs` → 12 项 FAIL：缺少 `p34_bell_core`、`p35_cast_contract`、`p36_clapper`、`p37_iron_ear`、`p38_strike_log`、`p39_fake_donation`、`p40_iron_invoice`、`p41_visitor_log`、`p42_master_note` 共 9 个证物 SVG/清单项，及 `liang_shouzhong`、`ling_xiaoman`、`shao_huaijin` 3 个人物立绘；证物 34/43。`validate-stories` 通过（14 场景）。
- 走查：`investigation6` 6 调查点、`trial6` 6 段证言（t15–t20）均可完成，43 证物 / 6 档案，无 console error / 失败请求；但 `epilogue` 仍缺 `end`，走查停在最后一句旁白（同 QA4-01）。
- 建议：补齐 9 证物 + 3 立绘素材及清单，并为该分支 epilogue 补 `end` 步骤后重新跑素材自检与全流程走查。

### QA4-13（P1）line-c 第 7 章分支缺少大量素材 — 未解决（分支侧）

- 复现：在 `origin/ge-lc-deepen-w04-ch7` 检出后执行 `node tools/check-story-assets.mjs` → 32 项 FAIL：缺少全部 20 个 `c7_*` 证物（`c7_autopsy`、`c7_pocket_watch`、`c7_clapper_dust`、`c7_broadcast_log`、`c7_master_tape`、`c7_counterweight`、`c7_cable_cut`、`c7_safety_rail`、`c7_old_padlock`、`c7_smart_lock`、`c7_lock_log`、`c7_will`、`c7_call_log`、`c7_maintenance_contract`、`c7_quiet_contract`、`c7_silent_mode_log`、`c7_phone_location`、`c7_budget_memo`、`c7_error_report`、`c7_score_rule`）、3 个人物立绘（`laozhong`、`xiaoling`、`anjing`）、3 个背景（`bg_c7_clocktower`、`bg_c7_sound_lab`、`bg_c7_hearing_hall`）及 3 个调查段背景；证物 81/101、背景 22 但调查段 9/12。`validate-stories` 通过（29 场景）。
- 走查：三调查段（5+4+4 点及机制/话题/询问）→ 两日庭审（3+3 段证言 + 最终辩论 5 轮 + 判决）→ `c7_epilogue` 结局屏「第七章完成 · 零点八秒的呼吸」可完整通关，59 证物 / 9 档案，无 console error / 失败请求（运行期程序化 SVG 兜底不产生 404）。
- 建议：补齐全部 7 章素材与背景数据后重跑 `check-story-assets` 与 `check-build`。

### QA4-14（P2）line-c 第 7 章剧本存在重复机制 ID — 未解决（分支侧）

- 复现：解析 `origin/ge-lc-deepen-w04-ch7` 的 `stories/line-c/story.yaml`：`m_c7_forensics` 同时用于 `c7_investigation_tower`（正确目标 `t_lens,t_uv,t_metal`，3 选）与 `c7_investigation_cityhall`（正确目标 `t_audio,t_meta`，2 选）；`m_c7_rebuild` 同时用于 `c7_investigation_quiet` 与 `c7_investigation_cityhall`（两组目标不同）。
- 影响：按机制 ID 建索引的工具/测试计划会被后一次定义覆盖（本轮走查器首跑即因此将 `t_lens` 误映射为 `t_audio` 并卡在 `m_c7_forensics`）；引擎当前按步骤实例渲染可通关，但存档恢复 / 数据分析存在歧义风险。
- 建议：为 `c7_investigation_cityhall` 中的两个机制改唯一 ID（如 `m_c7_forensics_tape`、`m_c7_rebuild_tape`），并保留现有步骤引用。

---

## 6. 修复文件与测试回归

| 文件 | 修改 |
|---|---|
| `index.html` | viewport 去掉 `maximum-scale=1, user-scalable=no` |
| `css/style.css` | 末尾 `.spots-grid` 规则收窄恢复 `#invest-spots` 响应式列数；短屏竖屏标题页适配；`.modal-box:focus` 去轮廓 |
| `js/game.js` | 调查段 `investState` / `examined` 存档恢复与完成后落盘 |
| `js/ui.js` | 模态框初始聚焦、Tab 焦点陷阱、`focusin` 回收、关闭后焦点恢复 |
| `tests/e2e_ui.py` | SW 缓存键断言改为读取 `sw.js` 当前 `VERSION` |
| `stories/line-a/story.yaml` | `epilogue` 追加 `end` 结局步骤 |
| `stories/line-b/story.yaml` | `epilogue` 追加 `end` 结局步骤 |
| `docs/qa/qa-round4.md` | 本报告 |

修复后回归（`/tmp/opencode/gavel-qa-round4`）：

```text
node tests/validate-stories.js        # stories valid: 5
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（34/34、33/33、81/81）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor 含 LICENSE）
node tools/package.mjs                # 30 文件 · 878.8 KB，dist 自检通过
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8 通过
```

浏览器补充验证：`?v=7` 全量 761 URL HTTP 200；五个剧本入口 390×844 加载开局无错；line-a 12 场景 / line-b 13 场景 / line-c 23 场景完整通关到达结局屏，无 console error / 失败请求；line-b 错误选项与错误出示均正确扣血并允许重试；390 / 320 / 844×390 布局与焦点复验见第 4 节。

---

## 7. 结论与建议

- `origin/main @ 911a4b1` 的引擎、剧本、素材、静态 `?v=7` 资源、发布清单与打包在修复后全部通过；移动端调查面板布局、短屏标题页、调查段读档、viewport 缩放、模态焦点、过期的 UI E2E 缓存断言这 6 个问题以及 line-a / line-b 尾声缺结局步骤均已修复并复验，所有可执行测试全绿。
- **发布阻塞在分支集成**：line-a 第 6 章（`ge-la-deepen-w03`）与 line-c 第 7 章（`ge-lc-deepen-w04-ch7`）尚未合入 `origin/main`，且两分支均未通过 `check-story-assets`（分别缺 12 / 32 项素材），line-c 第 7 章还有重复机制 ID 与 line-a 尾声缺 `end`；需分支负责人补齐后合并再验。
- 建议后续排期处理 QA4-08 / QA4-09 两类移动端 P3 体验项，以及 QA4-10 调查点内部步骤级恢复。
