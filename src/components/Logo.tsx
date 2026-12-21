type LogoProps = {
  /** Taille du texte en pixels. La cible suit automatiquement. */
  size?: number;
  /** "dark" = texte noir (fonds clairs) · "light" = texte blanc (fonds sombres) */
  variant?: "dark" | "light";
  className?: string;
};

export function Logo({ size = 28, variant = "dark", className }: LogoProps) {
  return (
    <span
      role="img"
      aria-label="Maavo"
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        fontWeight: 800,
        fontSize: size,
        letterSpacing: "-0.05em",
        lineHeight: 1,
        color: variant === "light" ? "#FFFFFF" : "#191919",
        whiteSpace: "nowrap",
      }}
    >
      <span aria-hidden="true">maav</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        style={{ width: "0.58em", height: "0.58em", marginLeft: "0.04em", transform: "translateY(0.01em)", flexShrink: 0 }}
      >
        <circle cx="22" cy="22" r="17" fill="none" stroke="#2383E2" strokeWidth="8" />
        <circle cx="22" cy="22" r="6" fill="#2383E2" />
      </svg>
    </span>
  );
}
