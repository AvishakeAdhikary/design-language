# Type

| Role | Family | Token | Notes |
|---|---|---|---|
| Display, headings, UI | JetBrains Mono (variable) | `--font-display`, `--font-mono` | Headings: `letter-spacing: -0.035em`, `text-wrap: balance` |
| Body, long reading | Inter (variable) | `--font-sans` | 16px base, line-height ~1.6 for prose |
| HUD labels, terminal | Geist Mono | `--font-hud` | 0.68rem, uppercase, `letter-spacing: 0.18em`, `--subtle-foreground` (the `hud` utility) |

- Self-host every font (`@fontsource-variable/*` or `next/font/local`); no third-party font CDNs.
  Preload only the fonts above the fold.
- Code, kbd, samp, pre use the mono family.
- Links in running text: `link-mono` (mono, dotted underline in `--signal-deep`, hover
  `--signal-pale`).
- The `~/name` caret logo: mono, the `~/` in `--signal`.
- Numbers that matter (metrics, stats) may use the display face at larger size with `glow`.
