# gavel-echo · 三线素材精度提升报告（W-06 Round 6 · ge-assets-6-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-6-w06`（基于 `origin/main` @ `1194815`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json`（version 6） |
| 总体结论 | **PASS**：三线覆盖率基线不退，立绘 12 表情 / ≥288 path / ≥31 渐变 / ≥9 滤镜与背景五级景深 / Round 6 深层调查聚焦指标全部通过 |

## 1. 覆盖率总览（基线不退）

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 75 / ≥25 ✅ | 75/75 | 31 / ≥12 ✅ | 372 | 5 | 9/9 ✅ |
| line-b | 《潮退之后》 | 59 / ≥25 ✅ | 59/59 | 28 / ≥12 ✅ | 336 | 11 | 8/8 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 167 / ≥25 ✅ | 167/167 | 34 / ≥12 ✅ | 408 | 32 | 21/21 ✅ |

合计：证物 **301** 件 · 人物 **93** 人 · 立绘 **1116** 份 · 背景 **48** 张 · 调查段 **38** 章 · SVG 总计 **1465** 个。

基线对照：Round 6 起始基线（`origin/main` @ `1194815`，已含 ch7 / ch8 / ch9 新增内容）为证物 **63 / 49 / 145**、人物 **27 / 23 / 29**、立绘 **324 / 276 / 348**、背景 **5 / 11 / 28**、调查段 **8 / 7 / 18**，全部保持不退；Round 5 基线（证物 43 / 39 / 101、人物 21 / 19 / 25、立绘 252 / 228 / 300、背景 5 / 11 / 22、调查段 6 / 6 / 12）亦保持不退。

## 2. Round 6 精度提升总览（对比 Round 5 基线）

| 指标 | Round 4 基线 | Round 5 基线 | Round 6 实测 | 较 Round 5 |
|---|---|---|---:|---:|
| 立绘画布 viewBox | 960×1280 | 960×1280 | **960×1280**（全量 1116 份） | 保持 |
| 单角色 path 数 | 156 | 224 | 最小 **288** / 平均 **288.0** / 最大 **288** | **+28.6%（最小）** |
| 渐变 / 份 | 16 | 23 | **31**（min/avg/max = 31/31.0/31） | **+34.8%** |
| 滤镜 / 份 | 5 | 7 | **9**（min/avg/max = 9/9.0/9） | **+28.6%** |
| 表情差分 / 角色 | 8 | 10 | **12**（新增 `doubt` 质疑 / `determined` 坚定；12 表情哈希全部互异） | **+20%** |
| 姿态变体 / 角色 | 8 种情绪摆位 | 4 类法庭身份 × 10 种姿态 | **4 类法庭身份 × 12 种姿态**（每角色 12 种 `data-pose`，共 1116 个角色-姿态组合；新增 `pose-detail` 动态层与 `data-gesture` 手势动势） | 新增 8 种法庭专属姿态 + 姿态动态层 |
| 服装层次 | 通用衣褶 / 袖口 | 5 种 build `costume-layers`（内搭/翻领/缝线/金属扣/下摆/配饰） | **`costume-layers` + `costume-detail` Round 6 双层**（法袍刺绣 / 风衣肩章皮革 / 围裙工具 / 裙摆蕾丝 / 西装胸袋，并新增滚边 / 扣眼 / 刺绣 / 肩线微差分） | 新增 5 build 细节层与 8 个渐变 / 2 个滤镜 |
| 法庭表情差异 | 仅三档 `mood-fx` | 10 表情 × 4 法庭身份 `court-expression` | **12 表情 × 4 法庭身份 `court-expression` 升级**（新增质疑 / 坚定分支 + 每种身份 2 项 Round 5 专属记号，`data-r6="6"`）+ 三档核心独立 `mood-fx` | 微差分覆盖扩至 12 表情并加强身份记号 |
| 立绘平均体积 | 约 34.5 KB | 约 35.0 KB | 约 **45.3 KB** | **+32.6%** |
| 三档表情结构差异 | Jaccard 平均 0.445 | Jaccard 平均 0.818（min 0.802） | 独立 `mood-fx` 层 + 三档专属光效渐变；Jaccard 差异平均 **0.809**（min 0.795） | 三档阈值保持 ≥0.25 |
| 背景景深层 | `data-depth="3"` | `data-depth="4"`（sky/far/mid/near/fore） | **`data-depth="5"`**（新增 `depth-atmo` 大气透视层，形成 atmo/sky/far/mid/near/fore 六层；新增大气颗粒、远景点光、景深光斑、前景栏杆剪影） | +1 景深容器层 |
| 调查段背景聚焦 | 仅复用通用景深 | `investigation-focus` 证物高光 / 放大镜 / 扫描网格 / 线索标记 | **Round 6 深层证物聚焦 `data-focus-depth="6"`**：多层放大镜 + 现场标尺 + 物证卡 + 线索连线 + 扫描网格 + 四角取景框 + 测距刻度 / 比对注记 / 微距十字；覆盖 **30** 张调查背景 / **38** 个调查段场景 | 调查聚焦升级至第 6 级 |
| 背景图形元素（最小） | 120 | 228 | **304**（avg 469.0 / max 1136） | **+33.3%** |
| 背景渐变 / 滤镜（最小） | 10 / 4 | 15 / 7 | **19 / 10** | **+26.7% / +42.9%** |
| 无外部素材 | 全量通过 | 全量通过 | 全量 1465 个 SVG 通过，重复 id 0、缺失 `url(#id)` 0 | 保持 |

## 3. 分线立绘精度明细

| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 姿态变体最小/角色 | 12 表情哈希唯一 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| line-a | 31 | 372 | 960×1280 | 288 / 288.0 / 288 | 31 | 9 | 45.5 KB | 12 | 31/31 | 31/31 | 0.809（min 0.802） | 4 / 9 / 10 |
| line-b | 28 | 336 | 960×1280 | 288 / 288.0 / 288 | 31 | 9 | 45.2 KB | 12 | 28/28 | 28/28 | 0.810（min 0.800） | 4 / 9 / 10 |
| line-c | 34 | 408 | 960×1280 | 288 / 288.0 / 288 | 31 | 9 | 45.3 KB | 12 | 34/34 | 34/34 | 0.808（min 0.795） | 4 / 9 / 10 |

说明：每份立绘均含 `costume-layers` + `costume-detail` 服装双层细节、`pose-layer` + `pose-detail` 法庭姿态动态（`data-gesture`）、`court-expression` 法庭表情微差分（`data-r6="6"`）、`data-court`（judiciary / prosecution / defense / witness）与 `data-pose`（12 种/角色）；常态 / 紧张 / 崩坏三档均带 `<g class="mood-fx mood-{tier}" data-tier="{tier}">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥0.25。

## 4. 分线背景景深明细

| 线 | 背景数 | 调查段覆盖 | 调查聚焦背景 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均/最大 | 滤镜 最小/平均/最大 | 平均体积 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| line-a | 5 | 9/9 ✅ | 4 | 5 | 388 / 415.4 / 464 | 19 / 19.6 / 21 | 10 / 10.8 / 11 | 41.4 KB |
| line-b | 11 | 8/8 ✅ | 5 | 5 | 304 / 393.8 / 512 | 19 / 20.2 / 21 | 10 / 10.5 / 11 | 39.4 KB |
| line-c | 32 | 21/21 ✅ | 21 | 5 | 312 / 503.3 / 1136 | 19 / 20.7 / 22 | 10 / 10.3 / 11 | 48.1 KB |

说明：每张背景包含 `depth-layers` 容器与 `depth-atmo` / `depth-sky` / `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 六层景深结构（`data-depth="5"`）；调查段背景额外带 `depth-investigation`、`data-investigation="true"`、`data-focus-depth="6"` 与 `investigation-focus` 深层证物聚焦层（`clue-magnifier` / `clue-grid` / `clue-tags` / `clue-cards` / `clue-strings` / `clue-marks` / `clue-r6`）。

## 5. 调查段背景映射（逐章核验）

| 线 | 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|---|
| line-a | 第 1 章 | `investigation1` | 调查 · 钟楼现场 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| line-a | 第 2 章 | `investigation2` | 调查 · 工坊与消防记录 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 3 章 | `investigation3` | 调查 · 旧案与真凶 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 4 章 | `investigation4` | 调查 · 封存档案与回声管 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 5 章 | `investigation5` | 调查 · 旧翼灰烬与第五页 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 6 章 | `investigation6` | 调查 · 铁胎新钟与第十三响 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 7 章 | `investigation7` | 调查 · 融冰借走的半小时 | `bellroom` | `backgrounds/line-a/bellroom.svg` |
| line-a | 第 8 章 | `investigation8` | 调查 · 伪证链与交叉质证 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 9 章 | `investigation9` | 调查 · 被改写的临终记忆 | `archive` | `backgrounds/line-a/archive.svg` |
| line-b | 第 1 章 | `investigation1` | 调查 · 北堤与修车摊 | `north_dike` | `backgrounds/line-b/north_dike.svg` |
| line-b | 第 2 章 | `investigation2` | 调查 · 白鹭号与直播工作室 | `yacht` | `backgrounds/line-b/yacht.svg` |
| line-b | 第 3 章 | `investigation3` | 调查 · 旧案与望潮村 | `archive` | `backgrounds/line-b/archive.svg` |
| line-b | 第 4 章 | `investigation4` | 调查 · 证物室与医院 | `evidence_room` | `backgrounds/line-b/evidence_room.svg` |
| line-b | 第 5 章 | `investigation5` | 第五章·调查 · 退潮后的档案 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 6 章 | `investigation6` | 第六章·调查 · 模板的底层 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 7 章 | `investigation7` | 第七章·调查 · 模板的回声 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 8 章 | `investigation8` | 第八章·调查 · 模板的审判 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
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
| line-c | 第 13 章 | `c8_investigation_review` | 第八章·调查段（一）：律师执照复审 | `bg_c8_review_hall` | `backgrounds/line-c/bg_c8_review_hall.svg` |
| line-c | 第 14 章 | `c8_investigation_archive` | 第八章·调查段（二）：旧票据库的原始台账 | `bg_c8_archive` | `backgrounds/line-c/bg_c8_archive.svg` |
| line-c | 第 15 章 | `c8_investigation_workshop` | 第八章·调查段（三）：纸、墨与十二个证人 | `bg_c8_workshop` | `backgrounds/line-c/bg_c8_workshop.svg` |
| line-c | 第 16 章 | `c9_investigation_atlas` | 第九章·调查段（一）：证据图鉴馆 | `bg_c9_atlas_archive` | `backgrounds/line-c/bg_c9_atlas_archive.svg` |
| line-c | 第 17 章 | `c9_investigation_appraisal` | 第九章·调查段（二）：终审证据鉴定室 | `bg_c9_appraisal_room` | `backgrounds/line-c/bg_c9_appraisal_room.svg` |
| line-c | 第 18 章 | `c9_investigation_finalcourt` | 第九章·调查段（三）：终审庭 | `bg_c9_final_court` | `backgrounds/line-c/bg_c9_final_court.svg` |
| line-c | 第 19 章 | `c10_investigation_theatre` | 第十章·调查段（一）：老K的化妆间 | `bg_c10_theatre_dressing` | `backgrounds/line-c/bg_c10_theatre_dressing.svg` |
| line-c | 第 20 章 | `c10_investigation_studio` | 第十章·调查段（二）：记忆存档室 | `bg_c10_memory_studio` | `backgrounds/line-c/bg_c10_memory_studio.svg` |
| line-c | 第 21 章 | `c10_investigation_board` | 第十章·调查段（三）：董事会档案室 | `bg_c10_board_archive` | `backgrounds/line-c/bg_c10_board_archive.svg` |

## 6. 生成器改动

- `tools/asset-gen/characters.mjs`：表情由 10 档扩为 12 档（新增 `doubt` 质疑 / `determined` 坚定），补齐眼型、眉形、嘴型、面部记号、手臂摆位与姿态倾斜差分。
- `tools/asset-gen/refine.mjs`：立绘升级至 288 path / 31 渐变 / 9 滤镜；新增 8 个渐变与 2 个滤镜、`costumeDetail`（5 种 build 专属刺绣 / 肩章皮革 / 工具 / 蕾丝 / 胸袋细节，与 `costumeLayers` 形成双层）、`poseDetail`（12 表情 × 4 法庭身份动态，含 `data-gesture` 手势与地面聚光）、`courtExpression` 升级（新增 `doubt` / `determined` 分支与每种身份 2 项专属记号）；SVG 标记升级为 `data-detail="r6"` / `data-round="6"` / `data-emotions="12"` / `data-r6="6"` / `data-gesture`。背景升级为 `data-depth="5"`，新增 `depth-atmo` 大气透视层、4 个渐变与 3 个滤镜、大气颗粒 / 远景点光 / 景深光斑 / 前景剪影增强；调查段追加 `data-focus-depth="6"` 深层证物聚焦（多层放大镜 / 标尺 / 物证卡 / 线索连线 / 扫描网格 / 取景框）。
- `tools/asset-gen/story-characters.mjs`：适配说明更新为 960×1280 / 288+ path / 31 渐变 / 9 滤镜 / 12 表情 / 法庭姿态动态 / 服装细节层次（Round 6）。
- `tools/asset-gen/story-backgrounds.mjs`：背景描述更新为五级景深（大气 / 天光 / 远景 / 中景 / 近景 / 前景）+ 深层证物聚焦层。
- `tools/gen-story-assets.mjs`：manifest 升级 `version: 6`，criteria 更新为 12 表情 / 288 path / 31 渐变 / 9 滤镜 / 4 类法庭身份 × 12 姿态 / 5 种服装 build / `backgroundDepth: 5` / 六层景深 / `investigationFocusDepth: 6`；预览页每角色展示全部 12 表情并同步说明。
- `tools/check-story-assets.mjs`：新增 Round 6 精度红线（12 表情齐全且哈希互异、12 姿态变体、`costume-detail` / `pose-detail` / `data-gesture` / `data-r6` 层存在、立绘 ≥288 path / ≥31 渐变 / ≥9 滤镜、背景 `data-depth` ≥5 与六层景深、调查段 `data-focus-depth="6"` 与 6 个深层聚焦子层、SVG 重复 id / 缺失引用检查），并输出本报告。

## 7. 复现方式

```bash
node tools/gen-story-assets.mjs      # 全量重生成 1465 个 SVG + manifest + preview
node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tests/validate-stories.js
node tools/check-assets.mjs          # W-05 旧素材包精度回归
node tools/check-build.mjs           # 发布清单回归
```

## 8. 未通过项

无。
