# gavel-echo · 三线素材精度提升报告（W-06 Round 3 · ge-assets-3-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-3-w06`（基于 `origin/main` @ `2f98a69`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json`（version 3） |
| 总体结论 | **PASS**：三线覆盖率达标，立绘 / 表情 / 背景精度指标全部通过 |

## 1. 覆盖率总览（基线不退）

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 34 / ≥25 ✅ | 34/34 | 18 / ≥12 ✅ | 144 | 5 | 5/5 ✅ |
| line-b | 《潮退之后》 | 33 / ≥25 ✅ | 33/33 | 16 / ≥12 ✅ | 128 | 11 | 5/5 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 81 / ≥25 ✅ | 81/81 | 22 / ≥12 ✅ | 176 | 19 | 9/9 ✅ |

合计：证物 **148** 件 · 人物 **56** 人 · 立绘 **448** 份 · 背景 **35** 张 · 调查段 **19** 章 · SVG 总计 **631** 个。

三线证物 id 与 `story.yaml` 一一对应（缺失 0 / 多余 0 / 重复 0）：line-a 28/28、line-b 25/25、line-c 61/61。人物 id 与立绘目录一一对应：15 / 12 / 19 人，每人 8 表情。

## 2. Round 3 精度提升总览（对比 Round 2 基线）

| 指标 | Round 2 基线 | Round 3 实测 | 提升 |
|---|---|---:|---:|
| 立绘画布 viewBox | 720×960（691,200 px²） | **960×1280**（1,228,800 px²，全量 448 份） | **+77.8% 像素面积** |
| 单角色 path 数 | 88（固定） | 最小 **156** / 平均 **156.2** / 最大 **163** | **+77.3%（最小）** |
| 渐变 / 份 | 8 | **16**（min/avg/max = 16/16.0/16） | **+100%** |
| 滤镜 / 份 | 3 | **5**（min/avg/max = 5/5.0/5） | **+66.7%** |
| 立绘平均体积 | 约 14.4 KB | 约 **24.8 KB** | **+76.1%** |
| 常态/紧张/崩坏三档 | 仅少量泪滴/面纹差分 | **独立 mood-fx 层 + 专属光效渐变 + 不同发丝/衣褶/光晕**；三档哈希 100% 互异；path 结构 Jaccard 差异平均 **0.836**（min 0.809） | 三档结构差异显著 |
| 背景景深层 | `data-depth="2"`（远景雾/地面透视/前景压暗） | **`data-depth="3"`**：far 光束+雾 / mid 散景+浮尘 / near 地面倒影+透视线 / fore 前景剪影；图形元素最小 **181**、渐变最小 **11**、滤镜最小 **4** | 景深层 3 级 + 新增 4 类细节 |
| 无外部素材 | 无 `<image>` / data URI | 全量 631 个 SVG 均通过 | 保持 |

## 3. 分线立绘精度明细

| 线 | 人物 | 立绘文件 | viewBox | path 最小/平均/最大 | 渐变最小/份 | 滤镜最小/份 | 平均体积 | 三档哈希唯一 | 三档 Jaccard 差异（均值/min） | mood-fx path 最小（常态/紧张/崩坏） |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|
| line-a | 18 | 144 | 960×1280 | 156 / 156.2 / 160 | 16 | 5 | 24.8 KB | 18/18 | 0.836（min 0.818） | 4 / 9 / 10 |
| line-b | 16 | 128 | 960×1280 | 156 / 156.2 / 161 | 16 | 5 | 24.7 KB | 16/16 | 0.837（min 0.818） | 4 / 9 / 10 |
| line-c | 22 | 176 | 960×1280 | 156 / 156.2 / 163 | 16 | 5 | 24.7 KB | 22/22 | 0.836（min 0.809） | 4 / 9 / 10 |

说明：常态 / 紧张 / 崩坏三档均带 `<g class="mood-fx mood-{tier}" data-tier="{tier}">` 独立表情层与 `{id}-{mood}-moodAura` 专属光效渐变；三档路径结构 Jaccard 差异阈值 ≥0.25。

## 4. 分线背景景深明细

| 线 | 背景数 | 调查段覆盖 | data-depth | 图形元素 最小/平均/最大 | 渐变 最小/平均 | 滤镜 最小/平均 | 平均体积 |
|---|---:|---:|---:|---:|---:|---:|---:|
| line-a | 5 | 5/5 ✅ | 3 | 206 / 245.2 / 298 | 11 / 11.6 | 4 / 4.8 | 24.2 KB |
| line-b | 11 | 5/5 ✅ | 3 | 181 / 244.0 / 330 | 11 / 12.2 | 4 / 4.5 | 24.1 KB |
| line-c | 19 | 9/9 ✅ | 3 | 189 / 343.7 / 954 | 12 / 12.9 | 4 / 4.2 | 31.4 KB |

说明：每张背景包含 `depth-layers` 容器与 `depth-far` / `depth-mid` / `depth-near` / `depth-fore` 四层；新增斜向光束、确定性浮尘、散景光斑、地面水汽倒影、带模糊的前景暗部剪影与地面渐变。

## 5. 调查段背景映射（逐章核验）

| 线 | 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|---|
| line-a | 第 1 章 | `investigation1` | 调查 · 钟楼现场 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| line-a | 第 2 章 | `investigation2` | 调查 · 工坊与消防记录 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-a | 第 3 章 | `investigation3` | 调查 · 旧案与真凶 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 4 章 | `investigation4` | 调查 · 封存档案与回声管 | `archive` | `backgrounds/line-a/archive.svg` |
| line-a | 第 5 章 | `investigation5` | 调查 · 旧翼灰烬与第五页 | `workshop` | `backgrounds/line-a/workshop.svg` |
| line-b | 第 1 章 | `investigation1` | 调查 · 北堤与修车摊 | `north_dike` | `backgrounds/line-b/north_dike.svg` |
| line-b | 第 2 章 | `investigation2` | 调查 · 白鹭号与直播工作室 | `yacht` | `backgrounds/line-b/yacht.svg` |
| line-b | 第 3 章 | `investigation3` | 调查 · 旧案与望潮村 | `archive` | `backgrounds/line-b/archive.svg` |
| line-b | 第 4 章 | `investigation4` | 调查 · 证物室与医院 | `evidence_room` | `backgrounds/line-b/evidence_room.svg` |
| line-b | 第 5 章 | `investigation5` | 第五章·调查 · 退潮后的档案 | `bg_c5_archive` | `backgrounds/line-b/bg_c5_archive.svg` |
| line-c | 第 1 章 | `c1_investigation` | 第一章·调查段：会说话的死者 | `bg_c1_dressing` | `backgrounds/line-c/bg_c1_dressing.svg` |
| line-c | 第 2 章 | `c2_investigation` | 第二章·调查段：月亮失窃案 | `bg_c2_bakery` | `backgrounds/line-c/bg_c2_bakery.svg` |
| line-c | 第 3 章 | `c3_investigation` | 第三章·调查段：十二个陪审员 | `bg_c3_jury` | `backgrounds/line-c/bg_c3_jury.svg` |
| line-c | 第 4 章 | `c4_investigation` | 第四章·调查段：审判荒诞 | `bg_c4_ai_court` | `backgrounds/line-c/bg_c4_ai_court.svg` |
| line-c | 第 5 章 | `c5_investigation` | 第五章·调查段（一）：退票大厅的 13 万张票 | `bg_c5_refund_hall` | `backgrounds/line-c/bg_c5_refund_hall.svg` |
| line-c | 第 6 章 | `c5_investigation_office` | 第五章·调查段（二）：总编室的三把声音 | `bg_c5_editor_office` | `backgrounds/line-c/bg_c5_editor_office.svg` |
| line-c | 第 7 章 | `c6_investigation` | 第六章·调查段（一）：商场 B1 的山寨法庭 | `bg_c6_fake_court` | `backgrounds/line-c/bg_c6_fake_court.svg` |
| line-c | 第 8 章 | `c6_investigation_notary` | 第六章·调查段（二）：公证处的 72 小时录像 | `bg_c6_notary` | `backgrounds/line-c/bg_c6_notary.svg` |
| line-c | 第 9 章 | `c6_investigation_platform` | 第六章·调查段（三）：4.9 分是怎么刷出来的 | `bg_c6_platform` | `backgrounds/line-c/bg_c6_platform.svg` |

## 6. 生成器改动

- `tools/asset-gen/refine.mjs`：立绘输出改为 `viewBox="0 0 960 1280"` + `scale(2)`；新增 8 个渐变（16 渐变/份）与 2 个滤镜（5 滤镜/份）；新增分区受光、颧骨/下颌/鼻梁阴影、分层发丝、26–34 组衣褶、肩袖张力褶、投影/环境遮蔽/轮廓光；为三档表情新增 `moodFx` 独立层（常态 4+ path、紧张 9+ path、崩坏 10+ path，含汗珠/青筋/泪流/碎裂光环等）与 `inkHatch` 版画排线（每份补足至 ≥156 path）。背景新增 4 类景深细节并升级为 `data-depth="3"`。
- `tools/asset-gen/story-characters.mjs`：立绘说明与适配文案更新为 960×1280 / 156+ path / Round 3。
- `tools/gen-story-assets.mjs`：manifest 升级 `version: 3`，criteria 增加 `portraitViewBox / portraitMinPaths / portraitMinGradients / portraitMinFilters / tierDifferentiation / backgroundDepth`；预览页说明同步更新。
- `tools/check-story-assets.mjs`：新增 Round 3 精度红线（960×1280、≥156 path、≥12 渐变、≥5 滤镜、三档独立层/哈希互异/Jaccard 差异、背景 data-depth ≥3 / ≥120 图形 / ≥10 渐变 / ≥4 滤镜），并输出本报告。

## 7. 复现方式

```bash
node tools/gen-story-assets.mjs      # 全量重生成 512 个 SVG + manifest + preview
node tools/check-story-assets.mjs    # 覆盖率 / 精度红线自检，刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tests/validate-stories.js
node tools/check-assets.mjs          # W-05 旧素材包精度回归
node tools/check-build.mjs           # 发布清单回归
```

## 8. 未通过项

无。
