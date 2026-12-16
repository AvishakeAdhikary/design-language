# CI and GitHub Pages

## Addresses (owner rule)

Every site lives on GitHub Pages under the one origin `https://avishakeadhikary.github.io`:

| Repository | Address |
|---|---|
| `avishakeadhikary.github.io` (the portfolio, the design authority) | `https://avishakeadhikary.github.io` (the root) |
| any other repository `<repo>` | `https://avishakeadhikary.github.io/<repo>` (GitHub's project-site path) |

- The path segment is the repository name, exactly as GitHub serves it (case included:
  `/Neural-Nexus-Studios`, `/OS-Portfolio`, `/3D-Portfolio`, `/blog`, `/steam-profile-enhancer`,
  `/personal-knowledge-public`, `/design-language`). Renaming a repository changes its address.
- No custom domains and no other hosts for sites. Root-level files (`/robots.txt`, `/llms.txt`,
  `/.well-known/`) belong to the portfolio and cover every project site.
- A project site derives its base path from the repository name (Next.js `basePath`, Vite
  `base`, or relative URLs), and its canonical URL, sitemap and Open Graph URLs use the full
  address above.

## Workflows

- One deploy workflow per site: `push` to main, `workflow_dispatch` (the knowledge base and the
  fleet dispatch it), optional schedule. Jobs: check (lint, types, unit, `npm audit`) → build →
  e2e (+ low-spec) → deploy → optional live smoke test. Any red gate blocks the deploy.
- Least privilege: `permissions: contents: read` at the top; `pages: write` + `id-token: write`
  only on the deploy job. No secrets in public site workflows.
- Actions pinned by commit SHA with the version in a comment where a job holds a token.
- `actions/upload-pages-artifact` skips dotfiles unless `include-hidden-files: true` (needed for
  `.well-known/`).
- Sub-path sites (`/<repo>/`): every path relative or `basePath`-aware.
