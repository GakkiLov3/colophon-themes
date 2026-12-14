#!/usr/bin/env node
/**
 * Sync colophon-themes/_shared/* into every themes/<id>/src/_colophon/.
 * --check verifies byte-for-byte equality without writing (used by CI).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharedDir = path.join(root, "_shared");
const themesDir = path.join(root, "themes");
const check = process.argv.includes("--check");

function listFiles(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, base));
    else out.push(path.relative(base, full));
  }
  return out.sort();
}

const sharedFiles = listFiles(sharedDir);
if (sharedFiles.length === 0) {
  console.error("No files found under _shared/");
  process.exit(1);
}

const themeIds = fs
  .readdirSync(themesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(themesDir, entry.name, ".site.json")))
  .map((entry) => entry.name)
  .sort();

let drift = 0;
for (const id of themeIds) {
  const destDir = path.join(themesDir, id, "src", "_colophon");
  const destFiles = listFiles(destDir);
  const expected = new Set(sharedFiles);
  for (const rel of sharedFiles) {
    const src = path.join(sharedDir, rel);
    const dest = path.join(destDir, rel);
    if (!check) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
      continue;
    }
    if (!fs.existsSync(dest)) {
      console.error(`[drift] ${id}: missing src/_colophon/${rel}`);
      drift += 1;
      continue;
    }
    if (!fs.readFileSync(src).equals(fs.readFileSync(dest))) {
      console.error(`[drift] ${id}: src/_colophon/${rel} differs from _shared/${rel}`);
      drift += 1;
    }
  }
  if (check) {
    for (const rel of destFiles) {
      if (!expected.has(rel)) {
        console.error(`[drift] ${id}: extra file src/_colophon/${rel}`);
        drift += 1;
      }
    }
  } else {
    for (const rel of destFiles) {
      if (!expected.has(rel)) fs.rmSync(path.join(destDir, rel));
    }
  }
  console.log(`${check ? "checked" : "synced"} ${id} (${sharedFiles.length} files)`);
}

if (check && drift > 0) {
  console.error(`\nKit drift detected (${drift} issue(s)). Run: pnpm sync:kit`);
  process.exit(1);
}
