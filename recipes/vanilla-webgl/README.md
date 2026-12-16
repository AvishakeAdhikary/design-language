# Vanilla ES modules + WebGL

No build step: copy files and use relative imports.

```js
import { subscribe } from "./lib/ticker.js";
import { getTier, gpuHint, renderDpr, onTierChange } from "./lib/quality.js";
import { motionReduced } from "./lib/settings.js";

const gpu = gpuHint();                       // probe only here, right before WebGL
if (gpu === "none") showStaticFallback();    // content still reachable
renderer.setPixelRatio(renderDpr());
onTierChange(() => renderer.setPixelRatio(renderDpr()));
const stop = subscribe((dt) => {             // seconds; frame-rate independent
  world.step(dt);
  if (!motionReduced()) animateAmbient(dt);
  renderer.render(scene, camera);
});
```

- One WebGL context per page. Pause the loop when the tab is hidden (the ticker does) and when
  the canvas is offscreen.
- Software GL (`gpuHint() === "software"`): low tier — fewer lights, no post-processing, DPR 1.
- Heavy simulation in a Worker; OffscreenCanvas where supported.
- Vendored libraries with a manifest and integrity check (see 3D-Portfolio's
  `vendor/manifest.js` and `scripts/check-syntax.mjs`); updates through `maintenance.yml`.
