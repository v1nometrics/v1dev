export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 44 28" fill="currentColor">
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
      Brothers in Arms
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
      <path d="M3 12h17M13 5l7 7-7 7" />
    </svg>
  );
}

export function Bars({ on }: { on: boolean }) {
  return (
    <span className="bia-bars" data-playing={on} aria-hidden="true">
      {[4, 9, 15, 8, 18, 12, 6, 11, 4].map((height, i) => (
        <i
          key={i}
          style={{ height, animationDelay: -0.31 * i + "s", animationDuration: 0.6 + i * 0.043 + "s" }}
        />
      ))}
    </span>
  );
}
