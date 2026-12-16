# Maintenance

Every repo has `.github/workflows/maintenance.yml` and `scripts/maintenance.mjs`, copied from
[templates/](../templates/workflows/maintenance.yml) (copy, don't import; the workspace's
template sync reports drift). Settings live in `.github/update-policy.json`:

```json
{ "node": 24, "pins": { "eslint": { "major": 9, "reason": "…" } }, "hold": {},
  "gates": ["npm run lint", "npm run build", "npm test"], "deploy_workflow": "deploy.yml" }
```

- `mode=deps`: update within the policy, run every gate. Green → commit to main and dispatch the
  deploy. Red → open a pull request with the log; nothing deploys.
- `mode=rebuild`: dispatch the deploy only.
- Only the owner (immutable id 32614982) or the owner's `pkb-dispatch` App may run it; the
  dashboard's fleet button dispatches it through the knowledge base's `fleet.yml`.
- A repo restricted to dependency-only changes sets `restricted_to` (allowed paths).
