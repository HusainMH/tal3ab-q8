/**
 * "Najmat Al-Mal3ab" — the 8-point star (khatam) holding the ball whose seam draws a 3.
 * This is a code-drawn stand-in. When the designer sends the final SVG files,
 * put them in /public/brand and swap this component's contents.
 */
type Props = {
  size?: number;
  /** "color" = Sadu star on any background, "pearl" / "ink" = mono versions */
  variant?: "color" | "pearl" | "ink";
  className?: string;
  title?: string;
};

const palettes = {
  color: { star: "#B23A2E", ball: "#F6F0E4", seam: "#0B3C49" },
  pearl: { star: "#F6F0E4", ball: "#B23A2E", seam: "#F6F0E4" },
  ink: { star: "#1C1A17", ball: "#F6F0E4", seam: "#1C1A17" },
};

export function StarLogo({ size = 40, variant = "color", className, title = "TAL3AB Q8" }: Props) {
  const p = palettes[variant];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={title}
      className={className}
    >
      <g fill={p.star}>
        <rect x="17" y="17" width="66" height="66" rx="7" />
        <rect x="17" y="17" width="66" height="66" rx="7" transform="rotate(45 50 50)" />
      </g>
      <circle cx="50" cy="50" r="27" fill={p.ball} stroke={p.seam} strokeWidth="5" />
      <path
        d="M40 37 C46 31 59 32 59 41 C59 47 53 49 48 49 C54 49 61 51 61 58 C61 68 46 70 39 63"
        fill="none"
        stroke={p.seam}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small star with "Q8" inside, used after the wordmark. */
export function Q8Badge({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className={className}>
      <g fill="#B23A2E">
        <rect x="17" y="17" width="66" height="66" rx="7" />
        <rect x="17" y="17" width="66" height="66" rx="7" transform="rotate(45 50 50)" />
      </g>
      <text
        x="50"
        y="62"
        textAnchor="middle"
        fontSize="34"
        fontWeight="900"
        fill="#F6F0E4"
        fontFamily="Inter, sans-serif"
      >
        Q8
      </text>
    </svg>
  );
}

/** Full lockup: star + TAL3AB + Q8 badge. Always left-to-right, even in Arabic pages. */
export function Wordmark({ dark = false, size = 28 }: { dark?: boolean; size?: number }) {
  return (
    <span dir="ltr" className="inline-flex items-center gap-2 select-none">
      <StarLogo size={size * 1.25} />
      <span
        className={`font-black tracking-tight ${dark ? "text-pearl" : "text-gulf"}`}
        style={{ fontSize: size, fontFamily: "var(--font-inter)" }}
      >
        TAL<span className={dark ? "text-sand" : "text-sadu"}>3</span>AB
      </span>
      <Q8Badge size={size * 0.85} />
    </span>
  );
}
