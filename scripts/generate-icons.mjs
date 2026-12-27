import { execFileSync } from "node:child_process";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  // sharp has no native binary for some platforms (e.g. Android arm64).
  // Fall back to the equivalent CairoSVG/Pillow generator.
  console.warn("sharp unavailable; falling back to scripts/render-icons.py (pip install cairosvg pillow)");
  execFileSync("python3", [new URL("./render-icons.py", import.meta.url).pathname], { stdio: "inherit" });
  process.exit(0);
}
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const assetsDir = resolve(root, "assets/logo");
const publicIcons = resolve(root, "public/icons");
const androidIcons = resolve(publicIcons, "android");
const mobileResources = resolve(root, "mobile/resources");
for (const dir of [assetsDir, publicIcons, androidIcons, mobileResources]) {
  mkdirSync(dir, { recursive: true });
}

/**
 * JEE Tracker badge logo — the single source of truth for every raster below.
 * Geometry (120x120): cream rounded tile with a coloured border, an orange
 * "JEE" pill with a check tick, the "Tracker" wordmark, and a progress bar.
 * Variants only swap the palette; the drawing is identical.
 */
export const VARIANTS = {
  color: {
    bg: "#FAF8F5", border: "#C2410C", pill: "#C2410C", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#292524", track: "#E7E5E4", trackStroke: "none", fill: "#C2410C",
  },
  monochrome: {
    bg: "#FFFFFF", border: "#D4D4D8", pill: "#18181B", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#18181B", track: "#E4E4E7", trackStroke: "none", fill: "#18181B",
  },
  bw: {
    bg: "#FFFFFF", border: "#000000", pill: "#000000", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#000000", track: "#FFFFFF", trackStroke: "#000000", fill: "#000000",
  },
  negative: {
    bg: "#000000", border: "#000000", pill: "#FFFFFF", jee: "#000000", tick: "#000000",
    tracker: "#FFFFFF", track: "#000000", trackStroke: "#FFFFFF", fill: "#FFFFFF",
  },
};
VARIANTS.light = VARIANTS.monochrome;
VARIANTS.dark = VARIANTS.negative;

export function badgeSvg(v, size = 120) {
  const trackStroke = v.trackStroke !== "none" ? ` stroke="${v.trackStroke}" stroke-width="1.2"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none">
  <rect x="2" y="2" width="116" height="116" rx="22" fill="${v.bg}" stroke="${v.border}" stroke-width="2.5"/>
  <rect x="22" y="24" width="76" height="36" rx="8" fill="${v.pill}"/>
  <text x="58" y="49" text-anchor="middle" fill="${v.jee}" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="800" letter-spacing="0.6">JEE</text>
  <path d="M80 31.5L82.5 34L87.5 28.8" stroke="${v.tick}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="60" y="83" text-anchor="middle" fill="${v.tracker}" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="-0.25">Tracker</text>
  <rect x="24" y="91" width="72" height="4" rx="2" fill="${v.track}"${trackStroke}/>
  <rect x="24" y="91" width="48" height="4" rx="2" fill="${v.fill}"/>
</svg>`;
}

async function png(variant, size) {
  return sharp(Buffer.from(badgeSvg(VARIANTS[variant], size))).png().toBuffer();
}

async function writePng(variant, size, path) {
  writeFileSync(path, await png(variant, size));
  console.log(`wrote ${path.replace(`${root}/`, "")}`);
}

/** Centre the badge inside a larger square canvas (maskable / adaptive foreground). */
async function paddedPng(variant, size, innerRatio, background) {
  const inner = Math.round(size * innerRatio);
  const badge = await sharp(Buffer.from(badgeSvg(VARIANTS[variant], inner))).png().toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([{ input: badge, gravity: "centre" }])
    .png()
    .toBuffer();
}

/** Minimal PNG-in-ICO writer (16/32/48px entries). */
function ico(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  const parts = [header, dir];
  entries.forEach((pngData, i) => {
    const o = i * 16;
    const size = pngData.size;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(pngData.data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    parts.push(pngData.data);
    offset += pngData.data.length;
  });
  return Buffer.concat(parts);
}

async function main() {
  // Brand masters: SVG + 512px PNG for every variant.
  for (const name of ["color", "monochrome", "bw", "negative", "light", "dark"]) {
    writeFileSync(resolve(assetsDir, `jee-tracker-logo-${name}.svg`), badgeSvg(VARIANTS[name], 120));
    await writePng(name, 512, resolve(assetsDir, `jee-tracker-logo-${name}.png`));
  }

  // Web / PWA icons (full colour).
  await writePng("color", 192, resolve(publicIcons, "icon-192.png"));
  await writePng("color", 512, resolve(publicIcons, "icon-512.png"));
  writeFileSync(
    resolve(publicIcons, "icon-512-maskable.png"),
    await paddedPng("color", 512, 0.82, "#FAF8F5"),
  );
  console.log("wrote public/icons/icon-512-maskable.png");
  await writePng("color", 16, resolve(publicIcons, "favicon-16.png"));
  await writePng("color", 32, resolve(publicIcons, "favicon-32.png"));
  await writePng("color", 48, resolve(publicIcons, "favicon-48.png"));
  await writePng("color", 180, resolve(publicIcons, "apple-touch-icon.png"));

  const icoEntries = [];
  for (const size of [16, 32, 48]) icoEntries.push({ size, data: await png("color", size) });
  writeFileSync(resolve(root, "public/favicon.ico"), ico(icoEntries));
  console.log("wrote public/favicon.ico");

  // Android launcher icons (legacy 48dp + adaptive foreground 108dp), per density.
  const densities = [
    ["mdpi", 48, 108], ["hdpi", 72, 162], ["xhdpi", 96, 216],
    ["xxhdpi", 144, 324], ["xxxhdpi", 192, 432],
  ];
  for (const [density, legacy, foreground] of densities) {
    const mip = resolve(androidIcons, `mipmap-${density}`);
    const draw = resolve(androidIcons, `drawable-${density}`);
    mkdirSync(mip, { recursive: true });
    mkdirSync(draw, { recursive: true });
    writeFileSync(resolve(mip, "ic_launcher.png"), await png("color", legacy));
    writeFileSync(resolve(mip, "ic_launcher_round.png"), await png("color", legacy));
    writeFileSync(
      resolve(draw, "ic_launcher_foreground.png"),
      await paddedPng("color", foreground, 0.66, { r: 0, g: 0, b: 0, alpha: 0 }),
    );
    console.log(`wrote public/icons/android mipmap/drawable-${density}`);
  }

  // Capacitor asset inputs (1024px) for `capacitor-assets generate`.
  await writePng("color", 1024, resolve(mobileResources, "icon.png"));
  writeFileSync(
    resolve(mobileResources, "icon-foreground.png"),
    await paddedPng("color", 1024, 0.66, { r: 0, g: 0, b: 0, alpha: 0 }),
  );
  console.log("wrote mobile/resources/icon-foreground.png");
  writeFileSync(
    resolve(mobileResources, "icon-background.png"),
    await sharp({ create: { width: 1024, height: 1024, channels: 4, background: "#FAF8F5" } })
      .png()
      .toBuffer(),
  );
  console.log("wrote mobile/resources/icon-background.png");

  // Standalone mini-app icon (same brand badge).
  await writePng("color", 512, resolve(root, "mini-app/icon.png"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
