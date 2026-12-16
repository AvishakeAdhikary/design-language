# Performance (low-spec first)

Budgets are tested, not aspired to. Every site has a Playwright low-spec project: Chromium with
CPU throttled 4–6x and SwiftShader software WebGL (`templates/tests/lowspec.mjs`).

| Budget | Default |
|---|---|
| LCP | < 2.5 s (low-spec) |
| INP | < 200 ms |
| Long tasks after load | none > 200 ms |
| JS heap | per site; portfolio home < 40 MB |
| DOM nodes | per site; portfolio home < 1.5k |
| WebGL contexts | at most 1 |

- Quality tiers (`recipes/shared/quality.js`): low / mid / high from cores, memory, save-data and
  the GPU probe; a visitor override wins. Tiers change DPR and effect density, never content.
- Server-render by default; client islands small and lazy; code-split anything optional.
- Media: AVIF/WebP at several widths with blur placeholders, H.264 + WebM ≤ 1280px, lazy below
  the fold (`media:optimize` scripts).
- Fonts self-hosted, variable, subset; preload only what renders first.
- Loading screens measure real work (`recipes/shared/loader.js`); every view releases what it
  allocated (`recipes/shared/scope.js`); heavy work runs off the main thread. Rules and the
  desktop-app equivalents: [PRINCIPLES.md](../PRINCIPLES.md) §6–11.
