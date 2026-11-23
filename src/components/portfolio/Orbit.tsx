type Variant = "hero" | "about" | "small";

/** Sistema orbital: órbitas, nodos y líneas de conexión. */
export function Orbit({ variant = "hero", className = "" }: { variant?: Variant; className?: string }) {
  if (variant === "small") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="none" stroke="var(--orbit)" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="26" fill="none" stroke="var(--orbit)" strokeWidth="0.6" strokeDasharray="2 4" />
        <circle cx="60" cy="60" r="6" fill="var(--lavender)" />
        <circle cx="104" cy="60" r="3" fill="var(--sage)" />
        <circle cx="41" cy="38" r="2" fill="var(--foreground)" />
      </svg>
    );
  }
  if (variant === "about") {
    return (
      <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
        <ellipse cx="100" cy="100" rx="88" ry="38" fill="none" stroke="var(--orbit)" strokeWidth="0.7" transform="rotate(-24 100 100)" />
        <ellipse cx="100" cy="100" rx="88" ry="38" fill="none" stroke="var(--orbit)" strokeWidth="0.5" strokeDasharray="1 5" transform="rotate(36 100 100)" />
        <circle cx="100" cy="100" r="16" fill="var(--lavender)" opacity="0.8" />
        <circle cx="172" cy="66" r="3.5" fill="var(--sage)" />
        <circle cx="40" cy="150" r="2.5" fill="var(--foreground)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 520 520" className={className} role="img" aria-label="Gráfico abstracto de órbitas y nodos conectados">
      <circle cx="260" cy="260" r="236" fill="none" stroke="var(--orbit)" strokeWidth="0.6" opacity="0.5" />
      <g className="orbit-spin">
        <circle cx="260" cy="260" r="190" fill="none" stroke="var(--orbit)" strokeWidth="0.8" strokeDasharray="2 6" />
        <circle cx="450" cy="260" r="5" fill="var(--sage)" />
        <circle cx="125" cy="126" r="3" fill="var(--foreground)" />
      </g>
      <ellipse cx="260" cy="260" rx="200" ry="74" fill="none" stroke="var(--orbit)" strokeWidth="0.9" transform="rotate(-28 260 260)" />
      <ellipse cx="260" cy="260" rx="150" ry="150" fill="var(--lavender)" opacity="0.22" />
      <circle cx="260" cy="260" r="98" fill="none" stroke="var(--foreground)" strokeWidth="0.6" opacity="0.6" />
      {/* conexiones */}
      <g stroke="var(--foreground)" strokeWidth="0.6" opacity="0.55">
        <line x1="260" y1="260" x2="356" y2="196" />
        <line x1="356" y1="196" x2="420" y2="330" />
        <line x1="260" y1="260" x2="172" y2="332" />
        <line x1="172" y1="332" x2="110" y2="300" />
      </g>
      <circle cx="260" cy="260" r="34" fill="var(--lavender)" />
      <circle cx="260" cy="260" r="34" fill="none" stroke="var(--foreground)" strokeWidth="0.6" />
      <circle cx="356" cy="196" r="7" fill="var(--background)" stroke="var(--foreground)" strokeWidth="0.8" />
      <circle cx="420" cy="330" r="4" fill="var(--sage)" />
      <circle cx="172" cy="332" r="6" fill="var(--sage)" />
      <circle cx="110" cy="300" r="3" fill="var(--foreground)" />
      <text x="372" y="190" fontSize="10" fill="var(--muted-foreground)" fontFamily="Space Grotesk" letterSpacing="2">IDEA</text>
      <text x="120" y="350" fontSize="10" fill="var(--muted-foreground)" fontFamily="Space Grotesk" letterSpacing="2">FORMA</text>
    </svg>
  );
}
