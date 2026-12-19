# gavel-echo · 三线素材精度提升报告（W-06 Round 9 · ge-assets-9-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-9-w06`（基于 `origin/main` @ `c0af90f`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json`（version 9） |
| 总体结论 | **PASS**：三线覆盖率基线不退，立绘 12 表情 / ≥352 path / ≥38 渐变 / ≥9 滤镜与背景五级景深 + Round 9 姿态微差分细化 / 三档 Jaccard 差异 ≥0.87 / 调查段第 9 级深层聚焦指标全部通过 |

## 1. 覆盖率总览（基线不退）

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 121 / ≥25 ✅ | 121/121 | 45 / ≥12 ✅ | 540 | 5 | 12/12 ✅ |
| line-b | 《潮退之后》 | 100 / ≥25 ✅ | 100/100 | 42 / ≥12 ✅ | 504 | 13 | 11/11 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 235 / ≥25 ✅ | 235/235 | 43 / ≥12 ✅ | 516 | 40 | 30/30 ✅ |

合计：证物 **456** 件 · 人物 **130** 人 · 立绘 **1560** 份 · 背景 **58** 张 · 调查段 **53** 章 · SVG 总计 **2074** 个。

基线对照：Round 9 起始基线（`origin/main` @ `c0af90f`，即 Round 8 产出）为证物 **121 / 100 / 235**、人物 **45 / 42 / 43**、立绘 **540 / 504 / 516**、背景 **5 / 13 / 40**、调查段 **12 / 11 / 30**，全部保持不退；Round 8 基线（`origin/main` @ `5441724`）为证物 105 / 81 / 216、人物 39 / 36 / 39、立绘 468 / 432 / 468、背景 5 / 11 / 40、调查段 11 / 10 / 27；Round 7 基线（`origin/main` @ `d8abca7`）为证物 75 / 59 / 167、人物 31 / 28 / 34、立绘 372 / 336 / 408、背景 5 / 11 / 32、调查段 9 / 8 / 21，Round 6 基线（证物 63 / 49 / 145、人物 27 / 23 / 29、立绘 324 / 276 / 348、背景 5 / 11 / 28、调查段 8 / 7 / 18）与 Round 5 基线（证物 43 / 39 / 101、人物 21 / 19 / 25、立绘 252 / 228 / 300、背景 5 / 11 / 22、调查段 6 / 6 / 12）亦保持不退。

## 2. Round 9 精度提升总览（对比 Round 8 基线）

| 指标 | Round 7 基线 | Round 8 基线 | Round 9 实测 | 较 Round 8 |
|---|---|---|---:|---:|
| 立绘画布 viewBox | 960×1280 | 960×1280 | **960×1280**（全量 1560 份） | 保持 |
| 单角色 path 数 | 288 | 320 | 最小 **352** / 平均 **352.0** / 最大 **352** | **+32（最小）**，达标 ≥352 |
| 渐变 / 份 | 31 | 34 | **38**（min/avg/max = 38/38.0/38） | **+4**，达标 ≥38 |
| 滤镜 / 份 | 9 | 9 | **9**（min/avg/max = 9/9.0/9） | **保持 ≥9** |
| 表情差分 / 角色 | 12 | 12 | **12**（全部哈希互异） | 保持 |
| 姿态变体 / 角色 | 4 类法庭身份 × 12 种姿态 + `pose-micro-r7` | 4 类法庭身份 × 12 种姿态 + `pose-micro-r8` | **4 类法庭身份 × 12 种姿态**（每角色 12 种 `data-pose`，共 1560 个角色-姿态组合）+ **Round 7 `pose-micro-r7` + Round 8 `pose-micro-r8` + Round 9 `pose-micro-r9` 姿态微差分细化层**（新增 18 条随机动势路径 + 4 类身份专属关节/衣料牵引轨迹 + 表情张弛弧线） | 姿态微差分再细化 |
| 服装层次 | `costume-layers` + `costume-detail` Round 6 双层 | `costume-detail costume-r8` 升级 | **`costume-detail costume-r9` 升级**（保留法袍刺绣 / 风衣肩章皮革 / 围裙工具 / 裙摆蕾丝 / 西装胸袋，新增刺绣纹样 / 滚边高光 / 扣眼缝线 / 肩章压线 / 下摆渐变描边） | 保持双层细节并细化 |
| 法庭表情差异 | 12 表情 × 4 法庭身份 `court-expression`（`data-r7="7"`） | 升级 `data-r8="8"` + `tier-signature-r8` | **12 表情 × 4 法庭身份 `court-expression` 升级**（保留质疑 / 坚定分支与身份专属记号，新增 `data-r9="9"` 轮次标记 + 12 表情专属眉峰/眼窝/唇角微差分路径）+ 独立 `tier-signature-r9` 三档结构签名加强层 | 表情微差分与三档差异化再加强 |
| 立绘平均体积 | 约 47.0 KB | 约 53.7 KB | 约 **60.7 KB** | **+15.7%** |
| 三档表情结构差异 | Jaccard 平均 0.880（min 0.857） | Jaccard 平均 0.893（min 0.871） | 独立 `mood-fx` 层 + 三档专属光效渐变 + `tier-signature-r8` + Round 9 `tier-signature-r9` 三档结构签名加强 + `tierDetailShift` 三档结构微差分；Jaccard 差异平均 **0.896**（min 0.872） | **+0.003（平均）**，阈值 ≥0.87 |
| 背景景深层 | 六层 + Round 7 `depth-r7` | 六层 + `depth-r7` / `depth-r8` | **`data-depth="5"` 六层 + `depth-r7` + `depth-r8` + Round 9 `depth-r9` 纵深层次细化**（深层边光 / 远景雾带 / 地面引导光 / 近景碎片 / 景深渐晕） | 纵深层次再细化 |
| 调查段背景聚焦 | `data-focus-depth="7"` + `clue-r7` | `data-focus-depth="8"` + `clue-r8` | **Round 9 `data-focus-depth="9"` + `clue-r9`**：保留第 6 / 7 / 8 级全部细节并新增紫外取样斑 / 证物标签 / 弹道比对尺 / 痕迹取样夹 / 微距景深条；覆盖 **38** 张调查背景 / **53** 个调查段场景 | 调查聚焦升级至第 9 级 |
| 背景图形元素（最小） | 311 | 334 | **360**（avg 578.0 / max 1250） | **+7.8%** |
| 背景渐变 / 滤镜（最小） | 19 / 10 | 21 / 10 | **25 / 10** | **+4 / 保持** |
| 无外部素材 | 全量通过 | 全量通过 | 全量 2074 个 SVG 通过，重复 id 0、缺失 `url(#id)` 0 | 保持 |

## 3. 分线立绘精度明细

| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 姿态变体最小/角色 | 12 表情哈希唯一 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| line-a | 45 | 540 | 960×1280 | 352 / 352.0 / 352 | 38 | 9 | 60.8 KB | 12 | 45/45 | 45/45 | 0.896（min 0.875） | 10 / 15 / 15 |
| line-b | 42 | 504 | 960×1280 | 352 / 352.0 / 352 | 38 | 9 | 60.6 KB | 12 | 42/42 | 42/42 | 0.897（min 0.875） | 10 / 15 / 15 |
| line-c | 43 | 516 | 960×1280 | 352 / 352.0 / 352 | 38 | 9 | 60.5 KB | 12 | 43/43 | 43/43 | 0.895（min 0.872） | 10 / 15 / 15 |

说明：每份立绘均含 `costume-layers` + `costume-detail costume-r9` 服装双层细节、`pose-layer` + `pose-detail pose-r9` 法庭姿态动态（`data-gesture`）+ `pose-micro-r7` / `pose-micro-r8` / `pose-micro-r9` 姿态微差分（`data-posemicro` / `data-posemicro-r8` / `data-posemicro-r9`）、`court-expression` 法庭表情微差分（`data-r8="8"` / `data-r9="9"`）、`tier-signature-r8` + `tier-signature-r9` 三档结构签名层、`data-court`（judiciary / prosecution / defense / witness）与 `data-pose`（12 种/角色）；常态 / 紧张 / 崩坏三档均带 `<g class="mood-fx mood-{tier}" data-tier="{tier}">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥0.87（Round 8 为 0.893 / min 0.871）。

## 4. 分线背景景深明细

| 线 | 背景数 | 调查段覆盖 | 调查聚焦背景 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均/最大 | 滤镜 最小/平均/最大 | 平均体积 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| line-a | 5 | 12/12 ✅ | 4 | 5 | 477 / 517.8 / 578 | 25 / 25.6 / 27 | 10 / 10.8 / 11 | 52.8 KB |
| line-b | 13 | 11/11 ✅ | 6 | 5 | 360 / 479.2 / 626 | 25 / 26.2 / 27 | 10 / 10.5 / 11 | 49.2 KB |
| line-c | 40 | 30/30 ✅ | 28 | 5 | 368 / 617.7 / 1250 | 25 / 26.7 / 28 | 10 / 10.3 / 11 | 60.8 KB |

说明：每张背景包含 `depth-layers` 容器与 `depth-atmo` / `depth-sky` / `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 六层景深结构（`data-depth="5"`）及 `depth-r7` / `depth-r8` / `depth-r9` 纵深层次增强层（`data-round="9"` / `data-r8="8"` / `data-r9="9"`）；调查段背景额外带 `depth-investigation`、`data-investigation="true"`、`data-focus-depth="9"` 与 `investigation-focus` 深层证物聚焦层（`clue-magnifier` / `clue-grid` / `clue-tags` / `clue-cards` / `clue-strings` / `clue-marks` / `clue-r7` / `clue-r8` / `clue-r9`）。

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
| line-a | 第 10 章 | `investigation10` | 调查 · 第十钟的回声 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| line-a | 第 11 章 | `investigation11` | 调查 · 倒走的潮汐钟 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| line-a | 第 12 章 | `investigation12` | 调查 · 零点十二响与失声的守夜钟 | `bellroom` | `backgrounds/line-a/bellroom.svg` |
| line-b | 第 1 章 | `investigation1` | 调查 · 北堤与修车摊 | `north_dike` | `backgrounds/line-b/north_dike.svg` |
| line-b | 第 2 章 | `investigation2` | 调查 · 白鹭号与直播工作室 | `yacht` | `backgrounds/line-b/yacht.svg` |
| line-b | 第 3 章 | `investigation3` | 调查 · 旧案与望潮村 | `archive` | `backgrounds/line-b/archive.svg` |
| line-b | 第 4 章 | `investigation4` | 调查 · 证物室与医院 | `evidence_room` | `backgrounds/line-b/evidence_room.svg` |
| line-b | 第 5 章 | `investigation5` | 第五章·调查 · 退潮后的档案 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 6 章 | `investigation6` | 第六章·调查 · 模板的底层 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 7 章 | `investigation7` | 第七章·调查 · 模板的回声 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 8 章 | `investigation8` | 第八章·调查 · 模板的审判 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 9 章 | `investigation9` | 第九章·调查 · 证据复权 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 10 章 | `investigation10` | 第十章·调查 · 模板的下一版 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-b | 第 11 章 | `investigation11` | 第十一章·调查 · 模板的源代码 | `bg_c11_coldstore` | `backgrounds/line-b/bg_c11_coldstore.svg` |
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
| line-c | 第 22 章 | `c11_investigation_control` | 第十一章·调查段（一）：零点八秒导播间 | `bg_c11_control_room` | `backgrounds/line-c/bg_c11_control_room.svg` |
| line-c | 第 23 章 | `c11_investigation_review` | 第十一章·调查段（二）：高光零点八秒 | `bg_c11_review_room` | `backgrounds/line-c/bg_c11_review_room.svg` |
| line-c | 第 24 章 | `c11_investigation_master` | 第十一章·调查段（三）：总控与母带库 | `bg_c11_master_vault` | `backgrounds/line-c/bg_c11_master_vault.svg` |
| line-c | 第 25 章 | `c12_investigation_pod` | 第十二章·调查段（一）：速审体验舱 | `bg_c12_slice_exchange` | `backgrounds/line-c/bg_c12_slice_exchange.svg` |
| line-c | 第 26 章 | `c12_investigation_slicing` | 第十二章·调查段（二）：十三张认罪切片 | `bg_c12_review_lab` | `backgrounds/line-c/bg_c12_review_lab.svg` |
| line-c | 第 27 章 | `c12_investigation_bank` | 第十二章·调查段（三）：未剪辑的母片 | `bg_c12_memory_bank` | `backgrounds/line-c/bg_c12_memory_bank.svg` |
| line-c | 第 28 章 | `c13_investigation_jury` | 第十三章·调查段（一）：盲审陪审团室 | `bg_c3_jury` | `backgrounds/line-c/bg_c3_jury.svg` |
| line-c | 第 29 章 | `c13_investigation_audio` | 第十三章·调查段（二）：声纹机房 | `bg_c4_server` | `backgrounds/line-c/bg_c4_server.svg` |
| line-c | 第 30 章 | `c13_investigation_booth` | 第十三章·调查段（三）：未剪辑的复核报告 | `bg_c12_memory_bank` | `backgrounds/line-c/bg_c12_memory_bank.svg` |

## 6. 生成器改动

- `tools/asset-gen/characters.mjs`：保留 12 表情（含 `doubt` 质疑 / `determined` 坚定），Round 9 说明同步更新为 352+ path / 38 渐变 / 姿态微差分细化与表情微差分。
- `tools/asset-gen/refine.mjs`：path 下限提升至 **352**、渐变提升至 **38**（新增角色 4 个 Round 9 渐变 `r9Expr` / `r9Pose` / `r9Cloth` / `r9Focus` 与背景 4 个渐变 `r9Rim` / `r9Evidence` / `r9Scan` / `r9Vignette`），保留 9 滤镜与 12 表情；新增 `poseMicroR9` 姿态微差分细化层（18 条随机动势路径 + 4 类身份专属关节/衣料牵引轨迹 + 表情张弛弧线）；新增 `tierSignatureR9` 三档结构签名加强层（核心档 9 条签名路径 + 专属符号，非核心档 2 条表情微光）；新增 `courtExpression` Round 9 表情微差分（12 表情专属眉峰/眼窝/唇角路径）；服装细节层 / 姿态层标记升级为 `costume-r9` / `pose-r9`，SVG 标记升级为 `data-detail="r9"` / `data-round="9"` / `data-r9="9"` 并保留 `data-r7="7"` / `data-r8="8"`；背景新增 `depth-r9` 纵深层次（深层边光 / 远景雾带 / 地面引导光 / 近景碎片 / 景深渐晕），调查段聚焦升级为 `data-focus-depth="9"` 与 `clue-r9`（紫外取样斑 / 证物标签 / 弹道比对尺 / 痕迹取样夹 / 微距景深条）。
- `tools/asset-gen/story-characters.mjs`：适配说明更新为 960×1280 / 352+ path / 38 渐变 / 9 滤镜 / 12 表情 / 法庭姿态微差分细化 / 三档表情结构签名加强（Round 9）。
- `tools/asset-gen/story-backgrounds.mjs`：背景描述更新为五级景深 + Round 7/8/9 纵深层次增强，调查段追加第 9 级深层证物聚焦。
- `tools/gen-story-assets.mjs`：manifest 升级 `version: 9`，criteria 更新 `portraitMinPaths: 352` / `portraitMinGradients: 38` / `tierDifferentiationMin: 0.87` / `tierSignatureDetail: "tier-signature-r8 + tier-signature-r9"` / `poseMicroDetail` / `backgroundDepthDetail: "depth-r7 + depth-r8 + depth-r9"` / `investigationFocusDepth: 9` / `investigationClueDetail: "clue-r7 + clue-r8 + clue-r9"`；预览页标题与说明同步 Round 9。
- `tools/check-story-assets.mjs`：Round 9 精度红线升级为 `data-detail="r9"` / `data-round="9"` / `costume-r9` / `pose-r9` / `pose-micro-r9` / `data-posemicro-r9` / `tier-signature-r9` / `data-r9="9"`（保留 Round 8 层检查）；三档 Jaccard 差异阈值提高至 ≥0.87；背景检查新增 `depth-r9` 层、`data-round="9"` / `data-r9="9"`、调查段 `data-focus-depth="9"` 与 `clue-r9`；检查 ≥352 path / ≥38 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态 / SVG 重复 id 与缺失引用，并输出本报告。

## 7. 复现方式

```bash
node tools/gen-story-assets.mjs      # 全量重生成 2074 个 SVG + manifest + preview
node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tests/validate-stories.js
node tools/check-assets.mjs          # W-05 旧素材包精度回归
node tools/check-build.mjs           # 发布清单回归
```

## 8. 未通过项

无。
