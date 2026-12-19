# gavel-echo · QA 独立验收报告（第 6 轮）

| 项 | 值 |
|---|---|
| 执行线 | gavel-echo 引擎 / QA 线 |
| 分支 | `w03-qa-round6`（从 `origin/main` 新建） |
| 基线 | `origin/main` @ `dbcb234`（`git fetch origin` 后确认） |
| 日期 | 2026-12-19 |
| 环境 | Node `v24.24.0`、Python `3.8.10`、Chrome `157.0.8103.38`（headless）、Playwright / CDP |
| 方式 | 全新克隆独立验收 + `?v=8` 静态资源全量核对 + 三线全流程与新章节交互走查 + 390 / 320 移动视口实测 + 定点存档恢复探针 |
| 总体结论 | **主线通过（修复后）**：必跑检查、`?v=8` 全部 1313 个 URL、三线 16 / 19 / 35 场景完整通关、320 / 390 移动端与调查 / 证言 / 最终辩论存档恢复均通过。本轮未发现可复现的功能缺陷，未修改代码或剧本；仅记录残余 P3 体验项。 |

> 本轮未修改或推送 `main`；全部修改仅提交在 `w03-qa-round6`（本报告）。第 5 轮修复（重复机制 ID 校验、最终辩论成功演出中存档恢复）在 `dbcb234` 基线上回归通过。

---

## 1. 全新克隆与必跑检查

全新独立克隆位于 `/tmp/opencode/gavel-qa-fresh-r6`（`git clone --branch main --single-branch file:///home/appen/repos/gavel-echo`，HEAD = `dbcb234`），未做任何修改的基线上执行；修复后在 `/home/appen/repos/gavel-echo`（`w03-qa-round6`）复跑：

| 命令 | 基线结果（`dbcb234`） | 修复后结果（`w03-qa-round6`） |
|---|---|---|
| `node tests/validate-stories.js` | 通过：`stories valid: 5`（demo 6 场景 / line-a 16 / line-b 19 / line-c 35 / mechanisms 2） | 通过：同上 |
| `node tests/mechanism.test.js` | 通过：`mechanism tests: 6 passed` | 通过：`6 passed` |
| `node tools/check-story-assets.mjs` | 通过：line-a 53/53、24 人、288 立绘、5 背景、7/7 调查；line-b 49/49、23、276、11、7/7；line-c 123/123、27、324、25 背景（含 3 个 `bg_c7_*` 与 3 个 `bg_c8_*`）、15/15 | 通过：同上 |
| `node tools/check-build.mjs` | 通过：26 个文件，`vendor/js-yaml.min.js`（含 LICENSE），index 引用 / SW 预缓存 / manifest / 剧本齐全 | 通过：26 个文件，vendor 含 LICENSE |
| `node tools/package.mjs <out>` | 通过：30 个文件 · 1398.5 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B | 通过：30 个文件 · 1398.5 KB；dist 自检通过；`vendor/js-yaml.min.js` 39,430 B + `js-yaml.LICENSE` 1,084 B |
| `python3 tests/e2e_ui.py` | — | 通过：`UI E2E: 47/47 passed` |
| `python3 tests/e2e_demo.py` | — | 通过：`demo ending after 236 ticks`，无 JS 异常 |
| `python3 tests/e2e_mechanisms.py` | — | 通过：`reached ending after 65 ticks`，全部机制完成，无 JS 异常 |
| `python3 tests/e2e_release.py` | — | 通过：发布冒烟 `8/8` |

补充验证：机制 ID 唯一性——line-a 0 个机制（无重复）、line-b 18/18 唯一、line-c 23/23 唯一；重复 ID 校验器在基线上对全部剧本通过。

---

## 2. 静态服务 `?v=8` 资源核对

在 `/home/appen/repos/gavel-echo` 启动 `python3 -m http.server 8798`，逐一请求所有资源并追加 `?v=8`：

- `index.html` 内全部 17 个 `src` / `href`（2 CSS、11 JS、vendor、manifest、favicon、apple-touch-icon）
- `sw.js` `CORE` 清单 25 项、`manifest.webmanifest` 图标 3 项
- 全部 `js/*.js`（11）、`css/*.css`（2，CSS 内 `url()` 引用为 0）、`vendor/`（2）、`icons/`（4）、`stories/**/*.yaml`（7）、`assets/**`（1284）
- 根文件 `index.html`、`favicon.svg`、`manifest.webmanifest`、`sw.js`

结果：**1313 / 1313 个 URL 全部 HTTP 200，`bad=[]`，无 404/500**。

新章节背景全部命中并返回 200：

- line-c 第 7 章：`bg_c7_clocktower.svg`、`bg_c7_sound_lab.svg`、`bg_c7_hearing_hall.svg`
- line-c 第 8 章：`bg_c8_review_hall.svg`、`bg_c8_archive.svg`、`bg_c8_workshop.svg`

---

## 3. 目标章节走查（调查 / 庭审 / 交互）

### 3.1 基线现状

`origin/main @ dbcb234` 包含三线完整章节：

- line-a：第 1–7 章（16 场景，含 `investigation7` → `trial7` → `epilogue`）
- line-b：第 1–7 章（19 场景，含 `investigation7` → `trial7_day1` → `trial7_day2` → `epilogue`）
- line-c：第 1–8 章（35 场景，含 `c7_*` 与 `c8_investigation_review` / `_archive` / `_workshop` → `c8_trial_day1` → `c8_trial_day2` → `c8_epilogue`）

驱动方式：Playwright 在浏览器内按剧本 YAML 逐交互推进（真实点击调查点、证据卡、机制目标、证言“出示/追问/下一句”、证人切换、选项、话题与咨询等），同时监听 `console` / `pageerror` / 失败网络请求；390×844、`?v=8`。三线均完整通关：

| 线路 | 场景数 | 结局与耗时 | 收集 | 异常 |
|---|---|---|---|---|
| line-a | 16 | `epilogue`「钟塔回声 · 完」：5225 ticks / 47.8s | 53 证物 / 9 档案 | 无 console / pageerror / 4xx |
| line-b | 19 | `epilogue`「潮退之后 · 完」：5591 ticks / 53.2s | 49 证物 / 11 档案 | 无 |
| line-c | 35 | `c8_epilogue`「第八章完成 · 不退不换的律师执照」：5294 ticks / 45.7s | 81 证物 / 11 档案 | 无 |

新章节交互实测全部跑通：

- **line-a 第 7 章**：`investigation7` 6 个调查点；`trial7` 6 段证言 `t21`–`t26`（4+4+4+4+4+5 句，规则 2+3+3+4+4+5 条）→ `epilogue`。
- **line-b 第 7 章**：`investigation7` 7 调查点 + `m_c7_forensics` / `m_c7_logic` / `m_c7_lock`（红锁 `c7_lock_red`）+ 2 个话题；`trial7_day1` 5 段证言 `t7_he1` / `t7_shao1` / `t7_tang` / `t7_fang1` / `t7_du1`（含多证人 `he_mingchuan` / `shao_min` / `meng_hai` / `tang_li` / `luo_qiming` / `du`）；`trial7_day2` `m_c7_perceive` + 5 段证言 `t7_shao2` / `t7_meng` / `t7_fang2` / `t7_du2` / `t7_he2` + 法官选择 3 项 + `m_c7_final_debate` 5 轮（需 10 票）→ 判决 → `epilogue`。
- **line-c 第 8 章**：`c8_investigation_review` 4 调查点 + 3 话题 + `ask_evidence` 2 答案 + `m_c8_reorg`；`c8_investigation_archive` 4 调查点 + 3 话题 + 2 答案 + `m_c8_rebuild`；`c8_investigation_workshop` 4 调查点 + 3 话题 + 2 答案 + `m_c8_forensics`；`c8_trial_day1` 6 段证言 `c8_t1`–`c8_t6`（6+3+4+3+3+3 句）；`c8_trial_day2` 4 段证言 `c8_t7`–`c8_t10` + `m_c8_final_debate` 5 轮（需 10 票）→ 判决 → `c8_epilogue` 结局屏。

---

## 4. 存档恢复定点探针（新增 / 变更章节）

390×844 下真实保存槽位 → 刷新页面 → 读档，覆盖新章节的调查段、证言段与最终辩论：

| 场景 | 探针结果 |
|---|---|
| line-a `investigation7` | 查 2 点（2/6）存档 → 读档恢复 2/6、done=2、调查层可见、`stepIndex` 保留 |
| line-b `investigation7` | 查 2 点（2/7）存档 → 读档恢复 2/7、done=2、`stepIndex` 保留 |
| line-c `c8_investigation_review` | 查 2 点（2/4）存档 → 读档恢复 2/4、done=2 |
| line-c `c8_investigation_archive` | 查 2 点（2/4）存档 → 读档恢复 2/4、done=2 |
| line-c `c8_investigation_workshop` | 查 2 点（2/4）存档 → 读档恢复 2/4、done=2 |
| line-a `trial7` 证言中点 | `t21` / `t26`：`resolved=[0]`、当前句与已翻转规则完整保留并继续推进 |
| line-b `trial7_day1` `t7_he1` 多证人 | 切换证人 `shao_min`（`t7_he1_s3`）存档 → 读档后活动证人、当前句、规则、`resolved=[0]` 全部保留 |
| line-b `trial7_day2` `t7_du2` 证言 | `resolved=[0]` 存档 → 读档完整恢复 |
| line-c `c8_trial_day1` `c8_t1` 证言 | `resolved=[0]`、证人 `baodating`，读档后完整恢复 |
| line-c `c8_trial_day2` `c8_t7` 证言 | `resolved=[0]`、证人 `xiaolu`，读档后完整恢复 |
| line-b `trial7_day2` `m_c7_final_debate`（最终辩论 5 轮） | 打开机制弹窗「1 / 5」存档读档通过；第 0 轮答对（2 票）后在成功旁白演出中存档 → 读档重播本轮成功旁白后显示「2 / 5」、票数 2，继续完成剩余第 1–4 轮（确认 4 次）推进到 `epilogue` |
| line-c `c8_trial_day2` `m_c8_final_debate`（最终辩论 5 轮） | 同上：恢复「2 / 5」、票数 2，完成剩余第 1–4 轮（确认 4 次）推进到 `c8_epilogue` |

12 个探针场景全部通过，`errors=[]`。最终辩论中存档恢复修复（QA5-02）在新章节回归通过。

---

## 5. 移动视口与可及性实测

视口：`390×844`、`320×568`（Playwright mobile/touch，`service_workers=block`）；新章节另以 320×568 逐场景审计。

| 检查项 | 结果 |
|---|---|
| `meta viewport` / 页面横向溢出 | `width=device-width, initial-scale=1, viewport-fit=cover`；390 / 320 游戏页 `scrollWidth - innerWidth = 0` |
| 模态框焦点陷阱 | 打开法庭记录后焦点在 `.modal-box.record-box`；Tab / Shift+Tab 全程留在模态内（`escapedAt=null`）；Esc 关闭后焦点回 HUD 按钮，`ui.mode` 复位且无软锁 |
| 调查面板 `#invest-spots` | 390：159×2 两列；320：124×2 两列；无横向溢出 |
| 调查段存档恢复 | 新章节见第 4 节，全部通过 |
| 新章节 320×568 尺寸 | 调查点 124×80–131.4、机制目标 254×45–67、话题按钮 ≥120.5×80、证言操作按钮 127.5×44、选项按钮 ≥246×56；无越界 / 持续横向滚动 |
| 新章节 320×568 覆盖 | line-a `investigation7` / `trial7` / `epilogue`、line-b `investigation7` / `trial7_day1` / `trial7_day2` / `epilogue`、line-c `c8_investigation_review` / `_archive` / `_workshop` / `c8_trial_day1` / `c8_trial_day2` / `c8_epilogue` 全部通过 |
| 模态入场动画 | `.record-page` 0.32s 入场动画期间审计记录到瞬态 `.modal-body` 横滚（`modal-body-hscroll`），动画结束后 `transform:none` 无持续溢出（同前几轮记录） |
| 触控尺寸残余（P3） | HUD“记录/存档/菜单”42.9×32px、存档槽 `.mini-btn` 41.6×25px、模态关闭按钮约 38×38px、记录分页 `.record-tab` 高 38px，仍低于 44px 建议值（未扩大改动） |

---

## 6. 问题清单

| 编号 | 级别 | 类别 | 状态 | 摘要 |
|---|---|---|---|---|
| QA6-01 | **P3** | 前端 / 触控可及性 | 记录未修（残余） | HUD / 存档槽 / 模态关闭 / 记录分页按钮小于 44px 建议触控尺寸 |
| QA6-02 | **P3** | 前端 / 模态可用性 | 记录未修（残余） | 长记录列表底部操作区非吸底；`.record-page` 入场动画期间有瞬态横滚，结束后恢复 |
| QA6-03 | **P3** | 引擎 / 存档残余 | 记录未修（残余） | 调查点对话 / 机制进行中存档，读档会从该调查点开头重播（已完成点与证物保留）；本轮已覆盖调查段整体进度与证言 / 最终辩论恢复 |

本轮未发现 P1 / P2 级可复现功能缺陷；三线新章节剧本、素材、交互、移动端与存档恢复均通过。

---

## 7. 修复文件与测试回归

本轮未修改代码或剧本；仅新增本报告。

修复后回归（`/home/appen/repos/gavel-echo`）：

```text
node tests/validate-stories.js        # stories valid: 5（demo6 / line-a16 / line-b19 / line-c35 / mechanisms2）
node tests/mechanism.test.js          # mechanism tests: 6 passed
node tools/check-story-assets.mjs     # 自检通过（53/53、49/49、123/123；line-c 含 3 个 bg_c7_* + 3 个 bg_c8_*，调查段 7/7、7/7、15/15）
node tools/check-build.mjs            # 发布自检通过（26 文件，vendor/js-yaml.min.js 含 LICENSE）
node tools/package.mjs <out>          # 30 文件 · 1398.5 KB，dist 自检通过，vendor 含 js-yaml.min.js + LICENSE
python3 tests/e2e_ui.py               # UI E2E: 47/47 passed
python3 tests/e2e_demo.py             # E2E OK: demo completed, 236 ticks
python3 tests/e2e_mechanisms.py       # E2E OK: all mechanisms completed, 65 ticks
python3 tests/e2e_release.py          # 发布冒烟 8/8
```

浏览器补充验证：`?v=8` 全量 1313 URL HTTP 200（含 3 个 `bg_c7_*` 与 3 个 `bg_c8_*`）；三线完整通关（line-a 16 场景 / line-b 19 场景 / line-c 35 场景）无 console error / 失败请求；320×568 新章节场景与 390×844 移动探针、12 个新增章节存档恢复探针全部通过。

关键证据文件（`/tmp/opencode/`）：

- 静态资源：`qa6-static.json`
- 三线走查：`qa6-walk-line-{a,b,c}.log`、`qa6-walk-line-{a,b,c}-audit.log`
- 320 场景审计：`qa6-scene-line-{a,b,c}-320.json`
- 存档探针：`qa6-probe-line-{a,b,c}.json`
- 移动端探针：`qa6-mobile.json`
- 必跑脚本与 E2E 日志：`qa6-assets.log`、`qa6-e2e-{ui,demo,mech,release}.log`、`qa6-package.log`

---

## 8. 结论与建议

- `origin/main @ dbcb234` 的三线完整章节（line-a 第 7 章、line-b 第 7 章、line-c 第 8 章）已具备完整剧本与素材，必跑检查、`?v=8` 1313 个资源、三线完整通关、320 / 390 移动端与调查 / 证言 / 最终辩论存档恢复全部通过；所有可执行测试全绿。
- 本轮未发现 P1 / P2 级可复现功能缺陷；残余 P3 项（触控尺寸、长模态底部操作区、单项调查点级恢复）建议后续排期处理。
- 建议后续 QA 轮次继续关注新章节合入后的回归与音频 / PWA 相关路径。
