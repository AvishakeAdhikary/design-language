# README banner

Every repository opens its README with one banner, `.github/banner.svg`, committed in that
repository. It is generated, never drawn by hand:

```sh
node scripts/banner.mjs            # every repo cloned next to design-language
node scripts/banner.mjs --only blog
node scripts/banner.mjs --check    # part of npm run check
```

The text for each repo lives in [`templates/repos.json`](../templates/repos.json): `repo`,
optional `title` (the site's own name, e.g. `monolog`), `kind` (HUD label), `tagline` (one or two
lines; it states what the repo is, using only facts its README already states), `tags` (stack,
one line) and `url` (the live address, or `private repository`). `dir` points at the folder where
a generated repo's files are authored (`personal-knowledge-public` → the knowledge base's
`public-root/`).

## Anatomy (1280 × 320)

| Part | Spec |
|---|---|
| Card | `--background`, 24px radius, 1px `--border-strong`, the 48px line grid, signal glow top-left |
| HUD label | `// kind`, Geist Mono 14px, uppercase, 0.18em tracking, `--subtle-foreground` |
| Title | `~/` in `--signal` + the name in `--foreground` + a blinking `_` caret; JetBrains Mono 700, -0.035em, 64px or smaller to fit |
| Tagline | Inter 22px, `--muted-foreground`, at most two lines |
| Tags | HUD chips, 26px pills with a `--border-strong` outline |
| URL | Bottom right, Geist Mono 12px, `--subtle-foreground` |
| Node graph | Right column; edges draw in once (`stroke-dasharray` on `pathLength="1"`), one hub node in signal with a pulse ring. Seeded by the repo name, so each repo's graph is its own and stable |
| CRT | Scanlines at 16% and a vignette, as on the sites |

## Rules

- All text is outlined to paths from the design language's own fonts: GitHub shows README
  images as `<img>`, which cannot load fonts, so live text would fall back to whatever the viewer has.
- Colors are read from `tokens/tokens.hex.css`; a token change regenerates every banner the same way.
- Motion (draw-in, caret, pulse) is CSS inside the SVG and compositor-only. The final frame is the
  static state, so a viewer that ignores animation shows the finished banner.
- Markup in the README:

  ```html
  <p align="center"><img src=".github/banner.svg" alt="<title>: <tagline>" width="100%"></p>
  ```

- The profile repository (`AvishakeAdhikary`) keeps its own animated banner.
