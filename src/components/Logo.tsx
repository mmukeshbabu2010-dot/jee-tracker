export type LogoVariant = "color" | "monochrome" | "bw" | "negative" | "light" | "dark";

interface Palette {
  bg: string;
  border: string;
  pill: string;
  jee: string;
  tick: string;
  tracker: string;
  track: string;
  trackStroke: string;
  fill: string;
}

/** Palettes mirror scripts/generate-icons.mjs (the raster source of truth). */
const PALETTES: Record<Exclude<LogoVariant, "light" | "dark">, Palette> = {
  color: {
    bg: "#FAF8F5", border: "#C2410C", pill: "#C2410C", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#292524", track: "#E7E5E4", trackStroke: "none", fill: "#C2410C",
  },
  monochrome: {
    bg: "#FFFFFF", border: "#D4D4D8", pill: "#18181B", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#18181B", track: "#E4E4E7", trackStroke: "none", fill: "#18181B",
  },
  bw: {
    bg: "#FFFFFF", border: "#000000", pill: "#000000", jee: "#FFFFFF", tick: "#FFFFFF",
    tracker: "#000000", track: "#FFFFFF", trackStroke: "#000000", fill: "#000000",
  },
  negative: {
    bg: "#000000", border: "#000000", pill: "#FFFFFF", jee: "#000000", tick: "#000000",
    tracker: "#FFFFFF", track: "#000000", trackStroke: "#FFFFFF", fill: "#FFFFFF",
  },
};

function resolvePalette(variant: LogoVariant): Palette {
  if (variant === "light") return PALETTES.monochrome;
  if (variant === "dark") return PALETTES.negative;
  return PALETTES[variant];
}

function Badge({ palette, size, title }: { palette: Palette; size: number; title?: string }) {
  const trackStroke =
    palette.trackStroke !== "none"
      ? { stroke: palette.trackStroke, strokeWidth: 1.2 }
      : {};
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <rect x="2" y="2" width="116" height="116" rx="22" fill={palette.bg} stroke={palette.border} strokeWidth="2.5" />
      <rect x="22" y="24" width="76" height="36" rx="8" fill={palette.pill} />
      <text
        x="58"
        y="49"
        textAnchor="middle"
        fill={palette.jee}
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="21"
        fontWeight="800"
        letterSpacing="0.6"
      >
        JEE
      </text>
      <path
        d="M80 31.5L82.5 34L87.5 28.8"
        stroke={palette.tick}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill={palette.tracker}
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="19"
        fontWeight="700"
        letterSpacing="-0.25"
      >
        Tracker
      </text>
      <rect x="24" y="91" width="72" height="4" rx="2" fill={palette.track} {...trackStroke} />
      <rect x="24" y="91" width="48" height="4" rx="2" fill={palette.fill} />
    </svg>
  );
}

interface LogoProps {
  /** "auto" renders the colour badge in light theme and the negative badge in dark theme. */
  variant?: LogoVariant | "auto";
  size?: number;
  title?: string;
  className?: string;
}

export function Logo({ variant = "color", size = 44, title, className }: LogoProps) {
  if (variant === "auto") {
    return (
      <span className={`brand-logo brand-logo-auto ${className ?? ""}`.trim()}>
        <span className="brand-logo-light">
          <Badge palette={PALETTES.color} size={size} title={title} />
        </span>
        <span className="brand-logo-dark" aria-hidden="true">
          <Badge palette={PALETTES.negative} size={size} />
        </span>
      </span>
    );
  }
  return (
    <span className={`brand-logo ${className ?? ""}`.trim()}>
      <Badge palette={resolvePalette(variant)} size={size} title={title} />
    </span>
  );
}
