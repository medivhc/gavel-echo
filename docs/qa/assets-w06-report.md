# gavel-echo · 素材补齐自检报告（W-06 · ge-assets-2-w06）

| 项 | 值 |
|---|---|
| 分支 | `ge-assets-2-w06`（基于 `origin/main` @ `99c8fac`） |
| 日期 | 2026-12-19 |
| 生成入口 | `node tools/gen-story-assets.mjs` |
| 自检入口 | `node tools/check-story-assets.mjs` |
| 预览页 | `assets/preview-story.html` |
| 清单 | `assets/story-manifest.json` |
| 总体结论 | **PASS**：三线证物、人物立绘、调查段背景全覆盖，精度红线全部通过 |

## 1. 覆盖率总览

| 线 | 标题 | 证物（要求） | 证物文件 | 人物（要求） | 立绘文件 | 背景总数 | 调查段背景覆盖 |
|---|---|---|---:|---|---:|---:|---|
| line-a | 《钟塔回声》 | 28 / ≥25 ✅ | 28/28 | 15 / ≥12 ✅ | 120（最小 path 88） | 5 | 4/4 ✅ |
| line-b | 《潮退之后》 | 25 / ≥25 ✅ | 25/25 | 12 / ≥12 ✅ | 96（最小 path 88） | 9 | 4/4 ✅ |
| line-c | 《法槌回声：荒诞喜剧线》 | 61 / ≥25 ✅ | 61/61 | 19 / ≥12 ✅ | 152（最小 path 88） | 16 | 6/6 ✅ |

合计：证物 **114** 件 · 人物 **46** 人 · 立绘 **368** 份 · 背景 **30** 张 · 调查段 **14** 章。

> 达标说明：line-a / line-b 原剧本各有 24 件证物，本轮各补 1 件并在对应调查段接入（line-a `p25_audit_ledger`，line-b `e25_outfall_photo`）；line-a 原 9 名角色，本轮补 3 名人物档案（`zhou_heming` 周鹤鸣、`shen_yan` 沈砚、`fang_qiming` 方启明），达到 12 人/线。三条线剧本均通过 `tools/validate-story.mjs`。

## 2. 精度红线检查

| 项 | 阈值 | 实测 | 结果 |
|---|---|---:|---|
| 立绘画布 | viewBox ≥ 600×900 | 全量 720×960（最小 720×960） | ✅ |
| 单角色路径数 | path ≥ 80 | 最小 88 | ✅ |
| 立绘渐变 / 滤镜 | ≥4 渐变、≥1 filter | 全量通过 | ✅ |
| 立绘表情差分 | normal / tense / breakdown 三档齐全 | 每角色 8 表情 | ✅ |
| 证物卡 | 480×360，id 一一对应 | 114 件 | ✅ |
| 背景画布 / 景深层 | 1280×720，data-depth + filter | 30 张 | ✅ |
| 无外部版权素材 | 无 `<image>` / data URI | 全量 SVG 代码绘制 | ✅ |
| 旧 W-05 素材包 | `node tools/check-assets.mjs` 保持通过 | 未改动旧资产，仅扩展生成器导出 | ✅ |

## 3. 分线素材清单与映射

### line-a · 《钟塔回声》（A 线 · 本格推理）

| 检查项 | 要求 | 实际 | 结果 |
|---|---|---:|---|
| 证物 SVG | ≥25 件，id 与 story.yaml 一一对应 | 28 / 28（缺失/多余 0） | ✅ |
| 人物档案立绘 | ≥12 人/线，三档核心表情 | 15 人 × 8 表情 = 120 份 SVG；单角色最小 path 88 | ✅ |
| 背景总数 | 剧本声明全部生成 | 5 / 5 | ✅ |
| 每章调查段背景 | 无缺失章节 | 4 / 4 章 | ✅ |

**证物 id 清单（与 `stories/line-a/story.yaml` 一一对应）**：

`p01_knife`、`p02_photo`、`p03_plan`、`p04_notice`、`p05_guard_log`、`p06_note`、`p07_typewriter`、`p08_transfer`、`p09_keyring`、`p10_paper_tape`、`p11_gear_order`、`p12_autopsy`、`p13_dinner`、`p14_phone`、`p15_echo_tube`、`p16_fire_drill`、`p17_hour_hand`、`p18_repair_slip`、`p19_fire_record`、`p20_register`、`p21_old_photo`、`p22_missing_page`、`p23_secretary_draft`、`p24_watch`、`p25_audit_ledger`、`p25_archive_seal`、`p26_voiceprint_report`、`p27_fire_drill_order`

**人物清单**：`suye` 苏叶、`shenqing` 沈青、`yanduo` 严铎、`baichuan` 白川彻、`guchengye` 顾承业、`judge` 白石衡、`guard` 门卫老赵、`medical` 法医韩青、`secretary` 白川的秘书、`zhou_heming` 周鹤鸣、`shen_yan` 沈砚、`fang_qiming` 方启明、`archivist` 档案员林墨、`watchmaker` 钟表店韩师傅、`fireman` 消防员罗大山

**调查段背景映射**：

| 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|
| 第 1 章 | `investigation1` | 调查 · 钟楼现场 | `tower_night` | `backgrounds/line-a/tower_night.svg` |
| 第 2 章 | `investigation2` | 调查 · 工坊与消防记录 | `workshop` | `backgrounds/line-a/workshop.svg` |
| 第 3 章 | `investigation3` | 调查 · 旧案与真凶 | `archive` | `backgrounds/line-a/archive.svg` |
| 第 4 章 | `investigation4` | 调查 · 封存档案与回声管 | `archive` | `backgrounds/line-a/archive.svg` |

**全部背景清单**：

| 背景 id | 名称 | 用途 | 生成文件 |
|---|---|---|---|
| `courtroom` | 海雾镇旧法院 · 第三法庭 | —（庭审/序章/尾声） | `backgrounds/line-a/courtroom.svg` |
| `tower_night` | 钟楼 · 深夜 | 第 1 章调查段 | `backgrounds/line-a/tower_night.svg` |
| `workshop` | 钟表工坊 | 第 2 章调查段 | `backgrounds/line-a/workshop.svg` |
| `archive` | 旧法院档案室 | 第 3 章调查段、第 4 章调查段 | `backgrounds/line-a/archive.svg` |
| `bellroom` | 钟室 · 回声管 | —（庭审/序章/尾声） | `backgrounds/line-a/bellroom.svg` |

**目录**：`assets/evidence/line-a/`（28）· `assets/portraits/line-a/`（15 人）· `assets/backgrounds/line-a/`（5）

---

### line-b · 《潮退之后》（B 线 · 社会派）

| 检查项 | 要求 | 实际 | 结果 |
|---|---|---:|---|
| 证物 SVG | ≥25 件，id 与 story.yaml 一一对应 | 25 / 25（缺失/多余 0） | ✅ |
| 人物档案立绘 | ≥12 人/线，三档核心表情 | 12 人 × 8 表情 = 96 份 SVG；单角色最小 path 88 | ✅ |
| 背景总数 | 剧本声明全部生成 | 9 / 9 | ✅ |
| 每章调查段背景 | 无缺失章节 | 4 / 4 章 | ✅ |

**证物 id 清单（与 `stories/line-b/story.yaml` 一一对应）**：

`e01_flashlight`、`e02_autopsy`、`e03_shen_phone`、`e04_transfer_200k`、`e05_repair_stall_cctv`、`e06_weather_log`、`e07_sumu_raincoat`、`e08_yacht_model`、`e09_yacht_sd_card`、`e10_raw_footage`、`e11_stopped_watch`、`e12_old_case_file`、`e13_old_usb`、`e14_fire_report_2011`、`e15_water_sample`、`e16_suppressed_order`、`e17_zhou_signature`、`e18_su_wangshan_letter`、`e19_necklace_camera`、`e20_four_letters`、`e21_tide_table`、`e22_propeller_fiber`、`e23_medical_record`、`e24_han_daughter_tuition`、`e25_outfall_photo`

**人物清单**：`linche` 林澈、`sumu` 苏木、`shenzhiwei` 沈知微、`lu` 陆鸿年、`han` 韩峙、`zheng` 郑砚秋、`ji` 纪云开、`ye` 叶蓁、`bai` 白晓、`he` 何秀莲、`du` 杜衡、`laoya` 老鸦

**调查段背景映射**：

| 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|
| 第 1 章 | `investigation1` | 调查 · 北堤与修车摊 | `north_dike` | `backgrounds/line-b/north_dike.svg` |
| 第 2 章 | `investigation2` | 调查 · 白鹭号与直播工作室 | `yacht` | `backgrounds/line-b/yacht.svg` |
| 第 3 章 | `investigation3` | 调查 · 旧案与望潮村 | `archive` | `backgrounds/line-b/archive.svg` |
| 第 4 章 | `investigation4` | 调查 · 证物室与医院 | `evidence_room` | `backgrounds/line-b/evidence_room.svg` |

**全部背景清单**：

| 背景 id | 名称 | 用途 | 生成文件 |
|---|---|---|---|
| `north_dike` | 北堤 · 退潮 | 第 1 章调查段 | `backgrounds/line-b/north_dike.svg` |
| `detention` | 看守所 · 会见室 | —（庭审/序章/尾声） | `backgrounds/line-b/detention.svg` |
| `court` | 鹭港中院 · 刑一庭 | —（庭审/序章/尾声） | `backgrounds/line-b/court.svg` |
| `yacht` | 白鹭号游艇 | 第 2 章调查段 | `backgrounds/line-b/yacht.svg` |
| `studio` | 潮声工作室 | —（庭审/序章/尾声） | `backgrounds/line-b/studio.svg` |
| `archive` | 旧案档案室 | 第 3 章调查段 | `backgrounds/line-b/archive.svg` |
| `village` | 望潮村旧址 | —（庭审/序章/尾声） | `backgrounds/line-b/village.svg` |
| `evidence_room` | 证物室 | 第 4 章调查段 | `backgrounds/line-b/evidence_room.svg` |
| `hospital` | 市医院 · 病历室 | —（庭审/序章/尾声） | `backgrounds/line-b/hospital.svg` |

**目录**：`assets/evidence/line-b/`（25）· `assets/portraits/line-b/`（12 人）· `assets/backgrounds/line-b/`（9）

---

### line-c · 《法槌回声：荒诞喜剧线》（C 线 · 荒诞喜剧）

| 检查项 | 要求 | 实际 | 结果 |
|---|---|---:|---|
| 证物 SVG | ≥25 件，id 与 story.yaml 一一对应 | 61 / 61（缺失/多余 0） | ✅ |
| 人物档案立绘 | ≥12 人/线，三档核心表情 | 19 人 × 8 表情 = 152 份 SVG；单角色最小 path 88 | ✅ |
| 背景总数 | 剧本声明全部生成 | 16 / 16 | ✅ |
| 每章调查段背景 | 无缺失章节 | 6 / 6 章 | ✅ |

**证物 id 清单（与 `stories/line-c/story.yaml` 一一对应）**：

`receipt_book`、`echo_delay_log`、`c1_bar_receipt`、`c1_cue_sheet`、`c1_prop_hammer`、`c1_autopsy`、`c1_epipen`、`c1_vent_feather`、`c1_mirror_smudge`、`c1_mascot_suit`、`c1_pigeon_rental`、`c1_dog_whistle`、`c1_raw_echo`、`c2_oven_log`、`c2_mooncake`、`c2_balloon_contract`、`c2_return_stamp`、`c2_sticker_sheet`、`c2_cookie_gravel`、`c2_jingle_contract`、`c2_insurance_policy`、`c3_jury_photo`、`c3_fake_ids`、`c3_peanut`、`c3_vending_log`、`c3_souvenir_key`、`c3_lock_log`、`c3_jury_algorithm`、`c3_expose_draft`、`c3_clerk_receipt`、`c3_summon_smudge`、`c3_jury_contract`、`c4_dramatic_act`、`c4_gazette`、`c4_broadcast_clock`、`c4_laugh_track`、`c4_prepublished_verdict`、`c4_kpi_sheet`、`c4_council_memo`、`c4_receipts`、`c4_gavel_log`、`c4_truth_rate`、`c4_final_receipt`、`c5_refund_claim`、`c5_claim_list`、`c5_box_office_log`、`c5_ticket_serial`、`c5_refund_machine`、`c5_laugh_ids`、`c5_vault_photo`、`c5_autopsy`、`c5_machine_log`、`c5_voice_log`、`c5_editor_contract`、`c5_machine_stamp`、`c5_bet_contract`、`c5_theme_park_deed`、`c5_old_contract`、`c5_refund_receipt`、`c5_memory_ticket`、`c5_live_stream_log`

**人物清单**：`maigan` 麦秆、`ahui` 阿回、`bailu` 白鹭、`yansi` 严丝、`chenmo` 陈默、`xiaoke` 小柯、`ageng` 阿梗、`baodating` 包打听、`aman` 阿满、`suanpan` 算盘、`wanglaoban` 王老板、`laoqian` 老千、`xiaolu` 小录、`tiemian` 铁面、`laotong` 老同、`echo_ai` 回声AI、`editor` 总编、`laopiao` 老票、`xiaopiao` 小票

**调查段背景映射**：

| 章节 | 场景 id | 场景标题 | 背景 id | 生成文件 |
|---|---|---|---|---|
| 第 1 章 | `c1_investigation` | 第一章·调查段：会说话的死者 | `bg_c1_dressing` | `backgrounds/line-c/bg_c1_dressing.svg` |
| 第 2 章 | `c2_investigation` | 第二章·调查段：月亮失窃案 | `bg_c2_bakery` | `backgrounds/line-c/bg_c2_bakery.svg` |
| 第 3 章 | `c3_investigation` | 第三章·调查段：十二个陪审员 | `bg_c3_jury` | `backgrounds/line-c/bg_c3_jury.svg` |
| 第 4 章 | `c4_investigation` | 第四章·调查段：审判荒诞 | `bg_c4_ai_court` | `backgrounds/line-c/bg_c4_ai_court.svg` |
| 第 5 章 | `c5_investigation` | 第五章·调查段（一）：退票大厅的 13 万张票 | `bg_c5_refund_hall` | `backgrounds/line-c/bg_c5_refund_hall.svg` |
| 第 6 章 | `c5_investigation_office` | 第五章·调查段（二）：总编室的三把声音 | `bg_c5_editor_office` | `backgrounds/line-c/bg_c5_editor_office.svg` |

**全部背景清单**：

| 背景 id | 名称 | 用途 | 生成文件 |
|---|---|---|---|
| `bg_c1_dressing` | 回声大剧院·化妆间 | 第 1 章调查段 | `backgrounds/line-c/bg_c1_dressing.svg` |
| `bg_c1_stage` | 回声大剧院·舞台 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c1_stage.svg` |
| `bg_c1_prop` | 回声大剧院·道具间 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c1_prop.svg` |
| `bg_c2_bakery` | 满记面包房 | 第 2 章调查段 | `backgrounds/line-c/bg_c2_bakery.svg` |
| `bg_c2_roof` | 面包房·假屋顶布景 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c2_roof.svg` |
| `bg_c2_dome` | 天幕控制室 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c2_dome.svg` |
| `bg_c3_court` | 回声法院·第三法庭 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c3_court.svg` |
| `bg_c3_jury` | 陪审团室 | 第 3 章调查段 | `backgrounds/line-c/bg_c3_jury.svg` |
| `bg_c4_ai_court` | 回声法院·AI法庭 | 第 4 章调查段 | `backgrounds/line-c/bg_c4_ai_court.svg` |
| `bg_c4_gallery` | 回声法院·旁听席 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c4_gallery.svg` |
| `bg_c1_morgue` | 回声法院·法医室 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c1_morgue.svg` |
| `bg_c3_evidence` | 回声法院·证物室 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c3_evidence.svg` |
| `bg_c4_server` | 回声法院·AI 机房 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c4_server.svg` |
| `bg_c5_refund_hall` | 回声法院·退票大厅 | 第 5 章调查段 | `backgrounds/line-c/bg_c5_refund_hall.svg` |
| `bg_c5_editor_office` | 回声娱乐·总编室 | 第 6 章调查段 | `backgrounds/line-c/bg_c5_editor_office.svg` |
| `bg_c5_vault` | 回声法院·退票存根库 | —（庭审/序章/尾声） | `backgrounds/line-c/bg_c5_vault.svg` |

**目录**：`assets/evidence/line-c/`（61）· `assets/portraits/line-c/`（19 人）· `assets/backgrounds/line-c/`（16）

## 4. 复现方式

```bash
node tools/gen-story-assets.mjs      # 重新生成三线证物 / 立绘 / 背景 / manifest / preview
node tools/check-story-assets.mjs    # 重新执行覆盖率与精度自检，并刷新本报告
node tools/validate-story.mjs stories/line-a/story.yaml stories/line-b/story.yaml stories/line-c/story.yaml
node tools/check-assets.mjs          # W-05 旧素材包精度检查（回归）
```

## 5. 生成脚本

- `tools/gen-story-assets.mjs`：生成入口（清理旧 `line-*` 目录后重写）。
- `tools/asset-gen/story-source.mjs`：读取 `story.yaml`，解析证物 / 人物 / 背景 / 调查段清单。
- `tools/asset-gen/story-characters.mjs`：把剧本 art 描述适配到 W-05 高精度立绘 rig（720×960、≥80 path、8 表情）。
- `tools/asset-gen/story-evidence.mjs`：按证物 id / kind / 名称生成 480×360 证物卡，复用 W-05 证物插画。
- `tools/asset-gen/story-backgrounds.mjs`：复用 W-05 场景 + 16 类程序化分镜，输出 1280×720 景深背景。
- `tools/check-story-assets.mjs`：覆盖率 / 一一对应 / 精度红线检查，写本报告。

## 6. 未通过项

无。
