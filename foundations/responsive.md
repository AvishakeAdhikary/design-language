# Responsive

- Mobile first; verify at 390 px and 1440 px (screenshots in every UI change).
- Nothing spills out of its box (`layoutProblems()` in the portfolio's fixtures); intentional
  horizontal scrollers are marked `data-scroll-x`, intentional clipping `data-clip-ok`.
- Header collapses to a sheet (`<dialog>` variant "sheet") below `md`.
- Touch: targets ≥ 40px; hover-only affordances get a visible alternative.
- Use `dvh` for full-height layouts; `overflow-x: clip` on body.
