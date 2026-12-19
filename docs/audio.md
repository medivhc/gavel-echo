# 音频层 · 程序化 BGM / SFX（W-01b）

> 零音频文件：所有音乐与音效由 Web Audio 实时合成，打包体积不增加，也不引入版权素材。
> 音乐只跟随场景切换，不参与证言/惩罚判定；音效是演出的旁路，可随时静音。

## 1. 文件与加载

| 文件 | 作用 |
|---|---|
| `js/audio.js` | `Gavel.Sound`：SFX 合成、总音量、静音；`Sound.SFX_NAMES` 为音效清单 |
| `js/music.js` | `Gavel.Music`：9 首循环 BGM、和弦/低音/旋律/琶音/鼓点、交叉淡入淡出 |
| `js/ui.js` | 场景切换时调用 `ui.setSceneMusic()`；菜单音量/静音控件；演出事件触发 SFX |
| `js/game.js` | 读档、存档、指认、枷锁、看穿等状态节点触发 SFX |

`index.html` 中 `js/music.js` 紧随 `js/audio.js`，两者共用同一个 `AudioContext`；
`js/main.js` 在启动时创建 `Gavel.music`，`Gavel.app.music` 可直接在控制台调试。

## 2. BGM 曲目

| id | 用途 | BPM | 特征 |
|---|---|---|---|
| `title` | 标题画面 | 72 | 小调钢琴动机、稀疏鼓点 |
| `court_open` | 开庭 / 法庭日常 | 82 | 大调号角式旋律、稳定军鼓 |
| `trial_tension` | 庭审紧张 / 证言 | 118 | 小调、方波主旋律、八分音符鼓组 |
| `investigation` | 调查 / 交谈 | 96 | 轻快琶音、走动感 |
| `suspense` | 悬疑 / 暗流 | 66 | 低音持续、留白 |
| `interrogation` | 审问 / 对决 | 104 | 重复低音动机、逼问感 |
| `turnabout` | 章级逆转高潮 | 150 | 快速模进、密集鼓点 |
| `victory` | 无罪判决 / 结案 | 108 | 大调上行、明亮铃音 |
| `sad` | 败诉 / 悲伤收束 | 58 | 小调慢板、长音铺底 |

每首 4 小节循环，结构为 **和弦垫 + 低音 + 旋律动机 + 琶音 + 鼓点**；
音频调度用 50ms 定时器提前 0.24s 排程，切曲时旧 bus 淡出、新 bus 淡入（默认 1.4s）。
`music.stinger(id, ms, back)` 用于短时插入高潮曲，到时自动切回原曲。

## 3. 场景字段

剧本场景可直接声明 BGM：

```yaml
scenes:
  - id: court1
    background: court_day
    music: court_open
```

- `music` 取值必须是上表 9 个 id 之一；`stories/schema.yaml` 会校验。
- 未声明 `music` 时按背景名回退：`court*` → `court_open`，`tower*/night*` → `suspense`，
  `workshop*/office*/archive*/street*/lab*` → `investigation`；无法判断时沿用当前曲目。
- 场景切换由 `Game.playScene()` 调用 `UI.setSceneMusic()`，与状态机解耦；
  返回标题时 `music.play("title")` 切回标题曲。

## 4. SFX 清单

`Sound.SFX_NAMES`（31 项）：

| 分组 | id |
|---|---|
| 界面 | `click` `select` `tick` `menu` `save` `load` `ui_open` `ui_close` |
| 法庭 | `gavel` `objection` `hold_it` `take_that` `testimony` `testimony_switch` `press` `present` `evidence` |
| 逆转 | `turnabout` `point` `lock_break` `perceive` `breakdown` `cutin` |
| 结果 | `victory` `verdict_win` `verdict_lose` `damage` `wrong` `heal` `heartbeat` `error` |

触发点示例：

| 事件 | SFX |
|---|---|
| 证言左滑/右滑 | `press` / `present` |
| 矛盾指认命中 | `point` + `turnabout`（章级大逆转另切 BGM） |
| 心灵枷锁打开 | `lock_break` + 金色闪光 |
| 看穿 / 心理分析 | `perceive` |
| 证人崩坏 / 扣血 | `breakdown` / `damage` |
| 存档 / 读档 | `save` / `load` |
| 判决 / 结局 | `verdict_win/verdict_lose`，BGM 切 `victory` / `sad` |

## 5. 音量与静音

菜单「设置」新增 BGM 开关、BGM 音量、音效音量、全部静音；设置写入
`localStorage` 的 `gavel-echo:v1:settings`（`music`、`musicVolume`、`sfxVolume`、`muted`）。

```js
Gavel.app.music.setVolume(0.4);   // 0–1
Gavel.app.music.setMuted(true);
Gavel.app.music.play("investigation");
Gavel.app.music.stop(0.6);        // 淡出秒数
Gavel.app.sound.setVolume(0.6);   // SFX 总音量
```

- BGM 与 SFX 共用 `AudioContext`，但各自有独立 gain，互不影响。
- 浏览器自动播放策略要求首次用户交互后才能出声；标题按钮已调用 `sound.init()`。
- 静音状态同时作用于 BGM 与 SFX，刷新后保持。
- 31 个 SFX 全部有实际触发路径；机制弹窗期间以 `music.stinger("interrogation", 7000, ...)` 临时切入审问曲。

## 6. 自测

```bash
python3 tests/e2e_ui.py
```

E2E 断言：BGM 曲目 ≥ 7、SFX ≥ 12、场景 `music` 自动切曲、切场景换曲、
`music.setVolume/setMuted` 生效；音频不产生 JS 异常。
