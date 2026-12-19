# gavel-echo · 三线素材精度提升报告（W-06 Round 12 · ge-assets-12-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-12-w06`（基于 `origin/main` @ `7d034d2`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json`（version 12） |
| 总体结论 | **PASS**：三线覆盖率基线不退，立绘 12 表情 / ≥432 path / ≥50 渐变 / ≥9 滤镜与背景五级景深 + Round 12 立绘表情与姿态微差分精修 / 三档 Jaccard 差异 ≥0.92 / 调查段第 12 级深层聚焦指标全部通过 |

## 1. 覆盖率总览（基线不退）

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 169 / ≥25 ✅ | 169/169 | 63 / ≥12 ✅ | 756 | 5 | 15/15 ✅ |
| line-b | 《潮退之后》 | 154 / ≥25 ✅ | 154/154 | 60 / ≥12 ✅ | 720 | 19 | 14/14 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 295 / ≥25 ✅ | 295/295 | 55 / ≥12 ✅ | 660 | 40 | 39/39 ✅ |

合计：证物 **618** 件 · 人物 **178** 人 · 立绘 **2136** 份 · 背景 **64** 张 · 调查段 **68** 章 · SVG 总计 **2818** 个。

基线对照：Round 12 起始基线（`origin/main` @ `7d034d2`，即 Round 11 产出并含新增章节）为证物 **153 / 136 / 275**、人物 **57 / 54 / 51**、立绘 **684 / 648 / 612**、背景 **5 / 17 / 40**、调查段 **14 / 13 / 36**，全部保持不退；Round 11 基线（`origin/main` @ `409fa60`）为证物 137 / 118 / 255、人物 51 / 48 / 47、立绘 612 / 576 / 564、背景 5 / 15 / 40、调查段 13 / 12 / 33，Round 10 基线（`origin/main` @ `9a32c74`）为证物 121 / 100 / 235、人物 45 / 42 / 43、立绘 540 / 504 / 516、背景 5 / 13 / 40、调查段 12 / 11 / 30，Round 9 基线（`origin/main` @ `c0af90f`）为证物 105 / 81 / 216、人物 39 / 36 / 39、立绘 468 / 432 / 468、背景 5 / 11 / 40、调查段 11 / 10 / 27，Round 8 基线（`origin/main` @ `5441724`）为证物 105 / 81 / 216、人物 39 / 36 / 39、立绘 468 / 432 / 468、背景 5 / 11 / 40、调查段 11 / 10 / 27，均保持不退。

## 2. Round 12 精度提升总览（对比 Round 11 基线）

| 指标 | Round 10 基线 | Round 11 基线 | Round 12 实测 | 较 Round 11 |
|---|---|---|---:|---:|
| 立绘画布 viewBox | 960×1280 | 960×1280 | **960×1280**（全量 2136 份） | 保持 |
| 单角色 path 数 | 384 | 416 | 最小 **573** / 平均 **594.1** / 最大 **653** | **+157（最小）**，达标 ≥432 |
| 渐变 / 份 | 42 | 46 | **50**（min/avg/max = 50/50.0/50） | **+4**，达标 ≥50 |
| 滤镜 / 份 | 9 | 9 | **9**（min/avg/max = 9/9.0/9） | **保持 ≥9** |
| 表情差分 / 角色 | 12 | 12 | **12**（全部哈希互异） | 保持 |
| 姿态变体 / 角色 | 4 类法庭身份 × 12 种姿态 + `pose-micro-r10` | 4 类法庭身份 × 12 种姿态 + `pose-micro-r11` | **4 类法庭身份 × 12 种姿态**（每角色 12 种 `data-pose`，共 2136 个角色-姿态组合）+ **`pose-micro-r7` / `pose-micro-r8` / `pose-micro-r9` / `pose-micro-r10` / `pose-micro-r11` / Round 12 `pose-micro-r12` 立绘姿态微差分精修层**（新增 24 条随机动势路径 + 4 类身份肩颈/袖摆/指序/重心细线 + 表情张弛弧线） | 立绘姿态微差分精修 |
| 服装层次 | `costume-detail costume-r10` | `costume-detail costume-r11` | **`costume-detail costume-r12` 升级**（保留法袍刺绣 / 风衣肩章皮革 / 围裙工具 / 裙摆蕾丝 / 西装胸袋与 R11 微光，新增肩线盘扣 / 领袖双滚边 / 胸针光点 / 侧缝渐变 / 下摆绣纹） | 服装细纹精修 |
| 法庭表情差异 | 升级 `data-r10="10"` + `tier-signature-r10` | 升级 `data-r11="11"` + `tier-signature-r11` | **12 表情 × 4 法庭身份 `court-expression` 升级**（保留质疑 / 坚定分支与身份专属记号，新增 `data-r12="12"` 轮次标记 + 12 表情专属眼尾细纹/眉骨光/鼻尖高光/颊侧阴影/唇线/身份微记号路径）+ `tier-signature-r12` 签名精修层 + `review-detail-r12` 三档分化细节层 | 表情微差分与细节精修 |
| 立绘平均体积 | 约 57.8 KB | 约 59.0 KB | 约 **106.4 KB** | **+84.6%** |
| 三档表情结构差异 | Jaccard 平均 0.903（min 0.882） | Jaccard 平均 0.923（min 0.904） | 独立 `mood-fx` 层 + 三档专属光效渐变 + `tier-signature-r8/r9/r10/r11/r12` 签名层 + `tierDetailShift` 三档结构微差分 + `review-detail-r10/r11/r12` 三档分化细节层；Jaccard 差异平均 **0.937**（min 0.923） | **+0.014（平均）**，阈值 ≥0.92 |
| 背景景深层 | 六层 + `depth-r10` | 六层 + `depth-r11` | **`data-depth="5"` 六层 + `depth-r7` / `depth-r8` / `depth-r9` / `depth-r10` / `depth-r11` + Round 12 `depth-r12` 纵深层次精修**（地面反射带 / 远景微雾 / 前景暗角 / 物证微距散景 / 现场重建坐标网格） | 纵深层次精修 |
| 调查段背景聚焦 | `data-focus-depth="10"` + `clue-r10` | `data-focus-depth="11"` + `clue-r11` | **Round 12 `data-focus-depth="12"` + `clue-r12`**：保留第 6–11 级全部细节并新增 DNA 双螺旋标尺 / 微量物证采样盘 / 现场重建坐标网格 / 指纹比对刻度 / 时间轴物证链 / 弹道角度扇形；覆盖 **41** 张调查背景 / **68** 个调查段场景 | 调查聚焦升级至第 12 级 |
| 背景图形元素（最小） | 382 | 408 | **450**（avg 713.6 / max 1426） | **+10.3%** |
| 背景渐变 / 滤镜（最小） | 29 / 10 | 33 / 10 | **37 / 10** | **+4 / 保持** |
| 无外部素材 | 全量通过 | 全量通过 | 全量 2818 个 SVG 通过，重复 id 0、缺失 `url(#id)` 0 | 保持 |

## 3. 分线立绘精度明细

| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 姿态变体最小/角色 | 12 表情哈希唯一 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| line-a | 63 | 756 | 960×1280 | 575 / 594.2 / 649 | 50 | 9 | 106.5 KB | 12 | 63/63 | 63/63 | 0.937（min 0.924） | 10 / 15 / 15 |
| line-b | 60 | 720 | 960×1280 | 574 / 593.8 / 651 | 50 | 9 | 106.4 KB | 12 | 60/60 | 60/60 | 0.938（min 0.924） | 10 / 15 / 15 |
| line-c | 55 | 660 | 960×1280 | 573 / 594.2 / 653 | 50 | 9 | 106.1 KB | 12 | 55/55 | 55/55 | 0.937（min 0.923） | 10 / 15 / 15 |

说明：每份立绘均含 `costume-layers` + `costume-detail costume-r12` 服装双层细节、`pose-layer` + `pose-detail pose-r12` 法庭姿态动态（`data-gesture`）+ `pose-micro-r7` / `pose-micro-r8` / `pose-micro-r9` / `pose-micro-r10` / `pose-micro-r11` / `pose-micro-r12` 立绘姿态微差分（`data-posemicro` / `data-posemicro-r8` / `data-posemicro-r9` / `data-posemicro-r10` / `data-posemicro-r11` / `data-posemicro-r12`）、`court-expression` 法庭表情微差分（`data-r8="8"` / `data-r9="9"` / `data-r10="10"` / `data-r11="11"` / `data-r12="12"`）、`tier-signature-r8` + `tier-signature-r9` + `tier-signature-r10` + `tier-signature-r11` + `tier-signature-r12` 三档结构签名层与 `review-detail-r10` + `review-detail-r11` + `review-detail-r12` 庭审细节精修层、`data-court`（judiciary / prosecution / defense / witness）与 `data-pose`（12 种/角色）；常态 / 紧张 / 崩坏三档均带 `<g class="mood-fx mood-{tier}" data-tier="{tier}">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥0.92（Round 11 为 0.923 / min 0.904）。

## 4. 分线背景景深明细

| 线 | 背景数 | 调查段覆盖 | 调查聚焦背景 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均/最大 | 滤镜 最小/平均/最大 | 平均体积 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| line-a | 5 | 15/15 ✅ | 4 | 5 | 567 / 676.6 / 754 | 37 / 37.6 / 39 | 10 / 10.8 / 11 | 71.4 KB |
| line-b | 19 | 14/14 ✅ | 9 | 5 | 450 / 609.1 / 802 | 37 / 38.4 / 39 | 10 / 10.3 / 11 | 65.0 KB |
| line-c | 40 | 39/39 ✅ | 28 | 5 | 458 / 767.9 / 1426 | 37 / 38.7 / 40 | 10 / 10.3 / 11 | 78.9 KB |

说明：每张背景包含 `depth-layers` 容器与 `depth-atmo` / `depth-sky` / `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 六层景深结构（`data-depth="5"`）及 `depth-r7` / `depth-r8` / `depth-r9` / `depth-r10` / `depth-r11` / `depth-r12` 纵深层次增强层（`data-round="12"` / `data-r8="8"` / `data-r9="9"` / `data-r10="10"` / `data-r11="11"` / `data-r12="12"`）；调查段背景额外带 `depth-investigation`、`data-investigation="true"`、`data-focus-depth="12"` 与 `investigation-focus` 深层证物聚焦层（`clue-magnifier` / `clue-grid` / `clue-tags` / `clue-cards` / `clue-strings` / `clue-marks` / `clue-r7` / `clue-r8` / `clue-r9` / `clue-r10` / `clue-r11` / `clue-r12`）。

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
| line-a | 第 13 章 | `investigation13` | 调查 · 闰日第十三响与两处伤口 | `bellroom` | `backgrounds/line-a/bellroom.svg` |
| line-a | 第 14 章 | `investigation14` | 调查 · 百年第一声与 40°C 修复室 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 15 章 | `investigation15` | 调查 · 雨夜旧工坊与空心摆锤 | `workshop` | `backgrounds/line-a/workshop.svg` |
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
| line-b | 第 12 章 | `investigation12` | 第十二章·调查 · 模板的继承人 | `bg_c12_platform` | `backgrounds/line-b/bg_c12_platform.svg` |
| line-b | 第 13 章 | `investigation13` | 第十三章·调查 · 模板的遗嘱 | `bg_c13_home` | `backgrounds/line-b/bg_c13_home.svg` |
| line-b | 第 14 章 | `investigation14` | 第十四章·调查 · 模板的仲裁 | `bg_c14_plant` | `backgrounds/line-b/bg_c14_plant.svg` |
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
| line-c | 第 31 章 | `c14_investigation_booth` | 第十四章·调查段（一）：3 号握手舱 | `bg_c12_review_lab` | `backgrounds/line-c/bg_c12_review_lab.svg` |
| line-c | 第 32 章 | `c14_investigation_tech` | 第十四章·调查段（二）：中控室与握手云 | `bg_c4_server` | `backgrounds/line-c/bg_c4_server.svg` |
| line-c | 第 33 章 | `c14_investigation_archive` | 第十四章·调查段（三）：第 0 号案卷与最后 1.5 秒 | `bg_c12_memory_bank` | `backgrounds/line-c/bg_c12_memory_bank.svg` |
| line-c | 第 34 章 | `c15_investigation_booth` | 第十五章·调查段（一）：3 号见证舱 | `bg_c12_review_lab` | `backgrounds/line-c/bg_c12_review_lab.svg` |
| line-c | 第 35 章 | `c15_investigation_cloud` | 第十五章·调查段（二）：中控室与见证云 | `bg_c4_server` | `backgrounds/line-c/bg_c4_server.svg` |
| line-c | 第 36 章 | `c15_investigation_archive` | 第十五章·调查段（三）：第 0 号遗嘱与最后 1.8 秒 | `bg_c12_memory_bank` | `backgrounds/line-c/bg_c12_memory_bank.svg` |
| line-c | 第 37 章 | `c16_investigation_booth` | 第十六章·调查段（一）：1 号道歉舱 | `bg_c12_review_lab` | `backgrounds/line-c/bg_c12_review_lab.svg` |
| line-c | 第 38 章 | `c16_investigation_cloud` | 第十六章·调查段（二）：中控室与悔过云 | `bg_c4_server` | `backgrounds/line-c/bg_c4_server.svg` |
| line-c | 第 39 章 | `c16_investigation_archive` | 第十六章·调查段（三）：第 0 号道歉与最后 1.6 秒 | `bg_c12_memory_bank` | `backgrounds/line-c/bg_c12_memory_bank.svg` |

## 6. 生成器改动

- `tools/asset-gen/characters.mjs`：保留 12 表情（含 `doubt` 质疑 / `determined` 坚定），Round 12 说明同步更新为 432+ path / 50 渐变 / 立绘表情与姿态微差分精修。
- `tools/asset-gen/refine.mjs`：path 下限提升至 **432**、渐变提升至 **50**（新增角色 4 个 Round 12 渐变 `r12Expr` / `r12Pose` / `r12Cloth` / `r12Focus` 与背景 4 个渐变 `r12Floor` / `r12Clue` / `r12Trace` / `r12Fore`），保留 9 滤镜与 12 表情；新增 `poseMicroR12` 立绘姿态微差分精修层（24 条随机动势路径 + 4 类身份肩颈/袖摆/指序/重心细线 + 表情张弛弧线）；新增 `courtExpression` Round 12 表情微差分（12 表情专属眼尾细纹/眉骨光/鼻尖高光/颊侧阴影/唇线路径）；新增 `tierSignatureR12` 签名精修层与 `reviewDetailR12` 三档分化细节层（3 档各 100 条互异微路径）；服装细节层 / 姿态层标记升级为 `costume-r12` / `pose-r12`，SVG 标记升级为 `data-detail="r12"` / `data-round="12"` / `data-r12="12"` 并保留 `data-r7="7"` / `data-r8="8"` / `data-r9="9"` / `data-r10="10"` / `data-r11="11"`；背景新增 `depth-r12` 纵深层次精修与现场重建坐标网格，调查段聚焦升级为 `data-focus-depth="12"` 与 `clue-r12`（DNA 双螺旋标尺 / 微量物证采样盘 / 现场重建坐标网格 / 指纹比对刻度 / 时间轴物证链 / 弹道角度扇形）。
- `tools/asset-gen/story-characters.mjs`：适配说明更新为 960×1280 / 432+ path / 50 渐变 / 9 滤镜 / 12 表情 / 立绘表情与姿态微差分精修 / 三档表情结构签名精修（Round 12）。
- `tools/asset-gen/story-backgrounds.mjs`：背景描述更新为五级景深 + Round 7/8/9/10/11/12 纵深层次增强，调查段追加第 12 级深层证物聚焦。
- `tools/gen-story-assets.mjs`：manifest 升级 `version: 12`，criteria 更新 `portraitMinPaths: 432` / `portraitMinGradients: 50` / `tierDifferentiationMin: 0.92` / `tierSignatureDetail: "tier-signature-r8 + tier-signature-r9 + tier-signature-r10 + tier-signature-r11 + tier-signature-r12"` / `poseMicroDetail` / `backgroundDepthDetail: "depth-r7 + depth-r8 + depth-r9 + depth-r10 + depth-r11 + depth-r12"` / `investigationFocusDepth: 12` / `investigationClueDetail: "clue-r7 + clue-r8 + clue-r9 + clue-r10 + clue-r11 + clue-r12"`；预览页标题与说明同步 Round 12。
- `tools/check-story-assets.mjs`：Round 12 精度红线升级为 `data-detail="r12"` / `data-round="12"` / `costume-r12` / `pose-r12` / `pose-micro-r12` / `data-posemicro-r12` / `tier-signature-r12` / `review-detail-r12` / `data-r12="12"`（保留 Round 8 / 9 / 10 / 11 层检查）；三档 Jaccard 差异阈值提高至 ≥0.92；背景检查新增 `depth-r12` 层、`data-round="12"` / `data-r12="12"`、调查段 `data-focus-depth="12"` 与 `clue-r12`；检查 ≥432 path / ≥50 渐变 / ≥9 滤镜 / 12 表情 / 12 姿态 / SVG 重复 id 与缺失引用，并输出本报告。

## 7. 复现方式

```bash
node tools/gen-story-assets.mjs      # 全量重生成 2818 个 SVG + manifest + preview
node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tests/validate-stories.js
node tools/check-assets.mjs          # W-05 旧素材包精度回归
node tools/check-build.mjs           # 发布清单回归
```

## 8. 未通过项

无。
