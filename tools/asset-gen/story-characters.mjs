/* gavel-echo · 剧情线人物立绘适配器
 * 将 story.yaml 的轻量 art 描述补全为 W-05 高精度立绘 rig 参数：
 * 960×1280 矢量、≥416 path、46 渐变/9 滤镜、12 种表情差分、4 类法庭姿态与 Round 11 立绘表情与姿态微差分精修层。
 */
import { EMOTIONS, renderCharacter } from "./characters.mjs";
import { resolveColor } from "./story-source.mjs";
import { shade } from "./palette.mjs";

const ROLE_BY_ID = {
  suye: "主角律师", shenqing: "助手 · 被告人", yanduo: "检察官", baichuan: "证人 · 法院院长",
  guchengye: "证人 · 院长助理", judge: "审判长", guard: "证人 · 门卫", medical: "法医",
  secretary: "证人 · 白川秘书", zhou_heming: "被害人 · 钟楼管理员", shen_yan: "旧案死者 · 沈青之父",
  fang_qiming: "旧案死者 · 审计员",
  linche: "主角律师", sumu: "被告人 · 外卖骑手", shenzhiwei: "被害人 · 调查记者", lu: "证人 · 集团董事长",
  han: "证人 · 项目总监", zheng: "审判长", ji: "检察官", ye: "助手", bai: "证人 · 主播",
  he: "证人 · 苏木母亲", du: "法医", laoya: "证人 · 前刑警",
  maigan: "主角律师", ahui: "助手 · 书记员", bailu: "检察官", yansi: "审判长 · 巧合部长",
  chenmo: "证人 · 侦探", xiaoke: "被告人 · 小柯", ageng: "证人 · 阿梗", baodating: "证人 · 舞台监督",
  aman: "被告人 · 面包师", suanpan: "证人 · 精算师", wanglaoban: "证人 · 王老板", laoqian: "陪审员一号",
  xiaolu: "证人 · 书记官", tiemian: "证人 · 法警", laotong: "证人 · 陪审员", echo_ai: "AI 法官",
  editor: "证人 · 总编"
};

const FEMALE = new Set([
  "suye", "shenqing", "medical", "secretary", "shenzhiwei", "zheng", "ye", "bai", "he",
  "bailu", "yansi", "xiaoke", "echo_ai", "editor"
]);
const JUDGES = new Set(["judge", "zheng", "yansi", "echo_ai"]);
const MATURE = new Set(["judge", "zheng", "yansi", "guard", "he", "laoya", "baodating", "wanglaoban", "laotong", "zhou_heming", "shen_yan", "fang_qiming", "baichuan", "lu", "han", "du"]);
const COAT = new Set(["chenmo", "laoya", "guard"]);
const APRON = new Set(["aman", "he", "wanglaoban"]);
const PROP = {
  judge: "gavel", zheng: "gavel", yansi: "gavel",
  ye: "notebook", ahui: "notebook", xiaolu: "notebook",
  medical: "bottle", he: "bottle",
  chenmo: "pigeon"
};

const HAIR_BASE = {
  spiky: "#252a38",
  long: "#3a2230",
  bob: "#2f2a29",
  short: "#3a3129",
  bald: "#c9c2b8",
  bun: "#33251f"
};

function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
}

const SKINS = ["#f0c9a8", "#e6b98f", "#f4d3b6", "#dfb08a", "#d9a982", "#e0b18c", "#f2cbaa", "#e4b78f"];

export function adaptCharacter(ch, lineInfo, lineTitle) {
  const a = ch.art || {};
  const h = hash(lineInfo.key + ":" + ch.id);
  const pick = (arr, offset) => arr[(h + offset) % arr.length];
  const style = a.hair || pick(["short", "bob", "long", "bun", "spiky"], 1);
  const hairBase = HAIR_BASE[style] || "#3a3129";
  const hair = shade(hairBase, ((h % 9) - 4) * 0.025);
  const skin = resolveColor(a.skin, pick(SKINS, 3));
  const outfit = resolveColor(a.outfit, "#3b4150");
  const accent = resolveColor(a.accent || ch.color, "#c8a24c");
  const female = FEMALE.has(ch.id);
  const judge = JUDGES.has(ch.id);
  const mature = MATURE.has(ch.id);
  const aliases = (ch.aliases || []).join(" / ");
  const role = ROLE_BY_ID[ch.id] || (aliases ? "证人 · " + aliases : "案件相关人员");
  const desc =
    "《" + lineTitle + "》" + role + "。" + ch.name +
    (aliases ? "（又称 " + aliases + "）" : "") +
    "；配色取自剧本 art 描述，立绘采用 960×1280 高精度矢量 rig（Round 11：12 表情 / 立绘表情与姿态微差分精修 / 服装细节层次 / 表情微差分与三档结构签名精修）。";

  let accessory = a.accessory || a.accessary || "none";
  if (accessory === "none") accessory = "";
  if (accessory === "earring") {
    // earring 作为独立字段叠加，不覆盖其他配件
    accessory = "";
  }

  const build = judge ? "robe" : APRON.has(ch.id) ? "apron" : COAT.has(ch.id) ? "coat" : female ? "skirt" : "suit";
  const tie = build === "skirt" || build === "robe" || ch.id === "shenqing" || ch.id === "maigan" || ch.id === "linche" ? accent : null;

  return {
    id: ch.id,
    name: ch.name,
    role,
    roleKey: ch.id,
    line: lineInfo.key.toUpperCase(),
    lineName: lineInfo.label,
    age: mature ? 48 + (h % 18) : 22 + (h % 16),
    desc,
    skin,
    skinShade: shade(skin, -0.17),
    hair,
    hairStyle: style,
    eye: shade(hair, 0.12),
    outfit,
    outfitDark: shade(outfit, -0.34),
    accent,
    shirt: "#eee7d8",
    tie,
    pants: shade(outfit, -0.42),
    build,
    accessory,
    earring: a.accessory === "earring" || Boolean(a.earring),
    rosette: !judge && (ch.id === "yanduo" || ch.id === "ji" || ch.id === "bailu"),
    stubble: !female && (mature || (h % 5 === 0)),
    mature,
    female,
    tired: ch.id === "ji" || ch.id === "laoya" || ch.id === "fang_qiming",
    prop: PROP[ch.id] || null,
    faceRx: 124 + (h % 10),
    faceRy: 118 + ((h >> 3) % 9),
    eyeR: 23 + ((h >> 5) % 3),
    eyeGap: 84 + ((h >> 7) % 6)
  };
}

export function renderStoryCharacters(source) {
  const files = [];
  const manifest = [];
  for (const ch of source.characters) {
    const adapted = adaptCharacter(ch, { key: source.line, label: source.label }, source.title);
    const emotions = [];
    for (const e of EMOTIONS) {
      const rel = "portraits/" + source.dir + "/" + ch.id + "/" + ch.id + "-" + e.id + ".svg";
      files.push({ path: rel, content: renderCharacter(adapted, e.id) });
      emotions.push({ id: e.id, label: e.label, file: rel });
    }
    manifest.push({
      id: ch.id,
      name: ch.name,
      role: adapted.role,
      line: source.line.toUpperCase(),
      aliases: ch.aliases || [],
      art: ch.art || {},
      palette: { skin: adapted.skin, hair: adapted.hair, outfit: adapted.outfit, accent: adapted.accent },
      emotions
    });
  }
  return { files, manifest };
}
