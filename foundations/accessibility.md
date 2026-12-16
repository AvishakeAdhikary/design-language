# Accessibility

- Focus: `:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }` everywhere.
  Never remove an outline without a replacement.
- Keyboard: everything reachable and operable; dialogs are native `<dialog>` (top layer, inert
  background, Esc, focus restore). Global shortcuts never fire while typing, on a focused
  control, or while a dialog/palette/terminal is open (one keybind registry, one `keyBlocked()`).
- Contrast: AA (see color). HUD labels are decorative meta, not the only carrier of meaning.
- Motion: the setting above; < 3 flashes/s; nothing essential is conveyed only by motion.
- Sound: silent until the first interaction; every sound has a setting.
- Tests: axe in the e2e suite; zero console errors/warnings (see conventions/testing.md).
