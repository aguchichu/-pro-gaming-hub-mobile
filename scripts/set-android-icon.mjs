import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.join(root, "icon.svg");
const svg = await fs.readFile(svgPath);
const androidRes = path.join(root, "android", "app", "src", "main", "res");

const densities = {
  "mipmap-mdpi": 48,
  "mipmap-hdpi": 72,
  "mipmap-xhdpi": 96,
  "mipmap-xxhdpi": 144,
  "mipmap-xxxhdpi": 192
};

for (const [folder, size] of Object.entries(densities)) {
  const dir = path.join(androidRes, folder);
  await fs.mkdir(dir, { recursive: true });
  await sharp(svg).resize(size, size, { fit: "contain" }).png().toFile(path.join(dir, "ic_launcher.png"));
}

// Use the branded PNG launcher icon instead of the generated placeholder adaptive icon.
const adaptive = path.join(androidRes, "mipmap-anydpi-v26", "ic_launcher.xml");
await fs.rm(adaptive, { force: true });

console.log("PGHM launcher icon installed in Android resources.");
