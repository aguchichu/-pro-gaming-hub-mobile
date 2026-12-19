import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "www");
const excludedDirectories = new Set([
  ".git", ".github", "node_modules", "android", "www", "scripts"
]);
const excludedFiles = new Set([
  "package.json", "package-lock.json", "capacitor.config.json",
  ".gitignore", "README.md", "LICENSE"
]);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

async function copyDirectory(source, destination) {
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const atRoot = source === root;
    if (atRoot && entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
    if (atRoot && entry.isFile() && excludedFiles.has(entry.name)) continue;

    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await mkdir(to, { recursive: true });
      await copyDirectory(from, to);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

await copyDirectory(root, output);
console.log("PGHM web assets copied to ./www");
