# gavel-echo · 音频标注与触发路径验收（W-11 · R3）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r3`（基于 `origin/main` @ `da74bf9`） |
| 日期 | 2026-12-19 |
| 验收对象 | line-a 第六章、line-b 第六章、line-c 第七章；三线全部 `story.yaml`；`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js` |
| 总体结论 | **PASS**：67/67 场景 `music` 标注齐全（三线 59/59）；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（要求全部可触发） | **31 / 31** | ✅ |
| 三线场景 `music` 标注 | 全部场景 | **59 / 59（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **67 / 67（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 14 | 14 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 16 | 16 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 29 | 29 | 0 | 100% |
| **三线合计** | | **59** | **59** | **0** | **100%** |

全库补充：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **67** | **67** | **0** | **100%** |

> 本轮三线最新章节（line-a / line-b 第六章、line-c 第七章）的 `music` 字段均已补齐，全库无缺失场景，因此 `story.yaml` 无需补写；`js/story.js` 保留 9 首曲目白名单校验。

### 2.1 最新章节标注核查

| 线 | 新增场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a（ch6） | `investigation6` | 调查 · 铁胎新钟与第十三响 | `investigation` | 无（调查事件由引擎音效触发） |
| line-a（ch6） | `trial6` | 终审 · 铁胎钟里的第十三响 | `turnabout` | `objection` ×3、`hold_it` ×1、`take_that` ×1、`shock` ×1 |
| line-b（ch6） | `investigation6` | 第六章·调查 · 模板的底层 | `investigation` | 无（调查事件由引擎音效触发） |
| line-b（ch6） | `trial6_day1` | 第六章·庭审第 1 天 · 22:08 的修订 | `trial_tension` | `objection` ×3、`gavel` ×1 |
| line-b（ch6） | `trial6_day2` | 第六章·庭审第 2 天 · 模板的底层 | `turnabout` | `objection` ×3、`gavel` ×1 |
| line-c（ch7） | `c7_investigation_tower` | 第七章·调查段（一）：零点钟声里的守钟人 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch7） | `c7_investigation_quiet` | 第七章·调查段（二）：把城市调成静音的人 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch7） | `c7_investigation_cityhall` | 第七章·调查段（三）：被删除的零点八秒 | `investigation` | 无（调查事件由引擎音效触发） |
| line-c（ch7） | `c7_trial_day1` | 第七章·法庭第 1 天：零点十三响 | `court_open` | `objection` ×4、`gavel` ×1 |
| line-c（ch7） | `c7_trial_day2` | 第七章·法庭第 2 天：零点八秒的呼吸 | `trial_tension` | `objection` ×2、`gavel` ×2 |
| line-c（ch7） | `c7_epilogue` | 第七章·尾声：钟声后面的呼吸 | `victory` | 无 |

新增章节 `fx` 合计 23 处（line-a 6、line-b 8、line-c 9），全部映射到真实 SFX：
`objection` → `objection`、`hold_it` → `hold_it`、`take_that` → `take_that`、`gavel` → `gavel`、`shock` → `damage`。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `take_that` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| line-a | 16 | 8 | 1 | 0 | 2 | 27 |
| line-b | 20 | 0 | 0 | 3 | 0 | 23 |
| line-c | 23 | 0 | 0 | 10 | 4 | 37 |
| **三线合计** | **59** | **8** | **1** | **13** | **6** | **87** |

### 2.3 全库 BGM 场景使用分布（67 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 23 | 34.3% |
| `trial_tension` | 15 | 22.4% |
| `court_open` | 9 | 13.4% |
| `turnabout` | 9 | 13.4% |
| `victory` | 6 | 9.0% |
| `suspense` | 5 | 7.5% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

三线内部（59 场景）：`investigation` 21、`trial_tension` 13、`court_open` 8、`turnabout` 8、`victory` 5、`suspense` 4。

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `Gavel.MUSIC_TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（9 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（15 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（23 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（9 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（6 场景） |
| `sad` | 悲伤 · 余响 | `UI.gameOver()`、`UI.verdict()` 败诉、`UI.showEnding()` 败诉结局 → `music.play("sad")` |

结论：**9 / 9** 首均有真实可到达的触发路径（满足 ≥7）。

## 4. SFX 31 个实际触发路径

曲库：`js/audio.js` · `Sound.SFX_NAMES`（31 个 Web Audio 合成音效，31 个 `case` 全部有实现）。本轮核实 **31 / 31** 均有直接 `sound.play(...)` 触发路径。

> 回归修复：W-12 QA round4 重写 `UI.closeModal()`（焦点恢复）时丢失了 `ui_close` 调用，本轮合并后已恢复；同时把 `fx: gavel` 从复用 `objection` 改为触发 `gavel` 音效，使新章节 `fx` 标注语义一致。

| 分组 | id | 实际触发路径 |
|---|---|---|
| 界面 | `click` | 对话推进、按钮点击、记录/存读档页签切换 |
| 界面 | `select` | 选项、调查点、证人/按钮确认、菜单选择 |
| 界面 | `tick` | 打字机逐字进度、时间线动画 |
| 界面 | `menu` | 菜单界面打开 |
| 界面 | `save` | 存档槽写入 / 游戏存档 |
| 界面 | `load` | 存档槽读取 / 游戏读档 |
| 界面 | `ui_open` | 打开法庭记录 `openEvidence()` |
| 界面 | `ui_close` | `closeModal()` 关闭已打开的模态框（本轮恢复） |
| 法庭 | `gavel` | `UI.fx("gavel")` 肃静演出、`UI.verdict()` 判决敲槌 |
| 法庭 | `objection` | `UI.fx("objection")` 异议论演出 |
| 法庭 | `hold_it` | `UI.fx("hold_it")` 等等演出 |
| 法庭 | `take_that` | `UI.fx("take_that")` 看招演出（line-a `trial6` 已使用） |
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
  ok  stories/line-a/story.yaml  (14 scenes)
  ok  stories/line-b/story.yaml  (16 scenes)
  ok  stories/line-c/story.yaml  (29 scenes)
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

- `js/ui.js`：恢复 `closeModal()` 的 `ui_close` 触发（合并 W-12 焦点恢复逻辑后）；`fx` 映射改为 `objection`→`objection`、`gavel`→`gavel`、`hold_it`→`hold_it`、`take_that`→`take_that`、`shock`→`damage`。
- `docs/qa/audio-w11-r3.md`：本报告（最新章节标注核查、三线覆盖率、BGM/SFX 触发清单）。
- `stories/*.yaml`：三线最新章节及全库 `music` 标注已齐全，无缺失需补；未引入任何音频二进制文件。
