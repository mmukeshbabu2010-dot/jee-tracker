export interface MiniInkOptions {
  duration?: number;
  roughness?: number;
  scale?: number;
  edge?: number;
  easing?: (t: number) => number;
}

export declare function applyThemeWithInkBleed(
  theme: "light" | "dark",
  origin: Element | { x: number; y: number } | undefined,
  apply: (theme: "light" | "dark") => void,
  options?: MiniInkOptions,
): Promise<void>;
