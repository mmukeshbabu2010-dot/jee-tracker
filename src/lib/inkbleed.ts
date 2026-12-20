/*!
 * Vruntime Ink Theme — organic "ink bleed" light/dark theme transition.
 * Adapted for JEE Tracker from vruntime-ink-theme by Vruntime Labs
 * (https://github.com/vruntime-labs/vruntime-ink-theme), Copyright (c) 2026
 * Vruntime Labs. Licensed under the Vruntime Labs Attribution License v1.0;
 * credit to "Vruntime Labs" is required (see the Credits panel on About and
 * THIRD_PARTY_NOTICES.md for the full license and notice).
 *
 * Adaptation notes: no theme persistence or initial apply here — JEE Tracker
 * already owns the theme preference (light/dark/system in its settings
 * store), so this module only animates a change that the caller applies via
 * the `apply` callback. Falls back to an instant switch when the View
 * Transitions API is unsupported or reduced motion is preferred.
 *
 * Performance notes: the mask is generated at most ~30 times per second
 * (INK_MIN_FRAME_MS) and the static noise field is computed once per
 * transition, so the animation loop only redraws alpha values and encodes a
 * small 128x72 PNG. This keeps the reveal above the 24 fps floor.
 */

export type InkTheme = "light" | "dark";
export type InkOrigin = Element | { x: number; y: number };

const MASK_W = 128; // low-res mask; browser upscales it, giving soft ink edges
const MASK_H = 72;

/** Minimum time between mask rebuilds (~30 fps, above the 24 fps floor). */
export const INK_MIN_FRAME_MS = 33;

/** True when enough time has passed to rebuild the ink mask for this frame. */
export function shouldBuildInkFrame(
  now: number,
  lastBuiltAt: number,
  minFrameMs: number = INK_MIN_FRAME_MS,
): boolean {
  return now - lastBuiltAt >= minFrameMs;
}

// --- tiny seeded value-noise (original upstream implementation) ------------
function makeNoise(seed: number) {
  const P = 256;
  const grid = new Float32Array(P * P);
  let s = seed >>> 0 || 1;
  for (let i = 0; i < grid.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    grid[i] = s / 4294967296;
  }
  const at = (x: number, y: number) => grid[((y & 255) << 8) | (x & 255)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const value = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = smooth(x - xi), v = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi);
    const c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number) => {
    let amp = 0.5, f = 1, sum = 0;
    for (let o = 0; o < 4; o++) { sum += amp * value(x * f, y * f); amp *= 0.5; f *= 2.03; }
    return sum / 0.9375; // ~0..1
  };
}

/** Noise is fixed for a transition, so evaluate it once per pixel up front. */
function buildNoiseField(
  noise: ReturnType<typeof makeNoise>,
  aspect: number,
  scale: number,
): Float32Array {
  const field = new Float32Array(MASK_W * MASK_H);
  let i = 0;
  for (let y = 0; y < MASK_H; y++) {
    const ny = y / (MASK_H - 1);
    for (let x = 0; x < MASK_W; x++) {
      const nx = x / (MASK_W - 1);
      field[i++] = noise(nx * scale * aspect + 11.3, ny * scale + 4.7) - 0.5;
    }
  }
  return field;
}

interface InkOptions {
  duration?: number;
  roughness?: number;
  scale?: number;
  edge?: number;
  easing?: (t: number) => number;
}

const defaults: Required<Omit<InkOptions, "easing">> & Pick<InkOptions, "easing"> = {
  duration: 1100,
  roughness: 0.55, // 0 = clean circle, 1 = very ragged bleed
  scale: 3.2, // noise frequency
  edge: 0.09, // softness of the ink edge
  easing: (t) => 1 - Math.pow(1 - t, 3),
};

interface ViewTransitionLike {
  ready: Promise<unknown>;
  finished: Promise<unknown>;
}

/** Structural view of the View Transitions API (lib.dom signatures vary). */
interface DocumentWithViewTransition {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
}

let animating = false;
const QUEUED_ORIGIN_MAX_AGE_MS = 2000;
let queuedOrigin: { origin: InkOrigin; at: number } | undefined;

/**
 * Remember where a theme change was triggered (e.g. the Settings theme
 * select) so the next animated change can bleed outward from there.
 * ThemeApplier consumes this via {@link takeQueuedInkOrigin}. The entry
 * expires quickly so an origin never leaks onto a much later change.
 */
export function queueInkOrigin(origin: InkOrigin): void {
  queuedOrigin = { origin, at: Date.now() };
}

export function takeQueuedInkOrigin(): InkOrigin | undefined {
  const queued = queuedOrigin;
  queuedOrigin = undefined;
  if (!queued || Date.now() - queued.at > QUEUED_ORIGIN_MAX_AGE_MS) return undefined;
  return queued.origin;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function buildMask(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  img: ImageData,
  noiseField: Float32Array,
  p: number,
  ox: number,
  oy: number,
  aspect: number,
  o: typeof defaults,
): string {
  const maxR = Math.hypot(Math.max(ox, 1 - ox) * aspect, Math.max(oy, 1 - oy)) * 1.25;
  const front = p * (maxR + o.roughness * 0.6);
  const data = img.data;
  let n = 0;
  for (let y = 0; y < MASK_H; y++) {
    const ny = y / (MASK_H - 1);
    const dy = ny - oy;
    for (let x = 0; x < MASK_W; x++) {
      const nx = x / (MASK_W - 1);
      const dx = (nx - ox) * aspect;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const d = dist + noiseField[n++] * o.roughness * 1.2;
      const t = (front - d) / o.edge;
      const a = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
      // RGB stays 0 (already zero-filled); only the ink alpha changes per frame.
      data[(n - 1) * 4 + 3] = (a * 255) | 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Apply a theme, bleeding the new theme outward from `origin` (an element,
 * a viewport point, or the screen centre) like spilled ink. `apply` performs
 * the actual switch (JEE Tracker sets `data-theme` on <html>); it also runs
 * immediately as the fallback when animation is unavailable.
 */
export async function applyThemeWithInkBleed(
  theme: InkTheme,
  origin: InkOrigin | undefined,
  apply: (theme: InkTheme) => void,
  options: InkOptions = {},
): Promise<void> {
  const o = { ...defaults, ...options };
  if (typeof document === "undefined") {
    apply(theme);
    return;
  }
  const doc = document as unknown as DocumentWithViewTransition;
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

  const noiseField = buildNoiseField(noise, aspect, o.scale);

  const canvas = document.createElement("canvas");
  canvas.width = MASK_W; canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    apply(theme);
    return;
  }
  const img = ctx.createImageData(MASK_W, MASK_H);

  animating = true;
  const transition = doc.startViewTransition(() => apply(theme));
  const style = document.createElement("style");
  style.textContent =
    "@keyframes vr-hold{from{opacity:1}to{opacity:1}}" +
    "::view-transition-group(root){animation-duration:" + o.duration + "ms}" +
    "::view-transition-old(root),::view-transition-new(root){animation:vr-hold " + o.duration + "ms linear both;mix-blend-mode:normal}" +
    "::view-transition-new(root){-webkit-mask-size:100% 100%;mask-size:100% 100%;" +
    "-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;" +
    "-webkit-mask-image:var(--vr-mask);mask-image:var(--vr-mask)}";
  document.head.appendChild(style);

  try {
    await transition.ready;
  } catch {
    // The transition was skipped: fall back to applying the theme directly.
    style.remove();
    animating = false;
    apply(theme);
    return;
  }

  const start = performance.now();
  const easing = o.easing ?? defaults.easing ?? ((t: number) => t);
  let lastBuiltAt = -Infinity;
  await new Promise<void>((resolve) => {
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / o.duration);
      const done = t >= 1;
      if (done || shouldBuildInkFrame(now, lastBuiltAt)) {
        lastBuiltAt = now;
        const url = buildMask(canvas, ctx, img, noiseField, easing(t), ox, oy, aspect, o);
        root.style.setProperty("--vr-mask", `url(${url})`);
      }
      if (!done) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });

  root.style.removeProperty("--vr-mask");
  await transition.finished.catch(() => {});
  style.remove();
  animating = false;
}
