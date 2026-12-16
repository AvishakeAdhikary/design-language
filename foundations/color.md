# Color

Source: `tokens/tokens.css` (OKLCH, exact) and `tokens/tokens.hex.css` (hex fallbacks), both
generated from the portfolio. Never retype a value; import the token.

## Roles

| Token | Use |
|---|---|
| `--background` / `--background-elevated` | Page / raised surfaces (headers, sheets) |
| `--card` (+ `--border`) | Panels; translucent so the grid and spotlight show through |
| `--popover`, `--muted` | Menus; quiet fills (code, chips) |
| `--foreground` | Body text and headings |
| `--muted-foreground` | Secondary text (meta, captions) — AA on every surface |
| `--subtle-foreground` | HUD labels only (small caps, short) |
| `--border` / `--border-strong` | Hairlines / interactive outlines and focus-adjacent edges |
| `--signal` | The accent: primary actions, focus, active nav, key figures |
| `--signal-soft` / `--signal-pale` | Hover text on dark, link hover |
| `--signal-deep` | Underlines, scrollbars, quiet accent lines |
| `--signal-solid` + `--on-signal` | Filled red surfaces with text (selection, badges) |
| `--signal-glow` / `--signal-faint` | Glow shadows / spotlight and tinted fills |
| `--ring` | Focus outline color |
| `--success`, `--warning`, `--destructive` | Status only |
| `--tier-*` | Achievement tiers (bronze … allrounder); game UI only |

## Rules

- Dark only. A light variant is a recorded divergence (the blog), derived from the same signal.
- One accent. Status colors are for status, never decoration.
- Contrast: body text ≥ 4.5:1, large text and UI ≥ 3:1. `--muted-foreground` passes on all
  surfaces; `--subtle-foreground` is for HUD labels (short, uppercase) and decorative meta.
- Print and email: use `tokens.hex.css`; on white paper use `--signal-solid` for accents
  (`--signal` is tuned for dark grounds).
- Phosphor theme (`[data-theme="phosphor"]`) swaps only the signal family and cursors.
