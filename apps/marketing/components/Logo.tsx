/**
 * SQLsage mark: a pixel "S" on an ink tile, built from the same squares as the
 * rest of the system. Its rows run pink → orange → yellow → green → blue:
 * a database going from critical to healthy.
 */
const ROWS: { cells: number[]; color: string }[] = [
  { cells: [1, 2, 3], color: "#FF63A5" },
  { cells: [0], color: "#FF8F14" },
  { cells: [1, 2], color: "#FFD21F" },
  { cells: [3], color: "#22D17B" },
  { cells: [0, 1, 2], color: "#038CFF" },
];
const C = 4, OX = 7, OY = 5;

export function Symbol({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title} shapeRendering="crispEdges">
      <rect width="30" height="30" fill="#131313" />
      {ROWS.map((r, y) => r.cells.map((x) => <rect key={`${x}-${y}`} x={OX + x * C} y={OY + y * C} width={C} height={C} fill={r.color} />))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`wordmark ${className ?? ""}`}>
      <Symbol size={28} />
      <span>
        SQL<span className="wordmark-light">sage</span>
      </span>
    </span>
  );
}
