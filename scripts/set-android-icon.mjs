import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.join(root, "www", "icon.svg");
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
  const png = await sharp(svg).resize(size, size, { fit: "contain" }).png().toBuffer();
  await fs.writeFile(path.join(dir, "ic_launcher.png"), png);
  await fs.writeFile(path.join(dir, "ic_launcher_round.png"), png);
}

// Remove adaptive placeholders so Android uses the branded PNGs for both icon variants.
for (const name of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
  await fs.rm(path.join(androidRes, "mipmap-anydpi-v26", name), { force: true });
}

console.log("PGHM branded launcher and round icons installed in Android resources.");
