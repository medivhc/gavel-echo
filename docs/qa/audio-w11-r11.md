# gavel-echo · 音频标注与触发路径验收（W-11 · R11）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r11`（基于 `origin/main` @ `7d034d2`） |
| 日期 | 2026-12-20 |
| 验收对象 | 本轮新章节 line-a 第十四章、line-b 第十三章、line-c 第十五章；三线全部 `story.yaml`；`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js`、`js/main.js` |
| 总体结论 | **PASS**：155/155 场景 `music` 标注齐全（三线 147/147）；新章节 `fx` 标注补齐后齐全；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

> 基线范围说明：`origin/main` @ `7d034d2` 当前包含 line-a 第十四章、line-b 第十三章、line-c 第十五章；派单同时提及的 line-a 第十五章、line-b 第十四章、line-c 第十六章尚未合入 `origin/main`，本轮无法在基线上核查，待其合入后覆盖。

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（要求全部可触发） | **31 / 31** | ✅ |
| 三线场景 `music` 标注 | 全部场景 | **147 / 147（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **155 / 155（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 33 | 33 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 37 | 37 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 77 | 77 | 0 | 100% |
| **三线合计** | | **147** | **147** | **0** | **100%** |

全库补充：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **155** | **155** | **0** | **100%** |

> 本轮新章节及全库场景 `music` 均已齐全且命中 9 首曲目白名单，无缺失需补写 `story.yaml`；新场景全部归属既有曲目，无需在 `js/music.js` 新增 BGM 定义。

### 2.1 本轮新章节标注核查

| 线 | 新增场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a（ch14） | `investigation14` | 调查 · 百年第一声与 40°C 修复室 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-a（ch14） | `trial14_day1` | 终审第一日 · 40°C 修复室与百年第一声 | `turnabout` | `take_that` ×2、`objection` ×1、`gavel` ×1（本轮补齐休庭台词 `fx: gavel`）；另有 `mechanism` ×1、`testimony` ×8 |
| line-a（ch14） | `trial14_day2` | 终审第二日 · 百年第一声的终局与十四票 | `turnabout` | `take_that` ×1、`objection` ×1、`gavel` ×1、`shock` ×1；另有 `testimony` ×8、`breakdown` ×1、`mechanism` ×1、`verdict` ×1 |
| line-a（ch14） | `epilogue` | 尾声 · 百年第一声归真后的清晨 | `victory` | 无 |
| line-b（ch13） | `investigation13` | 第十三章·调查 · 模板的遗嘱 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-b（ch13） | `trial13_day1` | 第十三章·庭审第 1 天 · 模板的遗嘱 | `turnabout` | `objection` ×7、`gavel` ×1；另有 `testimony` ×7 |
| line-b（ch13） | `trial13_day2` | 第十三章·庭审第 2 天 · 模板的遗嘱 | `turnabout` | `objection` ×8、`gavel` ×1；另有 `testimony` ×8、`mechanism` ×2、`verdict` ×1 |
| line-b（ch13） | `epilogue` | 尾声 · 退潮之后 | `victory` | 无 |
| line-c（ch15） | `c15_investigation_booth` | 第十五章·调查段（一）：3 号见证舱 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch15） | `c15_investigation_cloud` | 第十五章·调查段（二）：中控室与见证云 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch15） | `c15_investigation_archive` | 第十五章·调查段（三）：第 0 号遗嘱与最后 1.8 秒 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch15） | `c15_trial_day1` | 第十五章·云端见证庭第 1 天：会自己封存的章 | `trial_tension` | `objection` ×7、`hold_it` ×7、`take_that` ×9、`gavel` ×1；另有 `testimony` ×7、`prosecutor` ×1、`update_testimony` ×2、`choice` ×1 |
| line-c（ch15） | `c15_trial_day2` | 第十五章·云端见证庭第 2 天：最后 1.8 秒 | `trial_tension` | `objection` ×8、`hold_it` ×7、`take_that` ×8、`gavel` ×1；另有 `testimony` ×7、`update_testimony` ×1、`mechanism` ×4、`breakdown` ×1、`verdict` ×1 |
| line-c（ch15） | `c15_epilogue` | 第十五章·尾声：同意不能替签 | `victory` | 无 |

本轮已合入的三个新章节 `fx` 标注合计 73 处（line-a ch14 8、line-b ch13 17、line-c ch15 48），全部命中 `schema.yaml` 枚举并映射到真实 SFX：
`objection` → `objection`、`hold_it` → `hold_it`、`take_that` → `take_that`、`gavel` → `gavel`、`shock` → `damage`。
调查段与尾声场景不写步骤 `fx`，与既有章节一致；获得证物、证言切换、机制、崩坏与判决音效由引擎事件统一触发。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `take_that` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| line-a | 38 | 12 | 13 | 9 | 10 | 82 |
| line-b | 110 | 0 | 0 | 17 | 0 | 127 |
| line-c | 92 | 42 | 49 | 34 | 4 | 221 |
| **三线合计** | **240** | **54** | **62** | **60** | **14** | **430** |

全库另含 demo 5 处（`objection` ×4、`hold_it` ×1）、mechanisms 1 处（`objection` ×1），共 436 处 `fx`，无非法枚举值。

### 2.3 全库 BGM 场景使用分布（155 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 62 | 40.0% |
| `turnabout` | 33 | 21.3% |
| `trial_tension` | 26 | 16.8% |
| `court_open` | 15 | 9.7% |
| `victory` | 14 | 9.0% |
| `suspense` | 5 | 3.2% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

三线内部（147 场景）：`investigation` 60、`turnabout` 32、`trial_tension` 24、`court_open` 14、`victory` 13、`suspense` 4。

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（15 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（26 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（62 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（33 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（14 场景） |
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
| 法庭 | `take_that` | `UI.fx("take_that")` 看招演出 |
| 法庭 | `testimony` | 证言句上一句 / 下一句切换 |
| 法庭 | `testimony_switch` | 多证人同席时切换证人页签 |
| 法庭 | `press` | 证言追问（威慑） |
| 法庭 | `present` | 证言中出示证物 |
| 法庭 | `evidence` | 获得新证物 / 新档案入册 |
| 逆转 | `turnabout` | `UI.turnabout()` 逆转盖章命中 |
| 逆转 | `point` | 逆转指认、机制命中、证言矛盾命中 |
| 逆转 | `lock_break` | 心灵枷锁红锁打开 |
| 逆转 | `perceive` | 看穿机制（`perception`）命中 |
| 逆转 | `breakdown` | 证人崩坏演出 `UI.breakdown()`（line-c `c14_trial_day2`、`c15_trial_day2` 已使用） |
| 逆转 | `cutin` | 章级逆转（`turnabout.level === "chapter"`）切入 |
| 结果 | `victory` | `UI.showEnding()` 胜利结局 |
| 结果 | `verdict_win` | `UI.verdict()` 无罪判决 |
| 结果 | `verdict_lose` | `UI.verdict()` 有罪判决 |
| 结果 | `damage` | 扣血 / 惩罚 / 闪屏冲击演出、`fx: shock` |
| 结果 | `wrong` | 错误选项扣血 `choicePenalty()`、败诉结局 |
| 结果 | `heal` | `UI.setHealth()` 惩罚值回升（重试/恢复） |
| 结果 | `heartbeat` | `UI.setHealth()` 惩罚值跌至 ≤1 警戒线 |
| 结果 | `error` | 存档写入失败（浏览器存储空间不足）提示 |

结论：**31 / 31** 个 SFX 均有实际触发路径（满足 ≥12）；本轮新章节 `fx` 标注调用的 `objection`、`hold_it`、`take_that`、`gavel`、`shock` 均已在 `js/ui.js` 中有对应触发。

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (33 scenes)
  ok  stories/line-b/story.yaml  (37 scenes)
  ok  stories/line-c/story.yaml  (77 scenes)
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

- `stories/line-a/story.yaml`：为 `trial14_day1` 休庭台词补齐缺失的 `fx: gavel`（不删除任何既有标注，与其他庭审第 1 日场景一致），并同步更新本轮 `fx` 统计。
- `docs/qa/audio-w11-r11.md`：本报告（本轮新章节 line-a 第十四章、line-b 第十三章、line-c 第十五章标注核查、三线覆盖率、BGM/SFX 触发清单）。
- `stories/line-b/story.yaml`、`stories/line-c/story.yaml`：新章节及全库场景 `music` 与步骤 `fx` 标注均已齐全，无缺失需补；未删除任何既有标注，未引入音频二进制文件。
- `js/*`：既有 9 首循环 BGM 与 31 个程序化 SFX 定义、`fx` 映射及直接触发路径均满足要求，无需改动。
