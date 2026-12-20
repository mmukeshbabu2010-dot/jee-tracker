export interface MiniInkOptions {
  duration?: number;
  roughness?: number;
  scale?: number;
  edge?: number;
  easing?: (t: number) => number;
}

export declare const INK_MIN_FRAME_MS: number;

export declare function shouldBuildInkFrame(
  now: number,
  lastBuiltAt: number,
  minFrameMs?: number,
): boolean;

export declare function applyThemeWithInkBleed(
  theme: "light" | "dark",
  origin: Element | { x: number; y: number } | undefined,
  apply: (theme: "light" | "dark") => void,
  options?: MiniInkOptions,
): Promise<void>;
