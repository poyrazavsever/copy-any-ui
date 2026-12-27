import { memo } from "react";

/* Twenty-four plants from above, cut from flat paper. Every one fits a circle of radius 50. */

const n = (v: number) => Math.round(v * 10) / 10;

type Shape = "oval" | "strap" | "ruffle" | "lobed" | "fern" | "trio" | "tube";

/** One leaf that grows upwards from the middle. */
function leaf(shape: Shape, l: number, w: number): string {
  if (shape === "strap")
    return `M0 0C${n(w)} ${n(-l * 0.3)} ${n(w)} ${n(-l * 0.7)} 0 ${-l}C${n(-w)} ${n(-l * 0.7)} ${n(-w)} ${n(-l * 0.3)} 0 0Z`;
  if (shape === "tube" || shape === "fern") return `M0 0V${-l}`;
  if (shape === "ruffle" || shape === "lobed") {
    const waves = shape === "ruffle" ? 9 : 5;
    const deep = shape === "ruffle" ? 0.09 : 0.2;
    const points: string[] = [];
    for (let i = 0; i <= 44; i++) {
      const t = (i / 44) * Math.PI * 2;
      const r = 1 + deep * Math.cos(waves * t);
      points.push(`${n(Math.sin(t) * w * r)} ${n(-l * 0.56 + Math.cos(t) * l * 0.44 * r)}`);
    }
    return `M${points.join("L")}Z`;
  }
  if (shape === "trio") {
    const one = (x: number, y: number, a: number) => {
      const p = (u: number, v: number) =>
        `${n(x + u * Math.cos(a) - v * Math.sin(a))} ${n(y + u * Math.sin(a) + v * Math.cos(a))}`;
      const h = l * 0.56;
      return `M${p(0, 0)}C${p(w, -h * 0.2)} ${p(w * 0.7, -h * 0.75)} ${p(0, -h)}C${p(-w * 0.7, -h * 0.75)} ${p(-w, -h * 0.2)} ${p(0, 0)}Z`;
    };
    return (
      one(0, -l * 0.42, 0) +
      one(0, -l * 0.4, 1.9) +
      one(0, -l * 0.4, -1.9) +
      `M-1.5 0V${n(-l * 0.44)}H1.5V0Z`
    );
  }
  return `M0 0C${n(w * 0.5)} ${n(-l * 0.1)} ${n(w * 1.25)} ${n(-l * 0.45)} ${n(w * 0.7)} ${n(-l * 0.8)}Q${n(w * 0.4)} ${-l} 0 ${-l}Q${n(-w * 0.4)} ${-l} ${n(-w * 0.7)} ${n(-l * 0.8)}C${n(-w * 1.25)} ${n(-l * 0.45)} ${n(-w * 0.5)} ${n(-l * 0.1)} 0 0Z`;
}

type Ring = [shape: Shape, count: number, long: number, wide: number, fill: string, turn?: number];
type Look = {
  rings: Ring[];
  rib?: string;
  heart?: [number, string][];
  /** Shown when there is something to pick: x, y, radius, stretch, turn. */
  fruit?: { fill: string; light: string; at: [number, number, number, number, number][] };
  /** How many stand in a plot: columns, rows, radius. */
  stand: [number, number, number];
};

const LOOKS: Record<string, Look> = {
  broad: {
    rings: [
      ["trio", 5, 48, 13, "#4f9a5c"],
      ["trio", 4, 32, 10, "#8cc987", 30],
    ],
    fruit: {
      fill: "#c3ea6a",
      light: "#e6f9a8",
      at: [
        [-20, 8, 6, 2.8, 30],
        [16, -14, 6, 2.8, -40],
      ],
    },
    stand: [3, 2, 19],
  },
  peas: {
    rings: [
      ["oval", 7, 46, 12, "#6cbf5a"],
      ["oval", 6, 28, 9, "#a5dc7c", 25],
    ],
    fruit: {
      fill: "#d8f58a",
      light: "#f2ffc4",
      at: [
        [-16, -12, 5, 3, 60],
        [18, 10, 5, 3, 20],
        [-4, 24, 5, 3, -20],
      ],
    },
    stand: [4, 2, 17],
  },
  french: {
    rings: [
      ["trio", 5, 48, 12, "#3f9150"],
      ["trio", 4, 30, 9, "#63b765", 40],
    ],
    fruit: {
      fill: "#a7dd4b",
      light: "#d6f58c",
      at: [
        [-22, 4, 3, 7, 12],
        [20, 12, 3, 7, -14],
        [4, -24, 3, 7, 70],
      ],
    },
    stand: [3, 2, 19],
  },
  runner: {
    rings: [
      ["trio", 6, 49, 13, "#2f8352"],
      ["trio", 4, 30, 10, "#58ad68", 20],
    ],
    fruit: {
      fill: "#ff5b4a",
      light: "#ffb09d",
      at: [
        [-20, -16, 5, 1, 0],
        [18, -20, 5, 1, 0],
        [24, 14, 5, 1, 0],
        [-14, 22, 5, 1, 0],
      ],
    },
    stand: [3, 2, 19],
  },
  lettuce: {
    rings: [
      ["ruffle", 6, 48, 19, "#8fcb3c"],
      ["ruffle", 5, 34, 15, "#b4e052", 25],
      ["ruffle", 4, 20, 10, "#dcf58b", 10],
    ],
    stand: [3, 2, 19],
  },
  spinach: {
    rings: [
      ["oval", 7, 47, 13, "#2e8a48"],
      ["oval", 5, 30, 10, "#4cab58", 20],
    ],
    rib: "#9fdc8b",
    stand: [4, 2, 16],
  },
  kale: {
    rings: [
      ["ruffle", 7, 49, 14, "#2a6f6a"],
      ["ruffle", 6, 35, 12, "#3f9284", 25],
      ["ruffle", 4, 20, 9, "#7cc4ab", 10],
    ],
    rib: "#a9dcc8",
    stand: [3, 2, 20],
  },
  broccoli: {
    rings: [
      ["oval", 7, 49, 14, "#4f9f8b"],
      ["oval", 5, 34, 12, "#76bda0", 22],
    ],
    rib: "#bfe6cf",
    fruit: {
      fill: "#2f7f4a",
      light: "#55a95d",
      at: [
        [0, -7, 8, 1, 0],
        [8, 1, 8, 1, 0],
        [-8, 1, 8, 1, 0],
        [4, 9, 7, 1, 0],
        [-5, 9, 7, 1, 0],
        [0, 1, 8, 1, 0],
      ],
    },
    stand: [3, 2, 20],
  },
  cabbage: {
    rings: [
      ["ruffle", 6, 49, 20, "#5aa77a"],
      ["ruffle", 5, 38, 18, "#83c791", 30],
    ],
    rib: "#c8ecc4",
    heart: [
      [19, "#a9dda0"],
      [13, "#c9efb4"],
      [6, "#e4f9cf"],
    ],
    stand: [3, 2, 20],
  },
  sprouts: {
    rings: [
      ["oval", 8, 49, 11, "#3c8a70"],
      ["oval", 6, 32, 11, "#62ad87", 20],
    ],
    rib: "#b4e2c6",
    fruit: {
      fill: "#b5e07c",
      light: "#ddf6b0",
      at: [
        [-15, -4, 6, 1, 0],
        [13, -9, 6, 1, 0],
        [10, 12, 6, 1, 0],
        [-7, 14, 6, 1, 0],
        [-1, -16, 6, 1, 0],
      ],
    },
    stand: [3, 2, 19],
  },
  cauliflower: {
    rings: [
      ["oval", 8, 49, 14, "#5b9f6a"],
      ["oval", 6, 36, 13, "#86c287", 20],
    ],
    rib: "#c9ebc0",
    fruit: {
      fill: "#fff3d6",
      light: "#ffffff",
      at: [
        [0, -10, 9, 1, 0],
        [10, -2, 9, 1, 0],
        [-10, -2, 9, 1, 0],
        [6, 9, 9, 1, 0],
        [-6, 9, 9, 1, 0],
        [0, 0, 9, 1, 0],
      ],
    },
    stand: [3, 2, 20],
  },
  radish: {
    rings: [["ruffle", 6, 44, 10, "#74be4e"]],
    fruit: { fill: "#f0457f", light: "#ff9dbd", at: [[0, 0, 11, 1, 0]] },
    stand: [5, 3, 11],
  },
  potatoes: {
    rings: [
      ["oval", 8, 48, 12, "#4a9445"],
      ["oval", 6, 32, 10, "#79b95a", 22],
    ],
    fruit: {
      fill: "#ffffff",
      light: "#ffd93b",
      at: [
        [-12, -10, 6, 1, 0],
        [12, -6, 6, 1, 0],
        [0, 13, 6, 1, 0],
      ],
    },
    stand: [3, 2, 20],
  },
  tomatoes: {
    rings: [
      ["lobed", 6, 48, 13, "#2f8c4a"],
      ["lobed", 4, 30, 10, "#58b05a", 25],
    ],
    fruit: {
      fill: "#f8402f",
      light: "#ffa08c",
      at: [
        [-14, -12, 9, 1, 0],
        [15, -5, 9, 1, 0],
        [-3, 16, 9, 1, 0],
      ],
    },
    stand: [3, 2, 19],
  },
  courgettes: {
    rings: [
      ["lobed", 6, 50, 19, "#3a8a4c"],
      ["lobed", 4, 32, 14, "#6bb35f", 30],
    ],
    rib: "#a5d98a",
    fruit: {
      fill: "#1f6b3a",
      light: "#ffd93b",
      at: [
        [-17, 12, 6, 3.4, 35],
        [18, 6, 6, 3.4, -30],
      ],
    },
    stand: [2, 1, 30],
  },
  pumpkins: {
    rings: [
      ["lobed", 7, 50, 18, "#4e9b45"],
      ["lobed", 4, 30, 13, "#82c058", 15],
    ],
    rib: "#b9e08a",
    fruit: {
      fill: "#ff8a1f",
      light: "#ffc27a",
      at: [
        [-17, 10, 14, 1, 0],
        [17, -12, 12, 1, 0],
      ],
    },
    stand: [2, 1, 32],
  },
  sweetcorn: {
    rings: [
      ["strap", 7, 50, 8, "#76bb3d"],
      ["strap", 5, 34, 7, "#a9dc58", 20],
    ],
    fruit: {
      fill: "#ffd93b",
      light: "#fff3a6",
      at: [
        [-9, -4, 5, 2.2, 25],
        [10, 5, 5, 2.2, 20],
      ],
    },
    stand: [4, 2, 17],
  },
  cucumbers: {
    rings: [
      ["lobed", 5, 48, 17, "#4da04f"],
      ["lobed", 4, 28, 12, "#83c866", 30],
    ],
    fruit: {
      fill: "#1d7a41",
      light: "#6cc46b",
      at: [
        [-16, -6, 5, 3, 20],
        [15, 12, 5, 3, -35],
        [10, -18, 5, 3, 60],
      ],
    },
    stand: [3, 2, 19],
  },
  carrots: {
    rings: [["fern", 7, 46, 11, "#6cc24c"]],
    fruit: { fill: "#ff8a1f", light: "#ffc27a", at: [[0, 0, 9, 1, 0]] },
    stand: [5, 3, 12],
  },
  beetroot: {
    rings: [
      ["oval", 7, 48, 11, "#3f8a45"],
      ["oval", 4, 28, 8, "#64a94f", 20],
    ],
    rib: "#ff5b9a",
    fruit: { fill: "#b3125f", light: "#f0609f", at: [[0, 0, 12, 1, 0]] },
    stand: [4, 2, 16],
  },
  parsnips: {
    rings: [["fern", 6, 48, 15, "#93c23f"]],
    fruit: { fill: "#fff0c9", light: "#ffffff", at: [[0, 0, 8, 1, 0]] },
    stand: [4, 2, 16],
  },
  onions: {
    rings: [["tube", 7, 46, 5, "#8fd06a"]],
    fruit: { fill: "#e8a63c", light: "#ffdc8c", at: [[0, 0, 13, 1, 0]] },
    stand: [4, 3, 12],
  },
  garlic: {
    rings: [["tube", 6, 44, 6, "#b5d98a"]],
    fruit: { fill: "#fbeef6", light: "#ffffff", at: [[0, 0, 11, 1, 0]] },
    stand: [4, 3, 12],
  },
  leeks: {
    rings: [
      ["strap", 6, 50, 7, "#4aa08a"],
      ["strap", 4, 32, 6, "#86cbb0", 30],
    ],
    heart: [[8, "#eaf8e6"]],
    stand: [4, 2, 16],
  },
};

function Ribs({
  count,
  long,
  turn,
  stroke,
}: {
  count: number;
  long: number;
  turn: number;
  stroke: string;
}) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = ((turn + (i * 360) / count) * Math.PI) / 180;
    d += `M0 0L${n(Math.sin(a) * long * 0.8)} ${n(-Math.cos(a) * long * 0.8)}`;
  }
  return <path d={d} stroke={stroke} strokeWidth="2.6" strokeLinecap="round" fill="none" />;
}

/** Feathery leaves: a stalk with pairs of shorter ones. */
function fern(l: number, w: number) {
  let d = `M0 0V${-l}`;
  for (let i = 1; i < 6; i++) {
    const y = n(-l * (0.2 + i * 0.13));
    const reach = n(w * (1.15 - i * 0.15));
    d += `M${-reach} ${n(y - reach * 0.6)}L0 ${y}L${reach} ${n(y - reach * 0.6)}`;
  }
  return d;
}

/** All drawings once, as symbols. The beds only point at them. */
export const PlantSheet = memo(function PlantSheet() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        {Object.entries(LOOKS).map(([id, look]) => (
          <g key={id} id={`gw-${id}`}>
            {look.rings.map(([shape, count, long, wide, fill, turn = 0]) => {
              const line = shape === "fern" || shape === "tube";
              const d = shape === "fern" ? fern(long, wide) : leaf(shape, long, wide);
              const key = `${shape}${long}`;
              return (
                <g
                  key={key}
                  fill={line ? "none" : fill}
                  stroke={line ? fill : "#15351f"}
                  strokeOpacity={line ? 1 : 0.28}
                  strokeWidth={shape === "tube" ? wide : shape === "fern" ? 4 : 1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {Array.from({ length: count }, (_, i) => n(turn + (i * 360) / count)).map((a) => (
                    <path key={a} d={d} transform={`rotate(${a})`} />
                  ))}
                  {look.rib && <Ribs count={count} long={long} turn={turn} stroke={look.rib} />}
                </g>
              );
            })}
            {look.heart?.map(([r, fill]) => (
              <circle
                key={r}
                r={r}
                fill={fill}
                stroke="#15351f"
                strokeOpacity="0.22"
                strokeWidth="1.5"
              />
            ))}
          </g>
        ))}
        {Object.entries(LOOKS).map(([id, look]) => (
          <g key={id} id={`gw-${id}-ripe`}>
            {look.fruit?.at.map(([x, y, r, stretch, turn]) => (
              <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
                <ellipse
                  rx={r}
                  ry={n(r * stretch)}
                  fill={look.fruit?.fill}
                  stroke="#15351f"
                  strokeOpacity="0.3"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx={n(-r * 0.25)}
                  cy={n(-r * stretch * 0.3)}
                  rx={n(r * 0.36)}
                  ry={n(r * stretch * 0.36)}
                  fill={look.fruit?.light}
                />
              </g>
            ))}
          </g>
        ))}
      </defs>
    </svg>
  );
});

/** Where the plants of one crop stand in a plot of 120 by 90. */
export function places(id: string) {
  const [cols, rows, r] = LOOKS[id].stand;
  return Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      key: `${col}-${row}`,
      x: n(((col + 0.5) * 112) / cols + 4),
      y: n(((row + 0.5) * 82) / rows + 4),
      turn: (i * 67) % 360,
      scale: n((r / 50) * 118) / 100,
      wait: (i * 5) % 7,
    };
  });
}
