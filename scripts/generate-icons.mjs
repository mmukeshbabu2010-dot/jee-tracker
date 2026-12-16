import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, "../public/icons");
mkdirSync(outDir, { recursive: true });

function svg(size, maskable = false) {
  const pad = maskable ? Math.round(size * 0.18) : Math.round(size * 0.1);
  const inner = size - pad * 2;
  const r = Math.round(size * 0.18);
  const fontSize = Math.round(inner * 0.62);
  const y = Math.round(size / 2 + fontSize * 0.35);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#3b5bdb"/>
  <text x="50%" y="${y}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${fontSize}" fill="#ffffff">J</text>
</svg>`,
  );
}

async function main() {
  const jobs = [
    { name: "icon-192.png", size: 192, maskable: false },
    { name: "icon-512.png", size: 512, maskable: false },
    { name: "icon-512-maskable.png", size: 512, maskable: true },
  ];
  for (const job of jobs) {
    await sharp(svg(job.size, job.maskable)).png().toFile(resolve(outDir, job.name));
    console.log(`wrote ${job.name}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
