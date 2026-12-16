# Using design-language

How to start a new repository with this kit, how to bring an existing one in line, and short
prompts you can give an AI coding agent ("vibecoding") that produce work that meets these
rules. Read [PRINCIPLES.md](PRINCIPLES.md) (how things are built) and
[DESIGN.md](DESIGN.md) (how they look) first. They are short.

## 0. Give your agent the kit

Use one of these:

- **Claude Code:** `/plugin marketplace add AvishakeAdhikary/design-language`, then
  `/plugin install avishake-kit@avishake-kit`.
- **The `pkb` MCP server**, if connected: the skills arrive automatically.
- **Any other tool:** point it at [llms.txt](llms.txt) or the raw files on
  `raw.githubusercontent.com/AvishakeAdhikary/design-language/main/`.

**License:** CC BY 4.0. A project that is not Avishake Adhikary's own must show the credit line
from [ATTRIBUTION.md](ATTRIBUTION.md) (footer or README); agents add it as part of the change.

Clone the repos side by side in one folder. Relative paths such as `../design-language` and
`../personal-knowledge-public` then work as written, and so do the generators here (banners,
social cards).

## 1. A new repository

1. **Name and address.** The repository name is the URL path:
   `https://avishakeadhikary.github.io/<repo>/`. Only the portfolio sits at the root.
2. **Register it** in [`templates/repos.json`](templates/repos.json):
   - `kind`, `tagline` (only what the README will state), `tags`, `url`, `description`
     and `topics`;
   - for a website, `"og": { "png": "<public dir>/og.png" }`.
   Then run `npm run banners` (README banner), `npm run og` (social card) and, once the repo
   exists on GitHub, `npm run repo-meta -- --apply` (description, topics, homepage).
3. **Copy the templates** (copied, never imported):
   - [`templates/AGENTS.md`](templates/AGENTS.md) and [`templates/CLAUDE.md`](templates/CLAUDE.md):
     fill in the repo line and keep the ecosystem markers;
   - `templates/gitignore.base` between its markers in `.gitignore`;
   - `templates/github/FUNDING.yml` to `.github/FUNDING.yml`, unchanged;
   - `templates/workflows/maintenance.yml` and `templates/scripts/maintenance.mjs`;
   - `update-policy.example.json` to `.github/update-policy.json`;
   - `templates/tests/*`: `serve.mjs`, `lowspec.mjs`, `routes.mjs`, `og.mjs`.

   With the full workspace, add the repo to the sync lists so later template changes reach
   it automatically.
4. **Pick the recipe** for the stack ([recipes/README.md](recipes/README.md)). Copy the
   tokens and the shared runtime from `recipes/shared/`:
   - `ticker.js`, `quality.js` and `settings.js`;
   - `motion.css` + `motion.js`;
   - `loader.js` for any loading screen;
   - `scope.js` for cleanup.
5. **Add facts only from the knowledge export** (the `use-personal-knowledge` skill and
   [conventions/knowledge-consumer.md](conventions/knowledge-consumer.md)). Ask the owner to
   add the repo to `consumers` and `fleet` in the knowledge base's `pkb.config.yaml`.
6. **Make it findable:**
   - the social-card tags ([components/opengraph.md](components/opengraph.md));
   - SEO ([conventions/seo.md](conventions/seo.md));
   - `llms.txt` if the site carries facts ([conventions/llms-txt.md](conventions/llms-txt.md)).
7. **CI and tests:**
   - a Pages deploy gated by checks ([conventions/ci-pages.md](conventions/ci-pages.md));
   - Playwright in three engines plus low-spec, with zero console noise
     ([conventions/testing.md](conventions/testing.md));
   - `checkSocialCard` on every route.
8. **Use the real product** before calling it done: build it, serve it under its base path,
   click through it and take screenshots at 390 and 1440 px.
9. **Nothing is committed or pushed** without the owner's go.

### A desktop app

The same rules apply; only the wiring differs:

- **Colors:** from `tokens/tokens.json` (hex values), converted to the platform's resources,
  for example a WinUI `ResourceDictionary`.
- **Fonts and motion:** the same fonts (JetBrains Mono, Inter, Geist Mono, all OFL) and the
  same motion rules.
- **Rendering and threading:** GPU rendering with a software fallback, and UI-thread
  discipline, as in [PRINCIPLES.md](PRINCIPLES.md) §9–10.
- **Store and README:** the store listing's facts come from the knowledge base. The README
  banner and social card come from `repos.json` like any other repo.

## 2. An existing repository

1. **Read before you touch.** Read the repo's `AGENTS.md`, its row in
   [divergences.md](divergences.md), and its checks. Run them once to get a baseline, so you
   know what was already red.
2. **Audit against [PRINCIPLES.md](PRINCIPLES.md)**, and list findings with `file:line`.
   Typical findings:
   - stubs, fake counters or timed "loading" screens;
   - GIFs, or raster icons where SVG fits;
   - deprecated config (for example TypeScript `baseUrl`);
   - listeners, timers or workers that are never released;
   - hard-coded facts;
   - a missing social card;
   - `prefers-reduced-motion` read directly;
   - animation libraries;
   - more than one WebGL context.
3. **Fix with small, targeted diffs.** Don't rewrite whole files. Keep the site's own
   character, and record any difference from the portfolio in `divergences.md` before it
   ships.
4. **Change the design here first.** Tokens and kit files are copies: change them in
   design-language, then copy them again.
5. **Upgrade dependencies** only through `.github/update-policy.json` and
   `maintenance.yml`. A pin needs a reason.
6. **Prove it.** Every bug gets a regression test that fails before the fix. Then run the
   real product as in step 8 above.
7. **One exception:** `steam-profile-enhancer` is a finished reference implementation.
   Only dependency updates and its maintenance workflow are allowed there; never change its
   source, look or behaviour.

## 3. Prompts

Paste one, then fill in the angle brackets. Each one works in any repo of the ecosystem once
the agent has the kit (step 0).

**New site**
> Create a new site `<repo>`: `<one sentence>`. Use the design-language kit (new-site skill)
> and follow GUIDE.md › A new repository and PRINCIPLES.md. Facts only from the knowledge
> export; ask me for anything missing. Run it for real, show me 390 and 1440 px screenshots,
> don't commit.

**Restyle an existing site**
> Bring this repo in line with design-language (apply-design skill). Keep its recorded
> divergences, change nothing else, and show me before and after screenshots at 390 and
> 1440 px.

**Audit**
> Audit this repo against design-language/PRINCIPLES.md. List every violation with file:line
> and the rule it breaks, then fix them in small diffs, each with a regression test. Verify
> by running the real app.

**Real loading screen**
> Replace any timed or simulated loading in this repo with recipes/shared/loader.js. The
> progress must come from real bytes, fonts, image decodes and code chunks. Add a test that
> holds a request and proves the screen waits for it.

**Memory**
> Find leaks: listeners, timers, observers, workers, object URLs or GPU resources that
> nothing releases. Give each view a scope() from recipes/shared/scope.js, closed on unmount.
> Add a test that opens and closes the view repeatedly and checks the heap returns to
> baseline.

**Performance pass**
> Profile this site on the low-spec project (CPU 4x slower, software GL). Fix the measured
> bottleneck, move heavy work off the main thread, and keep every budget in
> foundations/performance.md. Report before and after numbers.

**SVG and motion**
> Replace GIFs and raster icons with SVG: animated SVG with CSS for motion, WebM/MP4 for
> footage. Keep the owner's own artwork as it is unless I approve a conversion.

**Dependencies**
> Update dependencies to the latest stable versions (check npm and the release notes; don't
> recall versions). Fix deprecations the documented way, without silencing them, and run
> every gate.

**Social card**
> Give this site a social card: an `og` entry in design-language/templates/repos.json,
> `npm run og`, the meta tags from components/opengraph.md, and checkSocialCard in the tests.

**Desktop app**
> Build `<app>` as a `<WinUI 3 / other>` desktop app in the design language. Render on the GPU
> with a software fallback (WARP), recover from device loss, keep I/O off the UI thread with
> cancellation, and release every resource on close. Store facts come from the knowledge
> base.

**Before you finish (add to any prompt)**
> Before you finish: lint, types, build, all tests (three engines and low-spec), zero console
> output. Then run the production build under its base path and click through it. Don't
> commit until I say so.
