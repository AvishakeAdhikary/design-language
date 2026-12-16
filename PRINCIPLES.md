# Engineering principles

How everything in Avishake Adhikary's ecosystem is built, whatever the stack: websites, tools,
desktop apps. [DESIGN.md](DESIGN.md) says how things look; this page says how they are made.
Each rule names the code or check that enforces it, so an agent can follow it instead of
guessing.

## When rules conflict

Earlier wins:

1. **Security and privacy.** Never trade these for convenience or speed.
2. **Truth.** The owner's real facts and original brand identity; nothing invented.
3. **It works.** The real product, end to end, on real devices.
4. **Performance.** The budgets in [foundations/performance.md](foundations/performance.md).
5. **Richness.** Motion, effects and polish, inside those budgets.
6. **Currency.** The latest stable stack, adopted without breaking 1 to 5.

## 1. Security and reliability

- **Least privilege.** Tokens are scoped to one job, secrets never reach browser JavaScript,
  and every privileged path checks the owner's immutable GitHub id on the server. Nothing is
  public by default; unknown visibility counts as private.
- **Fail closed.** If a gate cannot prove something is safe (publishing, auth, a leak scan), it
  stops and changes nothing. A failed build keeps the last good deploy live.
- **Treat input as untrusted.** That covers user input, fetched files, AI output and other
  repos' text. Validate at the boundary with schemas and allowlists, and use a strict CSP with
  no inline script.
- **Expect failure.** Network calls have timeouts, retries with backoff (only for errors worth
  retrying), and a visible error state with a retry action. A spinner that never ends counts
  as a bug.
- **Dependencies:** `npm audit` at zero; action versions pinned where secrets are present;
  see [conventions/dependencies.md](conventions/dependencies.md).

## 2. Original brand identity over invented facts

- **Keep the owner's names, logos, colors, voice and copy.** The portfolio is the design
  authority, and any change to its look needs the owner's approval. Each site's recorded
  character is kept (see [divergences.md](divergences.md)).
- **Facts come from the knowledge base only** (the `use-personal-knowledge` skill): dates,
  metrics, titles, employers, products, skills and testimonials. If something is missing,
  leave it out and ask. Never fill the gap with a plausible guess.
- **Placeholder copy never ships.** That includes lorem ipsum, "Your Name", sample
  testimonials and stock "trusted by" logos.

## 3. The end product works

- **Done means the real thing runs.** Build the production output, serve it the way it will be
  served (`templates/tests/serve.mjs`, with the real base path and real 404s), and use it.
  Click the flows, open the apps, read the console, take screenshots at 390 and 1440 px.
- **Tests guard the product; they don't replace it.** A green suite with a broken page is a
  failure of the suite: fix the page, then add the test that would have caught it.
- **No stubs, placeholders, "coming soon" paths or simulated behaviour.** That includes fake
  counters, fake progress, buttons that do nothing and hints for features that do not exist.
  Either build it completely or leave it out.

## 4. Assets: SVG first, and no GIFs

| Need | Use | Not |
|---|---|---|
| Icons, logos, diagrams, illustrations, banners, UI art | **SVG**, with a `viewBox`; colors from `currentColor` or tokens; a `<title>` when it carries meaning; inline it when it animates | PNG/JPG icons, icon fonts |
| Animated graphics | **SVG animated with CSS** (`stroke-dashoffset`, `transform`, `opacity`). This also works in a GitHub README `<img>` (see `.github/banner.svg`). Use Canvas/WebGL on the shared ticker for anything procedural | GIF |
| Animated footage or screen recordings | **`<video>` WebM + H.264 MP4**, `muted playsinline loop`, max 1280 px, with a poster frame | GIF |
| Photos and screenshots | **AVIF/WebP** at several widths, with blur placeholders and lazy loading below the fold (`media:optimize`) | Unresized originals |

A GIF is acceptable only as the owner's own existing artwork, until the owner approves a
converted version.

## 5. Motion over static, within budget

Full motion by default, game-like, and never at the cost of frames or content
([foundations/motion.md](foundations/motion.md)). A static screen counts as unfinished when
motion would explain or delight. Effects degrade by quality tier; content is never removed.

## 6. Loading screens load real things

A loading screen exists only while real work is in progress, and its progress bar measures
that work. Use `recipes/shared/loader.js`:

- Progress comes from **bytes actually received** (streamed; exact when the build writes a
  size manifest), **fonts actually loaded** (`document.fonts.load`, which fails when no face
  matches), **images actually decoded** (`img.decode()`), and **code chunks actually
  evaluated** (`import()`). The bar never goes backwards.
- No timers, scripted stages ("Initializing kernel…" on a `setTimeout`), minimum display
  times or fake "99 %". If the work is cached and instant, the screen is not shown.
- Failures are honest. An optional asset that fails is reported, and it loads again when it
  is used. A required one shows an error and a retry.
- Preload only what the first screen needs, plus the code for what the user opens next.
  Everything else loads on demand.
- Examples: 3D-Portfolio (vendored engine bytes from a manifest) and OS-Portfolio's boot
  (fonts, decoded images, preloaded app chunks). Both have tests that hold a request and
  check that the screen waits for it.

## 7. Clean up memory; don't leak it

Every allocation has an owner that releases it. Use `recipes/shared/scope.js`: one `scope()`
per view, scene or window, and `close()` on unmount. Closing it:

- removes event listeners (through its `AbortSignal`);
- clears timers and unsubscribes from the ticker;
- disconnects observers;
- revokes object URLs;
- terminates workers;
- disposes GPU resources (`geometry.dispose()`, `texture.dispose()`, `ImageBitmap.close()`);
- aborts in-flight fetches.

Also:

- **Caches are bounded:** an LRU with a size cap, or a `WeakMap` keyed by the object it
  describes.
- **No growing module-level arrays.** Detached DOM nodes count as leaks.
- **Checked:** the low-spec heap budget runs after real navigation. Opening and closing a
  view repeatedly must return the heap to its baseline (measure with `performance.memory`
  in Chromium tests).

## 8. Latest stable technology

- **Check current versions; don't recall them.** Before you start, run `npm view <pkg>
  version` and read the release notes and migration guides. No betas or release candidates
  in production.
- **No deprecated options:** fix them the documented way and don't silence them. Example:
  TypeScript 6 deprecates `baseUrl`. The official fix is to remove it and prefix `paths`
  entries with `./`; `ignoreDeprecations` is only a temporary bridge, because TypeScript 7
  removes these options entirely.
- **Upgrades** happen through `maintenance.yml` and `.github/update-policy.json`. A pin
  needs a written reason, and the pin is dropped once the reason is gone.

## 9. GPU first, CPU fallback, everywhere

- **Websites.** Use WebGL or WebGPU and compositor-only CSS first, with
  Canvas 2D or static rendering as the fallback when `gpuHint()` reports `software` or `none`.
  Handle `webglcontextlost` / `webglcontextrestored`, keep at most one WebGL context per page,
  and test with SwiftShader (the low-spec project).
- **Desktop apps.** Render GPU-accelerated through the platform's compositor or
  graphics API: on Windows, WinUI/Composition or Direct3D 11/12; elsewhere Vulkan/Metal, or a
  portable layer such as wgpu or Skia. Fall back to the CPU through a software device
  (Direct3D WARP, Skia CPU raster) when no usable GPU or driver exists. Recover from device
  loss (`DXGI_ERROR_DEVICE_REMOVED` and equivalents) by recreating resources instead of
  crashing. The app must start and stay usable on the fallback.
- **Choose the tier from measurements** (renderer string, frame time), not from the user
  agent. A visitor's or user's override always wins.

## 10. Threads, and thread safety where needed

- **Keep the UI thread free.** Move parsing, simulation, image processing, search
  indexes and layout of large graphs to a Web Worker (OffscreenCanvas for rendering), or to a
  background thread in desktop apps. On the web, no task may exceed the 200 ms long-task
  budget.
- **Share by passing messages, not memory.** Send immutable messages, and use transferables
  (`ArrayBuffer`, `ImageBitmap`, `OffscreenCanvas`) to avoid copies. `SharedArrayBuffer` and
  `Atomics` need cross-origin isolation (COOP/COEP headers), which GitHub Pages cannot send,
  so they are only for hosts that can.
- **Desktop apps:**
  - Only the UI thread touches UI; marshal back to it with `DispatcherQueue.TryEnqueue`.
  - Use async I/O and pass a `CancellationToken` through every long operation.
  - Guard shared state with one clear owner, or with immutable snapshots, concurrent
    collections, or a short `lock`. Never block the UI thread on `.Result` or `Wait()`.
- **Every worker or thread has an owner that ends it** (`scope.worker()`, cancellation on
  close), so nothing runs after its view is gone.

## 11. Performance first, and built to scale and adapt

- **Measure before and after.** Use the budgets in `foundations/performance.md`, the
  low-spec Playwright project, and profiler traces. Optimize the measured bottleneck, then
  keep its budget in the tests.
- **Static first:**
  - generate at build time;
  - keep client islands small and lazy;
  - split code per route or app.
- **Scale with data, not code.** Lists virtualize past a few hundred rows. Data lives in
  registries and schemas (the knowledge base's type registry, the app registry), so adding
  a record, type, app or repo is a data change. Watch for O(n²) loops in anything that
  grows.
- **Adapt by design.** Each module does one job behind a small interface. Adapters
  sit between data and components, and templates are copied, not imported, so a repo can
  move on alone. A new repo uses this kit from day one ([GUIDE.md](GUIDE.md)).
