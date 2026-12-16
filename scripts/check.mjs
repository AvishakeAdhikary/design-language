#!/usr/bin/env node
// check.mjs: the repo's own gate (CI and before every change).
//   - tokens/ matches what tokens/tokens.json generates
//   - every skill has name + description frontmatter and its name matches its folder
//   - skills/index.json (checksums the pkb MCP server verifies) is current
//   - plugin and marketplace manifests parse and point at real paths
//   - every relative Markdown link resolves
//   - llms.txt lists files that exist
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const problems = [];
const rel = (p) => path.relative(ROOT, p).replaceAll("\\", "/");

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const files = walk(ROOT);

try {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "build-tokens.mjs"), "--check"], { stdio: "pipe" });
} catch (e) {
  problems.push(String(e.stderr || e.message).trim());
}

try {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "skills-index.mjs"), "--check"], { stdio: "pipe" });
} catch (e) {
  problems.push(String(e.stderr || e.message).trim());
}

for (const dir of fs.readdirSync(path.join(ROOT, "skills"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
  const f = path.join(ROOT, "skills", dir, "SKILL.md");
  if (!fs.existsSync(f)) {
    problems.push(`skills/${dir}: no SKILL.md`);
    continue;
  }
  const m = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n/);
  const fm = Object.fromEntries((m?.[1] ?? "").split("\n").map((l) => l.match(/^(\w[\w-]*):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]]));
  if (fm.name !== dir) problems.push(`skills/${dir}/SKILL.md: name must be "${dir}"`);
  if (!fm.description || fm.description.length < 40) problems.push(`skills/${dir}/SKILL.md: description missing or too short`);
}

for (const f of [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"]) {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
    if (!j.name) problems.push(`${f}: no name`);
    for (const p of j.plugins ?? []) if (!fs.existsSync(path.join(ROOT, p.source))) problems.push(`${f}: plugin source ${p.source} missing`);
  } catch (e) {
    problems.push(`${f}: ${e.message}`);
  }
}

for (const f of files.filter((p) => p.endsWith(".md"))) {
  const text = fs.readFileSync(f, "utf8").replace(/```[\s\S]*?```/g, "");
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const p = path.resolve(path.dirname(f), decodeURI(target.split("#")[0]));
    if (!fs.existsSync(p)) problems.push(`${rel(f)}: broken link ${target}`);
  }
}

const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
for (const [, target] of llms.matchAll(/\]\((?!https?:)([^)]+)\)/g)) if (!fs.existsSync(path.join(ROOT, target))) problems.push(`llms.txt: ${target} missing`);

// This repo carries the shared funding file like every other repo (conventions/funding.md).
const funding = fs.readFileSync(path.join(ROOT, "templates/github/FUNDING.yml"), "utf8");
if (!/^github: \[[a-z0-9-]+\]$/m.test(funding)) problems.push("templates/github/FUNDING.yml: no github sponsors entry");
const ownFunding = path.join(ROOT, ".github/FUNDING.yml");
if (!fs.existsSync(ownFunding) || fs.readFileSync(ownFunding, "utf8") !== funding) problems.push(".github/FUNDING.yml differs from templates/github/FUNDING.yml");

if (problems.length) {
  console.error(`check failed:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`check ok: ${files.length} files`);
