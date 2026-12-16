"use client";

import { useEffect, useState } from "react";
import { dismissToast, getToasts, subscribeToasts, showToast, type ToastItem } from "@/lib/toast";
import { onStorageError } from "@/lib/storage";

function ToastRow({ toast }: { toast: ToastItem }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dismissToast(toast.id), toast.durationMs);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.durationMs]);

  return (
    <div className={`toast${toast.tone === "warning" ? " warning" : ""}`} role="status">
      <span>{toast.message}</span>
      {toast.action ? (
        <button
          className="toast-action"
          type="button"
          onClick={() => {
            toast.action?.run();
            dismissToast(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button className="toast-close" type="button" aria-label="Dismiss" onClick={() => dismissToast(toast.id)}>
        ✕
      </button>
    </div>
  );
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>(() => getToasts());

  useEffect(() => {
    const unsubscribeToasts = subscribeToasts(() => setToasts(getToasts()));
    const unsubscribeStorage = onStorageError((message) => {
      showToast(message, { tone: "warning", durationMs: 7000 });
    });
    return () => {
      unsubscribeToasts();
      unsubscribeStorage();
    };
  }, []);

  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <ToastRow key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
