"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { trackAnalyticsEvent, trackRouteView } from "@/lib/analytics";
import { Toaster } from "./Toaster";
import { AndroidUpdateManager } from "./AndroidUpdateManager";

export interface NavItem {
  href: string;
  label: string;
  phase?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/log", label: "Logs" },
  { href: "/pyqs", label: "PYQs" },
  { href: "/courses", label: "Courses" },
  { href: "/mocks", label: "Mocks", phase: "Phase 3" },
  { href: "/planner", label: "Planner", phase: "Phase 4" },
  { href: "/videos", label: "Videos" },
  { href: "/errors", label: "Mistakes", phase: "Phase 3" },
  { href: "/reports", label: "Reports", phase: "Phase 4" },
  { href: "/settings", label: "Settings" },
  { href: "/profile", label: "Profile" },
  { href: "/feedback", label: "Feedback" },
  { href: "/privacy", label: "Privacy" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
];

// Hick's law: keep bottom nav to the few most-used destinations.
const MOBILE_NAV = NAV_ITEMS.filter((item) => ["/", "/syllabus", "/log", "/pyqs", "/courses"].includes(item.href));

function IconMenu() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
function IconSettings() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.23l-.13-.13a2 2 0 0 0-2.83 0l-.31.31a2 2 0 0 0 0 2.83l.13.13a2 2 0 0 1 .23 2.1l-.09.15a2 2 0 0 1-1.74 1H2a2 2 0 0 0-2 2v.44a2 2 0 0 0 2 2h.18a2 2 0 0 1 1.74 1l.09.15a2 2 0 0 1-.23 2.1l-.13.13a2 2 0 0 0 0 2.83l.31.31a2 2 0 0 0 2.83 0l.13-.13a2 2 0 0 1 2.1-.23l.15.09a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.23l.13.13a2 2 0 0 0 2.83 0l.31-.31a2 2 0 0 0 0-2.83l-.13-.13a2 2 0 0 1-.23-2.1l.09-.15a2 2 0 0 1 1.74-1H22a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2h-.18a2 2 0 0 1-1.74-1l-.09-.15a2 2 0 0 1 .23-2.1l.13-.13a2 2 0 0 0 0-2.83l-.31-.31a2 2 0 0 0-2.83 0l-.13.13a2 2 0 0 1-2.1.23l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function IconAccount() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Reset the drawer when the route changes (adjust state during render).
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  const activeItem = NAV_ITEMS.find((item) => (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)));

  // Privacy-first analytics: counted only with consent (see lib/analytics).
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      trackAnalyticsEvent("app_opened");
    }
    trackRouteView(pathname);
  }, [pathname]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Logo variant="auto" size={44} title="JEE Tracker" />
          <span className="sr-only">JEE Tracker</span>
        </div>
        <div className="nav-section">Menu</div>
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-item${active ? " active" : ""}`}>
              {item.label}
              {item.phase ? <span className="nav-phase">{item.phase}</span> : null}
            </Link>
          );
        })}
      </aside>

      <div className="main">
        <div className="topbar">
          <button className="icon-btn menu-btn" aria-label="Open menu" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(true)}>
            <IconMenu />
          </button>
          <Link className="topbar-brand" href="/" aria-label="JEE Tracker home">
            <Logo variant="auto" size={34} />
          </Link>
          <div className="topbar-title">
            <h1>{activeItem?.label ?? "Home"}</h1>
            <div className="topbar-sub">Your JEE study space</div>
          </div>
          <Link className="icon-btn" href="/account" aria-label="Account" title="Account">
            <IconAccount />
          </Link>
        </div>
        <div className="content">{children}</div>
      </div>

      <nav className="bottom-nav" aria-label="Main navigation">
        {MOBILE_NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-item${active ? " active" : ""}`}>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {open ? <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} /> : null}
      <aside id="drawer" className={`drawer${open ? " open" : ""}`} aria-hidden={!open}>
        <div className="drawer-head">
          <div className="brand">
            <Logo variant="auto" size={44} title="JEE Tracker" />
            <span className="sr-only">JEE Tracker</span>
          </div>
          <button className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
            <IconClose />
          </button>
        </div>
        <div className="nav-section">Menu</div>
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-item${active ? " active" : ""}`} onClick={() => setOpen(false)}>
              {item.label}
              {item.phase ? <span className="nav-phase">{item.phase}</span> : null}
            </Link>
          );
        })}
      </aside>

      <AndroidUpdateManager />
      <Toaster />
    </div>
  );
}
