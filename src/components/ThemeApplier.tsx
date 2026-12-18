"use client";

import { useEffect, useRef } from "react";
import { useSettings } from "@/lib/store";
import { resolveTheme } from "@/lib/theme";
import {
  applyThemeWithInkBleed,
  takeQueuedInkOrigin,
  type InkTheme,
} from "@/lib/inkbleed";

/**
 * Applies the resolved theme to <html data-theme="...">.
 * Runs only in the browser; on first paint the CSS default (light)
 * is used, then the stored preference replaces it instantly. Later changes
 * bleed in with the Vruntime ink transition (see lib/inkbleed.ts), from the
 * control that triggered the change when one was queued (e.g. the Settings
 * theme select), otherwise from the centre of the screen.
 */
export function ThemeApplier() {
  const settings = useSettings();
  const appliedRef = useRef<InkTheme | undefined>(undefined);

  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = resolveTheme(settings.theme, prefersDark);
    const root = document.documentElement;

    if (appliedRef.current === undefined) {
      appliedRef.current = theme;
      root.dataset.theme = theme;
      return;
    }
    if (appliedRef.current === theme) {
      takeQueuedInkOrigin(); // discard a stale queued origin; nothing to animate
      root.dataset.theme = theme;
      return;
    }
    appliedRef.current = theme;
    const origin = takeQueuedInkOrigin();
    void applyThemeWithInkBleed(theme, origin, (next) => {
      root.dataset.theme = next;
    });
  }, [settings.theme]);

  return null;
}
