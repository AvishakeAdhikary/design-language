#!/usr/bin/env node
// skills-index.mjs: writes skills/index.json, the list the pkb MCP server fetches from this site
// ({ name, path, sha256 } per skill; sha256 of the SKILL.md text with LF line endings). Clients
// refuse any skill whose content does not match. `--check` fails if the file is stale.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve(import.meta.dirname, "..", "skills");
const skills = fs
  .readdirSync(DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(DIR, e.name, "SKILL.md")))
  .map((e) => e.name)
  .sort()
  .map((name) => {
    const text = fs.readFileSync(path.join(DIR, name, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
    return { name, path: `${name}/SKILL.md`, sha256: createHash("sha256").update(text).digest("hex") };
  });
const out = JSON.stringify({ format: "dl-skills/1", skills }, null, 2) + "\n";
const file = path.join(DIR, "index.json");
if (process.argv.includes("--check")) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") : "";
  if (cur !== out) {
    console.error("skills/index.json is stale: run npm run skills-index");
    process.exit(1);
  }
} else {
  fs.writeFileSync(file, out);
  console.log(`wrote skills/index.json (${skills.length} skills)`);
}
