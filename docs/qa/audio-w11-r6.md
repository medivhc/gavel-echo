# gavel-echo · 音频标注与触发路径验收（W-11 · R6）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r6`（基于 `origin/main` @ `d8abca7`） |
| 日期 | 2026-12-19 |
| 验收对象 | 本轮新章节 line-a 第九章、line-b 第八章、line-c 第九/第十章；三线全部 `story.yaml`；`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js` |
| 总体结论 | **PASS**：97/97 场景 `music` 标注齐全（三线 89/89）；新章节 `fx` 标注齐全；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

> 基线范围说明：`origin/main` @ `d8abca7` 当前已包含 line-a 第九章、line-b 第八章、line-c 第九/第十章；派单提及的 line-a 第十章、line-b 第九章尚未合入 `origin/main`，本轮无法在基线上核查，待其合入后覆盖。

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（要求全部可触发） | **31 / 31** | ✅ |
| 三线场景 `music` 标注 | 全部场景 | **89 / 89（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **97 / 97（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 20 | 20 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 22 | 22 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 47 | 47 | 0 | 100% |
| **三线合计** | | **89** | **89** | **0** | **100%** |

全库补充：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **97** | **97** | **0** | **100%** |

> 本轮新章节及全库场景 `music` 均已齐全且命中 9 首曲目白名单，无缺失需补写 `story.yaml`；新场景全部归属既有曲目，无需在 `js/music.js` 新增 BGM 定义。

### 2.1 本轮新章节标注核查

| 线 | 新增场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a（ch9） | `investigation9` | 调查 · 被改写的临终记忆 | `investigation` | 无（调查事件由引擎音效触发） |
| line-a（ch9） | `trial9` | 终审 · 被改写的记忆与十二票 | `turnabout` | `objection` ×3、`hold_it` ×1、`take_that` ×1、`gavel` ×1、`shock` ×1；另有 `mechanism` ×2、`testimony` ×12、`verdict` ×1 |
| line-a（ch9） | `epilogue` | 尾声 · 被归还的记忆 | `victory` | 无 |
| line-b（ch8） | `investigation8` | 第八章·调查 · 模板的审判 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-b（ch8） | `trial8_day1` | 第八章·庭审第 1 天 · 名单上的四单命案 | `turnabout` | `objection` ×6、`gavel` ×1 |
| line-b（ch8） | `trial8_day2` | 第八章·庭审第 2 天 · 模板的尽头 | `turnabout` | `objection` ×6、`gavel` ×1；另有 `testimony` ×6、`mechanism` ×1、`verdict` ×1 |
| line-b（ch8） | `epilogue` | 尾声 · 退潮之后 | `victory` | 无 |
| line-c（ch9） | `c9_investigation_atlas` | 第九章·调查段（一）：证据图鉴馆 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch9） | `c9_investigation_appraisal` | 第九章·调查段（二）：终审证据鉴定室 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch9） | `c9_investigation_finalcourt` | 第九章·调查段（三）：终审庭 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch9） | `c9_trial_day1` | 第九章·终审第 1 天：证据图鉴与编号 | `court_open` | `objection` ×4、`gavel` ×1 |
| line-c（ch9） | `c9_trial_day2` | 第九章·终审第 2 天：图鉴与编号 | `trial_tension` | `objection` ×3、`gavel` ×3；另有 `breakdown` ×1、`mechanism` ×1、`verdict` ×1 |
| line-c（ch9） | `c9_epilogue` | 第九章·尾声：不被销量解释的证据编号 | `victory` | 无 |
| line-c（ch10） | `c10_investigation_theatre` | 第十章·调查段（一）：老K的化妆间 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch10） | `c10_investigation_studio` | 第十章·调查段（二）：记忆存档室 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch10） | `c10_investigation_board` | 第十章·调查段（三）：董事会档案室 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch10） | `c10_trial_day1` | 第十章·终局审判第 1 天：死者的最后一次返场 | `court_open` | `objection` ×2、`gavel` ×1 |
| line-c（ch10） | `c10_trial_day2` | 第十章·终局审判第 2 天：最后一次返场 | `trial_tension` | `objection` ×3、`gavel` ×1；另有 `testimony` ×6、`mechanism` ×2、`breakdown` ×1、`verdict` ×1 |
| line-c（ch10） | `c10_epilogue` | 第十章·尾声：最后一次返场的谢幕 | `victory` | 无 |

本轮涉及四章 `fx` 标注合计 39 处（line-a ch9 7、line-b ch8 14、line-c ch9 11、line-c ch10 7；其中相对 R5 新增 28 处），全部命中 `schema.yaml` 枚举并映射到真实 SFX：
`objection` → `objection`、`hold_it` → `hold_it`、`take_that` → `take_that`、`gavel` → `gavel`、`shock` → `damage`。
调查段与尾声场景不写步骤 `fx`，与既有章节一致；获得证物、证言切换、机制、崩坏与判决音效由引擎事件统一触发。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `take_that` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| line-a | 23 | 11 | 5 | 1 | 5 | 45 |
| line-b | 37 | 0 | 0 | 7 | 0 | 44 |
| line-c | 41 | 0 | 0 | 24 | 4 | 69 |
| **三线合计** | **101** | **11** | **5** | **32** | **9** | **158** |

全库另含 demo 5 处、mechanisms 1 处，共 164 处 `fx`，无非法枚举值。

### 2.3 全库 BGM 场景使用分布（97 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 37 | 38.1% |
| `trial_tension` | 19 | 19.6% |
| `turnabout` | 15 | 15.5% |
| `court_open` | 12 | 12.4% |
| `victory` | 9 | 9.3% |
| `suspense` | 5 | 5.2% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

三线内部（89 场景）：`investigation` 35、`trial_tension` 17、`turnabout` 14、`court_open` 11、`victory` 8、`suspense` 4。

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `Gavel.MUSIC_TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（12 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（19 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（37 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（15 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（9 场景） |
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
| 法庭 | `gavel` | `UI.fx("gavel")` 肃静演出、`UI.verdict()` 判决敲槌（line-a `trial9` 等已使用） |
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
| 逆转 | `breakdown` | 证人崩坏演出 `UI.breakdown()`（line-c `c9_trial_day2`/`c10_trial_day2` 已使用） |
| 逆转 | `cutin` | 章级逆转（`turnabout.level === "chapter"`）切入 |
| 结果 | `victory` | `UI.showEnding()` 胜利结局 |
| 结果 | `verdict_win` | `UI.verdict()` 无罪判决 |
| 结果 | `verdict_lose` | `UI.verdict()` 有罪判决 |
| 结果 | `damage` | 扣血 / 惩罚 / 闪屏冲击演出、`fx: shock` |
| 结果 | `wrong` | 错误选项扣血 `choicePenalty()`、败诉结局 |
| 结果 | `heal` | `UI.setHealth()` 惩罚值回升（重试/恢复） |
| 结果 | `heartbeat` | `UI.setHealth()` 惩罚值跌至 ≤1 警戒线 |
| 结果 | `error` | 存档写入失败（浏览器存储空间不足）提示 |

结论：**31 / 31** 个 SFX 均有实际触发路径（满足 ≥12）；本轮新章节 `fx` 标注调用的 `objection`、`gavel`、`hold_it`、`take_that`、`shock` 均已在 `js/ui.js` 中有对应触发。

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (20 scenes)
  ok  stories/line-b/story.yaml  (22 scenes)
  ok  stories/line-c/story.yaml  (47 scenes)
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

- `docs/qa/audio-w11-r6.md`：本报告（本轮新章节 line-a 第九章、line-b 第八章、line-c 第九/第十章标注核查、三线覆盖率、BGM/SFX 触发清单）。
- `stories/*.yaml`：新章节及全库场景 `music` 与步骤 `fx` 标注均已齐全，无缺失需补；未删除任何既有标注，未引入音频二进制文件。
- `js/*`：既有 9 首循环 BGM 与 31 个程序化 SFX 定义、`fx` 映射及直接触发路径均满足要求，无需改动。