# Funding

Every repository shows the same "Sponsor" links. One file is the source:
[`templates/github/FUNDING.yml`](../templates/github/FUNDING.yml).

| Platform | Handle |
|---|---|
| GitHub Sponsors | `avishakeadhikary` |
| Patreon | `avishakeadhikary` |
| Ko-fi | `avishakeadhikary` |
| Buy Me a Coffee | `avishake69` |

## Rules

- Every repo, new ones included, has `.github/FUNDING.yml` identical to the canonical file.
  Never edit a copy: change the canonical file and let the copies follow.
- A new repo gets the file when it is created (the `new-site` skill, step 0).
- Funding links in page content (a site's support button, the profile README) use the same
  handles as this file.
- Funding links are public information. They are not facts about the owner's life, so they live
  here with the other cross-repo conventions, not in the knowledge base.

## How copies stay in sync

1. Locally, the workspace template tool copies the file into every repo and `--check` fails on
   drift.
2. In CI, each repo's `maintenance.yml` downloads the canonical file before every `deps` run and
   in its `funding` mode. A changed copy ships with the run (`funding` commits it on its own, with
   no deploy). `maintenance.mjs` always allows `.github/FUNDING.yml`, even in repos restricted to
   dependency files.
3. The owner dashboard's fleet page compares every repo's copy with the canonical file and shows
   drift. Its "Sync funding" button runs `maintenance.yml` in `funding` mode across the fleet.
4. The public knowledge export (`personal-knowledge-public`) is regenerated on every publish, so
   it carries the file through the knowledge base's `public-root/`.
