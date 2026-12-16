export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 44 28" fill="currentColor">
      {[0, 11, 22].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d="M0 28C11 21 4 7 22 0C14 8 20 23 0 28Z" />
      ))}
    </svg>
  );
}

export function Wordmark() {
  return (
    <a className="bia-logo" href="#top">
      <Mark />
      <span>Brothers in Arms</span>
    </a>
  );
}

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      className="bia-arr"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ rotate: angle + "deg" }}
    >
      <path d="M4 12h16M13.5 5.5L20 12l-6.5 6.5" />
    </svg>
  );
}

export function Bars({ on }: { on: boolean }) {
  return (
    <span className="bia-bars" data-playing={on} aria-hidden="true">
      {[4, 9, 15, 8, 18, 12, 6, 11, 4].map((height, i) => (
        <i
          key={i}
          style={{
            height,
            animationDelay: -0.31 * i + "s",
            animationDuration: 0.62 + i * 0.045 + "s",
          }}
        />
      ))}
    </span>
  );
}

export function PillarDiagram({ kind }: { kind: 0 | 1 | 2 }) {
  if (kind === 0) {
    return (
      <svg className="bia-schematic" aria-hidden="true" viewBox="0 0 240 88" fill="none">
        <rect x="8" y="14" width="64" height="60" rx="4" stroke="currentColor" strokeOpacity="0.28" />
        <line x1="20" y1="30" x2="58" y2="30" stroke="currentColor" strokeOpacity="0.5" />
        <line x1="20" y1="44" x2="50" y2="44" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="20" y1="58" x2="60" y2="58" stroke="#E5AA79" strokeWidth="1.4" />
        <path d="M72 44H112" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" />
        <rect x="112" y="20" width="120" height="48" rx="4" stroke="#E5AA79" strokeOpacity="0.65" />
        <circle cx="130" cy="44" r="5" fill="#E5AA79" />
        <line x1="144" y1="38" x2="214" y2="38" stroke="currentColor" strokeOpacity="0.7" />
        <line x1="144" y1="50" x2="192" y2="50" stroke="currentColor" strokeOpacity="0.35" />
      </svg>
    );
  }
  if (kind === 1) {
    return (
      <svg className="bia-schematic" aria-hidden="true" viewBox="0 0 240 88" fill="none">
        <path d="M12 24C54 24 68 44 108 44" stroke="currentColor" strokeOpacity="0.35" />
        <path d="M12 64C54 64 68 44 108 44" stroke="currentColor" strokeOpacity="0.35" />
        <path d="M12 44H108" stroke="#E5AA79" strokeOpacity="0.8" />
        <circle cx="120" cy="44" r="14" stroke="#E5AA79" strokeWidth="1.3" />
        <circle cx="120" cy="44" r="4" fill="#E5AA79" />
        <path d="M134 44H178" stroke="#E5AA79" strokeWidth="1.3" />
        <rect x="178" y="26" width="50" height="36" rx="4" stroke="currentColor" strokeOpacity="0.5" />
        <path d="M195 44.5L201 50L212 38" stroke="#E5AA79" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="bia-schematic" aria-hidden="true" viewBox="0 0 240 88" fill="none">
      <circle cx="32" cy="44" r="14" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="32" cy="44" r="3.5" fill="currentColor" fillOpacity="0.7" />
      <path d="M46 44H98" stroke="currentColor" strokeOpacity="0.4" />
      <rect x="98" y="28" width="44" height="32" rx="4" stroke="#E5AA79" strokeOpacity="0.75" />
      <path d="M113 44H127M120 37V51" stroke="#E5AA79" strokeWidth="1.3" />
      <path d="M142 44H194" stroke="#E5AA79" strokeWidth="1.3" />
      <circle cx="208" cy="44" r="14" stroke="#E5AA79" strokeOpacity="0.65" />
      <circle cx="208" cy="44" r="4" fill="#E5AA79" />
    </svg>
  );
}
