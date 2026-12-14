# 剧本 Schema v1 · 作者指南

> 机器可读定义：[`stories/schema.yaml`](../stories/schema.yaml)（JSON Schema draft-07 的 YAML 表达）
> 参考实现：[`stories/demo/story.yaml`](../stories/demo/story.yaml)
> 校验：`node tools/validate-story.mjs stories/<line>/story.yaml`

引擎只认识 **scene（场景）** 和 **step（步进单元）**，不认识"第几章""第几线"。这样三条剧情线可以用同一套格式并行写作，引擎升级不会倒逼剧本重写。

---

## 1. 文件骨架

```yaml
meta:        # 剧本元信息
characters:  # 角色 + 立绘描述
backgrounds: # 背景 + 场景图描述
evidence:    # 证物（法庭记录）
turnabouts:  # 反转登记（公平性核心）
scenes:      # 场景与步骤
```

一个最小可运行剧本：

```yaml
meta:
  id: demo-mini
  title: 回声法庭
  start: intro
characters:
  - { id: judge, name: 法官, art: { kind: portrait, hair: bald } }
backgrounds:
  - { id: courtroom, name: 法庭, art: { kind: courtroom } }
evidence: []
scenes:
  - id: intro
    background: courtroom
    steps:
      - { type: dialogue, speaker: judge, text: 现在开庭。 }
      - { type: end, title: 完 }
```

---

## 2. `meta`

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | ✓ | 全局唯一，存档会记录；换 id 视为另一个剧本 |
| `title` | ✓ | 标题 |
| `start` | ✓ | 起始 scene id |
| `subtitle` | | 副标题，HUD 显示 |
| `chapter` | | 章号，默认 1 |
| `line` | | 剧情线标识：`A` / `B` / `C` / `demo` |
| `author` | | 作者 |
| `version` | | 剧本版本，默认 1 |
| `synopsis` | | 简介 |
| `textSpeed` | | 默认文字速度（玩家设置优先） |

---

## 3. `characters`

```yaml
- id: witness
  name: 田所 勤        # 对话框名牌
  color: "#e0a45f"     # 名牌/强调色
  side: center         # left / center / right
  art:
    kind: portrait
    hair: short        # spiky / long / short / bald / bob / bun
    outfit: "#6b5a3e"  # 服装主色
    accent: "#b99b62"  # 领带/配饰色
    skin: "#d9ae86"
    accessory: none    # none / glasses / cap / beard / earring / ribbon
```

`art` 是"绘图指令"，由 `js/art.js` 用 SVG 现场生成；未知字段忽略。立绘表情由对话步骤的 `emotion` 控制：

`normal` · `smile` · `angry` · `shock` · `sad` · `smug` · `sweat` · `think`。

---

## 4. `backgrounds`

```yaml
- id: workshop
  name: 钟楼工坊
  art: { kind: workshop, seed: 12 }
```

内置 `kind`：`courtroom`（法庭）、`workshop`（工坊）、`tower`（钟楼夜景）。新增场景只需在 `js/art.js` 增加一个分支，剧本侧继续用 `kind` 引用。

---

## 5. `evidence`

```yaml
- id: bell_log
  name: 大钟检修记录
  desc: 一句话摘要，显示在证物卡上。
  detail: |            # 详情面板全文，可埋公平伏笔
    钟楼大钟三年前齿轮断裂，报时功能停用。
  tags: [document]     # 可选
  art: { kind: document, palette: "#a8b6a0" }
```

证物通过 `add_evidence` 步骤进入法庭记录；`evidence` 的 id 被证言规则、选项条件引用。

证物图 `kind`：`document` / `photo` / `tape` / `clock` / `ticket` / `register` / `wrench`。

---

## 6. `turnabouts`（反转登记）

**这是本项目质量标准的落点。** 每一条反转都必须在剧本里登记，并写清楚玩家可以回溯的伏笔。

```yaml
turnabouts:
  - id: tb4
    scene: trial3                 # 发生的场景
    type: identity                # evidence / testimony / identity / motive / cognition
    level: chapter                # segment / chapter
    title: 收旧货的人
    description: 证人田所勤就是被害人的长子古谷勤……
    hintRefs:                     # 玩家可回溯的线索（必填，至少 1 条）
      - evidence:family_register
      - evidence:nameplate
      - evidence:recorder
      - statement:t3-s1
    setupRefs:                    # 伏笔埋设位置（建议填写，便于终章回收复查）
      - scene:investigation
```

- `hintRefs` 格式固定为 `kind:id`：`evidence:` / `scene:` / `statement:`。
- 证言规则命中时用 `turnabout: tb4` 触发"逆转档案"盖章，并记入本局档案。
- 20 段结构里，**第 5 / 10 / 15 / 20 条必须 `level: chapter`**；Demo 只有 4 段，因此唯一章级反转是第 4 条。
- 反转触发点 = 证言 `rules[].turnabout`。未被规则引用的反转仍可在档案中展示，但不会在游戏中盖章。

---

## 7. `scenes` 与 step

```yaml
scenes:
  - id: trial1
    title: 第一次证言 · 十二响
    background: courtroom
    steps: [...]
```

每个 step 都有 `type`，可选通用字段：

| 字段 | 说明 |
|---|---|
| `whenFlag` | 仅当该 flag 为真时执行 |
| `unlessFlag` | 仅当该 flag 为假时执行 |
| `fx` | 演出：`objection` / `take_that` / `shock` / `flash` / `shake` / `gavel` |

### 7.1 `narration` / `dialogue`

```yaml
- type: narration
  text: |
    地方法庭，第三法庭。
    旁听席只坐了七个人。
  style: normal          # normal / thought / system

- type: dialogue
  speaker: defense
  text: 异议！
  emotion: angry
  fx: objection
```

`text` 支持多行（YAML `|` 块），引擎按原样换行显示。打字机效果由 UI 统一处理。

### 7.2 `add_evidence` / `set_flag`

```yaml
- { type: add_evidence, evidence: autopsy }
- { type: add_evidence, evidence: wrench, quiet: true }
- { type: set_flag, flag: knows_bell, value: true }
```

### 7.3 `choice`

```yaml
- type: choice
  prompt: 要问什么？
  options:
    - text: 关于钟声
      setFlag: asked_bell
      steps:
        - { type: dialogue, speaker: witness, text: 那声音我听了三十年。 }
    - text: 关于扳手
      goto: trial2
    - text: 出示车票
      requiresEvidence: ticket
```

- `options[].steps`：选完原地播放；
- `options[].goto`：跳转场景；
- `requiresFlag` / `requiresEvidence`：条件显示；
- `once`：预留给调查/重复选项（当前引擎不强制）。

### 7.4 `investigation`（现场调查）

```yaml
- type: investigation
  prompt: 调查钟楼工坊。
  required: [body, grass, control]   # 全部查完才允许结束
  spots:
    - id: body
      name: 被害人的遗体
      desc: 伏在工作台旁，后脑有伤。
      steps:
        - { type: dialogue, speaker: detective, text: 死亡时间在十点到十点半。 }
        - { type: add_evidence, evidence: autopsy }
```

调查点默认只能调查一次（`once: true`）。`required` 中的 id 必须存在，否则校验失败。

### 7.5 `testimony`（证言 / 询问 / 威慑 / 出示 / 指认）

```yaml
- type: testimony
  id: t1
  title: 目击证言 · 十二响
  speaker: witness
  health: 5
  intro: [...]
  statements:
    - id: t1-s1
      speaker: witness
      text: 案发当晚十一点，我坐在钟楼对面。
      press:
        - { type: dialogue, speaker: defense, text: 你每天都坐在那儿？ }
    - id: t1-s2
      speaker: witness
      text: 十一点半，钟楼敲了十二下。
  rules:
    - statement: t1-s2
      evidence: bell_log
      turnabout: tb1
      wrongText: 这个证物与这句证言无关。
      penalty: 1
      reply:
        - { type: dialogue, speaker: defense, text: 异议！这座钟三年前就坏了。 }
  outro: [...]
```

引擎流程：

1. 播放 `intro`，恢复惩罚值到 `health`；
2. 逐句展示证言，玩家可 **上一句 / 下一句**；
3. **威慑**：播放该句 `press` 中的 steps，不扣分；
4. **出示证物**：如果证物与当前句命中 `rules`，播放 `reply` 并触发 `turnabout`；
5. 未命中：按 `penalty` 扣惩罚值（默认 1），归零进入败诉；
6. 所有 `rules` 都命中后播放 `outro`，继续场景。

> 规则匹配是"当前句 + 证物 id"的精确组合。正确证物用在错误句子上同样算错。

### 7.6 `goto` / `verdict` / `end` / `fx`

```yaml
- { type: goto, scene: trial2 }

- type: verdict
  result: not_guilty        # guilty / not_guilty
  title: 判决
  text: |
    本庭宣判：被告无罪。

- type: end
  title: 第一章 · 完
  text: 感谢试玩。
  ending: true_end          # win / lose / true_end

- { type: fx, effect: gavel, text: 肃静！ }
```

`end` 会显示结案画面，并统计逆转解明数 / 证物数 / 剩余惩罚值。

---

### 7.7 `mechanism`（ACCEPTANCE 机制层）/ `add_profile`

```yaml
- { type: add_profile, profile: xiaoke }   # A6 人物档案入册

- type: mechanism
  id: m_logic                             # 唯一 id，读档恢复用
  kind: logic                             # A5/A7-A11、B7-B10
  prompt: 把两条事实连起来。
  penalty: 1
  consult: 门锁时间与午餐小票在同一分钟附近。  # B11 连错两次的救场提示
  rounds:
    - prompt: 选择两条事实
      select: 2
      correct: [f_time, f_food]
      hint: 注意 12:05 与 12:07。
      targets:
        - { id: f_time, name: 12:07 门锁指令 }
        - { id: f_food, name: 12:05 食堂小票 }
      success:
        - { type: narration, text: 结论：书记官远程锁门。 }
  success:
    - { type: narration, text: 逻辑整合完成。 }
```

`kind` 取值与机制对应见 `docs/mechanisms.md`。`psyche_lock` 用 `locks`（红锁可出示、黑锁不可强解）；
`final_debate` 用 `votes` 指定所需翻转票数；`memory` 的每轮可加 `sense`。
证言规则可用 `evidence: profile:<characterId>` 出示人物档案（B4）；`choice` 支持
`penalty` + `options[].correct/wrongText` 实现 B13 法官提问。

### 7.8 `travel` / `topics` / `ask_evidence` / `gate`（A1/A3/A4/A12）

```yaml
- type: travel
  prompt: 去哪里？
  locations:
    - { id: workshop, name: 钟楼工坊, scene: workshop }
    - { id: alley, name: 后巷, hidden: true, requiresEvidence: bell_log, scene: alley }

- type: topics
  prompt: 要问什么？
  character: detective
  topics:
    - { id: tp_bell, name: 关于大钟, once: true, requiresEvidence: bell_log, steps: [...] }

- type: ask_evidence
  prompt: 把证物拿给他看。
  character: detective
  once: true
  answers:
    - ref: evidence:recorder
      steps: [...]

- type: gate
  requiresEvidence: [bell_log, recorder, ticket]
  fallback: investigation
```

### 7.9 `update_testimony` / `prosecutor` / `breakdown`（B5/B14/B15）

```yaml
- type: update_testimony
  message: 证词已更新：请回头复查。
  recheck: [t1-s1]
  add: [{ id: t1-s4, speaker: witness, text: ... }]
  rules:
    - { statement: t1-s4, evidence: recorder, reply: [...] }

- type: prosecutor
  speaker: prosecutor
  evidence: receipt_copy
  text: 检方追加一份证据。
  add: [{ id: t2-s5, speaker: witness, text: ... }]

- type: breakdown
  speaker: witness
  text: 二十年了……
```

证言可用 `witnesses` 声明多证人，句子用 `witness` 归属，`reactions` 写其他证人的插话；
场景可写 `day` 与 `location`，HUD 显示“第 N 天 · 地点”。

## 8. 条件与状态

引擎维护两份状态：

- `flags`：布尔开关，`set_flag` 写入，`whenFlag` / `unlessFlag` / `requiresFlag` 读取；
- `inventory`：已获得的证物 id，`add_evidence` 写入，`requiresEvidence` 读取。

存档会同时保存 flags、证物、健康值、逆转档案、当前场景/步骤和证言询问子状态（句序号 + 已指出的矛盾），因此可以在证言中途读档继续。

---

## 9. 校验与提交前检查

```bash
node tools/validate-story.mjs stories/demo/story.yaml
```

校验内容：

- 顶层字段、id 唯一性；
- 所有角色 / 背景 / 证物 / 场景 / 证言句 / 伏笔引用都能解析；
- step 类型与必填字段；
- `goto`、`required`、`rules`、调查点嵌套步骤递归检查；
- 反转的 `hintRefs` 格式与目标是否存在。

作者自查（质量红线）：

1. 每条反转都能在 `hintRefs` 里指出**玩家在反转前已经见过**的线索；
2. 不允许"天降设定"：新事实必须在反转前至少出现一次；
3. 第 5 / 10 / 15 / 20 段必须是章级大反转；
4. 最终反转附"伏笔回收表"（`setupRefs` + `hintRefs` 对照）；
5. 证言里的每一句都要能被威慑，至少给出一句新信息或性格刻画。
