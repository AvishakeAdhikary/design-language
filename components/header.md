# Header

- Fixed, `h-14`, `--background` at ~80% with `backdrop-filter: blur`, bottom hairline `--border`.
- Left: the caret logo — `~/` in `--signal` + lowercase name in the mono face, blinking caret
  (pauses with reduced motion).
- Nav: plain words; the active item gets the signal color and an underline in `--signal-deep`.
- Right: command palette trigger (shows ⌘K / Ctrl+K), audio toggle (if the site has sound),
  settings, résumé (the generated PDF). Below `md` the nav moves into a sheet dialog.
- Page content gets `scroll-padding-top` so anchors land below the header.
