<p align="center"><img src=".github/banner.svg" alt="design-language: Tokens, motion, recipes, templates and agent skills, written down from the portfolio." width="100%"></p>

# design-language

The design language behind Avishake Adhikary's sites: a dark, signal-red, motion-first look
with real performance budgets, taken from the portfolio
([avishakeadhikary.github.io](https://avishakeadhikary.github.io)), which stays the authority.

- **[DESIGN.md](DESIGN.md)**: the identity and its rules on one page
- **[PRINCIPLES.md](PRINCIPLES.md)**: how everything is built: security, truth, a working
  product, SVG first, real loading, memory, GPU with CPU fallback, threads, performance
- **[GUIDE.md](GUIDE.md)**: using the kit in a new or existing repo, plus copy-paste prompts
  for AI agents
- **[tokens/](tokens/tokens.css)**: CSS variables (OKLCH + hex), a Tailwind 4 theme and JSON,
  generated from the portfolio's `/design/tokens.json`; never edited by hand
- **[foundations/](foundations/color.md)**, **[components/](components/README.md)**,
  **[recipes/](recipes/README.md)**, **[conventions/](conventions/README.md)**
- **[templates/](templates/)**: files every repo copies (maintenance workflow and script, test
  helpers, AGENTS.md/CLAUDE.md, Dependabot, the shared `FUNDING.yml`)
- **[skills/](skills/)**: the same knowledge for AI agents

## For AI agents

- Claude Code: `/plugin marketplace add AvishakeAdhikary/design-language`, then
  `/plugin install avishake-kit@avishake-kit`.
- With the `pkb` MCP server connected, these skills arrive automatically.
- Anything else: [llms.txt](llms.txt) and the raw Markdown files.

## Maintaining

```bash
npm run tokens -- --source ../avishakeadhikary.github.io/out/design/tokens.json   # or the live URL (default)
npm run banners   # README banners from templates/repos.json
npm run og        # social cards (SVG + PNG) for the websites in templates/repos.json
npm run check     # token drift, skill frontmatter, manifests, links, banners, cards, tests
```

## License

[CC BY 4.0](LICENSE): use it in personal and commercial work, change it, share it, **and credit it**
wherever your work is published or shared (a site footer, an about page, a README). The exact credit
line, and what the license does not cover (fonts, the owner's name and logos), are in
[ATTRIBUTION.md](ATTRIBUTION.md). Copies received before this change stay under the previous MIT license.
