# gavel-echo · 三线素材精度提升报告（W-06 Round 4 · ge-assets-4-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-4-w06`（基于 `origin/main` @ `911a4b1`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json`（version 4） |
| 总体结论 | **PASS**：三线覆盖率基线不退，立绘表情/姿态/服装与调查段背景景深精度指标全部通过 |

## 1. 覆盖率总览（基线不退）

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 43 / ≥25 ✅ | 43/43 | 21 / ≥12 ✅ | 210 | 5 | 6/6 ✅ |
| line-b | 《潮退之后》 | 39 / ≥25 ✅ | 39/39 | 19 / ≥12 ✅ | 190 | 11 | 6/6 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 101 / ≥25 ✅ | 101/101 | 25 / ≥12 ✅ | 250 | 22 | 12/12 ✅ |

合计：证物 **183** 件 · 人物 **65** 人 · 立绘 **650** 份 · 背景 **38** 张 · 调查段 **24** 章 · SVG 总计 **871** 个。

基线对照：证物 34 / 33 / 81、人物 18 / 16 / 22、立绘文件 144 / 128 / 176 均未退；因每角色由 8 表情扩充到 10 表情（新增 `smug` 得意 / `think` 沉思），立绘文件提升为 **180 / 160 / 220**。

## 2. Round 4 精度提升总览（对比 Round 3 基线）

| 指标 | Round 2 基线 | Round 3 基线 | Round 4 实测 | 相比 Round 3 |
|---|---|---|---:|---:|
| 立绘画布 viewBox | 720×960 | 960×1280 | **960×1280**（全量 650 份） | 保持 |
| 单角色 path 数 | 88（固定） | 156（固定） | 最小 **224** / 平均 **224.0** / 最大 **224** | **+43.6%（最小）** |
| 渐变 / 份 | 8 | 16 | **23**（min/avg/max = 23/23.0/23） | **+43.8%** |
| 滤镜 / 份 | 3 | 5 | **7**（min/avg/max = 7/7.0/7） | **+40.0%** |
| 表情差分 / 角色 | 6 | 8 | **10**（新增 `smug` 得意 / `think` 沉思；10 表情哈希全部互异） | **+25%** |
| 姿态变体 / 角色 | 固定手臂摆位 | 8 种情绪摆位 | **4 类法庭身份 × 10 种姿态**（每角色 10 种 `data-pose`，共 650 个角色-姿态组合） | 新增法庭专属姿态 |
| 服装层次 | 基础衣身 | 通用衣褶 / 袖口 | **5 种 build 专属层次**（robe / coat / apron / skirt / suit 内搭、翻领、缝线、金属扣、下摆渐变、配饰） | 新增 `costume-layers` 层 |
| 法庭表情差异 | 无 | 仅三档 `mood-fx` | **10 表情 × 4 法庭身份 `court-expression` 微差分**（审判/公诉/辩护/证人专属面部张力、目光、记号）+ 三档核心独立 `mood-fx` | 新增微差分层 |
| 立绘平均体积 | 约 14.4 KB | 约 34.5 KB | 约 **35.0 KB** | **+4.0%** |
| 三档表情结构差异 | 少量泪滴/面纹 | 独立 `mood-fx` 层，Jaccard 平均 0.445 | 独立 `mood-fx` 层 + 三档专属光效渐变；Jaccard 差异平均 **0.818**（min 0.802） | 三档阈值保持 ≥0.25 |
| 背景景深层 | `data-depth="2"` | `data-depth="3"`（far/mid/near/fore） | **`data-depth="4"`**（新增 `depth-sky` 天光远景剪影，形成 sky/far/mid/near/fore 五层；含浮尘拖尾、地面光池、双层虚化前景） | +1 景深容器层 |
| 调查段背景聚焦 | 无专属层 | 仅复用通用景深 | **调查段专属 `investigation-focus`**：证物高光、放大镜、扫描网格、线索标记；覆盖 **20** 张调查背景 / **24** 个调查段场景 | 新增调查聚焦层 |
| 背景图形元素（最小） | 未统计 | 120 | **228**（avg 371.4 / max 1027） | **+90.0%** |
| 背景渐变 / 滤镜（最小） | 未统计 | 10 / 4 | **15 / 7** | **+50.0% / +75.0%** |
| 无外部素材 | 无 `<image>` / data URI | 全量通过 | 全量 871 个 SVG 通过，重复 id 0、缺失 `url(#id)` 0 | 保持 |

## 3. 分线立绘精度明细

| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 姿态变体最小/角色 | 10 表情哈希唯一 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| line-a | 21 | 210 | 960×1280 | 224 / 224.0 / 224 | 23 | 7 | 35.2 KB | 10 | 21/21 | 21/21 | 0.818（min 0.805） | 4 / 9 / 10 |
| line-b | 19 | 190 | 960×1280 | 224 / 224.0 / 224 | 23 | 7 | 34.9 KB | 10 | 19/19 | 19/19 | 0.818（min 0.802） | 4 / 9 / 10 |
| line-c | 25 | 250 | 960×1280 | 224 / 224.0 / 224 | 23 | 7 | 35.0 KB | 10 | 25/25 | 25/25 | 0.817（min 0.802） | 4 / 9 / 10 |

说明：每份立绘均含 `costume-layers` 服装层次、`pose-layer` 法庭姿态、`court-expression` 法庭表情微差分、`data-court`（judiciary / prosecution / defense / witness）与 `data-pose`（10 种/角色）；常态 / 紧张 / 崩坏三档均带 `<g class="mood-fx mood-{tier}" data-tier="{tier}">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥0.25。

## 4. 分线背景景深明细

| 线 | 背景数 | 调查段覆盖 | 调查聚焦背景 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均/最大 | 滤镜 最小/平均/最大 | 平均体积 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| line-a | 5 | 6/6 ✅ | 3 | 4 | 253 / 307.8 / 355 | 15 / 15.6 / 17 | 7 / 7.8 / 8 | 31.2 KB |
| line-b | 11 | 6/6 ✅ | 5 | 4 | 228 / 302.8 / 403 | 15 / 16.2 / 17 | 7 / 7.5 / 8 | 30.7 KB |
| line-c | 22 | 12/12 ✅ | 12 | 4 | 236 / 420.1 / 1027 | 15 / 16.8 / 18 | 7 / 7.2 / 8 | 39.5 KB |

说明：每张背景包含 `depth-layers` 容器与 `depth-sky` / `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 五层景深结构；调查段背景额外带 `depth-investigation`、`data-investigation="true"` 与 `investigation-focus` 证物聚焦层。

## 5. 调查段背景映射（逐章核验）

| 线 | 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|---|
| line-a | 第 1 章 | `investigation1` | 调查 · 钟楼现场 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| line-a | 第 2 章 | `investigation2` | 调查 · 工坊与消防记录 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 3 章 | `investigation3` | 调查 · 旧案与真凶 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 4 章 | `investigation4` | 调查 · 封存档案与回声管 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 5 章 | `investigation5` | 调查 · 旧翼灰烬与第五页 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 6 章 | `investigation6` | 调查 · 铁胎新钟与第十三响 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-b | 第 1 章 | `investigation1` | 调查 · 北堤与修车摊 | `north_dike` | `backgrounds/line-b/north_dike.svg` |
| line-b | 第 2 章 | `investigation2` | 调查 · 白鹭号与直播工作室 | `yacht` | `backgrounds/line-b/yacht.svg` |
| line-b | 第 3 章 | `investigation3` | 调查 · 旧案与望潮村 | `archive` | `backgrounds/line-b/archive.svg` |
| line-b | 第 4 章 | `investigation4` | 调查 · 证物室与医院 | `evidence_room` | `backgrounds/line-b/evidence_room.svg` |
| line-b | 第 5 章 | `investigation5` | 第五章·调查 · 退潮后的档案 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 6 章 | `investigation6` | 第六章·调查 · 模板的底层 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-c | 第 1 章 | `c1_investigation` | 第一章·调查段：会说话的死者 | `bg_c1_dressing` | `backgrounds/line-c/bg_c1_dressing.svg` |
| line-c | 第 2 章 | `c2_investigation` | 第二章·调查段：月亮失窃案 | `bg_c2_bakery` | `backgrounds/line-c/bg_c2_bakery.svg` |
| line-c | 第 3 章 | `c3_investigation` | 第三章·调查段：十二个陪审员 | `bg_c3_jury` | `backgrounds/line-c/bg_c3_jury.svg` |
| line-c | 第 4 章 | `c4_investigation` | 第四章·调查段：审判荒诞 | `bg_c4_ai_court` | `backgrounds/line-c/bg_c4_ai_court.svg` |
| line-c | 第 5 章 | `c5_investigation` | 第五章·调查段（一）：退票大厅的 13 万张票 | `bg_c5_refund_hall` | `backgrounds/line-c/bg_c5_refund_hall.svg` |
| line-c | 第 6 章 | `c5_investigation_office` | 第五章·调查段（二）：总编室的三把声音 | `bg_c5_editor_office` | `backgrounds/line-c/bg_c5_editor_office.svg` |
| line-c | 第 7 章 | `c6_investigation` | 第六章·调查段（一）：商场 B1 的山寨法庭 | `bg_c6_fake_court` | `backgrounds/line-c/bg_c6_fake_court.svg` |
| line-c | 第 8 章 | `c6_investigation_notary` | 第六章·调查段（二）：公证处的 72 小时录像 | `bg_c6_notary` | `backgrounds/line-c/bg_c6_notary.svg` |
| line-c | 第 9 章 | `c6_investigation_platform` | 第六章·调查段（三）：4.9 分是怎么刷出来的 | `bg_c6_platform` | `backgrounds/line-c/bg_c6_platform.svg` |
| line-c | 第 10 章 | `c7_investigation_tower` | 第七章·调查段（一）：零点钟声里的守钟人 | `bg_c7_clocktower` | `backgrounds/line-c/bg_c7_clocktower.svg` |
| line-c | 第 11 章 | `c7_investigation_quiet` | 第七章·调查段（二）：把城市调成静音的人 | `bg_c7_sound_lab` | `backgrounds/line-c/bg_c7_sound_lab.svg` |
| line-c | 第 12 章 | `c7_investigation_cityhall` | 第七章·调查段（三）：被删除的零点八秒 | `bg_c7_hearing_hall` | `backgrounds/line-c/bg_c7_hearing_hall.svg` |

## 6. 生成器改动

- `tools/asset-gen/characters.mjs`：表情由 8 档扩为 10 档（新增 `smug` 得意 / `think` 沉思），补齐眼型、眉形、嘴型、面部记号与手臂摆位差分。
- `tools/asset-gen/refine.mjs`：立绘升级至 224 path / 23 渐变 / 7 滤镜；新增 `costumeLayers`（5 种 build 专属内搭/翻领/缝线/金属扣/下摆/配饰）、`poseLayer`（4 类法庭身份 × 10 姿态，合计 650 个角色-姿态组合）、`courtExpression`（10 表情 × 4 法庭身份面部微差分）；新增 `smug`/`think` 等表情光效配色与 `moodFx` 分支；SVG 增加 `data-detail="r4"` / `data-round="4"` / `data-court` / `data-pose` / `data-emotions="10"`。背景升级为 `data-depth="4"`，新增 `depth-sky` 天光远景剪影、4 个渐变与 2 个滤镜、浮尘拖尾、地面光池与双层虚化前景；调查段追加 `investigation-focus` 证物聚焦层。
- `tools/asset-gen/story-characters.mjs`：适配说明更新为 960×1280 / 224+ path / 10 表情 / 法庭姿态 / 服装层次（Round 4）。
- `tools/asset-gen/story-backgrounds.mjs`：按背景是否被调查段引用传入 `{ investigation }`，并更新背景描述为四级景深 + 调查聚焦层。
- `tools/gen-story-assets.mjs`：manifest 升级 `version: 4`，criteria 更新为 10 表情 / 224 path / 23 渐变 / 7 滤镜 / `poseVariants` / `expressionVariants` / `backgroundDepth: 4` / `investigationFocus`；预览页每角色展示 5 档代表表情并同步说明。
- `tools/check-story-assets.mjs`：新增 Round 4 精度红线（10 表情齐全且哈希互异、10 姿态变体、`costume-layers` / `pose-layer` / `court-expression` 层存在、立绘 ≥224 path / ≥23 渐变 / ≥7 滤镜、背景 `data-depth` ≥4 与五层景深、调查段 `investigation-focus`、SVG 重复 id / 缺失引用检查），并输出本报告。

## 7. 复现方式

```bash
node tools/gen-story-assets.mjs      # 全量重生成 871 个 SVG + manifest + preview
node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tests/validate-stories.js
node tools/check-assets.mjs          # W-05 旧素材包精度回归
node tools/check-build.mjs           # 发布清单回归
```

## 8. 未通过项

无。
