"use client";

import { useEffect, useState } from "react";

export function ServiceWorkerRegistrar() {
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    let registration: ServiceWorkerRegistration | undefined;
    let refreshing = false;

    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const onUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          setUpdateReady(true);
        }
      });
    };

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    navigator.serviceWorker.register(`${basePath}/sw.js`, { updateViaCache: "none" })
      .then((value) => {
        registration = value;
        if (registration.waiting && navigator.serviceWorker.controller) setUpdateReady(true);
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

  const activateUpdate = async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
  };

  if (!updateReady) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        zIndex: 1100,
        insetInline: "1rem",
        bottom: "calc(1rem + env(safe-area-inset-bottom))",
        maxWidth: "34rem",
        marginInline: "auto",
        padding: "1rem",
        border: "1px solid var(--border, #bbb)",
        borderRadius: "1rem",
        background: "var(--panel, Canvas)",
        color: "var(--text, CanvasText)",
        boxShadow: "0 12px 36px rgb(0 0 0 / 18%)",
      }}
    >
      <strong style={{ display: "block", marginBottom: ".3rem" }}>JEE Tracker has an update</strong>
      <span style={{ display: "block", fontSize: ".88rem", marginBottom: ".8rem" }}>
        Refresh now to use the latest website version. Your saved study data stays on this device.
      </span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
        <button
          type="button"
          onClick={() => void activateUpdate()}
          style={{ border: 0, borderRadius: ".65rem", padding: ".6rem .9rem", background: "var(--accent, #c2410c)", color: "#fff", fontWeight: 700 }}
        >
          Update now
        </button>
        <button
          type="button"
          onClick={() => setUpdateReady(false)}
          style={{ border: "1px solid var(--border, #bbb)", borderRadius: ".65rem", padding: ".6rem .9rem", background: "transparent", color: "inherit", fontWeight: 650 }}
        >
          Later
        </button>
      </div>
    </aside>
  );
}
