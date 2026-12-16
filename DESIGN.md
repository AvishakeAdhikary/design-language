# The design language

One identity for everything Avishake Adhikary builds: dark, precise, a little like an instrument
panel, with one red signal that means "this matters". It is taken from the portfolio
(`avishakeadhikary.github.io`), the **design authority**: its `globals.css` is the source, its
`/design/tokens.json` is the machine-readable export, and `tokens/` here is generated from it.

## Identity in one screen

| Element | Rule |
|---|---|
| Ground | Near-black warm neutral (`--background`), one elevation step (`--background-elevated`), translucent cards (`--card` + 1px `--border`) |
| Signal | `--signal` red is the only accent: focus rings, active states, key numbers, the `~/` logo caret. Never decorative wallpaper. |
| Type | JetBrains Mono for display, headings and UI; Inter for reading; Geist Mono for HUD labels (0.68rem, uppercase, 0.18em tracking) |
| Shape | Radius scale from `--radius` 0.75rem; pill buttons; `.panel` cards |
| Texture | 48px line grid (`bg-grid`), pointer spotlight on cards, optional CRT scanlines + vignette (setting) |
| Cursor | The crosshair set (`--cur`, `--cur-lock`, `--cur-press`, `--cur-hold`, `--cur-slide`), recolored per theme |
| Themes | Default "signal" (red); "phosphor" swaps the signal family to green. Dark only. |
| Motion | Full by default, game-like, compositor-only, delta-time; reduced only by an explicit setting |
| Voice | Plain words first ("Work", "Projects", "Contact"); playful metaphors as small mono subtitles only |

## Rules that make it work

1. **Human first, playful second.** Every playful frame wraps a real fact and plain navigation.
2. **Content is visible by default.** Animations start from a "before" state only when JS has
   marked the element and will play it; a CSS failsafe shows everything after 4 s.
3. **One signal.** If two things are red, one of them is wrong.
4. **Performance is part of the look.** No animation libraries, one shared rAF loop, at most one
   WebGL context, quality tiers that degrade effects and never content.
5. **Zero console noise**, AA contrast, visible focus, keyboard reachability, < 3 flashes/s.
6. **SVG first.** Icons, logos, diagrams and banners are SVG; motion is SVG + CSS, never a GIF.
7. **Real, not simulated.** Loading screens measure real work; nothing is a stub or a placeholder.

## Where to go next

- [PRINCIPLES.md](PRINCIPLES.md): how everything is built (and what wins when rules conflict)
- [GUIDE.md](GUIDE.md): new repos, existing repos, and prompts for AI agents
- [foundations/](foundations/color.md): color, type, shape, motion, performance, accessibility, responsive
- [components/](components/README.md): the primitives and how each behaves
- [recipes/](recipes/README.md): wiring for Next + Tailwind 4, Vue + Vite, vanilla WebGL, Worker SPAs
- [conventions/](conventions/README.md): testing, CI, dependencies, SEO, llms.txt, knowledge
- [divergences.md](divergences.md): where a site intentionally differs, and why
- [skills/](skills/apply-design/SKILL.md): the same rules packaged for AI agents
