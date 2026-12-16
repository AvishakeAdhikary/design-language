#!/usr/bin/env node
// repo-meta.mjs: GitHub description, topics and homepage for every repo in templates/repos.json.
//
//   node scripts/repo-meta.mjs           print the gh commands (dry run, the default)
//   node scripts/repo-meta.mjs --apply   run them (needs `gh auth login` as the owner)
//
// Topics are replaced as a set, so the manifest is the whole truth for a repo that lists them.
// A repo with no description or topics in the manifest is left exactly as it is on GitHub.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OWNER = "AvishakeAdhikary";
const apply = process.argv.includes("--apply");
const { repos } = JSON.parse(fs.readFileSync(path.join(ROOT, "templates/repos.json"), "utf8"));

for (const r of repos) {
  if (!r.description && !r.topics) continue;
  const args = ["repo", "edit", `${OWNER}/${r.repo}`];
  if (r.description) args.push("--description", r.description);
  if (r.homepage) args.push("--homepage", r.homepage);
  const steps = [args];
  if (r.topics) {
    // gh repo edit only adds topics; replace the set through the API instead.
    steps.push(["api", "-X", "PUT", `repos/${OWNER}/${r.repo}/topics`, ...r.topics.flatMap((t) => ["-f", `names[]=${t}`])]);
  }
  for (const s of steps) {
    console.log(`gh ${s.map((a) => (/[\s"']/.test(a) ? JSON.stringify(a) : a)).join(" ")}`);
    if (apply) execFileSync("gh", s, { stdio: ["ignore", "ignore", "inherit"] });
  }
}
if (!apply) console.log("\n(dry run: add --apply to run these)");
