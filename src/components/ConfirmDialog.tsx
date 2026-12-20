"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Destructive actions get the danger colour; anything else is neutral. */
  destructive?: boolean;
  /**
   * When set, the user must type this exact word (e.g. "RESET") into the
   * confirmation box before the confirm button enables. Focus starts in the
   * box so keyboard and touch users reach it immediately.
   */
  confirmationWord?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Small confirmation dialog for actions that lose data.
 * Escape and backdrop click cancel. Without a confirmation word, focus
 * starts on Cancel so a stray Enter never destroys anything; with one,
 * focus starts in the typing box and Confirm stays disabled until the word
 * matches. Tab is trapped inside the dialog and focus returns to the
 * element that opened it when the dialog closes.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Remove",
  cancelLabel = "Cancel",
  destructive = true,
  confirmationWord,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);
  // Keep the latest callback in a ref so parent re-renders (new inline arrow
  // functions) never tear down and re-run the open effect, which would steal
  // focus back from the button the user is on.
  const onCancelRef = useRef(onCancel);
  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);
  const [typed, setTyped] = useState("");
  const uid = useId().replace(/:/g, "");
  const titleId = `${uid}-dialog-title`;
  const messageId = `${uid}-dialog-message`;
  const inputId = `${uid}-dialog-confirm-input`;
  const hintId = `${uid}-dialog-confirm-hint`;

  const confirmationMatches = !confirmationWord || typed === confirmationWord;

  // Closing by any route also clears the typed word, so reopening the dialog
  // always starts from an empty confirmation box.
  const handleCancel = () => {
    setTyped("");
    onCancel();
  };
  const handleConfirm = () => {
    if (!confirmationMatches) return;
    setTyped("");
    onConfirm();
  };

  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement;
    if (confirmationWord) inputRef.current?.focus();
    else cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setTyped("");
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.hasAttribute("disabled"),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      const restore = restoreFocusRef.current;
      if (restore instanceof HTMLElement) restore.focus();
    };
  }, [open, confirmationWord]);

  if (!open) return null;

  return (
    <div className="dialog-backdrop" onClick={handleCancel} role="presentation">
      <div
        ref={dialogRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        <p className="muted" id={messageId}>{message}</p>
        {confirmationWord ? (
          <div className="dialog-confirm-field">
            <label className="field" htmlFor={inputId} style={{ marginBottom: 0 }}>
              <span>
                Type <strong>{confirmationWord}</strong> to confirm
              </span>
              <input
                ref={inputRef}
                id={inputId}
                className="input"
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleConfirm();
                  }
                }}
                placeholder={confirmationWord}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-describedby={hintId}
              />
            </label>
            <p className="hint" id={hintId}>
              The confirm button stays disabled until the word matches exactly.
            </p>
          </div>
        ) : null}
        <div className="dialog-actions">
          <button ref={cancelRef} className="btn" type="button" onClick={handleCancel}>
            {cancelLabel}
          </button>
          <button
            className={`btn${destructive ? " danger" : " primary"}`}
            type="button"
            disabled={!confirmationMatches}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
