/*
 * The four cloths. A pattern is a list of flat shapes on a square of 120 by 120; the same list draws
 * the swatch as SVG and the print that goes on the cloth. Colours are names of variables on the root.
 */

export type ClothId = "arches" | "waves" | "pebbles" | "tiles";
export type Cloth = {
  id: ClothId;
  name: string;
  color: string;
  price: number;
  ground: string;
  /** The plain inside. */
  back: string;
  marks: { d: string; fill: string }[];
};

const SIZE = 120;
const n = (v: number) => Number(v.toFixed(2));

/** Quarter rings that meet or miss each other, by turn. */
const arches = () => {
  const cell = 15;
  const turns = "0132102201331320013012232023110210321230310223120132301120312203";
  const [big, small]: string[][] = [[], []];
  [...turns].forEach((turn, i) => {
    const [x, y] = [(i % 8) * cell, Math.floor(i / 8) * cell];
    const quarter = (r: number) => {
      const c = [
        [x, y, r, 0, 0, r],
        [x + cell, y, 0, r, -r, 0],
        [x + cell, y + cell, -r, 0, 0, -r],
        [x, y + cell, 0, -r, r, 0],
      ][Number(turn)];
      return `M${c[0]} ${c[1]}l${c[2]} ${c[3]}A${r} ${r} 0 0 1 ${c[0] + c[4]} ${c[1] + c[5]}z`;
    };
    const kind = turns[(i * 11 + 5) % 64];
    if (kind === "0" || kind === "3") big.push(quarter(cell));
    if (kind === "1") small.push(quarter(cell * 0.62));
  });
  return [
    { d: big.join(""), fill: "--sec-paper" },
    { d: small.join(""), fill: "--sec-lemon" },
  ];
};

/** Broad bands that swing from side to side. */
const waves = () => {
  const band = (y: number, wide: number) => {
    let d = `M-10 ${y}`;
    for (let x = -10; x < 130; x += 20) d += `q5 -9 10 0t10 0`;
    d += `v${wide}`;
    for (let x = 130; x > -10; x -= 20) d += `q-5 9 -10 0t-10 0`;
    return `${d}z`;
  };
  const rows = [0, 1, 2, 3, 4, 5, 6, 7];
  return [
    { d: rows.map((i) => band(i * 16 + 2, 6)).join(""), fill: "--sec-lime" },
    { d: rows.map((i) => band(i * 16 + 10.5, 1.6)).join(""), fill: "--sec-paper" },
  ];
};

/** Cut-out pebbles, large and loose. */
const pebbles = () => {
  const spots = [
    [12, 14, 11, 0.3],
    [40, 8, 8, 1.4],
    [66, 18, 13, 2.2],
    [97, 10, 9, 0.8],
    [112, 36, 10, 2.9],
    [24, 40, 9, 2],
    [49, 44, 12, 0.6],
    [82, 46, 9, 1.8],
    [8, 66, 10, 1.1],
    [34, 72, 13, 2.6],
    [64, 74, 9, 0.2],
    [96, 72, 13, 1.3],
    [16, 98, 12, 1.9],
    [48, 102, 9, 0.9],
    [76, 100, 12, 2.4],
    [108, 104, 10, 0.1],
  ];
  const blob = ([x, y, r, a]: number[]) => {
    const points = [0, 1, 2, 3, 4, 5].map((i) => {
      const t = a + (i / 6) * Math.PI * 2;
      const k = r * (1 + 0.24 * Math.sin(i * 2.1 + a * 3));
      return [x + Math.cos(t) * k * 1.12, y + Math.sin(t) * k * 0.88];
    });
    const mid = (i: number) => {
      const [p, q] = [points[i % 6], points[(i + 1) % 6]];
      return `${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`;
    };
    return `M${mid(5)}${points.map((p, i) => `Q${n(p[0])} ${n(p[1])} ${mid(i)}`).join("")}z`;
  };
  const every = (k: number) =>
    spots
      .filter((_, i) => i % 3 === k)
      .map(blob)
      .join("");
  return [
    { d: every(0), fill: "--sec-red" },
    { d: every(1), fill: "--sec-paper" },
    { d: every(2), fill: "--sec-plum" },
  ];
};

/** Blocks of two, three and one, like a loose brick wall. */
const tiles = () => {
  const [a, b, c]: string[][] = [[], [], []];
  for (let row = 0; row < 10; row++) {
    const y = row * 12 + 1.5;
    let x = -[0, 9, 4, 14, 7, 0, 12, 5, 10, 2][row];
    for (let i = 0; x < SIZE; i++) {
      const wide = [18, 9, 27, 9][(i + row * 3) % 4];
      const to = [a, null, b, null, a, c, null][(i * 2 + row) % 7];
      to?.push(`M${x + 1.5} ${y}h${wide - 3}v9h${3 - wide}z`);
      x += wide;
    }
  }
  return [
    { d: a.join(""), fill: "--sec-persimmon" },
    { d: b.join(""), fill: "--sec-lilac" },
    { d: c.join(""), fill: "--sec-paper" },
  ];
};

export const cloths: Cloth[] = [
  {
    id: "arches",
    name: "Arches",
    color: "cobalt",
    price: 14,
    ground: "--sec-cobalt",
    back: "--sec-lemon",
    marks: arches(),
  },
  {
    id: "waves",
    name: "Waves",
    color: "moss",
    price: 14,
    ground: "--sec-moss",
    back: "--sec-lime",
    marks: waves(),
  },
  {
    id: "pebbles",
    name: "Pebbles",
    color: "pink",
    price: 16,
    ground: "--sec-pink",
    back: "--sec-red",
    marks: pebbles(),
  },
  {
    id: "tiles",
    name: "Tiles",
    color: "black plum",
    price: 18,
    ground: "--sec-plum",
    back: "--sec-lilac",
    marks: tiles(),
  },
];

/** The print as a picture for the graphics card. */
export function printed(cloth: Cloth, color: (name: string) => string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const g = canvas.getContext("2d");
  if (!g) return canvas;
  g.scale(1024 / SIZE, 1024 / SIZE);
  g.fillStyle = color(cloth.ground);
  g.fillRect(0, 0, SIZE, SIZE);
  for (const mark of cloth.marks) {
    g.fillStyle = color(mark.fill);
    g.fill(new Path2D(mark.d));
  }
  return canvas;
}
