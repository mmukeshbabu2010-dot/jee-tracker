import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { copyFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicOut = resolve(__dirname, "../public/og-image.png");
const miniAppOut = resolve(__dirname, "../mini-app/og-image.png");

const WIDTH = 1200;
const HEIGHT = 630;

function svg() {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#fde9d9"/>
  <circle cx="1090" cy="70" r="150" fill="#f7d3bb"/>
  <circle cx="90" cy="590" r="120" fill="#f9dcc8"/>
  <rect x="72" y="72" width="1056" height="486" rx="36" fill="#fffaf7" stroke="#f0d4c5" stroke-width="3"/>
  <rect x="120" y="128" width="84" height="84" rx="22" fill="#c2410c"/>
  <text x="162" y="170" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="46" fill="#ffffff">J</text>
  <text x="224" y="170" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="34" letter-spacing="2" fill="#c2410c">JEE TRACKER</text>
  <text x="120" y="322" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="76" fill="#2a170f">Track your JEE prep</text>
  <text x="120" y="400" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="600" font-size="32" fill="#6b4d3f">Syllabus progress, exam countdown, daily targets,</text>
  <text x="120" y="446" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="600" font-size="32" fill="#6b4d3f">chapter-wise theory, question and revision notes.</text>
  <rect x="120" y="486" width="336" height="56" rx="28" fill="#fff0e6" stroke="#e0bba6" stroke-width="2"/>
  <text x="288" y="514" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="24" fill="#c2410c">Offline-first · Free</text>
</svg>`,
  );
}

async function main() {
  mkdirSync(dirname(publicOut), { recursive: true });
  await sharp(svg()).png().toFile(publicOut);
  await copyFile(publicOut, miniAppOut);
  console.log(`wrote public/og-image.png and mini-app/og-image.png (${WIDTH}x${HEIGHT})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
