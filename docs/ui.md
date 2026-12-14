# UI / 演出 / 移动端层 · W-01b

> 依赖 W-01 引擎的 schema 与状态机，**不改变**场景/证言/惩罚判定。
> 入口仍是 `index.html`；新增 `js/presentation.js`、`js/music.js`、`js/pwa.js`、
> `css/presentation.css`、`manifest.webmanifest`、`sw.js`、`icons/`、`tools/make-icons.py`。

## 1. 分层与加载顺序

```
index.html
  vendor/js-yaml.min.js
  js/art.js            W-01  SVG 素材
  js/audio.js          W-01  WebAudio SFX（31 项）
  js/music.js          W-01b 程序化 BGM（9 曲，场景交叉淡入淡出）
  js/save.js           W-01b 存档（兼容旧 API + 多槽位）
  js/presentation.js   W-01b 演出原语（大字/血槽/入册/手势/横竖屏）
  js/mechanism.js      W-01  机制判定
  js/story.js          W-01  YAML 加载
  js/ui.js             W-01b 界面编排（调用 presentation）
  js/game.js           W-01  状态机
  js/main.js           W-01  启动
  js/pwa.js            W-01b Service Worker / 安装 / 离线
```

`presentation.js` 只操作 DOM，不读写游戏状态，可单独替换。`ui.js` 对引擎的调用保持原样；
唯一新增的引擎协作是可选的 `game.snapshot()/loadSave()`（原本已存在）。

## 2. 演出

| 能力 | 实现 |
|---|---|
| 打字机 | 逐字显示，标点自动停顿；点击/空格/Enter 立即显示全文；`textSpeed` 设置与 `prefers-reduced-motion` 生效 |
| 对话记录 | 每次 `dialogue/narration` 入队（上限 300 条），`L` 或菜单查看 |
| 异议！/等等！/看招！/肃静！ | `Presentation.shout()`：斜切色带、放射线、冲击白线、英文副标题、语音占位标记；不同台词不同配色 |
| 证人崩坏 | 碎片飞散 + 红闪 + 强震屏（`breakdown`） |
| 血槽 | `#hud-health` 分段菱形 + 数值；受击/回复弹跳、扣血浮字、≤40% 低血量红晕、≤1 点警报；开局/证言/重试时由引擎调用 `setHealth` |
| 新证物入册 | 卡片从下方弹入，`NEW EVIDENCE / NEW PROFILE`；进入记录/证言/弹窗时自动收起，避免遮挡 |
| 逆转盖章 | 保留 W-01 的红色印章；新增金色闪光（心灵枷锁解锁） |
| 3D 证物 | 记录详情可用鼠标/手指拖动旋转（rotateX/Y），也可切换自动旋转 |
| BGM | 场景 `music` 字段驱动，9 首程序化循环曲交叉淡入淡出 |
| SFX | 异议/敲锤/证言切换/指认/扣血/枷锁/看穿/存档/判决等 31 项，全部实时合成 |

大字演出时长约 1.25s，动画结束自动移除。音频分两层：`js/audio.js` 的 SFX 与
`js/music.js` 的程序化 BGM；场景 `music` 字段驱动切曲，演出事件驱动音效。
曲目、触发点与音量 API 见 [audio.md](audio.md)。

## 3. 法庭记录（B12）

- 证物 / 人物分页，显示数量、逆转档案进度。
- 新获得条目带 `NEW` 角标；打开详情后清除。
- 详情面板显示名称、类型、正文（`detail/desc/aliases`），证物支持拖动 3D。
- 出示模式保留原按钮文案「出示此证物 / 出示此档案」，兼容 W-01 E2E 与剧情线。

## 4. 存档 / 读档

`localStorage` 前缀 `gavel-echo:v1:`：

| 键 | 含义 |
|---|---|
| `auto` | 自动存档（引擎每个步骤写入） |
| `manual` | 快速存档（兼容 W-01；菜单「快速存档」/返回标题时写入） |
| `slot1`–`slot3` | 手动槽位 |
| `settings` | 音效/BGM 开关、BGM/音效音量、全部静音、文字速度 |

界面（标题「读取存档」/ HUD「存档」/ 菜单 / `S`）：

- 存入 / 读取分页；每个槽位显示场景、时间、证物/人物/逆转数、剩余惩罚值，证言中标记「证言中」。
- 覆盖与删除需二次点击确认；自动槽只读。
- 读取会恢复场景、步骤、flags、证物、人物、惩罚值、逆转档案与证言子状态（句序号 / 已指认矛盾）。
- 兼容旧 `auto/manual` 存档；`latest()` 在全部槽位中取最新。
- 剧本 id 不匹配的存档会拒绝读取并提示。

## 5. 触屏与键盘

| 输入 | 行为 |
|---|---|
| 点击画面 / 空格 / Enter | 推进对话；打字中先显示全文 |
| 证言中点击证言文本 | 下一句 |
| **左滑** | 追问（威慑） |
| **右滑** | 出示证物 |
| **上滑** | 打开法庭记录 |
| **下滑** | 对话记录 |
| 底部 2×2 按钮 | 上一句 / 威慑 / 出示 / 下一句 |
| `←` `→` / `P` / `E` | 切换证言 / 威慑 / 出示 |
| `R` / `L` / `S` / `M` | 记录 / 对话记录 / 存档 / 静音 |
| `Esc` | 关闭弹窗 |

手势阈值 38px（随屏幕短边缩放），触摸区域使用 `touch-action` 隔离滚动；首次进入证言在触屏设备显示一次手势提示（之后靠证言框内文案）。

## 6. 移动端 / PWA

- `manifest.webmanifest`：standalone、`orientation: any`、192/512/maskable 图标、Demo/机制试炼场快捷方式。
- `sw.js`：预缓存应用外壳；导航与 YAML 网络优先，其余缓存优先；版本更新用横幅提示刷新。
- `js/pwa.js`：注册 SW、`beforeinstallprompt` 安装横幅（仅在标题/结案等非游戏界面显示，避免遮挡操作按钮）、离线角标、更新提示。
- 横竖屏：`Presentation.orientation` 同步 `body/stage[data-orient]`；竖屏单列，横屏（`max-height:560px`）压缩 HUD、隐藏章节信息、对话框限高、记录 4 列、存档双列信息。
- 安全区：`env(safe-area-inset-*)` 覆盖 HUD、对话框、横幅；`100dvh` 处理移动浏览器地址栏。
- 图标由 `python3 tools/make-icons.py` 纯标准库生成，无外部版权素材。

## 7. 自测

```bash
node tools/validate-stories.js
node tools/check-build.mjs       # 发布清单：含 vendor / SW / manifest / 剧本
node tools/package.mjs dist      # 只拷贝运行期文件后再次自检
python3 tests/e2e_demo.py        # 回归：W-01 全流程
python3 tests/e2e_mechanisms.py  # 回归：机制全量
python3 tests/e2e_ui.py          # W-01b：移动端/手势/演出/血槽/存档/PWA
python3 tests/e2e_release.py     # W-01b：打包→静态服务→首屏启动（vendor 回归）
```

`tests/e2e_ui.py` 使用 Chrome CDP：

- 390×844 移动视口 + 触摸模拟；
- 校验 manifest/图标/Service Worker/缓存；
- 打字机截断与跳过、血槽段数/低血量、异议演出 DOM；
- 写入/读取槽位、记录 NEW 角标与 3D 详情；
- BGM 曲目 ≥ 7、SFX ≥ 12、场景 `music` 自动切曲、音量/静音 API；
- 真实 `Input.dispatchTouchEvent` 左滑追问 / 右滑出示；
- 844×390 横屏状态与无横向溢出。

## 8. 给协调者的接口缺口（建议 W-01 后续补齐）

| # | 缺口 | 影响 | 建议 |
|---|---|---|---|
| 1 | B12「证物详情更新」无 step/schema 字段 | 记录界面无法显示「已更新」 | 增加 `update_evidence: {evidence, detail, badge}`，并保留 `updatedAt` |
| 2 | 咨询 UI 需要当前证言上下文，但 `ui.consult(hint)` 只传文本 | 多证人视图下靠 `crossState` 反查，存在索引歧义 | 状态机直接传 `{statementId, text, witness, remaining}` |
| 3 | 每段证言的惩罚值上限固定 5（`game.maxHealth`） | 血槽无法显示 step.health 的差异化上限 | `testimony.health` 同时作为上限传入 `ui.setHealth(n,max)` |
| 4 | 快照无场景标题/章节/天数 | 存档界面需通过 `game` 反查，跨剧本槽位信息弱 | snapshot 增加 `meta:{title,chapter,day,location}` |
| 5 | 语音只有 `voice` id，没有配音表 | 无法显示台词时长/字幕同步/静音替换 | schema 增加 `voices` 清单或资源映射 |
| 6 | `fx` step 的 effect 枚举没有 `hold_it`（dialogue 的 `fx` 有） | 「等等！」只能写在对话步 | `stories/schema.yaml` 与校验器补 `hold_it` |
| 7 | 证言动作集合固定为「追问/出示」 | 未来新增动作（看穿/心理分析）无声明位 | `testimony.actions` 元数据，UI 按声明渲染 |
| 8 | 检方追加证据 / 证词更新没有 toast 级别区分 | 与普通获得证物混在一起 | step 增加 `tone: prosecutor|update|normal` |
| 9 | 横屏/竖屏无剧本级演出覆盖 | 复杂演出无法按屏幕方向换构图 | 可选 `fxMobile: {portrait, landscape}` |
| 10 | 自动存档没有 UI 可读的“最近写入”时间 | 无法做“自动存档中…”提示 | snapshot 已带 `timestamp`，UI 可直接用；建议状态机暴露 `lastAutoSaveAt` |
