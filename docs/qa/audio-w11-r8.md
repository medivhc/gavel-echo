# gavel-echo · 音频标注与触发路径验收（W-11 · R8）

| 项 | 值 |
|---|---|
| 分支 | `audio-w11-r8`（基于 `origin/main` @ `c0af90f`） |
| 日期 | 2026-12-19 |
| 验收对象 | 本轮新章节 line-a 第十一章、line-b 第十章、line-c 第十二章；三线全部 `story.yaml`；`js/audio.js`、`js/music.js`、`js/ui.js`、`js/game.js`、`js/main.js` |
| 总体结论 | **PASS**：119/119 场景 `music` 标注齐全（三线 111/111）；新章节 `fx` 标注齐全；BGM 9/9、SFX 31/31 均有实际触发路径；零音频文件 |

> 基线范围说明：`origin/main` @ `c0af90f` 当前包含 line-a 第十一章、line-b 第十章、line-c 第十二章；派单同时提及的 line-a 第十二章、line-b 第十一章、line-c 第十三章尚未合入 `origin/main`，本轮无法在基线上核查，待其合入后覆盖。

## 1. 达标红线

| 指标 | 要求 | 实测 | 结果 |
|---|---:|---:|---|
| 循环 BGM 曲库 | ≥ 7 首 | **9 首** | ✅ |
| BGM 有实际触发路径 | ≥ 7 首 | **9 / 9** | ✅ |
| 程序化 SFX 曲库 | ≥ 12 个 | **31 个** | ✅ |
| SFX 有实际触发路径 | ≥ 12 个（要求全部可触发） | **31 / 31** | ✅ |
| 三线场景 `music` 标注 | 全部场景 | **111 / 111（100%）** | ✅ |
| 全库可加载剧本场景 `music` 标注 | 全部场景 | **119 / 119（100%）** | ✅ |
| 音频二进制文件（mp3/wav/ogg/m4a/flac/aac/opus/aiff） | 0 | **0** | ✅ |
| 合成方式 | Web Audio 实时合成 | `AudioContext` + `OscillatorNode` + 噪声 `AudioBuffer`，无 `<audio>` | ✅ |

## 2. 三线场景 `music` 覆盖率

| 线 | 剧本 | 场景总数 | 已标注 `music` | 缺失 | 覆盖率 |
|---|---|---:|---:|---:|---:|
| line-a | `stories/line-a/story.yaml` | 24 | 24 | 0 | 100% |
| line-b | `stories/line-b/story.yaml` | 28 | 28 | 0 | 100% |
| line-c | `stories/line-c/story.yaml` | 59 | 59 | 0 | 100% |
| **三线合计** | | **111** | **111** | **0** | **100%** |

全库补充：

| 剧本 | 场景数 | 已标注 | 缺失 | 覆盖率 |
|---|---:|---:|---:|---:|
| `stories/demo/story.yaml` | 6 | 6 | 0 | 100% |
| `stories/mechanisms/story.yaml` | 2 | 2 | 0 | 100% |
| **全库合计** | **119** | **119** | **0** | **100%** |

> 本轮新章节及全库场景 `music` 均已齐全且命中 9 首曲目白名单，无缺失需补写 `story.yaml`；新场景全部归属既有曲目，无需在 `js/music.js` 新增 BGM 定义。

### 2.1 本轮新章节标注核查

| 线 | 新增场景 id | 场景标题 | `music` | 步骤内 `fx` 标注 |
|---|---|---|---|---|
| line-a（ch11） | `investigation11` | 调查 · 倒走的潮汐钟 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-a（ch11） | `trial11` | 终审 · 倒走的潮汐钟与九票 | `turnabout` | `objection` ×3、`take_that` ×1、`gavel` ×1、`shock` ×1；另有 `mechanism` ×2、`testimony` ×16、`verdict` ×1 |
| line-b（ch10） | `investigation10` | 第十章·调查 · 模板的下一版 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-b（ch10） | `trial10_day1` | 第十章·庭审第 1 天 · 模板的下一版 | `turnabout` | `objection` ×7、`gavel` ×1；另有 `testimony` ×7 |
| line-b（ch10） | `trial10_day2` | 第十章·庭审第 2 天 · 模板的下一页 | `turnabout` | `objection` ×7、`gavel` ×1；另有 `testimony` ×7、`mechanism` ×1、`verdict` ×1 |
| line-b（ch10） | `epilogue` | 尾声 · 退潮之后 | `victory` | 无 |
| line-c（ch12） | `c12_investigation_pod` | 第十二章·调查段（一）：速审体验舱 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch12） | `c12_investigation_slicing` | 第十二章·调查段（二）：十三张认罪切片 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch12） | `c12_investigation_bank` | 第十二章·调查段（三）：未剪辑的母片 | `investigation` | 无（调查/机制事件由引擎音效触发） |
| line-c（ch12） | `c12_trial_day1` | 第十二章·0.8 秒速审听证第 1 天：十三张认罪切片 | `court_open` | `objection` ×2、`gavel` ×1；另有 `testimony` ×6 |
| line-c（ch12） | `c12_trial_day2` | 第十二章·0.8 秒速审听证第 2 天：最后 0.8 秒 | `trial_tension` | `objection` ×3、`gavel` ×1；另有 `testimony` ×6、`mechanism` ×2、`breakdown` ×1、`verdict` ×1 |
| line-c（ch12） | `c12_epilogue` | 第十二章·尾声：未剪辑的明天 | `victory` | 无 |

本轮已合入的三个新章节 `fx` 标注合计 29 处（line-a ch11 6、line-b ch10 16、line-c ch12 7），全部命中 `schema.yaml` 枚举并映射到真实 SFX：
`objection` → `objection`、`take_that` → `take_that`、`gavel` → `gavel`、`shock` → `damage`。
调查段与尾声场景不写步骤 `fx`，与既有章节一致；获得证物、证言切换、机制、崩坏与判决音效由引擎事件统一触发。

### 2.2 三线 `fx` 标注汇总

| 线 | `objection` | `hold_it` | `take_that` | `gavel` | `shock` | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| line-a | 29 | 12 | 7 | 3 | 7 | 58 |
| line-b | 65 | 0 | 0 | 11 | 0 | 76 |
| line-c | 51 | 0 | 0 | 28 | 4 | 83 |
| **三线合计** | **145** | **12** | **7** | **42** | **11** | **217** |

全库另含 demo 5 处、mechanisms 1 处，共 223 处 `fx`，无非法枚举值。

### 2.3 全库 BGM 场景使用分布（119 场景）

| 曲目 id | 场景数 | 占比 |
|---|---:|---:|
| `investigation` | 47 | 39.5% |
| `trial_tension` | 21 | 17.6% |
| `turnabout` | 21 | 17.6% |
| `court_open` | 14 | 11.8% |
| `victory` | 11 | 9.2% |
| `suspense` | 5 | 4.2% |
| `title` / `interrogation` / `sad` | 0（直接事件触发） | 0% |

三线内部（111 场景）：`investigation` 45、`turnabout` 20、`trial_tension` 19、`court_open` 13、`victory` 10、`suspense` 4。

## 3. BGM 9 首实际触发路径

曲库：`js/music.js` · `TRACKS`（9 首 4 小节循环曲，零音频文件）。

| id | 曲目 | 实际触发路径 |
|---|---|---|
| `title` | 标题 · 回声序曲 | `UI.showTitle()` → `music.play("title")`（启动与返回标题） |
| `court_open` | 法庭 · 开庭 | 场景 `music: court_open` → `setSceneMusic()`（14 场景） |
| `trial_tension` | 法庭 · 庭审紧张 | 场景 `music: trial_tension` → `setSceneMusic()`（21 场景） |
| `investigation` | 调查 · 日常 | 场景 `music: investigation` → `setSceneMusic()`（47 场景） |
| `suspense` | 悬疑 · 暗流 | 场景 `music: suspense` → `setSceneMusic()`（5 场景） |
| `interrogation` | 审问 · 对决 | 机制弹窗 `UI.mechanism()` → `music.stinger("interrogation", 7000, ...)` |
| `turnabout` | 逆转 · 高潮 | 场景 `music: turnabout` + `UI.turnabout()` 章级逆转切入（21 场景） |
| `victory` | 胜利 · 无罪 | 场景 `music: victory` + `UI.verdict()` 胜诉 / `UI.showEnding()` 胜利结局（11 场景） |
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
| 逆转 | `breakdown` | 证人崩坏演出 `UI.breakdown()`（line-c `c12_trial_day2` 已使用） |
| 逆转 | `cutin` | 章级逆转（`turnabout.level === "chapter"`）切入 |
| 结果 | `victory` | `UI.showEnding()` 胜利结局 |
| 结果 | `verdict_win` | `UI.verdict()` 无罪判决 |
| 结果 | `verdict_lose` | `UI.verdict()` 有罪判决 |
| 结果 | `damage` | 扣血 / 惩罚 / 闪屏冲击演出、`fx: shock` |
| 结果 | `wrong` | 错误选项扣血 `choicePenalty()`、败诉结局 |
| 结果 | `heal` | `UI.setHealth()` 惩罚值回升（重试/恢复） |
| 结果 | `heartbeat` | `UI.setHealth()` 惩罚值跌至 ≤1 警戒线 |
| 结果 | `error` | 存档写入失败（浏览器存储空间不足）提示 |

结论：**31 / 31** 个 SFX 均有实际触发路径（满足 ≥12）；本轮新章节 `fx` 标注调用的 `objection`、`gavel`、`take_that`、`shock` 均已在 `js/ui.js` 中有对应触发。

## 5. 校验与测试

```text
node tests/validate-stories.js
  ok  stories/demo/story.yaml  (6 scenes)
  ok  stories/line-a/story.yaml  (24 scenes)
  ok  stories/line-b/story.yaml  (28 scenes)
  ok  stories/line-c/story.yaml  (59 scenes)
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

- `docs/qa/audio-w11-r8.md`：本报告（本轮新章节 line-a 第十一章、line-b 第十章、line-c 第十二章标注核查、三线覆盖率、BGM/SFX 触发清单）。
- `stories/*.yaml`：新章节及全库场景 `music` 与步骤 `fx` 标注均已齐全，无缺失需补；未删除任何既有标注，未引入音频二进制文件。
- `js/*`：既有 9 首循环 BGM 与 31 个程序化 SFX 定义、`fx` 映射及直接触发路径均满足要求，无需改动。
