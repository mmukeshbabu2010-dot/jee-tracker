"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/store";
import { resolveTheme } from "@/lib/theme";

/**
 * Applies the resolved theme to <html data-theme="...">.
 * Runs only in the browser; on first paint the CSS default (light)
 * is used, then the stored preference replaces it.
 */
export function ThemeApplier() {
  const settings = useSettings();
  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = resolveTheme(settings.theme, prefersDark);
    document.documentElement.dataset.theme = theme;
  }, [settings.theme]);
  return null;
}
