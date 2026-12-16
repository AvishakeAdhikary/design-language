# Components

The portfolio implements these in React (`src/components/ui`, shadcn/ui primitives restyled to the
tokens). Other stacks re-create them from this spec; there is no shared component package on
purpose (each site owns its code; the tokens and these rules keep them consistent).

| Component | Spec |
|---|---|
| [Button](button.md) | Pill, signal primary with glow, outline/glass/ghost/link variants |
| [Panel and card](panel.md) | `.panel`, spotlight, HUD title |
| [Header](header.md) | Fixed `h-14`, blurred, `~/name` caret logo, palette + settings + résumé |
| [Dialog](dialog.md) | Native `<dialog>`: center, sheet, bare |
| [Form controls](controls.md) | Diamond range, themed checkbox/radio, inputs |
| [Feedback](feedback.md) | Toasts, HUD labels, status |
| [Command palette](command-palette.md) | ⌘K / Ctrl+K, keyboard-first |
| [Code and diagrams](code.md) | Shiki palette from the signal tokens, Mermaid theme, strict-CSP rendering |
| [README banner](banner.md) | `.github/banner.svg` in every repo, generated from `templates/repos.json` |
| [Social card](opengraph.md) | Open Graph image from SVG (`scripts/og.mjs` or `opengraph-image.tsx`), meta tags, `checkSocialCard` test |
