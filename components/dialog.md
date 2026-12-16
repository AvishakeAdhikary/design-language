# Dialog

One primitive: the native `<dialog>` element (top layer, inert background, Esc closes, focus
returns to the opener). Variants via `data-variant`:

- `center`: `min(100% - 2rem, var(--modal-w, 48rem))`, max 85dvh, scrolls inside, 1px
  `--border-strong`, `--radius`, deep shadow; opens with `modal-in` (0.22 s, 8px rise, 0.98 scale).
- `sheet`: right edge, `min(80vw, 20rem)`, full height; `sheet-in` slide.
- `bare`: centered media (lightbox) without chrome.

Backdrop: black 62% + 2px blur. `html:has(.modal[open]) { overflow: hidden }` locks scroll.
Never build a modal from `div`s.
