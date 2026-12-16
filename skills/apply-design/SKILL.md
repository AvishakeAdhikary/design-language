---
name: apply-design
description: Apply Avishake Adhikary's design language (signal-red dark UI, JetBrains Mono/Inter/Geist Mono, HUD labels, motion-first with quality tiers) to a new or existing web UI. Use when styling, restyling or reviewing any page or component in Avishake's repos.
---

# Apply the design language

1. Read `DESIGN.md`, then the relevant `foundations/*.md` and `components/*.md` in the
   design-language repo (raw files are fine: https://raw.githubusercontent.com/AvishakeAdhikary/design-language/main/DESIGN.md).
2. Copy tokens, don't retype them: `tokens/tokens.css` (+ `tailwind4-theme.css` for Tailwind 4,
   `tokens.hex.css` for print/canvas). Pick the recipe for the stack in `recipes/`.
3. Check the site's row in `divergences.md`; keep its recorded differences, nothing else.
   Read `PRINCIPLES.md` too: the owner's brand and facts outrank any restyle, and the build rules
   (SVG first, real loading screens, cleanup, GPU with CPU fallback, threads) apply to every change.
4. Apply the rules:
   - one accent (`--signal`); status colors only for status;
   - JetBrains Mono for display/UI, Inter for reading, Geist Mono HUD labels as small subtitles;
   - `.panel` cards, pill buttons, native `<dialog>`, the global focus ring;
   - content visible by default; reveal with the fail-safe; compositor-only animation on the
     shared ticker; Full motion by default with a Reduced/Performance setting;
   - quality tiers for heavy effects; at most one WebGL context;
   - SVG for icons, logos and diagrams; SVG + CSS animation instead of GIFs; a social card
     (`components/opengraph.md`).
5. Credit: if the project is not Avishake Adhikary's own, add the credit line from
   `ATTRIBUTION.md` (CC BY 4.0) to its footer or README.
6. Verify: zero console warnings, AA contrast, keyboard path, low-spec budget, screenshots at
   390 and 1440 px. Never change the portfolio (`avishakeadhikary.github.io`) design without
   the owner's approval: it is the authority.
