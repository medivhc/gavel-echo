# gavel-echo · 程序化音频验收与场景覆盖报告（W-11）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11`（基于 `origin/main` @ `2f98a69`） |
| 日期 | 2026-12-19 |
| 验收对象 | `js/audio.js`、`js/music.js`、`stories/*/story.yaml`、`stories/schema.yaml` |
| 总体结论 | **PASS**：BGM 9 首（≥7）、SFX 31 个（≥12），全部 Web Audio 实时合成、零音频文件；45/45 场景已标注合法 `music` 字段 |

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲目 | ≥ 7 首 | **9 首**（`Gavel.MUSIC_TRACKS`） | ✅ |
| 程序化 SFX | ≥ 12 个 | **31 个**（`Sound.SFX_NAMES`，且 31 个 `switch` 分支一一对应） | ✅ |
| 音频文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |
| 场景 `music` 标注覆盖 | 全部场景 | **45 / 45（100%）**，缺失 0 | ✅ |
| 场景 `music` 取值合法性 | 属于 9 首曲目 | 全部合法；`js/story.js` 已补充未知曲目校验 | ✅ |

## 2. BGM 曲目清单（9 首循环曲，4 小节循环）

来源：`js/music.js` · `TRACKS`。每首包含和弦垫 + 低音 + 旋律动机 + 琶音/鼓点，切场景时交叉淡入淡出（默认 1.4s，50ms 调度、提前 0.24s 排程）。

| # | id | 名称 | BPM | 和弦/编制特征 | 场景使用次数 |
|---:|---|---|---:|---|---:|
| 1 | `title` | 标题 · 回声序曲 | 72 | 小调钢琴动机、稀疏鼓点 | 0 |
| 2 | `court_open` | 法庭 · 开庭 | 82 | 大调号角式旋律、稳定军鼓 | 7 |
| 3 | `trial_tension` | 法庭 · 庭审紧张 | 118 | 小调方波主旋律、八分音符鼓组 | 11 |
| 4 | `investigation` | 调查 · 日常 | 96 | 轻快琶音、走动感 | 13 |
| 5 | `suspense` | 悬疑 · 暗流 | 66 | 低音持续、留白 | 5 |
| 6 | `interrogation` | 审问 · 对决 | 104 | 重复低音动机、逼问感 | 0 |
| 7 | `turnabout` | 逆转 · 高潮 | 150 | 快速模进、密集鼓点 | 5 |
| 8 | `victory` | 胜利 · 无罪 | 108 | 大调上行、明亮铃音 | 3 |
| 9 | `sad` | 悲伤 · 余响 | 58 | 小调慢板、长音铺底 | 1 |

> 说明：`title` 用于标题画面，`interrogation` 作为审问/对决储备曲目保留；两者均为可播放的完整循环曲目，只是当前剧本场景未显式引用。实际场景标注引用 7 首，曲库总数 9 首。

## 3. SFX 清单（31 个，Web Audio 合成）

来源：`js/audio.js` · `Sound.SFX_NAMES`；`Sound.play(name)` 中 31 个 `case` 全覆盖。

| 分组 | 数量 | id |
|---|---:|---|
| 界面 | 8 | `click` `select` `tick` `menu` `save` `load` `ui_open` `ui_close` |
| 法庭 | 9 | `gavel` `objection` `hold_it` `take_that` `testimony` `testimony_switch` `press` `present` `evidence` |
| 逆转 | 6 | `turnabout` `point` `lock_break` `perceive` `breakdown` `cutin` |
| 结果/状态 | 8 | `victory` `verdict_win` `verdict_lose` `damage` `wrong` `heal` `heartbeat` `error` |
| **合计** | **31** | |

主要触发点（`js/ui.js` / `js/game.js`）：

| 事件 | 触发 SFX |
|---|---|
| 菜单/按钮/选项 | `select` `click` `menu` `ui_open` |
| 打字机逐字/进度 | `tick` |
| 证言翻句/追问/出示 | `testimony` `press` `present` |
| 矛盾命中/逆转 | `point` `turnabout` |
| 枷锁/看穿 | `lock_break` `perceive` |
| 证人崩坏/扣血/演出 | `breakdown` `damage` `objection` |
| 获得证物/入册 | `evidence` |
| 存档/读档 | `save` `load` |
| 证言/判决/结局 | `gavel` `verdict_win` `verdict_lose` `turnabout` |
| 特殊事件（保留可调用） | `hold_it` `take_that` `testimony_switch` `victory` `wrong` `heal` `heartbeat` `error` `cutin` `ui_close` |

SFX 为事件驱动而非逐场景声明；设置中的 `muted` 同时作用于 BGM 与 SFX，BGM/音效音量相互独立。

## 4. 场景 `music` 标注覆盖统计

验收范围：`stories/*/story.yaml`（5 份可加载剧本）。

| 剧本 | 场景总数 | 修复前已标注 | 本轮补齐 | 修复后已标注 | 覆盖率 |
|---|---:|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 6 | 100% |
| `stories/line-a/story.yaml` | 10 | 10 | 0 | 10 | 100% |
| `stories/line-b/story.yaml` | 10 | 10 | 0 | 10 | 100% |
| `stories/line-c/story.yaml` | 17 | 5 | **12** | 17 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 2 | 100% |
| **合计** | **45** | **33（73.3%）** | **12** | **45** | **100%** |

### 本轮补齐明细（`stories/line-c/story.yaml`）

| 场景 id | 场景标题 | 原状态 | 补充 `music` |
|---|---|---|---|
| `c1_investigation` | 第一章·调查段：会说话的死者 | 缺失 | `investigation` |
| `c1_trial_day1` | 第一章·法庭第 1 天：尖叫的时间 | 缺失 | `court_open` |
| `c1_trial_day2` | 第一章·法庭第 2 天：人偶站起来 | 缺失 | `trial_tension` |
| `c2_investigation` | 第二章·调查段：月亮失窃案 | 缺失 | `investigation` |
| `c2_trial_day1` | 第二章·法庭第 1 天：偷月亮的人 | 缺失 | `court_open` |
| `c2_trial_day2` | 第二章·法庭第 2 天：月亮有律师 | 缺失 | `trial_tension` |
| `c3_investigation` | 第三章·调查段：十二个陪审员 | 缺失 | `investigation` |
| `c3_trial_day1` | 第三章·法庭第 1 天：十二个我 | 缺失 | `court_open` |
| `c3_trial_day2` | 第三章·法庭第 2 天：陪审团一致且孤独 | 缺失 | `trial_tension` |
| `c4_investigation` | 第四章·调查段：审判荒诞 | 缺失 | `investigation` |
| `c4_trial_day1` | 第四章·法庭第 1 天：审判荒诞 | 缺失 | `court_open` |
| `c4_trial_day2` | 第四章·法庭第 2 天：最终发票 | 缺失 | `trial_tension` |

映射规则与既有线 A/B/C 第五章保持一致：调查段 → `investigation`，庭审第 1 天 → `court_open`，庭审第 2 天 → `trial_tension`；各章高潮/终审场景沿用既有 `turnabout`/`victory` 标注。

### 全库 BGM 使用分布（45 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 13 | 28.9% |
| `trial_tension` | 11 | 24.4% |
| `court_open` | 7 | 15.6% |
| `suspense` | 5 | 11.1% |
| `turnabout` | 5 | 11.1% |
| `victory` | 3 | 6.7% |
| `sad` | 1 | 2.2% |
| `title` / `interrogation` | 0 | 0%（曲库保留） |

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (10 scenes)
  ok  stories/line-b/story.yaml  (10 scenes)
  ok  stories/line-c/story.yaml  (17 scenes)
  ok  stories/mechanisms/story.yaml  (2 scenes)
stories valid: 5

node tests/mechanism.test.js
  mechanism tests: 6 passed
```

音频文件计数：`find . -type f \( -iname '*.mp3' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.m4a' -o -iname '*.flac' -o -iname '*.aac' -o -iname '*.opus' -o -iname '*.aiff' \)` → **0**。

## 6. 变更说明

- `stories/line-c/story.yaml`：前四章 12 个缺失 `music` 的场景补齐 BGM 标注（12 行）。
- `js/story.js`：校验场景 `music` 取值必须属于 9 首合法曲目，防止后续写入拼写错误。
- `docs/qa/audio-w11.md`：本报告（音频清单、覆盖统计、测试记录）。
- 未引入任何音频二进制文件；BGM/SFX 继续由 Web Audio 代码实时合成。
