// quality.js: adaptive quality tiers ("low" | "mid" | "high"). Port of the portfolio's
// src/lib/quality.ts. Effects degrade by tier; content never disappears.
//
//   const tier = getTier();             // detection, or the visitor's override
//   canvas.width = w * renderDpr(tier); // DPR per tier
//   if (gpuHint() === "software") useCanvas2DFallback();
//   onTierChange((t) => rebuildEffects(t));
//
// Detection: save-data, software/absent WebGL, or <= 4 cores with <= 4 GB → low; a discrete
// GPU or >= 12 cores with >= 8 GB → high; otherwise mid. A frame-time probe may downgrade.

/** @typedef {"low" | "mid" | "high"} Tier */
/** @typedef {"discrete" | "integrated" | "software" | "none" | "unknown"} GpuHint */

/** @type {Tier | null} */
let cached = null;
/** @type {GpuHint | null} */
let gpu = null;
/** @type {() => Tier | "auto"} */
let override = () => "auto";
/** @type {Set<(t: Tier) => void>} */
const listeners = new Set();

/** Where the visitor's quality setting comes from (settings.js wires this). @param {() => Tier | "auto"} fn */
export function setQualityOverride(fn) {
  override = fn;
  cached = null;
}

/** Classify a WebGL renderer string. Exported for tests. @param {string} renderer @returns {GpuHint} */
export function classifyRenderer(renderer) {
  const r = renderer.toLowerCase();
  if (/swiftshader|llvmpipe|softpipe|swrast|software|basic render|warp/.test(r)) return "software";
  if (/rtx|gtx|radeon rx|rx \d{4}|arc a|quadro|geforce|apple m\d (pro|max|ultra)/.test(r)) return "discrete";
  if (/intel|uhd|iris|adreno|mali|apple/.test(r)) return "integrated";
  return "unknown";
}

/**
 * Probe the GPU once per session. Call it only from code about to render WebGL: Firefox logs a
 * warning for a failed context, so pages without WebGL never probe. No loseContext() (Firefox
 * warns for contexts lost on purpose); the probe context is dropped.
 * @returns {GpuHint}
 */
export function gpuHint() {
  if (gpu) return gpu;
  if (typeof window === "undefined") return "unknown";
  try {
    const known = /** @type {GpuHint | null} */ (sessionStorage.getItem("gpu-hint"));
    if (known) return (gpu = known);
  } catch {
    /* storage blocked */
  }
  gpu = (() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      if (!gl) return "none";
      let r = String(gl.getParameter(gl.RENDERER));
      if (/^(webkit|mozilla) webgl$/i.test(r)) {
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        if (ext) r = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      }
      return classifyRenderer(r);
    } catch {
      return "unknown";
    }
  })();
  try {
    sessionStorage.setItem("gpu-hint", gpu);
  } catch {
    /* storage blocked */
  }
  return gpu;
}

/**
 * Pure tier decision, exported for tests.
 * @param {{ cores?: number, memoryGB?: number, saveData?: boolean, gpu?: GpuHint | null }} d
 * @returns {Tier}
 */
export function decideTier({ cores = 4, memoryGB = 8, saveData = false, gpu: g = null }) {
  if (saveData || g === "software" || g === "none" || (cores <= 4 && memoryGB <= 4)) return "low";
  if (g === "discrete" || (cores >= 12 && memoryGB >= 8)) return "high";
  return "mid";
}

/** @returns {Tier} */
export function getTier() {
  if (typeof window === "undefined") return "mid";
  const forced = override();
  if (forced !== "auto") return forced;
  if (cached) return cached;
  const nav = /** @type {Navigator & { deviceMemory?: number, connection?: { saveData?: boolean } }} */ (navigator);
  let known = gpu;
  try {
    known ??= /** @type {GpuHint | null} */ (sessionStorage.getItem("gpu-hint"));
  } catch {
    /* storage blocked */
  }
  cached = decideTier({ cores: nav.hardwareConcurrency, memoryGB: nav.deviceMemory, saveData: nav.connection?.saveData, gpu: known });
  return cached;
}

/** Step down one tier (called when measured frame times are poor). */
export function downgrade() {
  /** @type {Tier} */
  const next = getTier() === "high" ? "mid" : "low";
  if (next !== cached) {
    cached = next;
    listeners.forEach((l) => l(next));
  }
}

/** @param {(t: Tier) => void} fn */
export function onTierChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Device pixel ratio to render canvases at. @param {Tier} [tier] */
export function renderDpr(tier = getTier()) {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  return tier === "high" ? Math.min(dpr, 3) : tier === "mid" ? Math.min(dpr, 2) : 1;
}
