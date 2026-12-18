"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/jee-tracker/sw.js").catch(() => {
        // Offline/PWA registration is best-effort.
      });
    }
  }, []);
  return null;
}
