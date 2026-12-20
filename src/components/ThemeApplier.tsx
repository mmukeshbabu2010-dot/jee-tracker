"use client";

import { useEffect, useRef } from "react";
import { useSettings } from "@/lib/store";
import { resolveTheme, type ResolvedTheme } from "@/lib/theme";
import {
  applyThemeWithInkBleed,
  takeQueuedInkOrigin,
  type InkTheme,
} from "@/lib/inkbleed";

/**
 * Applies the resolved theme to <html data-theme="...">.
 * Runs only in the browser; on first paint the CSS default (light)
 * is used, then the stored preference replaces it instantly. Later changes,
 * including live System light/dark changes, bleed in with the Vruntime ink
 * transition (see lib/inkbleed.ts), from the control that triggered the
 * change when one was queued (e.g. the Settings theme select), otherwise
 * from the centre of the screen.
 */
export function ThemeApplier() {
  const settings = useSettings();
  const appliedRef = useRef<InkTheme | undefined>(undefined);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

    const setTheme = (theme: ResolvedTheme) => {
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
    };

    const applyResolved = (theme: ResolvedTheme, animate: boolean) => {
      if (appliedRef.current === undefined) {
        appliedRef.current = theme;
        takeQueuedInkOrigin();
        setTheme(theme);
        return;
      }
      if (appliedRef.current === theme) {
        takeQueuedInkOrigin(); // discard a stale queued origin; nothing to animate
        setTheme(theme);
        return;
      }
      appliedRef.current = theme;
      if (!animate) {
        takeQueuedInkOrigin();
        setTheme(theme);
        return;
      }
      const origin = takeQueuedInkOrigin();
      void applyThemeWithInkBleed(theme, origin, setTheme);
    };

    applyResolved(resolveTheme(settings.theme, prefersDark.matches), true);

    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (settings.theme !== "system") return;
      applyResolved(event.matches ? "dark" : "light", true);
    };
    prefersDark.addEventListener("change", onSystemThemeChange);
    return () => prefersDark.removeEventListener("change", onSystemThemeChange);
  }, [settings.theme]);

  return null;
}
