# Consuming the knowledge export

- Copy `sync-knowledge.mjs` (shipped with the export at `v1/client/`) into `scripts/`. Run it
  before `dev` and `build` with the files the site needs; output to a git-ignored folder.
  `--copy <path>=<dest>` places a file at a fixed path (e.g. the résumé PDF).
- Every file is sha256-checked against the manifest; a failure fails the build, so the last
  deploy stays live. A local unapproved preview (`PKB_ALLOW_PREVIEW=1`) is refused in CI.
- One adapter module maps the export to the site's own types; components never read raw JSON.
  Unknown categories or missing ids throw.
- Escape every string before it reaches HTML. Never hard-code a fact, count or date that the
  export has. Site-only content (photos, music, curated links) stays in the site.
- Subscribe the site to exactly the files it syncs in the knowledge base's `pkb.config.yaml`,
  so publishes rebuild only the affected sites.
