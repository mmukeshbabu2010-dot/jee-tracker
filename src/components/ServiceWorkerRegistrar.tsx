"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker and applies a waiting update as soon as
 * the app opens, so students are never nagged by a recurring update banner.
 * Study data lives in localStorage and is untouched by the reload.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    let registration: ServiceWorkerRegistration | undefined;
    let refreshing = false;
    // Only reload for a real update; the very first install has no controller.
    const hadController = Boolean(navigator.serviceWorker.controller);

    const onControllerChange = () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const activateWaiting = () => {
      const waiting = registration?.waiting;
      if (!waiting || !navigator.serviceWorker.controller) return;
      waiting.postMessage({ type: "SKIP_WAITING" });
    };

    const onUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed") activateWaiting();
      });
    };

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    navigator.serviceWorker.register(`${basePath}/sw.js`, { updateViaCache: "none" })
      .then((value) => {
        registration = value;
        activateWaiting();
        registration.addEventListener("updatefound", onUpdateFound);
        void registration.update().catch(() => undefined);
      })
      .catch(() => {
        // Offline/PWA registration is best-effort.
      });

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      registration?.removeEventListener("updatefound", onUpdateFound);
    };
  }, []);

  return null;
}
