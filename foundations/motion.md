# Motion

Motion is part of the identity: streaming text, denoising images, self-drawing lines, game-like
transitions. It must also never hide content or cost frames.

## The setting

- **Full** (default, owner decision): animate even when the OS asks for reduced motion.
- **System**: follow `prefers-reduced-motion`.
- **Reduced**: off. Also offered as a visible **Performance** toggle where a site has heavy effects.

Read it only through `motionReduced()` (JS) and `html[data-motion="reduced"]` (CSS), set before
paint by the inline settings script (`recipes/shared/settings.js`). Never query
`prefers-reduced-motion` directly.

## Rules

1. Visible by default. "Before" states apply only under `html.js` and on elements JS armed
   (`[data-pending]`), with a 4 s CSS failsafe (`recipes/shared/reveal.css`).
2. Reveal: 0.6 s `cubic-bezier(0.2, 0.7, 0.2, 1)`, 60 ms stagger, 14px rise.
3. Compositor-only: animate `transform`, `opacity`, `filter`. Never layout properties.
4. One loop: every JS animation subscribes to the shared ticker (`recipes/shared/ticker.js`) and
   moves by delta time; no fps caps, native refresh rate.
5. Infinite animations pause offscreen (`.pause-offscreen`).
6. No `content-visibility` on a subtree that animates.
7. Flashes: fewer than 3 per second, always.
8. GPU first (CSS, WebGL), CPU fallback (Canvas2D) when `gpuHint()` is "software" or "none",
   heavy work in a Web Worker (OffscreenCanvas where supported).
9. No animation libraries (framer-motion, GSAP, motion): CSS and the ticker do it.

## The kit

Copy these files from `recipes/shared/` into the site; nothing is imported across repos. See
them running on the live gallery (`index.html`, published with this repo's Pages site).

| File | What it gives you |
|---|---|
| `motion.css` | Every primitive below, plus the 4 s failsafes and the Reduced override. Easing and duration variables: `--ease-signal`, `--ease-draw`, `--dur-fast`, `--dur-base`, `--dur-reveal`, `--stagger` |
| `motion.js` | `effects(root)` arms and plays the primitives (a port of the portfolio's `<Effects>` island), `prepareStream(el)`, `prepareDraw(svg)`, `routeTransition(update)`, `pauseOffscreen(el)` |
| `ticker.js` | One rAF loop with delta time, for every JS animation |
| `settings.js` | Motion, theme, CRT and cursor settings, and the head script that sets them before paint |
| `reveal.js` + `reveal.css` | Reveal only. Use these when a site needs nothing else (`motion.*` includes them) |

The primitives, as the portfolio uses them:

| Markup | Motion |
|---|---|
| `[data-reveal]` with `--i` | Rises and fades in on scroll, with a 60 ms stagger |
| `[data-stream]` (`prepareStream`) | Text arrives token by token, blurred to sharp with a signal underline, like an LLM writing |
| `[data-diffuse] > img` with an optional `.diffuse-step` caption | The image denoises in 12 sampler steps, about half a second; hovering re-samples it |
| `.draw[data-drawable]` (`prepareDraw`) | SVG strokes draw themselves (loss curves, graph edges) |
| `.vt-route` + `routeTransition()` | The "denoise" view transition between routes or views |
| `.caret`, `.pulse-ring`, `.ticker` | Blinking caret, signal ping, endless marquee |
| `.float-y`, `.drift`, `.eq` | Idle motion: float, drift, equalizer bars |
| `.toast-in`, `.toast-glow`, `.modal-in`, `.sheet-in`, `.backdrop-in` | Entrances for UI surfaces |
| `.crt-on`, `.crt-off`, `.boot-line`, `.scanlines`, `.vignette` | The CRT layer and boot effects; `html[data-crt="off"]` hides the layer |
