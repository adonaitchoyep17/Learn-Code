import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function collectJsFiles(dir) {
  const entries = readdirSync(dir);
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      files.push(...collectJsFiles(fullPath));
    } else if (entry.endsWith(".js")) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = [
  ...collectJsFiles(path.join(backendRoot, "shared", "src")),
  ...collectJsFiles(path.join(backendRoot, "shared", "scripts")),
  ...collectJsFiles(path.join(backendRoot, "shared", "tests")),
  ...collectJsFiles(path.join(backendRoot, "learncode")),
  ...collectJsFiles(path.join(backendRoot, "academie")),
  ...collectJsFiles(path.join(backendRoot, "tests")),
];

let failed = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) {
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log(`Lint OK (${files.length} fichiers)`);
