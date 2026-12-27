#!/usr/bin/env python3
"""Fallback icon generator (CairoSVG + Pillow) used when sharp is unavailable.

Mirrors scripts/generate-icons.mjs exactly: same badge geometry, variants,
sizes and output paths. Requires: pip install cairosvg pillow
"""
import io
import struct
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets/logo"
PUBLIC_ICONS = ROOT / "public/icons"
ANDROID_ICONS = PUBLIC_ICONS / "android"
MOBILE_RESOURCES = ROOT / "mobile/resources"

VARIANTS = {
    "color": dict(bg="#FAF8F5", border="#C2410C", pill="#C2410C", jee="#FFFFFF", tick="#FFFFFF",
                  tracker="#292524", track="#E7E5E4", trackStroke="none", fill="#C2410C"),
    "monochrome": dict(bg="#FFFFFF", border="#D4D4D8", pill="#18181B", jee="#FFFFFF", tick="#FFFFFF",
                       tracker="#18181B", track="#E4E4E7", trackStroke="none", fill="#18181B"),
    "bw": dict(bg="#FFFFFF", border="#000000", pill="#000000", jee="#FFFFFF", tick="#FFFFFF",
              tracker="#000000", track="#FFFFFF", trackStroke="#000000", fill="#000000"),
    "negative": dict(bg="#000000", border="#000000", pill="#FFFFFF", jee="#000000", tick="#000000",
                     tracker="#FFFFFF", track="#000000", trackStroke="#FFFFFF", fill="#FFFFFF"),
}
VARIANTS["light"] = VARIANTS["monochrome"]
VARIANTS["dark"] = VARIANTS["negative"]


def badge_svg(v, size=120):
    stroke = '' if v["trackStroke"] == "none" else f' stroke="{v["trackStroke"]}" stroke-width="1.2"'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="{size}" height="{size}" fill="none">
  <rect x="2" y="2" width="116" height="116" rx="22" fill="{v['bg']}" stroke="{v['border']}" stroke-width="2.5"/>
  <rect x="22" y="24" width="76" height="36" rx="8" fill="{v['pill']}"/>
  <text x="58" y="49" text-anchor="middle" fill="{v['jee']}" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="800" letter-spacing="0.6">JEE</text>
  <path d="M80 31.5L82.5 34L87.5 28.8" stroke="{v['tick']}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="60" y="83" text-anchor="middle" fill="{v['tracker']}" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="-0.25">Tracker</text>
  <rect x="24" y="91" width="72" height="4" rx="2" fill="{v['track']}"{stroke}/>
  <rect x="24" y="91" width="48" height="4" rx="2" fill="{v['fill']}"/>
</svg>'''


def png_bytes(variant, size):
    return cairosvg.svg2png(bytestring=badge_svg(VARIANTS[variant], size).encode(),
                            output_width=size, output_height=size)


def padded_png(variant, size, ratio, background):
    inner = round(size * ratio)
    badge = Image.open(io.BytesIO(png_bytes(variant, inner))).convert("RGBA")
    canvas = Image.new("RGBA", (size, size), background)
    canvas.alpha_composite(badge, ((size - inner) // 2, (size - inner) // 2))
    out = io.BytesIO()
    canvas.save(out, format="PNG")
    return out.getvalue()


def solid_png(size, color):
    out = io.BytesIO()
    Image.new("RGBA", (size, size), color).save(out, format="PNG")
    return out.getvalue()


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    print(f"wrote {path.relative_to(ROOT)}")


def ico(entries):
    header = struct.pack("<HHH", 0, 1, len(entries))
    directory = b""
    offset = 6 + 16 * len(entries)
    body = b""
    for size, data in entries:
        directory += struct.pack("<BBBBHHII", size if size < 256 else 0, size if size < 256 else 0,
                                 0, 0, 1, 32, len(data), offset)
        body += data
        offset += len(data)
    return header + directory + body


def main():
    for name in ["color", "monochrome", "bw", "negative", "light", "dark"]:
        (ASSETS).mkdir(parents=True, exist_ok=True)
        write(ASSETS / f"jee-tracker-logo-{name}.svg", badge_svg(VARIANTS[name]).encode())
        write(ASSETS / f"jee-tracker-logo-{name}.png", png_bytes(name, 512))

    write(PUBLIC_ICONS / "icon-192.png", png_bytes("color", 192))
    write(PUBLIC_ICONS / "icon-512.png", png_bytes("color", 512))
    write(PUBLIC_ICONS / "icon-512-maskable.png", padded_png("color", 512, 0.82, (250, 248, 245, 255)))
    for size in (16, 32, 48):
        write(PUBLIC_ICONS / f"favicon-{size}.png", png_bytes("color", size))
    write(PUBLIC_ICONS / "apple-touch-icon.png", png_bytes("color", 180))
    write(ROOT / "public/favicon.ico", ico([(s, png_bytes("color", s)) for s in (16, 32, 48)]))

    densities = [("mdpi", 48, 108), ("hdpi", 72, 162), ("xhdpi", 96, 216),
                 ("xxhdpi", 144, 324), ("xxxhdpi", 192, 432)]
    for density, legacy, foreground in densities:
        mip = ANDROID_ICONS / f"mipmap-{density}"
        draw = ANDROID_ICONS / f"drawable-{density}"
        write(mip / "ic_launcher.png", png_bytes("color", legacy))
        write(mip / "ic_launcher_round.png", png_bytes("color", legacy))
        write(draw / "ic_launcher_foreground.png", padded_png("color", foreground, 0.66, (0, 0, 0, 0)))

    write(MOBILE_RESOURCES / "icon.png", png_bytes("color", 1024))
    write(MOBILE_RESOURCES / "icon-foreground.png", padded_png("color", 1024, 0.66, (0, 0, 0, 0)))
    write(MOBILE_RESOURCES / "icon-background.png", solid_png(1024, (250, 248, 245, 255)))
    write(ROOT / "mini-app/icon.png", png_bytes("color", 512))


if __name__ == "__main__":
    main()
