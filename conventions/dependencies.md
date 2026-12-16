# Dependencies

- Current stable majors (Node 24+ in CI). A pin is allowed only with a written reason in
  `.github/update-policy.json` (`pins`), e.g. "ESLint 9: eslint-config-next's plugins crash on 10".
- `npm audit` at zero in every package folder; CI enforces it. Overrides only with a comment in
  AGENTS.md explaining the advisory and when to drop it.
- No unused dependencies; no animation libraries; no CSS-in-JS runtime.
- Install scripts allowed only for packages that need them (`allowScripts`).
- Vendored libraries (no-build sites) carry a manifest with versions and byte sizes.
