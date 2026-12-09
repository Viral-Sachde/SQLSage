/** Pattern tiles from the SQLsage design system: SVG data URIs, no image assets. */
const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Nested-square checkerboard. a = outer square, b = inner square, ink = ground. */
export function checker(a: string, b: string, ink = "#131313", s = 62): string {
  const t = Math.round(s * 0.16);
  const w = s * 2;
  return uri(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${w}' viewBox='0 0 ${w} ${w}'>` +
      `<rect width='${w}' height='${w}' fill='${ink}'/>` +
      `<rect width='${s}' height='${s}' fill='${a}'/><rect x='${t}' y='${t}' width='${s - 2 * t}' height='${s - 2 * t}' fill='${b}'/>` +
      `<rect x='${s}' y='${s}' width='${s}' height='${s}' fill='${b}'/><rect x='${s + t}' y='${s + t}' width='${s - 2 * t}' height='${s - 2 * t}' fill='${a}'/></svg>`,
  );
}

/** Outlined diamonds on ink. a = outline, b = fill. */
export function diamonds(a: string, b: string, ink = "#131313"): string {
  const d = (x: number, y: number) => `<polygon transform='translate(${x} ${y})' points='50,6 94,50 50,94 6,50' fill='${b}' stroke='${a}' stroke-width='9'/>`;
  return uri(
    `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' fill='${ink}'/>` +
      `${d(0, 0)}${d(-50, -50)}${d(50, -50)}${d(-50, 50)}${d(50, 50)}</svg>`,
  );
}
