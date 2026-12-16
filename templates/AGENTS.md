# AGENTS.md

Guide for any AI coding agent and human maintainer working on **<repo>**: <one sentence on what
it is>. `CLAUDE.md` imports this file.

## Stack and commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (runs `npm run knowledge` first if the site shows facts) |
| `npm run build` | Production build |
| `npm run lint` / `npm test` | Zero-warning lint / Playwright (3 engines + low-spec) |

## Design

Follows the design language (`design-language`: DESIGN.md, tokens/, recipes/). Tokens come from
`tokens/` copies; never retype a color, font or radius. Divergences are recorded in
`design-language/divergences.md` before they ship. Motion is Full by default; gate it only
through `motionReduced()` / `html[data-motion="reduced"]`.

## Facts

Facts come from the knowledge export (`scripts/sync-knowledge.mjs`, git-ignored output, one
adapter module). Never type a fact, date or count; report wrong facts for the knowledge base.

## Verify before finishing

Lint, build, tests (zero console noise, low-spec budget, social card), then run the production
build under its base path and use it; screenshots at 390 and 1440 px. Every bug gets a
regression test. Build rules: `design-language/PRINCIPLES.md`.

<!-- ecosystem:start -->
<!-- ecosystem:end -->
