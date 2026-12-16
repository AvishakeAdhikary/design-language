---
name: new-site
description: Scaffold a new website or web app in Avishake Adhikary's ecosystem with the design language, knowledge-base facts, tests, CI, GitHub Pages deploy and the maintenance workflow already wired. Use when starting a new repo or page project in this ecosystem.
---

# Start a new site

Read `PRINCIPLES.md` (how things are built, in priority order) and `GUIDE.md` › A new
repository in the design-language repo first; this skill is the short form.

0. Address: the site will live at `https://avishakeadhikary.github.io/<repo>` (the repository name
   is the path; only the portfolio sits at the root). Set the base path from the repo name
   (`conventions/ci-pages.md`). Copy `templates/github/FUNDING.yml` to `.github/FUNDING.yml`
   unchanged (`conventions/funding.md`).
1. Choose the recipe (`recipes/README.md`): Next + Tailwind 4 (default for content sites),
   Vue + Vite, vanilla WebGL, or Worker SPA for private tools.
2. Copy from `templates/`: `AGENTS.md` + `CLAUDE.md` (fill in the repo line; keep the ecosystem
   markers), `workflows/maintenance.yml`, `scripts/maintenance.mjs`, `update-policy.example.json`
   → `.github/update-policy.json`, `github/dependabot.yml` → `.github/`, `gitignore.base` (between
   its markers in `.gitignore`), `tests/serve.mjs`, `tests/lowspec.mjs`, `tests/og.mjs`
   (+ `routes.mjs` for route smoke tests). Register the repo in `templates/repos.json` and run
   `npm run banners` and `npm run og` there (README banner + social card).
3. Design: tokens + fonts + `recipes/shared/*` per the recipe (see the `apply-design` skill).
   Loading screens use `loader.js` (real bytes, fonts, decodes, chunks; never timers); every view
   releases what it allocates through `scope.js`. SVG for icons, logos and motion; no GIFs.
4. Facts: if the site shows anything about Avishake or Neural Nexus Studios, follow the
   `use-personal-knowledge` skill. Never type facts.
5. CI: a deploy workflow per `conventions/ci-pages.md` with `workflow_dispatch`; ask the owner
   to add the repo to the knowledge base's `consumers` and `fleet` in `pkb.config.yaml`.
6. Tests per `conventions/testing.md`: three engines, zero console, low-spec, axe.
7. Social card on every page (`components/opengraph.md`, `checkSocialCard` in the tests);
   `llms.txt` per `conventions/llms-txt.md` if the site carries facts.
7a. Done means the real product works: build, serve under the base path, click through it,
   screenshots at 390 and 1440 px. No stubs or placeholders anywhere.
7b. Credit: if the project is not Avishake Adhikary's own, show the credit line from
   `ATTRIBUTION.md` (CC BY 4.0) in the footer or README.
8. Nothing is committed or pushed without the owner's go.
