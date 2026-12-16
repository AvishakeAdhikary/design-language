#!/usr/bin/env node
// banner.mjs: README banners in the design language, one SVG per repo, committed in that repo
// (`.github/banner.svg`). Spec: components/banner.md. Every repo's text is in
// templates/repos.json.
//
//   node scripts/banner.mjs            write every banner whose repo is cloned next to this one
//   node scripts/banner.mjs --check    exit 1 if any written banner differs from its spec
//   node scripts/banner.mjs --only blog
//
// GitHub shows README images as <img>, which cannot load web fonts, so every glyph is outlined
// into a path here (JetBrains Mono, Inter, Geist Mono from the design language's own fonts). Colors
// come from tokens/tokens.hex.css, so a banner cannot drift from the tokens. The output is
// deterministic: the same spec gives the same bytes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 1280;
const H = 320;
const PAD = 64;
const DECO = 360; // width of the node graph on the right

// ── tokens ───────────────────────────────────────────────────────────────────

export function tokens() {
  const css = fs.readFileSync(path.join(ROOT, "tokens/tokens.hex.css"), "utf8");
  const get = (name) => {
    const m = new RegExp(`--${name}:\\s*(#[0-9a-f]{6,8})`, "i").exec(css);
    if (!m) throw new Error(`banner: token --${name} missing from tokens.hex.css`);
    return m[1];
  };
  return {
    bg: get("background"),
    fg: get("foreground"),
    muted: get("muted-foreground"),
    subtle: get("subtle-foreground"),
    border: get("border"),
    borderStrong: get("border-strong"),
    signal: get("signal"),
    signalSoft: get("signal-soft"),
    signalGlow: get("signal-glow"),
  };
}

// ── fonts → outlines ─────────────────────────────────────────────────────────

const FONT_FILES = {
  display: "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  body: "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  hud: "@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
};
const cache = new Map();
export function font(kind, weight) {
  const key = `${kind}:${weight}`;
  if (!cache.has(key)) cache.set(key, fontkit.openSync(path.join(ROOT, "node_modules", FONT_FILES[kind])).getVariation({ wght: weight }));
  return cache.get(key);
}

export const round = (d) => d.replace(/-?\d+(\.\d+)?(e-?\d+)?/g, (n) => String(Math.round(Number(n) * 100) / 100));

/** Width in px of `text` at `size`, with `tracking` in em between glyphs. */
export function measure(f, text, size, tracking = 0) {
  const run = f.layout(text);
  const s = size / f.unitsPerEm;
  return run.positions.reduce((w, p) => w + p.xAdvance * s, 0) + tracking * size * Math.max(0, run.glyphs.length - 1);
}

/** Outline `text` as one path `d`, baseline at y, starting at x (or ending at x when anchor is end). */
export function outline(f, text, { x, y, size, tracking = 0, anchor = "start" }) {
  const run = f.layout(text);
  const s = size / f.unitsPerEm;
  let cx = anchor === "end" ? x - measure(f, text, size, tracking) : x;
  let d = "";
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    d += g.path.transform(s, 0, 0, -s, cx + p.xOffset * s, y - p.yOffset * s).toSVG();
    cx += p.xAdvance * s + tracking * size;
  });
  return { d: round(d), end: cx };
}

/** Greedy word wrap by measured width. */
export function wrap(f, text, size, max, lines) {
  const out = [""];
  for (const word of text.split(/\s+/)) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (measure(f, next, size) <= max || !out.at(-1)) out[out.length - 1] = next;
    else out.push(word);
  }
  if (out.length > lines) throw new Error(`banner: "${text}" needs ${out.length} lines at ${size}px; keep taglines to ${lines}`);
  return out;
}

// ── the node graph (deterministic per repo) ──────────────────────────────────

function rng(seedText) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** A small node graph, deterministic per seed, inside the box (defaults: the banner's right side). */
export function graph(seed, { x0 = W - PAD - DECO + 40, w = DECO, y0 = 58, dy = 74, cols = 4, rows = 3, jx = 34, jy = 30 } = {}) {
  const r = rng(seed);
  const nodes = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      if (r() < 0.18) continue;
      nodes.push({ x: x0 + 18 + i * ((w - 76) / (cols - 1)) + (r() - 0.5) * jx, y: y0 + j * dy + (r() - 0.5) * jy });
    }
  const edges = new Set();
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter((n) => n.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2);
    for (const n of near) edges.add(i < n.j ? `${i}-${n.j}` : `${n.j}-${i}`);
  });
  const hub = Math.floor(r() * nodes.length);
  return { nodes, edges: [...edges].map((e) => e.split("-").map(Number)), hub };
}

// ── render ───────────────────────────────────────────────────────────────────

/**
 * @param {{ repo: string, title?: string, kind: string, tagline: string, tags: string[], url: string, dir?: string, out?: string }} spec
 */
export function renderBanner(spec) {
  const t = tokens();
  const display = font("display", 700);
  const body = font("body", 400);
  const hud = font("hud", 500);
  const name = spec.title ?? spec.repo;
  const textMax = W - PAD * 2 - DECO;

  // Title: "~/" + name + caret, as large as fits (64px at most).
  const titleSize = Math.min(64, Math.floor((textMax / measure(display, `~/${name}_`, 64, -0.035)) * 64));
  const baseline = 150;
  const sig = outline(display, "~/", { x: PAD, y: baseline, size: titleSize, tracking: -0.035 });
  const main = outline(display, name, { x: sig.end, y: baseline, size: titleSize, tracking: -0.035 });
  const caret = outline(display, "_", { x: main.end, y: baseline, size: titleSize });

  const kind = outline(hud, `// ${spec.kind}`.toUpperCase(), { x: PAD, y: 78, size: 14, tracking: 0.18 });
  const url = outline(hud, spec.url.toUpperCase(), { x: W - PAD, y: H - 62 + 17, size: 12, tracking: 0.14, anchor: "end" });
  const tagLines = wrap(body, spec.tagline, 22, textMax, 2).map((line, i) => outline(body, line, { x: PAD, y: baseline + 46 + i * 31, size: 22 }).d);

  // Tag chips along the bottom.
  const chips = [];
  let cx = PAD;
  const chipY = H - 62;
  for (const tag of spec.tags) {
    const label = tag.toUpperCase();
    const w = measure(hud, label, 11, 0.12) + 24;
    if (cx + w > W - PAD - DECO + 40) throw new Error(`banner: tags of ${spec.repo} do not fit on one line`);
    chips.push(`<rect x="${cx}" y="${chipY}" width="${round(String(w))}" height="26" rx="13" fill="none" stroke="${t.borderStrong}"/><path fill="${t.muted}" d="${outline(hud, label, { x: cx + 12, y: chipY + 17, size: 11, tracking: 0.12 }).d}"/>`);
    cx += w + 8;
  }

  const g = graph(spec.repo);
  const edges = g.edges
    .map(([a, b], i) => `<line class="edge" style="animation-delay:${(0.08 * i).toFixed(2)}s" x1="${round(String(g.nodes[a].x))}" y1="${round(String(g.nodes[a].y))}" x2="${round(String(g.nodes[b].x))}" y2="${round(String(g.nodes[b].y))}" pathLength="1"/>`)
    .join("");
  const nodes = g.nodes
    .map((n, i) => {
      const x = round(String(n.x));
      const y = round(String(n.y));
      return i === g.hub
        ? `<circle class="ring" cx="${x}" cy="${y}" r="9" fill="none" stroke="${t.signal}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="${t.signal}"/>`
        : `<circle cx="${x}" cy="${y}" r="4.5" fill="${t.bg}" stroke="${t.signalSoft}" stroke-width="2"/>`;
    })
    .join("");

  const label = `${spec.title ?? spec.repo}: ${spec.tagline}`;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
<!-- Generated by design-language/scripts/banner.mjs from templates/repos.json. Do not edit; change the spec and regenerate. -->
<title id="title">${esc(spec.title ?? spec.repo)}</title>
<desc id="desc">${esc(label)}</desc>
<style>
.edge{stroke:${t.signalSoft};stroke-opacity:.55;stroke-width:1.5;stroke-dasharray:1;animation:draw .9s cubic-bezier(.65,0,.35,1) backwards}
.ring{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s cubic-bezier(.2,.7,.2,1) infinite}
.caret{animation:caret 1.06s steps(1) infinite}
@keyframes draw{from{stroke-dashoffset:1}}
@keyframes pulse{0%{transform:scale(.7);opacity:.9}100%{transform:scale(2.4);opacity:0}}
@keyframes caret{0%,49%{opacity:1}50%,100%{opacity:0}}
</style>
<defs>
<clipPath id="card"><rect width="${W}" height="${H}" rx="24"/></clipPath>
<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#ffffff" stroke-opacity=".035"/></pattern>
<pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity=".16"/></pattern>
<radialGradient id="glow" cx="${PAD + 120}" cy="40" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.signal}" stop-opacity=".2"/><stop offset="1" stop-color="${t.signal}" stop-opacity="0"/></radialGradient>
<radialGradient id="glow2" cx="${W - PAD - DECO / 2}" cy="${H / 2}" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.signal}" stop-opacity=".12"/><stop offset="1" stop-color="${t.signal}" stop-opacity="0"/></radialGradient>
<radialGradient id="vignette" cx="50%" cy="50%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<linearGradient id="hair" x1="0" x2="1"><stop offset="0" stop-color="${t.signal}" stop-opacity="0"/><stop offset=".5" stop-color="${t.signal}"/><stop offset="1" stop-color="${t.signal}" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect width="${W}" height="${H}" fill="url(#glow2)"/>
<g>${edges}${nodes}</g>
<path fill="${t.subtle}" d="${kind.d}"/>
<path fill="${t.subtle}" d="${url.d}"/>
<path fill="${t.signal}" d="${sig.d}"/>
<path fill="${t.fg}" d="${main.d}"/>
<path class="caret" fill="${t.signal}" d="${caret.d}"/>
${tagLines.map((d) => `<path fill="${t.muted}" d="${d}"/>`).join("\n")}
${chips.join("\n")}
<rect width="${W}" height="${H}" fill="url(#scan)"/>
<rect width="${W}" height="${H}" fill="url(#vignette)"/>
<rect x="${W * 0.2}" y="0" width="${W * 0.6}" height="1.5" fill="url(#hair)"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="23.5" fill="none" stroke="${t.borderStrong}"/>
</svg>
`;
}

// ── CLI ──────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
  const specs = JSON.parse(fs.readFileSync(path.join(ROOT, "templates/repos.json"), "utf8")).repos;
  let drift = 0;
  let written = 0;
  for (const spec of specs) {
    if (only && spec.repo !== only) continue;
    // `dir` (from the workspace root) is where the repo's files are authored, when not the repo itself.
    const repoDir = path.resolve(ROOT, "..", spec.dir ?? spec.repo);
    if (!fs.existsSync(repoDir)) {
      console.log(`skip ${spec.repo}: not cloned next to design-language`);
      continue;
    }
    const out = path.join(repoDir, spec.out ?? ".github/banner.svg");
    const svg = renderBanner(spec);
    const current = fs.existsSync(out) ? fs.readFileSync(out, "utf8").replace(/\r\n/g, "\n") : null;
    if (check) {
      if (current !== svg) {
        drift++;
        console.log(`drift ${path.relative(path.resolve(ROOT, ".."), out)}`);
      }
      continue;
    }
    if (current === svg) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, svg);
    written++;
    console.log(`wrote ${path.relative(path.resolve(ROOT, ".."), out)}`);
  }
  if (check) {
    if (drift) process.exit(1);
    console.log("banners ok");
  } else console.log(`${written} banner(s) written`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
