import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { classifyRenderer, decideTier } from "../recipes/shared/quality.js";
import { DEFAULTS, isReduced, settingsScript } from "../recipes/shared/settings.js";
import { render, validate } from "../scripts/build-tokens.mjs";

test("GPU renderer strings classify like the portfolio's probe", () => {
  assert.equal(classifyRenderer("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)"), "software");
  assert.equal(classifyRenderer("llvmpipe (LLVM 15.0.7, 256 bits)"), "software");
  assert.equal(classifyRenderer("ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11)"), "discrete");
  assert.equal(classifyRenderer("ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)"), "integrated");
  assert.equal(classifyRenderer("Apple M2 Max"), "discrete");
  assert.equal(classifyRenderer("Apple GPU"), "integrated");
  assert.equal(classifyRenderer("Something new"), "unknown");
});

test("tiers degrade for weak or software-rendered devices", () => {
  assert.equal(decideTier({ cores: 4, memoryGB: 4 }), "low");
  assert.equal(decideTier({ cores: 16, memoryGB: 32, gpu: "software" }), "low");
  assert.equal(decideTier({ cores: 8, memoryGB: 8, saveData: true }), "low");
  assert.equal(decideTier({ cores: 8, memoryGB: 8 }), "mid");
  assert.equal(decideTier({ cores: 8, memoryGB: 8, gpu: "discrete" }), "high");
  assert.equal(decideTier({ cores: 12, memoryGB: 16 }), "high");
});

test("motion is full by default, even when the OS asks for reduced motion", () => {
  const osReduced = () => true;
  assert.equal(DEFAULTS.motion, "full");
  assert.equal(isReduced({ ...DEFAULTS }, osReduced), false);
  assert.equal(isReduced({ ...DEFAULTS, motion: "system" }, osReduced), true);
  assert.equal(isReduced({ ...DEFAULTS, motion: "system" }, () => false), false);
  assert.equal(isReduced({ ...DEFAULTS, motion: "reduced" }, () => false), true);
});

test("the head script is valid JavaScript and quotes its key", () => {
  const src = settingsScript('k"ey');
  assert.doesNotThrow(() => new Function(src));
  assert.match(src, /localStorage\.getItem\("k\\"ey"\)/);
});

test("tokens render deterministically and include every theme", () => {
  const t = JSON.parse(fs.readFileSync(new URL("../tokens/tokens.json", import.meta.url), "utf8"));
  const a = render(t);
  assert.deepEqual(render(t), a);
  assert.match(a["tokens.css"], /--signal: oklch\(/);
  for (const theme of Object.keys(t.themes)) assert.match(a["tokens.css"], new RegExp(`\\[data-theme="${theme}"\\]`));
  assert.match(a["tokens.hex.css"], /--signal: #[0-9a-f]{6}/);
  assert.match(a["tailwind4-theme.css"], /@theme inline \{/);
  assert.throws(() => validate({ format: "other" }), /format/);
  assert.throws(() => validate({ ...t, base: { ...t.base, "--signal": undefined } }), /--signal/);
});

test("motion.css keeps content visible: every armed primitive has a 4 s failsafe, and Reduced ends all motion", () => {
  const css = fs.readFileSync(new URL("../recipes/shared/motion.css", import.meta.url), "utf8");
  for (const sel of ["html.js [data-pending]", "html.js [data-stream]:not([data-play]) .tok", "html.js [data-diffuse]:not([data-play]) > img", "html.js [data-drawable]:not([data-play])"]) {
    const at = css.indexOf(sel);
    assert.ok(at >= 0, `${sel} is styled`);
    assert.match(css.slice(at, css.indexOf("}", at)), /animation: dl-failsafe-[a-z]+ 0(\.01)?s 4s forwards/, `${sel} has the failsafe`);
  }
  assert.match(css, /html\[data-motion="reduced"\] \*,[\s\S]*animation-duration: 0\.001ms !important;[\s\S]*transition-duration: 0\.001ms !important;/);
  // Compositor-only: no keyframe animates layout.
  for (const [, body] of css.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n\}/g)) assert.doesNotMatch(body, /\b(width|height|top|left|margin|padding):/);
  assert.doesNotMatch(css, /prefers-reduced-motion/);
});

test("motion.js shows everything at once when IntersectionObserver is missing", async () => {
  const { effects, ANIMATED } = await import("../recipes/shared/motion.js");
  const el = (attrs) => {
    const a = new Map(Object.entries(attrs));
    return { hasAttribute: (k) => a.has(k), setAttribute: (k, v) => a.set(k, v), removeAttribute: (k) => a.delete(k), attrs: a };
  };
  const reveal = el({ "data-reveal": "", "data-pending": "" });
  const stream = el({ "data-stream": "", "data-armed": "" });
  const root = { querySelectorAll: (q) => (q === ANIMATED ? [reveal, stream] : []) };
  const stop = effects(root);
  assert.equal(typeof stop, "function");
  assert.equal(reveal.attrs.has("data-pending"), false);
  assert.equal(reveal.attrs.has("data-play"), false);
  assert.equal(stream.attrs.has("data-armed"), false);
  assert.equal(stream.attrs.has("data-play"), true);
});

test("the gallery's pre-paint script is settings.js's own, for the gallery's key", () => {
  const boot = fs.readFileSync(new URL("../gallery/boot.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(boot.split("\n").slice(1).join("\n").trim(), settingsScript("design-language-settings"));
});
