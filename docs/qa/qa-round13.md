# gavel-echo · QA 独立验收报告（第 13 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round13`（独立 worktree `/home/appen/wt-w03`，从 `origin/main` 新建，未改动 `main`） |
| 基线 | `origin/main` @ `7d034d279120bf761182128169434e893244e430`（`git fetch origin` 后） |
| 日期 | 2026-12-20 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新独立 worktree 验收 + `?v=19` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过**：必跑检查、`?v=19` 全部 2729 个引用资源 URL、三线 33 / 37 / 77 场景完整通关、320 / 390 移动端与新章节调查 / 证言 / 最终辩论存档恢复均通过。本轮未发现 P1 / P2 缺陷，无需代码修复；残余 P3 项已登记。 |

> 说明：`?v=19` 为本轮 QA 静态资源 / 页面缓存破坏参数（上一轮为 `?v=18`）；仓库源码本身不包含 `?v=` 引用。

---

## 1. 独立 worktree 与必跑检查

验证工作树：`/home/appen/wt-w03`（`git worktree`，分支 `w03-qa-round13`，HEAD = `origin/main @ 7d034d2`）。该树与基线内容一致，除新增本报告外无其它改动。

| 命令 | 结果 |
|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 / line-a 33 / line-b 37 / line-c 77 / mechanisms 2） |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 153/153、57 人、684 立绘、5 背景、14/14 调查；line-b 136/136、54、648、17、13/13；line-c 275/275、51、612、40、36/36（W-06 Round 11 基线：path 438 / 437 / 436 avg 456.5–457.0 max 511 / 513 / 515，≥46 渐变，≥9 滤镜，12 表情，12 姿态）；剧情素材 SVG 合计 842 + 801 + 927 = **2570** |
| `node tools/check-build.mjs` | 通过：26 个文件；`vendor/js-yaml.min.js`（含 LICENSE）；发布自检通过 |
| `node tools/package.mjs <out>` | 通过：30 个文件 · **4404.4 KB**；dist 自检通过；包内含 `vendor/js-yaml.min.js`（39,430 B）+ `js-yaml.LICENSE`（1,084 B） |
| `python3 tests/e2e_ui.py` | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常（首次运行出现 `FAIL: chrome devtools` 环境抖动，串行复跑通过） |
| `python3 tests/e2e_release.py` | 通过：发布冒烟 `8/8` |

素材与可达性汇总：

| 线路 | 声明证物 | 可获得证物 | 缺失 | 人物档案（可获得） | 场景可达性 |
|---|---|---|---|---|---|
| line-a | 153 | 153 | 0 | 42 | 33 / 33 |
| line-b | 136 | 136 | 0 | 42 | 37 / 37 |
| line-c | 275 | 233 | 42（均为 c1–c4 历史未引用条目，见 QA13-01） | 35 | 77 / 77 |

SVG 总量：`assets/` 下 **2668** 个 + 根 `favicon.svg` = **2669** 个；`assets/story-manifest.json` version 11。`check-story-assets.mjs` 重写的 `docs/qa/assets-w06-round11.md` 与跟踪版本一致（无 diff）。

> 注：上一轮（QA round12）修复的 line-a `trial12_day2 → investigation13`、`trial13_day2 → epilogue` 以及被 squash 合并丢失的 ch14 内容已由 `7d034d2` 恢复，本轮静态可达性与实走均确认生效。

---

## 2. 静态服务 `?v=19` 资源核对

| 检查项 | 结果 |
|---|---|
| 全量引用资源 URL | **2729 / 2729 HTTP 200**，`bad=[]`（含 HTML / JS / CSS / SVG / JSON / 音频 / vendor） |
| 三线剧情 SVG | line-a 842（684 立绘 + 153 证物 + 5 背景）、line-b 801（648 + 136 + 17）、line-c 927（612 + 275 + 40），合计 2570 |
| demo 首屏 `?v=19` | 标题「GAVEL ECHO · 法庭剧引擎 Demo」正常渲染；点击“开始新游戏”进入 `prologue`；无 console / pageerror / 4xx |
| 缓存破坏参数 | `?v=19` 仅用于本轮验证 URL，不进入仓库 |

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 新章节结构（当前 `main` 实际章节）

| 线路 / 章节 | 调查段 | 证物 / 档案 | 机制 | 庭审证言 / 结局 |
|---|---|---|---|---|
| line-a 第 14 章《百年第一声与 40°C 修复室》 | `investigation14` 8 个调查点（scene / autopsy / temperature / weapon / cylinder / archive / fund / schedule） | `p137`–`p152` 共 16 件 + 6 档案（钟叙白 / 叶清和 / 邵文远 / 陆生曜 / 朱清和 / 殷知白） | `m_c14_reconstruction` 4 轮；`m_c14_final_debate` 5 轮 | `trial14_day1` 8 段 `t109`–`t116`（`t109` 门卫/殷知白、`t111` 档案员/朱清和 多证人）→ `trial14_day2` 8 段 `t117`–`t124`（`t120` 陆生曜/石岩 等）→ verdict → `epilogue` |
| line-b 第 13 章《模板的遗嘱》 | `investigation13` 8 个调查点（fire_scene / autopsy / smart_control / maintenance_file / shanxing_lab / civil_affairs / media_voice / family） | `e119`–`e136` 共 18 件 + 6 档案（顾晚晴 / 江明远 / 罗佩雯 / 陆行舟 / 邱妍 / 耿宝山） | `m_c13_forensics` / `m_c13_logic` / `m_c13_recon`（2 轮）；`m_c13_memory` 3 轮；`m_c13_final_debate` 5 轮 | `trial13_day1` 7 段 `t13_gu1`–`t13_jiang_geng` → `trial13_day2` 8 段 `t13_jiang2`–`t13_final`（`t13_final` 四证人 陆行舟/江明远/罗佩雯/罗守成）→ verdict → `epilogue` |
| line-c 第 15 章《同意不能替签》 | `c15_investigation_booth` 4 节点 → `c15_investigation_cloud` 4 节点 → `c15_investigation_archive` 5 节点（含 `m_c15_forensics` / `m_c15_3d` / `m_c15_logic` / `m_c15_reorg` / `m_c15_lock` / `m_c15_rebuild` 与话题 / `ask_evidence`） | 第 15 章新增 20 件证物 | `m_c15_perception` / `m_c15_mood`；`m_c15_memory` 5 轮；`m_c15_final_debate` 6 轮 | `c15_trial_day1` 7 段 `c15_t1`–`c15_t7`（`c15_t1` 季雨/柳依、`c15_t4` 老K/王老板 多证人）→ `c15_trial_day2` 7 段 `c15_t8`–`c15_t14`（含 breakdown、`c15_t8` / `c15_t13` / `c15_t14` 多证人）→ verdict → `c15_epilogue` |

### 3.2 全流程实走（最终分支 @ 390×844，真实点击交互）

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 33 | `epilogue`「钟塔回声 · 完」：13342 ticks / 128.2s | 153 证物 / 42 档案 | 无 console / pageerror / 4xx，`FAILED_REQS=[]` |
| line-b | 37 | `epilogue`「潮退之后 · 完」：20242 ticks / 181.3s | 136 证物 / 42 档案 | 无 |
| line-c | 77 | `c15_epilogue`「第十五章完成 · 同意不能替签」：14728 ticks / 142.1s | 233 证物 / 35 档案 | 无 |

---

## 4. 存档恢复定点探针

| 场景 | 探针结果 |
|---|---|
| line-a `investigation14` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined=['autopsy','scene']` 保留、调查层可见、`sceneId` / `stepIndex` 保留 |
| line-a `trial14_day1` `t109`（多证人） | step 5 切换证人 `yin_zhibai` 后存档，读档后证人 `yin_zhibai`、当前句 `t109-s2`、`resolved=[0]`、规则列表一致 |
| line-a `trial14_day1` `t111`（多证人） | step 7 切换证人 `zhu_qinghe` 后存档，读档后证人 `zhu_qinghe`、当前句 `t111-s2`、`resolved=[0]` 保持 |
| line-a `trial14_day2` `t120`（多证人） | step 7 切换证人 `shi_yan` 后存档，读档后证人 `shi_yan`、当前句 `t120-s3`、`resolved=[0]` 保持 |
| line-a `m_c14_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复到下一轮，后续看到轮次 `['2','3','4','5']` 并推进到 `epilogue` |
| line-b `investigation13` | 查 2 点（2/8）存档 → 读档恢复 2/8、`examined=['autopsy','fire_scene']` 保留、调查层可见 |
| line-b `trial13_day1` `t13_gu1`（多证人） | step 5 切换证人 `jiang_mingyuan` 后存档，读档后证人 / 当前句 `t13_gu1_s1` / `resolved=[1]` 保持 |
| line-b `trial13_day2` `t13_geng2`（多证人） | step 6 切换证人 `gu_wanqing` 后存档，读档后证人 / 当前句 `t13_geng2_s2` / `resolved=[0]` 保持 |
| line-b `trial13_day2` `t13_final`（四证人） | step 12 切换证人 `luo_shoucheng` 后存档，读档后证人 / 当前句 `t13_final_s4` / `resolved=[0]` 保持 |
| line-b `m_c13_final_debate`（5 轮） | 弹窗「1/5」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/5」，后续轮次 `['2','3','4','5']` 完成并通关 |
| line-c `c15_investigation_booth` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['will_terminal','witness_chair']` 保留、调查层可见 |
| line-c `c15_investigation_cloud` | 查 2 点（2/4）存档 → 读档恢复 2/4、`examined=['access_reader','console_01']` 保留 |
| line-c `c15_investigation_archive` | 查 2 点（2/5）存档 → 读档恢复 2/5、`examined=['liuyi_desk','zero_cabinet']` 保留 |
| line-c `c15_trial_day1` `c15_t1`（多证人） | step 7 切换证人 `liuyi` 后存档，读档后证人 `liuyi`、当前句 `c15_t1_s2`、`resolved=[0]`、规则列表完整恢复 |
| line-c `c15_trial_day2` `c15_t8`（多证人） | step 6 切换证人 `liuyi` 后存档，读档后证人 `liuyi`、当前句 `c15_t8_s2`、`resolved=[0]` |
| line-c `c15_trial_day2` `c15_t13`（多证人） | step 18 切换证人 `liuyi` 后存档，读档后证人 `liuyi`、当前句 `c15_t13_s2`、`resolved=[0]` |
| line-c `m_c15_final_debate`（6 轮） | 弹窗「1/6」存档读档通过；第 0 轮答对后成功旁白中存档 → 读档恢复「2/6」，后续轮次 `['2','3','4','5','6']` 完成并到达 `c15_epilogue` |

17 个探针全部 `pass=true`，`ERRORS=[]`。

---

## 5. 移动视口与可及性实测

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollX=0` |
| 标题页布局 | 390×844：`.title-inner` y≈210.7 h≈450.6 bottom≈661.3；320×568：y≈111.5 h≈372.9 bottom≈484.5，均在视口内且无横向滚动 |
| 模态框焦点陷阱 | 打开法庭记录焦点落在 `.modal-box.record-box`；Tab 循环后仍留在模态内（`.record-tab.active`）；Esc 关闭后焦点回 HUD `.hud-btn`，`ui.mode` 恢复 `advance`，无软锁，`errors=[]` |
| 新章节 320×568 尺寸 | line-a：调查点 124×80、机制目标 254×67、证言操作按钮 127.5×44；line-b：调查点 124×80、机制目标 254×64、话题/证物按钮 156.9×80、证言操作按钮 127.5×44；line-c：调查点 124×80–131.4、机制目标 254×45–67、话题/证物按钮 141.5–191.7×80、证言操作按钮 127.5×44、选择按钮 246×75；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | **14 个新章节场景**全部通过：line-a `investigation14` / `trial14_day1` / `trial14_day2` / `epilogue`；line-b `investigation13` / `trial13_day1` / `trial13_day2` / `epilogue`；line-c `c15_investigation_booth` / `c15_investigation_cloud` / `c15_investigation_archive` / `c15_trial_day1` / `c15_trial_day2` / `c15_epilogue`；均 `stuck=None`、无 console error、无失败请求 |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`）：`trial14_day1`、`trial14_day2`、`trial13_day1`、`trial13_day2`、`c15_investigation_cloud`、`c15_trial_day1`、`c15_trial_day2`；动画结束后恢复无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”约 42.9×32px、存档槽 `.mini-btn` 约 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值（相关 CSS 本轮未改动） |

---

## 6. 问题清单

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA13-01 | **P3** | 内容 / 历史遗留 | ⏳ 未修（登记） | line-c 第 1–4 章仍有 42 件声明证物（c1 11、c2 8、c3 11、c4 10、`receipt_book`、`echo_delay_log`）无 `add_evidence` 且未被任何规则 / 门禁 / 话题 / 出示引用；不影响通关与规则（line-c 最多可收集 233/275）。第 15 章新增 20 件证物均可获得；留待历史章节专项清理。 |
| QA13-02 | **P3** | 前端 / 触控与模态 | ⏳ 未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸；长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复（本轮在 7 个新章节场景记录到该瞬态）。 |

**本轮未发现 P1 / P2 级缺陷，未修改任何仓库源码。** 三线所有场景静态可达且实走完整通关；line-a 第 14 章、line-b 第 13 章、line-c 第 15 章的入口与出口跳转（`trial13_day2 → investigation14 → trial14_day1 → trial14_day2 → epilogue`、`trial12_day2 → investigation13 → trial13_day1 → trial13_day2 → epilogue`、`c14_epilogue → c15_investigation_booth → … → c15_epilogue`）均正常。

---

## 7. 修复文件与测试回归

变更文件（相对 `origin/main @ 7d034d2`）：

- `docs/qa/qa-round13.md`（新增）：本报告
- 源码：无改动（本轮未发现需修复的 P1 / P2 缺陷）

回归结果（`/home/appen/wt-w03`，基于 `origin/main @ 7d034d2`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a33 / line-b37 / line-c77 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（153/153、136/136、275/275；684/648/612 立绘；5/17/40 背景；14/14、13/13、36/36 调查；剧情 SVG 2570；Round 11：438/437/436 path / 46 渐变）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 4404.4 KB，dist 自检通过，包内含 vendor/js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证：`?v=19` 全量 2729 URL HTTP 200；三线完整通关（33 / 37 / 77 场景）无 console error / 失败请求；14 个 320×568 新章节场景审计、390/320 标题与焦点探针、17 个存档恢复探针全部通过；场景可达性静态审计四线全部场景可达（demo 6/6、line-a 33/33、line-b 37/37、line-c 77/77）。

关键证据文件（`/tmp/opencode/qa13/`）：

- 三线走查：`final-walk-line-a.log`、`final-walk-line-b.log`、`final-walk-line-c.log`
- 静态资源：`static-final.log`、`static-final.json`（2729 / 2729 HTTP 200，`bad=[]`）
- 存档恢复探针：`final-probe-line-a.json`、`final-probe-line-b.json`、`final-probe-line-c.json` 及对应 `.log`
- 320 场景审计：`final-scene-line-a-320.json`、`final-scene-line-b-320.json`、`final-scene-line-c-320.json`
- 移动端探针：`final-mobile.json`、`final-mobile.log`、`final-title.log`
- 必跑脚本与 E2E 日志：`final-val.log`、`final-mech.log`、`final-assets.log`、`final-build.log`、`final-package.log`、`final-e2e-ui.log`、`final-e2e-demo.log`、`final-e2e-mech.log`、`final-e2e-release.log`
- demo `?v=19` 首屏日志：`final-demo.log`

---

## 8. 结论与建议

- 当前 `origin/main`（`7d034d2`）包含 line-a 第 1–14 章、line-b 第 1–13 章、line-c 第 1–15 章、2570 个剧情 SVG 素材（`assets/` 下总 SVG 2668，含 favicon 共 2669）、`assets/story-manifest.json` v11 与 `?v=19` 静态资源版本；必跑检查、`?v=19` 2729 个资源、三线完整通关、320 / 390 移动端与存档恢复全部通过。
- 本轮主线无 P1 / P2 缺陷，无需修复；上一轮的 line-a ch12 / ch13 `goto` 修复与 ch14 恢复均已验证生效。
- 残余 P3（line-c 历史 42 件未引用证物、触控尺寸与模态细节）建议后续专项处理；后续 QA 轮次继续关注新章节合入后的入口 / 出口跳转可达性与存档恢复回归。
