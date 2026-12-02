const RINGS = [60, -60, 0];

// The gluon mark: three woven orbits. Each ring is stroked twice, a wide
// background-coloured stroke under the visible one, so later rings appear
// to pass over earlier ones.
export default function Logo({ size, color = "var(--white)" }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {RINGS.map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`} fill="none">
          <ellipse cx="50" cy="50" rx="45" ry="16" stroke="var(--surface, var(--ink))" strokeWidth="11" />
          <ellipse cx="50" cy="50" rx="45" ry="16" stroke={color} strokeWidth="5" />
        </g>
      ))}
      <circle cx="50" cy="50" r="6.5" fill={color} />
    </svg>
  );
}
