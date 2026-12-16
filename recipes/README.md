# Recipes

Wiring the language into a stack. Each recipe copies files; nothing is imported across repos.

| Recipe | For |
|---|---|
| [next-tailwind4](next-tailwind4/README.md) | Next.js (App Router, static export) + Tailwind CSS 4 — the portfolio's own stack |
| [vue-vite](vue-vite/README.md) | Vue 3 + Vite (OS-Portfolio) |
| [vanilla-webgl](vanilla-webgl/README.md) | No-build ES modules + WebGL (3D-Portfolio) |
| [worker-spa](worker-spa/README.md) | A Vite SPA served by a Cloudflare Worker (the knowledge dashboard) |

[shared/](shared/) holds the framework-neutral runtime every recipe uses (tested in `tests/`):
`ticker.js` (one rAF loop, delta time), `quality.js` (tiers, GPU probe, DPR), `settings.js`
(motion/theme/CRT/cursor settings + the pre-paint head script), `motion.css` + `motion.js` (every motion primitive: reveal, token streaming, diffusion
images, self-drawing strokes, route transitions, loops; see foundations/motion.md), and
`reveal.js` + `reveal.css` (reveal only), `loader.js` (loading screens that measure real work: streamed
bytes, fonts, image decodes, code chunks; PRINCIPLES.md §6) and `scope.js` (one owner that
releases listeners, timers, observers, workers, object URLs and GPU resources; PRINCIPLES.md §7).
