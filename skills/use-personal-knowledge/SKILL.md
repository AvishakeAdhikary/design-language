---
name: use-personal-knowledge
description: Read facts about Avishake Adhikary and Neural Nexus Studios from the approved public knowledge export (or the pkb MCP server) instead of typing them, and handle privacy correctly. Use whenever a page, document or answer needs Avishake's experience, projects, skills, publications, certifications, contact or studio details.
---

# Use the personal knowledge base

- **Source of truth.** Public facts: https://avishakeadhikary.github.io/personal-knowledge-public/
  (`index.json`, `v1/*.json`, `v1/llms/*.md`, `v1/types/knowledge.d.ts`). With the `pkb` MCP
  server connected, use `pkb_query` (one call returns a whole subgraph) and `catalog` instead.
- **In a site build**: `scripts/sync-knowledge.mjs` (from `v1/client/`) with the needed files,
  sha256-checked, into a git-ignored folder; one adapter module; escape strings; derive counts
  and dates (see `conventions/knowledge-consumer.md`).
- **Never invent** a date, metric, employer, title, skill, issuer or description. If a fact is
  missing or wrong, say so and ask the owner; the fix goes into `personal-knowledge-base`.
- **Privacy.** Unknown visibility is private. Never output the phone number or the birth year;
  the birthday is "15 March". Photos may be shown, not used for training or likeness generation.
  Embargoed records appear in the export on their date; never pre-publish them.
- **Changes** to facts are proposals (a PR or the dashboard); only the owner approves and
  publishes. Never record an approval.
