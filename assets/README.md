# gavel-echo · W-05 素材包

> 分支 `w05-assets`　｜　生成入口 `node tools/gen-assets.mjs`　｜　精度检查 `node tools/check-assets.mjs`　｜　预览 `assets/preview.html`
>
> 全部 SVG 由仓库内代码绘制，无外部位图、无外部字体、无版权素材。素材可直接被 W-01 引擎与 W-06 集成页引用。
>
> **v2 精修**：立绘 720×960、单角色 ≥80 path、多层渐变 + 滤镜、发丝/衣褶/面部结构、三档表情；背景增加远景雾/地面透视/前景压暗。规范见 `style-guide.md`，新旧对比见 `preview.html#compare`。
>

## 1. 交付清单

| 类别 | 数量 | 文件 |
|---|---:|---|
| 角色 | 8 人 | `assets/portraits/<id>/<id>-<emotion>.svg` |
| 立绘文件 | 8 × 8 = 64 | 720×960，透明底 |
| 场景 | 6 张 | `assets/backgrounds/*.svg`，1280×720 |
| 证物 | 20 件 | `assets/evidence/*.svg`，480×360 |
| 预览页 | 1 | `assets/preview.html`（单文件，`file://` 可开） |
| 清单 | 1 | `assets/manifest.json` |

总计 **90 个 SVG**。表情枚举：`normal / tense / breakdown / smile / angry / shock / sweat / sad`；其中 `normal / tense / breakdown` 为三档核心演出差分（常态 / 紧张 / 崩坏）。

三线覆盖概览：

| 线 | 角色位 | 场景（含共用） | 证物 |
|---|---:|---:|---:|
| A 本格 | 1（严铎） | 3（庄严法庭 / 钟楼 / 档案馆） | 6 |
| B 社会派 | 5（林澈 / 叶蓁 / 纪云开 / 郑砚秋 / 何秀莲） | 3（庄严法庭 / 北堤 / 档案馆） | 7 |
| C 荒诞 | 2（白鹭 / 陈默） | 2（直播法庭 / 剧院后台） | 7 |

## 2. 角色阵容（8 个角色位）

> 三条线各有自己的完整卡司；本包的 8 人按「主角律师 / 助手 / 检察官×3 / 法官 / 证人×2」的角色位取样，三名检察官分别来自 A/B/C 线。其余角色可用同一绘制 rig 追加（见 §7）。

| id | 角色 | 角色位 | 线 | 造型要点 |
|---|---|---|---|---|
| `lin-che` | 林澈 | 主角律师 | B | 深藏青西装、酒红领带、金色天平徽章、短黑发 |
| `ye-zhen` | 叶蓁 | 助手 | B | 青蓝西装裙、米色围巾、棕色 bob、随身笔记本 |
| `yan-duo` | 严铎 | 检察官 | A | 紫灰西装、尖发、细框眼镜、红色检察官徽章 |
| `ji-yunkai` | 纪云开 | 检察官 | B | 棕色西装、金褐领带、短发、疲惫眼袋 |
| `bai-lu` | 白鹭 | 检察官 | C | 紫色西装裙、长紫黑发、细框眼镜、珍珠耳饰 |
| `zheng-yanqiu` | 郑砚秋 | 法官 | B | 酒红法袍、白色领巾、灰发圆髻、金框眼镜、法槌 |
| `chen-mo` | 陈默 | 证人·侦探 | C | 藏青风衣、报童帽、胡茬、肩头鸽子 |
| `he-xiulian` | 何秀莲 | 证人 | B | 棕灰罩衫、米色围裙、头巾、围裙口袋里的水样瓶 |

每人的 8 张表情共享同一套身体与配色，仅替换眉眼、嘴、汗滴、怒筋、泪滴、手部姿势与少量特效；`normal / tense / breakdown` 为演出主用三档，其余为通用差分。

### 表情文件命名

```
assets/portraits/lin-che/lin-che-normal.svg
assets/portraits/lin-che/lin-che-smile.svg
assets/portraits/lin-che/lin-che-angry.svg
assets/portraits/lin-che/lin-che-shock.svg
assets/portraits/lin-che/lin-che-sweat.svg
assets/portraits/lin-che/lin-che-sad.svg
```

## 3. 场景（6 张）

| 文件 | 场景 | 线 | 大纲映射 / 复用 |
|---|---|---|---|
| `backgrounds/court-classic.svg` | 刑事法庭（庄严） | A/B | B `S09 市中院刑一庭`；A 旧法院审判庭；B 羁押听证可加暗角/缩小构图复用 |
| `backgrounds/court-live.svg` | 直播法庭（综艺） | C | C `bg_c3_court`、`bg_c4_ai_court`、第四章 AI 法庭 |
| `backgrounds/harbor-night.svg` | 北堤潮位站（雨夜） | B | B `S01 北堤（雨夜）`；`S15 北堤（退潮）` 可叠晨光/降饱和复用 |
| `backgrounds/clocktower.svg` | 钟楼机械层 | A | A 线回声钟楼、钟表工坊、旧翼火灾回忆；钟面已画 **20:40** |
| `backgrounds/archive.svg` | 档案馆旧卷宗库 | A/B | B `S10 市档案馆`；A 旧档案室；`S08 潮声工作室`资料墙可局部复用 |
| `backgrounds/theater-backstage.svg` | 剧院后台化妆间 | C | C `bg_c1_dressing`、`bg_c1_prop`；双面镜/鸽笼/道具桌均入画 |

三线覆盖：A 线钟楼 + 旧档案；B 线法庭 + 北堤 + 档案馆；C 线直播法庭 + 剧院后台。其余场景（看守所、苏木家、游艇、面包房、天幕控制室等）可按同一风格追加，或先用上述场景 + 局部道具/色调复用。

## 4. 证物（20 件，对照三线大纲）

### 4.1 A 线《钟塔回声》

| 文件 | 证物 | 大纲引用 | 用途 |
|---|---|---|---|
| `a-scene-photo.svg` | 现场照片 P-03/P-07 | `A-P03`、`A-P07`、R01/R05/R11 | 单侧血迹、短 2 厘米时针、钟面时间 |
| `a-paper-knife.svg` | 裁纸刀（伪装凶器） | R01/R11/R20 | 三角创口与刀锋不符、刀尖铜绿 |
| `a-clock-hand.svg` | 钟面旧时针（真凶器） | R11/R12/R19 | 黄铜三角截面与伤口吻合 |
| `a-punch-tape.svg` | 打点纸带 | R07/R12 | 孔距与新齿轮不匹配、整卷替换 |
| `a-echo-cylinder.svg` | 回声管蜡筒 | R10/R16/R20 | 20:40 消防警报与杀人命令 |
| `a-fire-log.svg` | 火灾值班记录 | R13/R16/R17 | 缺最后一页、纵火分工 |

### 4.2 B 线《潮退之后》

| 文件 | 证物 | 大纲引用 | 用途 |
|---|---|---|---|
| `b-flashlight.svg` | 修车手电 | `E01`、R01 | 指纹为下午修车所留；灯罩内链条油 |
| `b-autopsy.svg` | 尸检报告（含附页） | `E02`、R05/R19 | 肺水硅藻、船底漆、柴油，证明移尸 |
| `b-watch.svg` | 停摆手表（3:17） | `E11`、R08 | 火灾时间 / 母女连接 |
| `b-water-sample.svg` | 水样瓶 + 2011 化验单 | `E15`、R12/R14 | 地下水污染与化工仓库关联 |
| `b-necklace-cam.svg` | 项链摄像头 | `E19`、R16/R17 | 落水后 11 分钟影像/声音 |
| `b-letters.svg` | 四封信 | `E20`、R20 | 死后证据链、四份材料分配 |
| `b-sd-card.svg` | 游艇航行 SD 卡 | `E09`、R06/R19 | 案发夜停泊北堤外海 |

### 4.3 C 线《法槌回声》

| 文件 | 证物 | 大纲引用 | 用途 |
|---|---|---|---|
| `c-bar-receipt.svg` | 剧院酒吧小票 | `c1_bar_receipt`、R01/R19 | 21:02、COINCIDENCE-04 |
| `c-prop-hammer.svg` | 道具锤 | `c1_prop_hammer`、R02/R19 | 樱桃糖浆、死后化妆 |
| `c-pigeon-feather.svg` | 通风口鸽羽 | `c1_vent_feather`、R03/R05 | 密室通风口、空鸽笼 |
| `c-mascot-suit.svg` | 小K人偶服 | `c1_mascot_suit`、R04 | 拉链、汗渍、运动鞋、哮喘吸入器 |
| `c-dog-whistle.svg` | 狗哨 | `c1_dog_whistle`、R05/R20 | 20:45 异常高频、信鸽起飞指令 |
| `c-mooncake.svg` | “月岩”月饼 | `c2_mooncake`、R07 | 莲蓉咸蛋黄、保质期 |
| `c-peanut.svg` | 花生（过敏友好售货机） | `c3_peanut`、R12/R15 | 标签被换、成分含花生 |

### 4.4 剩余大纲证物的家族复用

20 件为「核心可玩证物」；其余证物按视觉家族复用，W-06 可再用生成器补图。复用表：

| 家族 | 可用资产 | 覆盖的大纲条目（示例） |
|---|---|---|
| 文书 / 卷宗 / 报告 | `a-fire-log`、`b-autopsy` | B `E12` 旧卷宗、`E14` 消防报告、`E16` 批示残页、`E17` 规划图、`E21` 潮汐表、`E23` 病历；C `c3_expose_draft`、`c3_lock_log`、`c3_jury_algorithm`、`c3_jury_contract`、`c4_kpi_sheet`、`c4_council_memo`、`c4_gavel_log`、`c4_truth_rate`、`c4_prepublished_verdict`、`c4_dramatic_act`、`c4_gazette`；A 纸条 / 值班表 / 平面图 |
| 票据 / 小票 / 记录 | `c-bar-receipt`、`a-punch-tape` | B `E24` 学费记录；C `c3_clerk_receipt`、`c3_vending_log`、`c4_receipts`、`c4_final_receipt`；C 罐头笑声音轨 |
| 照片 / 影像 | `a-scene-photo`、`b-sd-card` | B `E10` 直播素材；C `c3_jury_photo`、未剪辑回声录像 |
| 电子设备 / 录音 | `b-sd-card`、`b-necklace-cam`、`a-punch-tape` | B `E03` 手机（建议后续补 1 张手机变体）；C 直播时钟可复用 `b-watch` |
| 金属 / 钥匙 / 小物件 | `c-dog-whistle`、`a-clock-hand`、`b-watch` | C `c3_souvenir_key`（建议后续补钥匙变体） |
| 衣物 / 纤维 | `c-mascot-suit`、`c-pigeon-feather` | B `E07` 雨衣、`E22` 螺旋桨纤维/船底漆 |
| 食品 / 生物 | `c-mooncake`、`c-peanut`、`c-pigeon-feather` | C 饼干碎、夜光星星贴纸（可用 `c-mooncake` 卡面 + 贴纸叠层） |
| 人物档案 / 身份证 | `b-letters`、`a-fire-log` | B 人物档案；C `c3_fake_ids`、十二张传票墨粉污迹 |

> 复用只改变卡面文案/角标，不改变图形；若需要独立图形，按 §7 在 `evidence.mjs` 增加一个 `kind` 并重跑生成器即可。

## 5. 预览页

打开 `assets/preview.html`（无需服务器）：

- 顶部统计：8 角色 / 48 立绘 / 6 表情 / 6 场景 / 20 证物 / 74 SVG。
- 分类 tab：全部 / 角色 / 场景 / 证物。
- 线筛选：三线 / A 本格 / B 社会派 / C 荒诞。
- 搜索：角色名、角色位、证物名、证物引用 ID、场景标签。
- 角色卡内按钮直接切换 6 种表情；点击卡片打开全表情大图。
- 场景/证物点击打开灯箱，支持键盘 Esc / ← / →。
- 单文件、内联数据，`file://` 直接可用；无构建链、无网络请求。

## 6. 引擎接入

### 6.1 清单

`assets/manifest.json` 结构：

```json
{
  "counts": { "characters": 8, "portraitFiles": 48, "backgrounds": 6, "evidence": 20, "svgFiles": 74 },
  "characters": [
    {
      "id": "lin-che",
      "name": "林澈",
      "role": "主角律师",
      "line": "B",
      "emotions": [
        { "id": "normal", "label": "常态", "file": "portraits/lin-che/lin-che-normal.svg" }
      ]
    }
  ],
  "backgrounds": [{ "id": "court-classic", "line": "A/B", "file": "backgrounds/court-classic.svg" }],
  "evidence": [{ "id": "b-flashlight", "line": "B", "refs": ["B-E01", "B-R01"], "file": "evidence/b-flashlight.svg" }]
}
```

路径均相对 `assets/`。引擎里可用：

```html
<img class="portrait" src="assets/portraits/lin-che/lin-che-normal.svg" alt="林澈 常态">
<img class="bg" src="assets/backgrounds/court-classic.svg" alt="刑事法庭">
<img class="evidence" src="assets/evidence/b-flashlight.svg" alt="修车手电">
```

建议 CSS：

```css
.portrait { width: 100%; height: 100%; object-fit: contain; }
.bg { width: 100%; height: 100%; object-fit: cover; }
.evidence { aspect-ratio: 4 / 3; object-fit: cover; }
```

### 6.2 表情回退

```js
function portrait(charId, mood) {
  const m = ["normal","smile","angry","shock","sweat","sad"].includes(mood) ? mood : "normal";
  return `assets/portraits/${charId}/${charId}-${m}.svg`;
}
```

### 6.3 预加载

首屏只预加载当前场景背景 + 当前角色 `normal`；立绘表情在对话切换时按需加载。SVG 体积小（单张 6–8 KB），移动端无需额外压缩。

### 6.4 色调变体

`S15 北堤（退潮）`、夜晚/回忆等不需要重新出图：在容器上叠一层 CSS 渐变/混合模式即可，例如：

```css
.scene--dawn .bg { filter: saturate(.85) brightness(1.12) hue-rotate(-8deg); }
.scene--memory .bg { filter: sepia(.35) contrast(.92) brightness(.9); }
```

## 7. 扩展方式

所有素材由 `tools/asset-gen/` 下的纯 JS 模块生成，无依赖：

- `characters.mjs`：`CHARACTERS` 数组 + `renderCharacter()` + `EMOTIONS`
- `backgrounds.mjs`：`BACKGROUNDS` 数组 + 6 个场景函数
- `evidence.mjs`：`EVIDENCE` 数组 + `RENDER` 映射
- `preview.mjs`：单文件预览页模板
- `gen-assets.mjs`：入口，写出全部 SVG、`manifest.json`、`preview.html`

追加角色：在 `CHARACTERS` 增加一条（`id/name/role/line/skin/hair/hairStyle/outfit/accent/accessory/build`），重跑 `node tools/gen-assets.mjs` 即可得到 8 张表情（含 tension/breakdown 三档）。

三条线其余角色的建议配方（未生成，供 W-06 扩展）：

| 角色 | 线 | build | hair | outfit | accent | accessory |
|---|---|---|---|---|---|---|
| 苏叶 | A | suit | spiky | `#2f4f4a` | `#d8b45c` | badge |
| 麦秆 | C | skirt | spiky | `#2f6f4e` | `#f2c14e` | ribbon |
| 白石衡 | A | robe | bun | `#2e3a4a` | `#c9b98e` | glasses |
| 严丝 | C | robe | bun | `#8c2f39` | `#d9b44a` | glasses |
| 白晓 | B | skirt | long | `#8a3b5c` | `#f0d0df` | earring |
| 包打听 | C | coat | short | `#8b5a2b` | `#f0d9b5` | cap |

## 8. 验收对齐（docs/ACCEPTANCE.md）

| 条目 | 本包对应 |
|---|---|
| D3 素材 SVG 代码生成，无外部版权资源 | 74 个 SVG 全部由 `tools/gen-assets.mjs` 生成；无位图/外部字体/外链 |
| D4 纯静态 Web，无构建链 | `assets/preview.html` 单文件；素材为静态 SVG，可 `file://` 或任意静态服务器 |
| A/B/C 三线内容 | 角色覆盖三线角色位；场景覆盖 A 钟楼、B 法庭/北堤/档案馆、C 直播法庭/剧院；证物覆盖三线核心反转 |
| B12 法庭记录 UI | 证物卡 4:3、人物立绘 3:4，可直接作为记录页缩略图；证物卡带线别与引用 ID 角标 |
| B14 演出系统 | 每角色 6 种表情差分；含震惊/冒汗/愤怒等演出态 |
| 移动端 | 预览页响应式；SVG 单张 6–8 KB，适合中端手机按需加载 |

## 9. 已知边界

- 本包按派工要求交付 **8 个角色位**，不是三条线全卡司；A 线苏叶/白石衡、C 线麦秆/严丝等可按 §7 配方扩展。
- 20 件证物为三线核心可玩证物；其余按 §4.4 家族复用，必要时补独立图形。
- 场景为「场景族」：同一张图可通过裁切、色调、前景道具覆盖多个地点；需要严格一一对应时再追加。
- 预览页的搜索/筛选/灯箱为纯前端实现，不依赖服务器；如嵌入引擎，请保留相对路径 `assets/...`。

---

生成与验收：

```bash
node tools/gen-assets.mjs
# characters : 8 (48 files)
# backgrounds: 6
# evidence   : 20
# svg total  : 74
```

预览：`assets/preview.html`　｜　清单：`assets/manifest.json`
