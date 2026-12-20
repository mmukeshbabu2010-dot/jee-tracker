import type { ReactNode } from "react";
import Link from "next/link";

export function Panel({
  title,
  sub,
  className,
  children,
}: {
  title: string;
  sub?: string;
  /** Extra classes merged with `card` (e.g. `danger-zone` on Settings). */
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={className ? `card ${className}` : "card"}>
      <h2>{title}</h2>
      {sub ? <p className="card-sub">{sub}</p> : null}
      {children}
    </section>
  );
}

export function SectionNote({ children }: { children: ReactNode }) {
  return <div className="page-note">{children}</div>;
}

export function SectionStub({ title, phase }: { title: string; phase: string }) {
  return (
    <>
      <h2 className="small">{title}</h2>
      <div className="page-note">
        This section arrives in {phase}. In the meantime you can … (set exam dates and daily target in
        Settings, add YouTube videos on the Videos page, and use Export backup on Settings.)
      </div>
    </>
  );
}

export function PhaseStub({ title, phase }: { title: string; phase: string }) {
  return <SectionStub title={title} phase={phase} />;
}

/** Inline field error. Rendered only when there is something to fix. */
export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p className="field-error" role="alert">
      {children}
    </p>
  );
}

export interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

/**
 * One empty state for "nothing here yet" and "nothing matched your filters".
 * `kind` only changes the icon and tone, so every page reads the same way.
 */
export function EmptyState({
  kind = "empty",
  title,
  message,
  action,
  secondary,
}: {
  kind?: "empty" | "search" | "error";
  title: string;
  message?: string;
  action?: EmptyStateAction;
  secondary?: EmptyStateAction;
}) {
  const glyph = kind === "search" ? "🔍" : kind === "error" ? "⚠️" : "✦";
  return (
    <div className={`empty-state ${kind}`}>
      <div className="empty-glyph" aria-hidden="true">{glyph}</div>
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {action || secondary ? (
        <div className="empty-actions">
          {action ? (
            action.href ? (
              <Link className="btn primary" href={action.href}>{action.label}</Link>
            ) : (
              <button className="btn primary" type="button" onClick={action.onClick}>{action.label}</button>
            )
          ) : null}
          {secondary ? (
            <button className="btn" type="button" onClick={secondary.onClick}>{secondary.label}</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
