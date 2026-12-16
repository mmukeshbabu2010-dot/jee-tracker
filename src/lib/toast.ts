/**
 * Tiny toast queue shared by the whole app.
 * Used for confirmations of destructive actions (with Undo) and save failures.
 */

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastItem {
  id: number;
  message: string;
  tone: "info" | "warning";
  action?: ToastAction;
  durationMs: number;
}

type Listener = () => void;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function getToasts(): ToastItem[] {
  return items;
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function showToast(
  message: string,
  options: { tone?: ToastItem["tone"]; action?: ToastAction; durationMs?: number } = {},
): number {
  const id = nextId++;
  items = [
    ...items.slice(-2),
    {
      id,
      message,
      tone: options.tone ?? "info",
      action: options.action,
      durationMs: options.durationMs ?? (options.action ? 8000 : 4000),
    },
  ];
  emit();
  return id;
}

export function dismissToast(id: number): void {
  items = items.filter((item) => item.id !== id);
  emit();
}
