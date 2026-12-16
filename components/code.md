# Code and diagrams

The portfolio has no code blocks of its own, so this palette is built from the signal tokens
for every site that shows code or diagrams (first used by the dashboard's blog preview).

## Code blocks

Use Shiki's css-variables theme, `createCssVariablesTheme({ variablePrefix: "--code-" })`,
with the JavaScript regex engine, so no WebAssembly is needed and the CSP needs no
`wasm-unsafe-eval`. Map the theme's variables to tokens:

| Variable | Token | Typical tokens |
|---|---|---|
| `--code-foreground` | `--foreground` | identifiers |
| `--code-background` | `--background-elevated` | block background |
| `--code-token-keyword` | `--signal-soft` | `def`, `import`, `return` |
| `--code-token-function` | `--signal-pale` | function names |
| `--code-token-string`, `--code-token-string-expression` | `--success` | strings |
| `--code-token-constant` | `--warning` | numbers, constants, types |
| `--code-token-parameter` | `--foreground` | parameters |
| `--code-token-comment` | `--subtle-foreground` | comments (AA on the block background) |
| `--code-token-punctuation` | `--muted-foreground` | brackets, operators |
| `--code-token-link` | `--signal-soft` | links |
| `--code-ansi-*` | signal / success / warning / foreground families | terminal output |

Block rules:

- The block is a panel: 1px `--border`, `--radius-lg`, `--background-elevated` background.
- Show the language as a HUD label (`// python`) in the top-left corner.
- Make the block focusable (`tabindex="0"`) so keyboard users can scroll it, with the standard
  focus ring.
- Inline `code`: `--muted` background, mono at 0.85em, no highlighting.

## Mermaid diagrams

Use theme `base` with `themeVariables` from the hex tokens, because Mermaid's color math needs
hex. Set the font to JetBrains Mono and keep `securityLevel: "strict"`. Map the variables like
this:

- **Nodes:** `--muted` fill, `--signal` border, `--foreground` text.
- **Secondary nodes:** `#2a2222` fill, `--signal-soft` border.
- **Lines:** `--muted-foreground`. Clusters use the `--background-elevated` fill with a
  `#4a4242` border.
- **Notes:** `--muted` fill with a `--warning` border.
- **Sequence diagrams:** actors are styled like nodes; activations use the `--signal-soft`
  border.
- **Pie, git and gantt series:** signal, signal-pale, warning, success, signal-deep,
  muted-foreground.

The reference implementation is `personal-knowledge-base/dashboard/web/src/lib/diagram-theme.ts`.

Under a strict CSP (`style-src 'self'`), Mermaid's inline `<style>` is refused. Don't loosen
the page's CSP. Instead:

1. Render in a same-origin frame that has its own narrow CSP (inline styles allowed, no
   network access, `frame-ancestors 'self'`). The frame must be laid out but invisible: Mermaid
   measures text, so a `display:none` frame fails.
2. Parse the returned SVG with `DOMParser`. Remove `<script>`, event handlers and external
   `href` values.
3. Mount the SVG in a shadow root, and apply its CSS through `adoptedStyleSheets`.

On a static site that already allows inline styles (as the blog does), render Mermaid in the
page directly with the same theme. If a diagram fails to parse, its source stays visible as a
code block.
