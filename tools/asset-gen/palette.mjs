/* gavel-echo · asset generator shared palette + tiny SVG helpers.
 * No dependencies. Every colour is authored here; the game ships no外部素材.
 */

export const INK = "#191a22";
export const PAPER = "#efe6cf";
export const GOLD = "#c8a24c";

export function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  })[c]);
}

export function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16)
  };
}

function rgbToHex({ r, g, b }) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}

/** amt in [-1,1]; negative darkens, positive lightens */
export function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  return rgbToHex({
    r: r + (t - r) * p,
    g: g + (t - g) * p,
    b: b + (t - b) * p
  });
}

export function mix(a, b, t) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex({
    r: x.r + (y.r - x.r) * t,
    g: x.g + (y.g - x.g) * t,
    b: x.b + (y.b - x.b) * t
  });
}

export function alpha(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function svgOpen(viewBox, title, desc, extra = "") {
  let h = 0;
  for (const ch of String(title)) h = (Math.imul(h, 31) + ch.codePointAt(0)) >>> 0;
  const uid = "svg" + h.toString(36);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '" role="img" ' +
    'aria-labelledby="' + uid + '-t ' + uid + '-d" ' + extra + ">" +
    '<title id="' + uid + '-t">' + esc(title) + "</title>" +
    '<desc id="' + uid + '-d">' + esc(desc) + "</desc>"
  );
}

export function linear(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, units = "objectBoundingBox") {
  return (
    '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" gradientUnits="' + units + '">' +
    stops.map((s) => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? "" : ' stop-opacity="' + s[2] + '"') + "/>").join("") +
    "</linearGradient>"
  );
}

export function radial(id, stops, cx = "50%", cy = "50%", r = "60%") {
  return (
    '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' +
    stops.map((s) => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? "" : ' stop-opacity="' + s[2] + '"') + "/>").join("") +
    "</radialGradient>"
  );
}

/** deterministic pseudo random: stable across node versions */
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function round(n) {
  return Math.round(n * 100) / 100;
}
