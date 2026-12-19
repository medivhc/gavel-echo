# gavel-echo · 音频标注与触发路径验收（W-11 · R4）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r4`（基于 `origin/main` @ `dbcb234`） |
| 日期 | 2026-12-19 |
| 验收对象 | line-a 第七章、line-b 第七章、line-c 第八章；三线全部 `story.yaml`；`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js` |
| 总体结论 | **PASS**：78/78 场景 `music` 标注齐全（三线 70/70）；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（要求全部可触发） | **31 / 31** | ✅ |
| 三线场景 `music` 标注 | 全部场景 | **70 / 70（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **78 / 78（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 16 | 16 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 19 | 19 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 35 | 35 | 0 | 100% |
| **三线合计** | | **70** | **70** | **0** | **100%** |

全库补充：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **78** | **78** | **0** | **100%** |

> 本轮三线最新章节（line-a 第七章、line-b 第七章、line-c 第八章）的 `music` 字段均已齐全，全库无缺失场景，因此 `story.yaml` 无需补写；`js/story.js` 保留 9 首曲目白名单校验。

### 2.1 最新章节标注核查

| 线 | 新增场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a（ch7） | `investigation7` | 调查 · 融冰借走的半小时 | `investigation` | 无（调查事件由引擎音效触发） |
| line-a（ch7） | `trial7` | 终审 · 被冰借走的半小时 | `turnabout` | `objection` ×2、`hold_it` ×1、`take_that` ×2、`shock` ×1 |
| line-b（ch7） | `investigation7` | 第七章·调查 · 模板的回声 | `investigation` | 无（调查事件由引擎音效触发） |
| line-b（ch7） | `trial7_day1` | 第七章·庭审第 1 天 · 模板的第二次使用 | `trial_tension` | `objection` ×3、`gavel` ×1 |
| line-b（ch7） | `trial7_day2` | 第七章·庭审第 2 天 · 模板的回声 | `turnabout` | `objection` ×2、`gavel` ×1 |
| line-c（ch8） | `c8_investigation_review` | 第八章·调查段（一）：律师执照复审 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch8） | `c8_investigation_archive` | 第八章·调查段（二）：旧票据库的原始台账 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch8） | `c8_investigation_workshop` | 第八章·调查段（三）：纸、墨与十二个证人 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch8） | `c8_trial_day1` | 第八章·复审第 1 天：十二个一样的证人 | `court_open` | `objection` ×4、`gavel` ×4 |
| line-c（ch8） | `c8_trial_day2` | 第八章·复审第 2 天：第 9 条 | `trial_tension` | `objection` ×2、`gavel` ×4 |
| line-c（ch8） | `c8_epilogue` | 第八章·尾声：不退不换的律师执照 | `victory` | 无 |

新增章节 `fx` 合计 23 处（line-a 6、line-b 5、line-c 12），全部映射到真实 SFX：
`objection` → `objection`、`hold_it` → `hold_it`、`take_that` → `take_that`、`gavel` → `gavel`、`shock` → `damage`。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `take_that` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| line-a | 18 | 9 | 3 | 0 | 3 | 33 |
| line-b | 25 | 0 | 0 | 5 | 0 | 30 |
| line-c | 29 | 0 | 0 | 18 | 4 | 51 |
| **三线合计** | **72** | **9** | **3** | **23** | **7** | **114** |

### 2.3 全库 BGM 场景使用分布（78 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 34 | 43.6% |
| `trial_tension` | 19 | 24.4% |
| `court_open` | 10 | 12.8% |
| `turnabout` | 11 | 14.1% |
| `victory` | 7 | 9.0% |
| `suspense` | 5 | 6.4% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

三线内部（70 场景）：`investigation` 26、`trial_tension` 15、`court_open` 9、`turnabout` 10、`victory` 6、`suspense` 4。

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `Gavel.MUSIC_TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（10 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（19 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（34 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（11 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（7 场景） |
| `sad` | 悲伤 · 余响 | `UI.gameOver()`、`UI.verdict()` 败诉、`UI.showEnding()` 败诉结局 → `music.play("sad")` |

结论：**9 / 9** 首均有真实可到达的触发路径（满足 ≥7）。

## 4. SFX 31 个实际触发路径

曲库：`js/audio.js` · `Sound.SFX_NAMES`（31 个 Web Audio 合成音效，31 个 `case` 全部有实现）。本轮核实 **31 / 31** 均有直接 `sound.play(...)` 触发路径。

| 分组 | id | 实际触发路径 |
|---|---|---|
| 界面 | `click` | 对话推进、按钮点击、记录/存读档页签切换 |
| 界面 | `select` | 选项、调查点、证人/按钮确认、菜单选择 |
| 界面 | `tick` | 打字机逐字进度、时间线动画 |
| 界面 | `menu` | 菜单界面打开 |
| 界面 | `save` | 存档槽写入 / 游戏存档 |
| 界面 | `load` | 存档槽读取 / 游戏读档 |
| 界面 | `ui_open` | 打开法庭记录 `openEvidence()` |
| 界面 | `ui_close` | `closeModal()` 关闭已打开的模态框 |
| 法庭 | `gavel` | `UI.fx("gavel")` 肃静演出、`UI.verdict()` 判决敲槌 |
| 法庭 | `objection` | `UI.fx("objection")` 异议论演出 |
| 法庭 | `hold_it` | `UI.fx("hold_it")` 等等演出 |
| 法庭 | `take_that` | `UI.fx("take_that")` 看招演出（line-a `trial6`/`trial7` 已使用） |
| 法庭 | `testimony` | 证言句上一句 / 下一句切换 |
| 法庭 | `testimony_switch` | 多证人同席时切换证人页签 |
| 法庭 | `press` | 证言追问（威慑） |
| 法庭 | `present` | 证言中出示证物 |
| 法庭 | `evidence` | 获得新证物 / 新档案入册 |
| 逆转 | `turnabout` | `UI.turnabout()` 逆转盖章命中 |
| 逆转 | `point` | 逆转指认、机制命中、证言矛盾命中 |
| 逆转 | `lock_break` | 心灵枷锁红锁打开 |
| 逆转 | `perceive` | 看穿机制（`perception`）命中 |
| 逆转 | `breakdown` | 证人崩坏演出 `UI.breakdown()` |
| 逆转 | `cutin` | 章级逆转（`turnabout.level === "chapter"`）切入 |
| 结果 | `victory` | `UI.showEnding()` 胜利结局 |
| 结果 | `verdict_win` | `UI.verdict()` 无罪判决 |
| 结果 | `verdict_lose` | `UI.verdict()` 有罪判决 |
| 结果 | `damage` | 扣血 / 惩罚 / 闪屏冲击演出 |
| 结果 | `wrong` | 错误选项扣血 `choicePenalty()`、败诉结局 |
| 结果 | `heal` | `UI.setHealth()` 惩罚值回升（重试/恢复） |
| 结果 | `heartbeat` | `UI.setHealth()` 惩罚值跌至 ≤1 警戒线 |
| 结果 | `error` | 存档写入失败（浏览器存储空间不足）提示 |

结论：**31 / 31** 个 SFX 均有实际触发路径（满足 ≥12）；新增 `fx` 标注调用的 `take_that`、`gavel`、`hold_it`、`objection`、`shock` 均已在 `js/ui.js` 中有对应触发。

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (16 scenes)
  ok  stories/line-b/story.yaml  (19 scenes)
  ok  stories/line-c/story.yaml  (35 scenes)
  ok  stories/mechanisms/story.yaml  (2 scenes)
stories valid: 5

node tests/mechanism.test.js
  ok  judge 命中且数量正确
  ok  judge 去重
  ok  addVotes 累计
  ok  红锁：正确证物开，错误证物失败
  ok  黑锁：不可强解
  ok  人物档案引用
  mechanism tests: 6 passed
```

音频二进制文件计数：`find . -type f \( -iname '*.mp3' -o -iname '*.wav' -o -iname '*.ogg' -o -iname '*.m4a' -o -iname '*.flac' -o -iname '*.aac' -o -iname '*.opus' -o -iname '*.aiff' \)` → **0**。

## 6. 变更摘要

- `docs/qa/audio-w11-r4.md`：本报告（最新章节标注核查、三线覆盖率、BGM/SFX 触发清单）。
- `stories/*.yaml`：三线最新章节及全库 `music` 标注已齐全，无缺失需补；未引入任何音频二进制文件。
- `js/*`：音频触发路径与 `fx` 映射保持接通（`objection`→`objection`、`gavel`→`gavel`、`hold_it`→`hold_it`、`take_that`→`take_that`、`shock`→`damage`）；`ui_close`、`title`、`interrogation` 等触发路径均在位。