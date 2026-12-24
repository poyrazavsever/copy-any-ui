/*
 * Halftone as SVG patterns. A screen is white at 0, its dots grow along the y axis, and it is solid
 * after `length`. Every use below is the same screen moved and turned.
 */
type Screen = { id: string; length: number; ink: string };

const screens: Screen[] = [
  { id: "d60", length: 60, ink: "var(--sec-ink)" },
  { id: "d90", length: 90, ink: "var(--sec-ink)" },
  { id: "d140", length: 140, ink: "var(--sec-ink)" },
  { id: "l60", length: 60, ink: "var(--sec-paper)" },
  { id: "l90", length: 90, ink: "var(--sec-paper)" },
];

/** Screen, x, y and turn. The order is the number in "tone-n". */
const uses: [string, number, number, number][] = [
  ["d60", 128, 196, -20],
  ["d90", 138, 150, -80],
  ["l60", 190, 226, 60],
  ["l90", 96, 268, 65],
  ["d60", 196, 140, -90],
  ["d60", 130, 206, -25],
  ["d90", 146, 130, -75],
  ["d90", 190, 280, -80],
  ["d140", 120, 60, -55],
  ["d90", 150, 150, -80],
  ["d90", 120, 212, -30],
  ["l90", 92, 300, 60],
  ["d60", 140, 176, -30],
  ["d90", 150, 140, -70],
  ["l90", 120, 84, 130],
  ["d140", 120, 250, -55],
  ["l60", 144, 34, 120],
  ["d60", 134, 196, -25],
  ["d90", 146, 136, -78],
  ["d90", 146, 236, -20],
  ["d60", 168, 276, -50],
  ["d60", 194, 140, -90],
  ["d90", 148, 130, -75],
  ["l90", 128, 200, 115],
  ["l90", 132, 92, 120],
  ["d140", 100, 270, -60],
  ["d60", 132, 196, -25],
  ["d90", 152, 130, -75],
  ["d90", 200, 290, -80],
  ["d90", 132, 140, -85],
  ["d60", 140, 200, -40],
  ["d60", 150, 250, -60],
  ["l90", 104, 290, 70],
];

const radius = (t: number) => (3.05 * Math.sqrt(t) * (0.35 + 0.65 * t) + 0.25).toFixed(2);

function dots(length: number) {
  const all = [];
  for (let y = 0; y <= length; y += 3) {
    const r = radius(y / length);
    // Every second row moves half a step; dots on the edge are drawn on both sides of the tile.
    for (const x of y % 2 ? [3] : [0, 6])
      all.push(<circle key={`${x} ${y}`} cx={x} cy={y} r={r} />);
  }
  return all;
}

const flat = { mid: 1.35, pale: 0.75 };

export function Halftone() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        {screens.map(({ id, length, ink }) => (
          <pattern
            key={id}
            id={id}
            y="-300"
            width="6"
            height="800"
            patternUnits="userSpaceOnUse"
            fill={ink}
          >
            <g transform="translate(0 300)">
              {dots(length)}
              <rect y={length - 2} width="6" height={502 - length} />
            </g>
          </pattern>
        ))}
        {Object.entries(flat).map(([id, r]) => (
          <pattern
            key={id}
            id={id}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            fill="var(--sec-ink)"
          >
            <path
              d="M0 0h0M6 0h0M0 6h0M6 6h0M3 3h0"
              stroke="var(--sec-ink)"
              strokeWidth={r * 2}
              strokeLinecap="round"
            />
          </pattern>
        ))}
        {uses.map(([screen, x, y, turn], i) => (
          <pattern
            // biome-ignore lint/suspicious/noArrayIndexKey: the index is the name
            key={i}
            id={`tone-${i}`}
            href={`#${screen}`}
            patternTransform={`translate(${x} ${y}) rotate(${turn})`}
          />
        ))}
      </defs>
    </svg>
  );
}
