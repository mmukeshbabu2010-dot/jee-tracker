import Link from "next/link";

export default function NotFound() {
  return (
    <section className="card not-found">
      <div className="empty-state error">
        <div className="empty-glyph" aria-hidden="true">404</div>
        <h3>This page doesn’t exist</h3>
        <p>
          The link may be out of date, or the course or subject was renamed. Your study data on this
          device is untouched.
        </p>
        <div className="empty-actions">
          <Link className="btn primary" href="/">Go to Home</Link>
          <Link className="btn" href="/courses">Browse courses</Link>
        </div>
      </div>
    </section>
  );
}
