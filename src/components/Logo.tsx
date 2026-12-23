/**
 * Brand mark: the Q-35 Matter Modulator plasma rifle cut-out on a transparent background.
 * Source art: the game weapon render in design/references/q35-matter-modulator-reference.png,
 * trimmed and exported by code to public/brand (weapon, transparent icons, multi-size .ico).
 * No box, plate or background tile - just the weapon.
 */
export function Q35Mark({
  width = 72,
  className = "",
  alt = "Q-35 Matter Modulator plasma rifle emblem",
}: {
  width?: number;
  className?: string;
  alt?: string;
}) {
  return (
    <img
      className={className}
      src="./brand/q35-weapon.png"
      width={width}
      height={Math.round((width * 425) / 1200)}
      alt={alt}
      decoding="async"
    />
  );
}

/** Wordmark lockup for the nav/footer. */
export function LogoLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`logo-lockup${compact ? " logo-lockup--compact" : ""}`}>
      <Q35Mark width={compact ? 58 : 84} className="logo-mark" alt="" />
      <span className="logo-text">
        <span className="logo-text__main">Plasma Launcher</span>
        {!compact && <span className="logo-text__sub">Mojave terminal · Windows</span>}
      </span>
    </span>
  );
}
