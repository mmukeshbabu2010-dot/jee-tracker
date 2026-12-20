/*!
 * Vruntime Ink Theme — organic "ink bleed" light/dark theme transition.
 * Adapted for the JEE Tracker mini-app from vruntime-ink-theme by Vruntime Labs
 * (https://github.com/vruntime-labs/vruntime-ink-theme), Copyright (c) 2026
 * Vruntime Labs. Licensed under the Vruntime Labs Attribution License v1.0;
 * credit to "Vruntime Labs" is required (see the Credits panel on About and
 * third-party-notices.txt in this folder for the full license and notice).
 *
 * Adaptation notes: no theme persistence or initial apply here — the mini-app
 * already owns the theme preference (settings.theme). This module only
 * animates a change that the caller applies via the `apply` callback. Falls
 * back to an instant switch when the View Transitions API is unsupported or
 * reduced motion is preferred.
 */

const MASK_W = 160; // low-res mask; browser upscales it, giving soft ink edges
const MASK_H = 90;

const defaults = {
  duration: 1100,
  roughness: 0.55, // 0 = clean circle, 1 = very ragged bleed
  scale: 3.2, // noise frequency
  edge: 0.09, // softness of the ink edge
  easing: (t) => 1 - Math.pow(1 - t, 3),
};

function makeNoise(seed) {
  const P = 256;
  const grid = new Float32Array(P * P);
  let s = seed >>> 0 || 1;
  for (let i = 0; i < grid.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    grid[i] = s / 4294967296;
  }
  const at = (x, y) => grid[((y & 255) << 8) | (x & 255)];
  const smooth = (t) => t * t * (3 - 2 * t);
  const value = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = smooth(x - xi), v = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi);
    const c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y) => {
    let amp = 0.5, f = 1, sum = 0;
    for (let o = 0; o < 4; o++) { sum += amp * value(x * f, y * f); amp *= 0.5; f *= 2.03; }
    return sum / 0.9375; // ~0..1
  };
}

let animating = false;

function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function buildMask(canvas, ctx, img, noise, p, ox, oy, aspect, o) {
  const maxR = Math.hypot(Math.max(ox, 1 - ox) * aspect, Math.max(oy, 1 - oy)) * 1.25;
  const front = p * (maxR + o.roughness * 0.6);
  const data = img.data;
  let i = 0;
  for (let y = 0; y < MASK_H; y++) {
    const ny = y / (MASK_H - 1);
    for (let x = 0; x < MASK_W; x++) {
      const nx = x / (MASK_W - 1);
      const dist = Math.hypot((nx - ox) * aspect, ny - oy);
      const n = noise(nx * o.scale * aspect + 11.3, ny * o.scale + 4.7);
      const d = dist + (n - 0.5) * o.roughness * 1.2;
      const t = (front - d) / o.edge;
      const a = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
      data[i] = data[i + 1] = data[i + 2] = 0;
      data[i + 3] = (a * 255) | 0;
      i += 4;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Apply a theme, bleeding the new theme outward from `origin` (an element,
 * a viewport point, or the screen centre) like spilled ink. `apply` performs
 * the actual switch (the mini-app sets `data-theme` on <html>); it also runs
 * immediately as the fallback when animation is unavailable.
 */
export async function applyThemeWithInkBleed(theme, origin, apply, options = {}) {
  const o = { ...defaults, ...options };
  if (typeof document === "undefined") {
    apply(theme);
    return;
  }
  const doc = document;
  if (!doc.startViewTransition || prefersReducedMotion() || animating) {
    apply(theme);
    return;
  }

  const root = document.documentElement;
  const noise = makeNoise(Math.floor(Math.random() * 1e9));
  const rect = origin instanceof Element ? origin.getBoundingClientRect() : null;
  const px = rect ? rect.left + rect.width / 2 : origin && "x" in origin ? origin.x : window.innerWidth / 2;
  const py = rect ? rect.top + rect.height / 2 : origin && "y" in origin ? origin.y : window.innerHeight / 2;
  const ox = px / window.innerWidth, oy = py / window.innerHeight, aspect = window.innerWidth / window.innerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = MASK_W; canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    apply(theme);
    return;
  }
  const img = ctx.createImageData(MASK_W, MASK_H);

  const style = document.createElement("style");
  style.textContent =
    "@keyframes vr-hold{from{opacity:1}to{opacity:1}}" +
    "::view-transition-group(root){animation-duration:" + o.duration + "ms}" +
    "::view-transition-old(root),::view-transition-new(root){animation:vr-hold " + o.duration + "ms linear both;mix-blend-mode:normal}" +
    "::view-transition-new(root){-webkit-mask-size:100% 100%;mask-size:100% 100%;" +
    "-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;" +
    "-webkit-mask-image:var(--vr-mask);mask-image:var(--vr-mask)}";
  document.head.appendChild(style);

  animating = true;
  let transition;
  try {
    transition = doc.startViewTransition(() => apply(theme));
  } catch {
    style.remove();
    animating = false;
    apply(theme);
    return;
  }

  const cleanup = () => {
    root.style.removeProperty("--vr-mask");
    style.remove();
    animating = false;
  };

  try {
    await transition.ready;
    const start = performance.now();
    const easing = o.easing ?? defaults.easing;
    await new Promise((resolve) => {
      const frame = (now) => {
        const t = Math.min(1, (now - start) / o.duration);
        const url = buildMask(canvas, ctx, img, noise, easing(t), ox, oy, aspect, o);
        root.style.setProperty("--vr-mask", `url(${url})`);
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  } catch {
    // The transition was skipped: fall back to applying the theme directly.
    apply(theme);
  } finally {
    cleanup();
  }
  await transition.finished.catch(() => {});
}
