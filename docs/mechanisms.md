# 机制层（ACCEPTANCE A/B）· W-01

本文件说明引擎如何落地 `docs/ACCEPTANCE.md` 的 A1–A12 / B1–B16。
剧本作者只需写 `mechanism` 步，渲染与判定由引擎统一处理。

---

## 1. 覆盖对照

| 验收 | 引擎实现 | 剧本写法 |
|---|---|---|
| A1 场景移动/隐藏地点 | `travel` 地点列表（锁定/隐藏/解锁） | `type: travel` |
| A2 场景调查 | `investigation`（必查点门控） | `type: investigation` |
| A3 对话/话题 | `topics`（多话题、按进度显示/隐藏、可重复） | `type: topics` |
| A4 出示证物给人物 | `ask_evidence`（出示命中→新对话） | `type: ask_evidence` |
| A5 心灵枷锁 | `mechanism kind: psyche_lock`（红锁可解、黑锁不可强解、错误扣血） | 见 §2.1 |
| A6 人物档案 | `add_profile` + 法庭记录“人物”分页 + `profile:<id>` 出示 | `type: add_profile` |
| A7 科学搜查 | `mechanism kind: forensics`（工具 + 调查点组合） | 见 §2.2 |
| A8 3D 证物 | `mechanism kind: evidence3d`（旋转舞台）+ 证物详情“旋转查看” | 见 §2.3 |
| A9 逻辑整合 | `mechanism kind: logic`（选两条事实） | 见 §2.2 |
| A10 案件重建 | `mechanism kind: reconstruction`（多轮修正） | 见 §2.2 |
| A11 脑内整理 | `mechanism kind: mental_reorg`（多选追问点） | 见 §2.2 |
| A12 调查门控 | `investigation.required` + `gate`（缺证物回退调查段） | `type: gate` |
| B1 证言逐句 | `testimony` | 现有 step |
| B2 追问/威慑 | `testimony.statements[].press` | 现有 step |
| B3 证物指认矛盾 | `testimony.rules[]` + 错误扣血 | 现有 step |
| B4 人物档案指认 | `rules[].evidence: profile:<id>` | 见 §2.4 |
| B5 证词更新 | `update_testimony`（追加/替换/删除 + 新规则 + 回头复查标记） | 见 §2.7 |
| B6 多证人同席 | `witnesses` + `statements[].witness` + `reactions`，UI 可切换证人 | 见 §2.8 |
| B7 看穿 | `mechanism kind: perception`（慢放/小动作，错误不扣血可配置） | 见 §2.2 |
| B8 心理分析 | `mechanism kind: mood_matrix`（情绪标签矛盾） | 见 §2.2 |
| B9 死者记忆 | `mechanism kind: memory`（按“视觉/听觉…”分轮修正） | 见 §2.2 |
| B10 最终辩论 | `mechanism kind: final_debate`（累计翻转票数） | 见 §2.5 |
| B11 血槽 + 救场 | `testimony.health` / 连错两次触发 `ui.consult()` | `consult:` / `hint:` |
| B12 法庭记录 | 证物/人物双分页、新证物入册提示 | 引擎 |
| B13 法官提问 | `choice` + `penalty` + `correct: false` 重问 | 见 §2.6 |
| B14 演出 | `fx`（异议/等等/看招大字）、`breakdown`（证人崩坏）、`voice` 占位 | 见 §2.9 |
| B15 检察官 AI | `prosecutor`：追加证物/档案 + 追加证言 | `type: prosecutor` |
| B16 多日庭审 | `scene.day` + HUD 显示“第 N 天 · 地点” | 场景字段 |

---

## 2. 写法

### 2.1 心灵枷锁（A5）

```yaml
- type: mechanism
  id: lock_baodating
  kind: psyche_lock
  prompt: 包打听头顶浮出三把红锁。
  locks:
    - id: lk1
      level: red          # 红锁：刻意隐瞒，可出示证物解
      text: 他在隐瞒钥匙的事。
      evidence: c1_bar_receipt
      success:
        - type: narration
          text: 红锁碎裂。
    - id: lk2
      level: black        # 黑锁：无意识秘密，证物打不开
      text: 他把母亲的死当成自己的错。
  rounds:
    - prompt: 继续。
      correct: [done]
      targets: [{ id: done, name: 继续 }]
```

黑锁点击只给提示，不扣血、不解锁；必须靠后续剧情/真相。

### 2.2 调查类机制（A7/A9/A10/A11、B7/B8/B9）

统一用 `rounds`：每轮给出 `targets`，玩家选 `select` 个，命中 `correct` 进入下一轮。

```yaml
- type: mechanism
  id: m_logic
  kind: logic            # forensics / reconstruction / mental_reorg / perception / mood_matrix / memory
  prompt: 把两条事实连起来。
  consult: 门锁时间与午餐小票在同一分钟附近。   # 连错两次的救场提示
  rounds:
    - prompt: 选择两条事实
      select: 2
      correct: [f_time, f_food]
      hint: 注意 12:05 与 12:07。
      targets:
        - { id: f_time, name: 12:07 门锁指令 }
        - { id: f_food, name: 12:05 食堂小票 }
        - { id: f_rain, name: 当天下雨 }
      success:
        - type: narration
          text: 结论：小录远程锁门。
  success:
    - type: narration
      text: 逻辑整合完成。
```

- `forensics`：target 可带 `tool: luminol|fingerprint|metal|toxin|xray`，用“工具 + 调查点”双选表示。
- `memory`：每轮可写 `sense: 视觉/听觉/触觉/嗅觉/味觉`，UI 显示“第 N 感”。
- `mood_matrix`：target 带 `emotion: angry|fear|joy|sad`，以颜色标签呈现。
- `perception`：把 `penalty` 设为 0 即可“错误不惩罚”。

### 2.3 3D 证物（A8）

```yaml
- type: mechanism
  id: m_3d
  kind: evidence3d
  prompt: 旋转道具锤，找到刻字。
  rounds:
    - prompt: 你看到了什么？
      correct: [d_best]
      targets:
        - { id: d_best, name: “金笑奖·最佳道具” }
        - { id: d_real, name: “请勿真的敲人” }
```

证物详情面板另有“旋转查看”按钮，任何证物都能做 CSS 3D 旋转。

### 2.4 人物档案（A6/B4）

```yaml
- type: add_profile
  profile: xiaoke

# 庭审中指认：
rules:
  - statement: ts1
    evidence: profile:xiaoke
```

法庭记录（`E` / 记录按钮）有“证物 / 人物”两个分页；`present` 模式下可直接出示人物档案。

### 2.5 最终辩论（B10）

```yaml
- type: mechanism
  id: m_debate
  kind: final_debate
  prompt: 指认陪审员发言间的矛盾。
  votes: 6                 # 需要翻转的票数
  rounds:
    - prompt: 第一处矛盾
      correct: [j1]
      votes: 2             # 本轮翻转票数
      targets: [...]
```

每轮命中累计 `votes`，达到 `votes` 即结束；失败按 `penalty` 扣血。

### 2.6 法官提问（B13）

```yaml
- type: choice
  prompt: 死因是什么？
  penalty: 1
  options:
    - text: 鸽羽过敏
      correct: true
      steps: [...]
    - text: 被道具锤砸死
      correct: false
      wrongText: 尸检说伤口没有生活反应。
```

答错扣血并重新选择；血槽归零进入 Game Over（可重试本段）。

### 2.7 证词更新（B5）

```yaml
- type: update_testimony
  message: 证词已更新：请回头复查前面的句子。
  recheck: [t1-s1, t1-s2]
  add:
    - { id: t1-s4, speaker: witness, text: 十一点半的十二响是我用录音机放的。 }
  replace:
    - { id: t1-s2, text: 钟声不是钟楼发出的。 }
  rules:
    - statement: t1-s4
      evidence: recorder
      reply: [...]
  reopenRules: false      # true 时，recheck 中已解明的规则会被重置
```

更新后当前证言会被“重播”：新增句子可继续逐句浏览，顶部提示“证词已更新”，
`recheck` 中的句子会显示“需要回头复查”。`reopenRules: true` 会强制玩家重新出示。

### 2.8 多证人（B6）

```yaml
- type: testimony
  id: t3
  witnesses: [{ id: witness, name: 田所勤 }, { id: defendant, name: 仓桥凛 }]
  statements:
    - { id: t3-s1, witness: witness, speaker: witness, text: ... }
    - id: t3-d1
      witness: defendant
      speaker: defendant
      text: 田所先生来过我家很多次。
      reactions:
        - { speaker: witness, emotion: angry, text: 你胡说！ }
```

UI 顶部出现证人切换页签；追问一句时，`reactions` 中的其他证人会依次插话。

### 2.9 演出（B14）

```yaml
- { type: dialogue, speaker: defense, fx: objection, text: 异议！, voice: def_objection_01 }
- { type: fx, effect: hold_it }
- { type: fx, effect: take_that }
- { type: breakdown, speaker: witness, text: 二十年了……他一次都没来找过我。 }
```

`objection/hold_it/take_that` 触发大字演出；`breakdown` 触发证人崩坏（红色闪屏 + 立绘下沉）；
`voice` 为语音占位 id，当前引擎只记录，后续可接配音表。

### 2.10 地点/话题/门控（A1/A3/A12）

```yaml
- type: travel
  prompt: 去哪里？
  locations:
    - { id: workshop, name: 钟楼工坊, scene: workshop }
    - { id: alley, name: 后巷（新地点）, hidden: true, requiresEvidence: bell_log, scene: alley }

- type: topics
  prompt: 要问什么？
  character: detective
  topics:
    - { id: tp_bell, name: 关于大钟, requiresEvidence: bell_log, steps: [...] }

- type: gate
  requiresEvidence: [bell_log, recorder, ticket]
  fallback: investigation
  text: 关键证物还没集齐。
```

`travel` 的 `hidden` 地点在条件满足后才出现；`gate` 未满足时弹窗列出缺口并回到 fallback。

---

## 3. 验证

```bash
node tests/mechanism.test.js        # 纯逻辑：判定/计票/枷锁/档案引用
node tests/validate-stories.js      # 全部剧本 schema + 引用完整性
python3 tests/e2e_mechanisms.py     # Chrome CDP 通关机制试炼场（无 JS 异常）
python3 tests/e2e_demo.py           # Chrome CDP 通关 Demo 第一章（B5/B6/B14/B15）
```

手动试玩：`python3 -m http.server` 后打开
`index.html?story=stories/mechanisms/story.yaml`（机制试炼场）
或 `index.html?story=stories/demo/story.yaml`（第一章 Demo）。

---

## 4. 存档

机制进度写入 `snapshot.cross`（`phase: mechanism`，含 `id/roundIndex/votes`），
`profiles` 与证物一起入库；读档后从当前轮次恢复。救场咨询次数不跨档保存。
