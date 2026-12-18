"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const router = useRouter();

  return (
    <section className="card">
      <div className="empty-state error">
        <div className="empty-glyph" aria-hidden="true">⚠️</div>
        <h3>Something went wrong on this screen</h3>
        <p className="muted">
          Your data is stored on this device, so it is still there. Try again first — reloading keeps
          everything as it is.
        </p>
        <p className="muted small" style={{ wordBreak: "break-word" }}>
          {error.message || "Unknown error"}
          {error.digest ? ` (${error.digest})` : ""}
        </p>
        <div className="empty-actions">
          <button className="btn primary" type="button" onClick={reset}>Try again</button>
          <button className="btn" type="button" onClick={() => window.location.reload()}>Reload app</button>
          <button className="btn" type="button" onClick={() => router.push("/")}>Go to Home</button>
        </div>
      </div>

      <details className="recovery">
        <summary>Still broken?</summary>
        <p className="muted small">
          Clearing saved data removes your videos, target and exam dates on this device. Export a
          backup from Settings first if you can open it.
        </p>
        <button className="btn small danger" type="button" onClick={() => setConfirmReset(true)}>
          Clear saved data on this device
        </button>
      </details>

      <ConfirmDialog
        open={confirmReset}
        title="Clear saved data?"
        message="Videos you added, your daily target and exam dates will be removed from this device. Curated videos stay."
        confirmLabel="Clear data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          try {
            store.clear();
          } finally {
            window.location.reload();
          }
        }}
      />
    </section>
  );
}
