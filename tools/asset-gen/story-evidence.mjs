/* gavel-echo · 剧情线证物 SVG 适配器
 * 逐条读取 story.yaml 的 evidence[]，按 id/art.kind/名称选择插画，
 * 输出 480×360 证物卡；id 与剧本严格一一对应。
 */
import { card, RENDER } from "./evidence.mjs";
import { resolveColor } from "./story-source.mjs";
import { esc, shade } from "./palette.mjs";

function keys(ev) {
  const gold = ev.palette;
  return (
    '<g transform="rotate(-8 200 130)">' +
    '<circle cx="86" cy="104" r="34" fill="none" stroke="#9aa6b2" stroke-width="9"/>' +
    '<path d="M86 70v-18" stroke="#9aa6b2" stroke-width="7" stroke-linecap="round"/>' +
    '<g fill="' + gold + '" stroke="#4a3312" stroke-width="3">' +
    '<path d="M110 116l150 48-14 30-146-54z"/>' +
    '<path d="M236 168l20 8-10 20-18-8zM268 178l20 8-10 20-18-8z"/>' +
    '<circle cx="110" cy="132" r="12" fill="#2a1d15"/></g>' +
    '<g fill="#b8c2cc" stroke="#3a4048" stroke-width="3" transform="rotate(18 200 140)">' +
    '<path d="M104 136l148 32-8 24-146-36z"/><circle cx="104" cy="146" r="10" fill="#2a2d33"/>' +
    '<path d="M242 166l18 6-8 18-16-6z"/></g>' +
    '<g fill="#d08a55" stroke="#4a2a16" stroke-width="3" transform="rotate(-28 200 150)">' +
    '<path d="M122 142l132 18-4 22-132-18z"/><circle cx="122" cy="150" r="9" fill="#3a2416"/>' +
    '<path d="M252 158l16 4-6 18-14-4z"/></g>' +
    "</g>"
  );
}

function docPage(ev, label) {
  const c = ev.palette;
  const title = label || "档案";
  return (
    '<g transform="rotate(-3 200 130)">' +
    '<rect x="70" y="14" width="260" height="236" rx="8" fill="' + shade(c, -0.3) + '" opacity=".8"/>' +
    '<rect x="58" y="8" width="260" height="236" rx="8" fill="#efe6cf" stroke="#6b5a3a" stroke-width="3"/>' +
    '<rect x="58" y="8" width="260" height="36" rx="8" fill="' + c + '"/>' +
    '<text x="78" y="32" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="16" fill="#241a12">' + esc(title.slice(0, 10)) + "</text>" +
    Array.from({ length: 7 }, (_, i) => '<path d="M80 ' + (74 + i * 20) + 'h' + (210 - (i % 3) * 34) + '" stroke="#8a7854" stroke-width="4" stroke-linecap="round" opacity=".75"/>').join("") +
    '<circle cx="268" cy="206" r="26" fill="none" stroke="#a3453f" stroke-width="5" opacity=".78"/>' +
    '<path d="M256 206l8 8 16-18" fill="none" stroke="#a3453f" stroke-width="5" stroke-linecap="round" opacity=".78"/>' +
    "</g>"
  );
}

function phone(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-5 200 130)">' +
    '<rect x="126" y="8" width="148" height="244" rx="20" fill="#171b22" stroke="#05070a" stroke-width="5"/>' +
    '<rect x="136" y="26" width="128" height="204" rx="10" fill="#24303c"/>' +
    '<rect x="146" y="40" width="108" height="26" rx="7" fill="' + c + '" opacity=".85"/>' +
    '<rect x="146" y="78" width="82" height="30" rx="9" fill="#e8e1d2" opacity=".85"/>' +
    '<rect x="170" y="118" width="86" height="30" rx="9" fill="' + c + '" opacity=".7"/>' +
    '<rect x="146" y="158" width="96" height="24" rx="8" fill="#e8e1d2" opacity=".65"/>' +
    '<circle cx="200" cy="218" r="9" fill="none" stroke="#c9c2b4" stroke-width="3"/>' +
    "</g>"
  );
}

function typewriter(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<rect x="54" y="118" width="292" height="114" rx="16" fill="#3a3530" stroke="#171310" stroke-width="5"/>' +
    '<rect x="74" y="140" width="220" height="54" rx="6" fill="' + c + '"/>' +
    Array.from({ length: 3 }, (_, r) => Array.from({ length: 8 }, (_, i) => '<circle cx="' + (84 + i * 27) + '" cy="' + (154 + r * 18) + '" r="7" fill="#efe6cf" stroke="#2a241c" stroke-width="2"/>').join("")).join("") +
    '<rect x="104" y="58" width="192" height="62" rx="8" fill="#efe6cf" stroke="#4a4137" stroke-width="4" transform="rotate(-4 200 90)"/>' +
    '<path d="M128 82l128-8M130 98l102-6" stroke="#5a4a34" stroke-width="4" opacity=".45"/>' +
    '<path d="M310 122l36-12 12 32-36 14z" fill="#b8a88a" stroke="#2a241c" stroke-width="4"/>' +
    '<path d="M150 118q20-20 40 0" fill="none" stroke="#c9c2b4" stroke-width="6"/>' +
    "</g>"
  );
}

function idCards(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    [0, 1, 2, 3].map((i) =>
      '<g transform="translate(' + (78 + i * 44) + " " + (34 + (i % 2) * 14) + ') rotate(' + (i * 5 - 6) + ' 80 96)">' +
      '<rect width="140" height="174" rx="10" fill="#efe6cf" stroke="#5a6270" stroke-width="4"/>' +
      '<rect x="12" y="12" width="116" height="24" rx="5" fill="' + c + '"/>' +
      '<circle cx="52" cy="76" r="24" fill="#b8c2cc"/><path d="M28 134q24-28 48 0z" fill="#8a96a4"/>' +
      '<path d="M86 66h32M86 82h28M86 98h32M20 150h100" stroke="#8a7854" stroke-width="4" stroke-linecap="round"/>' +
      "</g>"
    ).join("") +
    "</g>"
  );
}

function usb(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-18 200 130)">' +
    '<rect x="150" y="48" width="100" height="148" rx="14" fill="#3a4048" stroke="#14181d" stroke-width="5"/>' +
    '<rect x="168" y="78" width="64" height="62" rx="8" fill="' + c + '"/>' +
    '<rect x="170" y="22" width="60" height="34" rx="4" fill="#c9d2da" stroke="#5a6470" stroke-width="3"/>' +
    '<path d="M186 32v14M200 32v14M214 32v14" stroke="#5a6470" stroke-width="3"/>' +
    '<circle cx="200" cy="164" r="7" fill="#9fd6c8"/>' +
    '<path d="M174 190h52" stroke="#8a96a4" stroke-width="4" stroke-linecap="round"/>' +
    "</g>"
  );
}

function boat(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<path d="M38 196q162 32 324 0l-20 34H58z" fill="#24303c" stroke="#0d141b" stroke-width="5"/>' +
    '<path d="M120 128h164l38 54H84z" fill="#e8e1d2" stroke="#4a5560" stroke-width="4"/>' +
    '<rect x="150" y="98" width="96" height="36" rx="5" fill="#d4dbe0" stroke="#4a5560" stroke-width="4"/>' +
    '<path d="M170 108h56M170 120h34" stroke="#6b7a88" stroke-width="4"/>' +
    '<rect x="238" y="76" width="12" height="52" fill="' + c + '" stroke="#4a3312" stroke-width="3"/>' +
    '<path d="M250 82h58l-10 22h-48z" fill="#c9a24c" stroke="#4a3312" stroke-width="3"/>' +
    '<circle cx="110" cy="150" r="12" fill="#b23a48" stroke="#5a1a24" stroke-width="3"/>' +
    '<circle cx="110" cy="150" r="4" fill="#efe6cf"/>' +
    '<path d="M40 82q42-20 84 0M270 52q34-16 68 0" fill="none" stroke="#c9d6df" stroke-width="3" opacity=".45"/>' +
    '<ellipse cx="200" cy="242" rx="170" ry="10" fill="#0a121a" opacity=".35"/>' +
    "</g>"
  );
}

function pen(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-32 200 130)">' +
    '<rect x="86" y="112" width="246" height="38" rx="18" fill="#eef2f5" stroke="#5a6672" stroke-width="4"/>' +
    '<rect x="300" y="112" width="32" height="38" rx="10" fill="' + c + '" stroke="#4a4a20" stroke-width="3"/>' +
    '<rect x="180" y="108" width="58" height="46" rx="6" fill="' + c + '" stroke="#4a4a20" stroke-width="3"/>' +
    '<path d="M92 131h-34l-12 8 12 8h34z" fill="#b8c2cc" stroke="#4a5560" stroke-width="3"/>' +
    '<path d="M206 122h26M206 134h18" stroke="#3a3a1a" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M124 131h36" stroke="#8a96a4" stroke-width="5"/>' +
    "</g>" +
    '<path d="M58 196q32-16 64 0M282 62q26-12 52 0" fill="none" stroke="#b23a48" stroke-width="4" stroke-dasharray="8 7" opacity=".5"/>'
  );
}

function mirrorSmudge(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<rect x="58" y="24" width="284" height="212" rx="14" fill="#2a2224" stroke="#120d0f" stroke-width="6"/>' +
    '<rect x="76" y="42" width="248" height="176" rx="8" fill="#b9cfd0"/>' +
    '<path d="M76 42l248 176M324 42L76 218" stroke="#ffffff" stroke-width="8" opacity=".18"/>' +
    '<g fill="#6b7a80" opacity=".55"><ellipse cx="206" cy="132" rx="30" ry="38"/><rect x="178" y="150" width="56" height="34" rx="14"/>' +
    '<path d="M188 98v-22M204 94V68M220 98V74M236 106v-20" stroke="#6b7a80" stroke-width="13" stroke-linecap="round"/></g>' +
    '<path d="M78 200h244" stroke="#ffffff" stroke-width="3" opacity=".35"/>' +
    '<circle cx="300" cy="64" r="10" fill="#ffe3a0" opacity=".85"/>' +
    '<path d="M60 30h60v18H60z" fill="' + c + '" opacity=".65"/>' +
    "</g>"
  );
}

function stickers(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<rect x="70" y="18" width="260" height="224" rx="8" fill="#e8edf5" stroke="#5b6fb0" stroke-width="4"/>' +
    Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, col) => {
      const cx = 116 + col * 82, cy = 66 + r * 62;
      return '<g transform="translate(' + cx + " " + cy + ')"><path d="M0-24l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="' + (r === 1 && col === 1 ? "#f6e38a" : c) + '" stroke="#3a4460" stroke-width="3"/>' +
        '<path d="M-8-4q8 8 16 0" stroke="#ffffff" stroke-width="3" fill="none" opacity=".65"/></g>';
    }).join("")).join("") +
    '<path d="M88 210h224" stroke="#8a94b0" stroke-width="3" stroke-dasharray="8 7"/>' +
    "</g>"
  );
}

function gravel(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<path d="M52 190h296l-22 42H74z" fill="#b8b0a0" stroke="#5a5448" stroke-width="5"/>' +
    Array.from({ length: 26 }, (_, i) => {
      const x = 84 + ((i * 53) % 232), y = 174 - ((i * 29) % 66);
      return '<path d="M' + x + " " + y + "l" + (8 + (i % 4) * 3) + " " + (5 + (i % 3) * 2) + "l-5 " + (9 + (i % 2) * 2) + 'z" fill="' + (i % 3 ? shade(c, 0.12) : shade(c, -0.28)) + '" stroke="#6a5a3a" stroke-width="2" opacity=".9"/>';
    }).join("") +
    '<ellipse cx="200" cy="196" rx="128" ry="14" fill="#3a342c" opacity=".22"/>' +
    '<path d="M72 78l20-18M312 84l18 16M300 46l14-10" stroke="#8a7a5a" stroke-width="4" stroke-linecap="round" opacity=".45"/>' +
    "</g>"
  );
}

function raincoat(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<path d="M164 12h72v26l64 28 34 176-54 12-16-106v108H136V148L120 258l-54-12 34-176 64-28z" fill="' + c + '" stroke="#2a3038" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M180 38q20 18 40 0l14 20-34 22-34-22z" fill="' + shade(c, -0.28) + '" stroke="#2a3038" stroke-width="4"/>' +
    '<path d="M200 80v150" stroke="' + shade(c, -0.3) + '" stroke-width="5" stroke-dasharray="4 7"/>' +
    Array.from({ length: 3 }, (_, i) => '<circle cx="212" cy="' + (112 + i * 42) + '" r="6" fill="#e8e1d2" stroke="#2a3038" stroke-width="2"/>').join("") +
    '<path d="M150 130q-14 60-10 112M250 130q14 60 10 112" fill="none" stroke="' + shade(c, 0.25) + '" stroke-width="4" opacity=".55"/>' +
    '<path d="M96 238h208" stroke="#1a1e24" stroke-width="7" stroke-linecap="round"/>' +
    "</g>"
  );
}

function webPost(ev) {
  const c = ev.palette;
  const label = ev.short || ev.name || "公告";
  return (
    '<g>' +
    '<rect x="40" y="24" width="320" height="212" rx="12" fill="#141a24" stroke="' + c + '" stroke-width="4"/>' +
    '<rect x="40" y="24" width="320" height="36" rx="12" fill="' + c + '" opacity=".8"/>' +
    '<circle cx="64" cy="42" r="5" fill="#ffe3a0"/><circle cx="82" cy="42" r="5" fill="#9fd6c8"/><circle cx="100" cy="42" r="5" fill="#e08a7a"/>' +
    '<rect x="60" y="78" width="280" height="24" rx="6" fill="#e8edf5" opacity=".88"/>' +
    '<rect x="60" y="114" width="222" height="14" rx="5" fill="#8a96a4" opacity=".7"/>' +
    '<rect x="60" y="138" width="256" height="14" rx="5" fill="#8a96a4" opacity=".55"/>' +
    '<rect x="60" y="162" width="170" height="14" rx="5" fill="#8a96a4" opacity=".45"/>' +
    '<rect x="60" y="194" width="88" height="24" rx="12" fill="' + c + '" opacity=".85"/>' +
    '<text x="76" y="211" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="12" fill="#10141c">' + esc(String(label).slice(0, 8)) + "</text>" +
    "</g>"
  );
}

function video(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<rect x="44" y="34" width="312" height="192" rx="12" fill="#121820" stroke="' + c + '" stroke-width="5"/>' +
    '<rect x="60" y="50" width="280" height="144" rx="6" fill="#1e2a36"/>' +
    '<circle cx="200" cy="122" r="38" fill="' + c + '" opacity=".85"/>' +
    '<path d="M188 100l34 22-34 22z" fill="#10141c"/>' +
    '<path d="M60 206h280" stroke="#e8edf5" stroke-width="5" opacity=".35"/>' +
    Array.from({ length: 8 }, (_, i) => '<rect x="' + (72 + i * 34) + '" y="216" width="20" height="10" rx="2" fill="#8a96a4" opacity=".55"/>').join("") +
    '<circle cx="76" cy="62" r="6" fill="#e05a5a"/>' +
    '<path d="M92 56h48" stroke="#e8edf5" stroke-width="4" opacity=".65"/>' +
    "</g>"
  );
}

function audio(ev) {
  const c = ev.palette;
  const bars = Array.from({ length: 26 }, (_, i) => {
    const h = 14 + Math.abs(Math.sin(i * 1.7 + 0.6)) * 74 + (i % 3) * 6;
    return '<rect x="' + (86 + i * 9.2).toFixed(1) + '" y="' + (126 - h / 2).toFixed(1) + '" width="5" height="' + h.toFixed(1) + '" rx="2.5" fill="' + (i % 4 === 0 ? "#f0e6d2" : c) + '" opacity="' + (i < 18 ? 0.92 : 0.45) + '"/>';
  }).join("");
  return (
    '<g>' +
    '<rect x="48" y="30" width="304" height="200" rx="14" fill="#141820" stroke="' + shade(c, -0.25) + '" stroke-width="5"/>' +
    '<rect x="62" y="44" width="276" height="30" rx="8" fill="' + c + '" opacity=".85"/>' +
    '<circle cx="78" cy="59" r="6" fill="#ff6b5a"/><path d="M96 54h92M96 64h58" stroke="#141820" stroke-width="4" stroke-linecap="round" opacity=".65"/>' +
    bars +
    '<path d="M238 44v176" stroke="#ffe3a0" stroke-width="3" stroke-dasharray="5 5" opacity=".85"/>' +
    '<path d="M62 186h276" stroke="#8a96a4" stroke-width="3" opacity=".5"/>' +
    '<g transform="translate(304 150)"><path d="M-18-16h18l22-18v68l-22-18h-18z" fill="' + c + '" stroke="#141820" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M28-20q16 20 0 40M40-32q26 32 0 64" fill="none" stroke="#f0e6d2" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>' +
    '</g>'
  );
}

function stamp(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-14 200 130)">' +
    '<rect x="118" y="28" width="164" height="112" rx="22" fill="#5a3a24" stroke="#2a1a10" stroke-width="5"/>' +
    '<rect x="146" y="18" width="108" height="34" rx="16" fill="' + shade(c, 0.15) + '" stroke="#2a1a10" stroke-width="4"/>' +
    '<rect x="96" y="128" width="208" height="42" rx="12" fill="#b23a48" stroke="#5a1a24" stroke-width="5"/>' +
    '<path d="M124 148h152" stroke="#f4d6b8" stroke-width="6" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="84" y="188" width="232" height="44" rx="8" fill="#efe6cf" stroke="#8a7a5a" stroke-width="4"/>' +
    '<text x="108" y="217" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="22" fill="#a3453f">' + esc(String(ev.short || ev.name || "已归还").slice(0, 6)) + "</text>" +
    "</g>"
  );
}

function fiberSlide(ev) {
  const c = ev.palette;
  return (
    '<g>' +
    '<rect x="104" y="46" width="192" height="172" rx="8" fill="#d9e8ef" stroke="#4a6670" stroke-width="5" opacity=".9"/>' +
    '<rect x="124" y="68" width="152" height="104" rx="4" fill="#eef6f8" stroke="#8aa8b4" stroke-width="3"/>' +
    '<path d="M146 138q40-42 74-8 22 16 36-6" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M158 150l46-22 30 12" fill="none" stroke="#c98f6a" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="200" cy="196" r="12" fill="#ff5a4a" opacity=".8"/>' +
    '<path d="M124 186h152" stroke="#5a6670" stroke-width="3" stroke-dasharray="6 6"/>' +
    "</g>"
  );
}

function propBox(ev) {
  const c = ev.palette;
  return (
    '<g transform="rotate(-4 200 130)">' +
    '<rect x="74" y="58" width="252" height="172" rx="12" fill="' + shade(c, -0.2) + '" stroke="#241a12" stroke-width="5"/>' +
    '<rect x="86" y="70" width="228" height="56" rx="8" fill="' + c + '" opacity=".85"/>' +
    '<text x="102" y="106" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="20" fill="#241a12">' + esc(String(ev.short || ev.name || "证物").slice(0, 8)) + "</text>" +
    '<path d="M98 146h204M98 166h164M98 186h184M98 206h120" stroke="#efe6cf" stroke-width="4" stroke-linecap="round" opacity=".5"/>' +
    '<circle cx="290" cy="88" r="14" fill="none" stroke="#efe6cf" stroke-width="4" opacity=".7"/>' +
    "</g>"
  );
}

function pickInner(ev) {
  const id = ev.id;
  const name = ev.name || "";
  if (id === "p01_knife") return RENDER.knife();
  if (id === "e01_flashlight") return RENDER.flashlight();
  if (id === "c1_prop_hammer" || /锤/.test(name)) return RENDER.hammer();
  if (id === "c1_vent_feather" || /鸽羽|羽毛/.test(name)) return RENDER.feather();
  if (id === "c1_mascot_suit" || /人偶服/.test(name)) return RENDER.mascot();
  if (id === "c1_dog_whistle" || /狗哨/.test(name)) return RENDER.whistle();
  if (id === "c2_mooncake" || /月饼/.test(name)) return RENDER.mooncake();
  if (id === "c3_peanut" || /花生/.test(name)) return RENDER.peanut();

  if (/水样|瓶/.test(name)) return RENDER.bottle();
  if (/项链/.test(name)) return RENDER.necklace();
  if (/四封信|遗书|信件|信$/.test(name)) return RENDER.letters();
  if (/sd\s*卡/i.test(name)) return RENDER.sdcard();
  if (/蜡筒|回声管/.test(name)) return RENDER.cylinder();
  if (/时针/.test(name)) return RENDER.hand();
  if (/船模|游艇/.test(name)) return boat(ev);
  if (/钥匙|keyring/i.test(name)) return keys(ev);
  if (/手机/.test(name)) return phone(ev);
  if (/打字机/.test(name)) return typewriter(ev);
  if (/身份证/.test(name)) return idCards(ev);
  if (/u\s*盘|usb/i.test(name)) return usb(ev);
  if (/肾上腺素|救命笔|epipen/i.test(name)) return pen(ev);
  if (/灰痕/.test(name)) return mirrorSmudge(ev);
  if (/贴纸/.test(name)) return stickers(ev);
  if (/饼干碎|砂砾/.test(name)) return gravel(ev);
  if (/雨衣/.test(name)) return raincoat(ev);
  if (/印章/.test(name)) return stamp(ev);
  if (/纤维/.test(name)) return fiberSlide(ev);
  if (/推文|网页|判决|公报|法律|报道/.test(name)) return webPost(ev);
  if (/时钟|怀表|停表|手表/.test(name)) return RENDER.watch();
  if (/音轨|笑声|录音/.test(name)) return audio(ev);
  if (/录像|素材|直播/.test(name)) return video(ev);
  if (/尸检|病历|报告/.test(name)) return RENDER.report();
  if (/账册|账|值班|户籍|名册|记录|表格|日志/.test(name) && ev.kind !== "ticket") return RENDER.ledger();
  if (/收据|小票|发票|转账/.test(name)) return RENDER.receipt();
  if (/怀表|停表|手表|时钟|钟/.test(name)) return RENDER.watch();
  if (/照片|监控|合影/.test(name)) return RENDER.photo();

  if (ev.kind === "wrench") return RENDER.knife();
  if (ev.kind === "photo") return RENDER.photo();
  if (ev.kind === "tape") return RENDER.tape();
  if (ev.kind === "ticket") return RENDER.receipt();
  if (ev.kind === "receipt") return RENDER.receipt();
  if (ev.kind === "register") return RENDER.ledger();
  if (ev.kind === "clock") return RENDER.watch();
  if (ev.kind === "document") return docPage(ev);
  if (ev.kind === "prop") return propBox(ev);
  return propBox(ev);
}

export function renderStoryEvidence(source) {
  const files = [];
  const manifest = [];
  for (const raw of source.evidence) {
    const art = raw.art || {};
    const ev = {
      id: raw.id,
      name: raw.name || raw.id,
      short: raw.name || raw.id,
      line: source.line.toUpperCase(),
      refs: [source.line.toUpperCase() + " · " + raw.id, "《" + source.title + "》"],
      kind: art.kind || "document",
      palette: resolveColor(art.palette),
      desc: raw.desc || (raw.detail || "").replace(/\s+/g, " ").trim() || raw.name || raw.id
    };
    const content = card(ev, pickInner(ev));
    const rel = "evidence/" + source.dir + "/" + raw.id + ".svg";
    files.push({ path: rel, content });
    manifest.push({
      id: raw.id,
      name: ev.name,
      desc: ev.desc,
      kind: ev.kind,
      palette: ev.palette,
      art: art,
      file: rel
    });
  }
  return { files, manifest };
}
