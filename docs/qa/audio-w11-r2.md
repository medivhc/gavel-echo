# gavel-echo · 音频标注与触发路径验收（W-11 · R2）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r2`（基于 `origin/main` @ `911a4b1`） |
| 日期 | 2026-12-19 |
| 验收对象 | `stories/line-a/story.yaml`（新第五章）、`stories/line-b/story.yaml`（新第五章）、三线全部 `story.yaml`、`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js` |
| 总体结论 | **PASS**：三线 48/48 场景 `music` 标注齐全；全库 56/56（100%）；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（且要求全部可触发） | **31 / 31** | ✅ |
| 三线 `story.yaml` 场景 `music` 标注 | 全部场景 | **48 / 48（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **56 / 56（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

只统计三线正文（不含 demo / 机制试炼场）：

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 12 | 12 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 13 | 13 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 23 | 23 | 0 | 100% |
| **三线合计** | | **48** | **48** | **0** | **100%** |

全库补充统计：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **56** | **56** | **0** | **100%** |

> 本轮三线全部场景（含 line-a / line-b 新第五章、line-c 新第六章）均已有合法 `music` 字段，无需修改 `story.yaml`；`js/story.js` 保留 9 首曲目白名单校验。

### 2.1 新增章节标注核查（line-a / line-b 第五章）

| 线 | 场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a | `investigation5` | 调查 · 旧翼灰烬与第五页 | `investigation` | 无（调查段/获得证物由引擎事件音效触发） |
| line-a | `trial5` | 重审 · 灰烬里的第五页 | `turnabout` | `objection` ×3、`hold_it` ×2 |
| line-a | `epilogue` | 尾声 · 第十二响 | `victory` | 无 |
| line-b | `investigation5` | 第五章·调查 · 退潮后的档案 | `investigation` | 无（调查段/获得证物由引擎事件音效触发） |
| line-b | `trial5_day1` | 第五章·庭审第 1 天 · 批示不是纵火令 | `trial_tension` | `objection` ×3 |
| line-b | `trial5_day2` | 第五章·庭审第 2 天 · 潮水退干净 | `turnabout` | `objection` ×3、`gavel` ×1 |
| line-b | `epilogue` | 尾声 · 退潮之后 | `victory` | 无 |

SFX 标注以 step `fx` + 引擎事件驱动共同覆盖：新章节中的 `objection`/`hold_it`/`gavel` 均被 `UI.fx()` 映射到真实 SFX；调查段/证言/机制/存读档等事件由引擎统一触发 SFX，不依赖场景重复声明。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|
| line-a | 13 | 7 | 0 | 1 | 21 |
| line-b | 14 | 0 | 1 | 0 | 15 |
| line-c | 17 | 0 | 7 | 4 | 28 |
| **三线合计** | **44** | **7** | **8** | **5** | **64** |

### 2.3 全库 BGM 场景使用分布（56 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 18 | 32.1% |
| `trial_tension` | 13 | 23.2% |
| `court_open` | 8 | 14.3% |
| `turnabout` | 7 | 12.5% |
| `victory` | 5 | 8.9% |
| `suspense` | 5 | 8.9% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `Gavel.MUSIC_TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（8 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（13 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（18 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（7 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（5 场景） |
| `sad` | 悲伤 · 余响 | `UI.gameOver()`、`UI.verdict()` 败诉、`UI.showEnding()` 败诉结局 → `music.play("sad")` |

结论：**9 / 9** 首均有真实可到达的触发路径（满足 ≥7）。

## 4. SFX 31 个实际触发路径

曲库：`js/audio.js` · `Sound.SFX_NAMES`（31 个 Web Audio 合成音效，31 个 `case` 全部有实现）。本轮补齐未接线音效后，**31 / 31** 均有直接 `sound.play(...)` 调用路径。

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
| 法庭 | `gavel` | `UI.verdict()` 判决敲槌演出 |
| 法庭 | `objection` | `UI.fx("objection" / "gavel")` 大字演出 |
| 法庭 | `hold_it` | `UI.fx("hold_it")` 大字演出 |
| 法庭 | `take_that` | `UI.fx("take_that")` 大字演出 |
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

结论：**31 / 31** 个 SFX 均有实际触发路径（满足 ≥12）。

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (12 scenes)
  ok  stories/line-b/story.yaml  (13 scenes)
  ok  stories/line-c/story.yaml  (23 scenes)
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

- `js/ui.js`：接通 `ui_close`（closeModal）、`testimony_switch`（证人页签）、`hold_it`/`take_that`（fx 映射）、`cutin`（章级逆转）、`victory`/`wrong`（结局）、`heal`/`heartbeat`（血槽变化）、`error`（存档失败）；标题画面播放 `title`，机制弹窗以 `stinger` 切入 `interrogation`。
- `js/game.js`：错误选项扣血增加 `wrong` 触发。
- `docs/audio.md`：同步返回标题播放 `title`、机制切入 `interrogation` 与 31 个 SFX 全接线的说明。
- `docs/qa/audio-w11-r2.md`：本报告（三线覆盖率、新章节标注核查、BGM/SFX 触发路径清单）。
- `stories/*.yaml`：三线新章节及全库 `music` 标注已齐全，无缺失需补；未引入任何音频二进制文件。
