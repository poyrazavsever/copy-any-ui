/** Fenwold, a country that does not exist, as a field of dots. Worked out once, drawn as three paths. */

export const SIZE = { w: 640, h: 560 };

const COAST: [number, number][] = [
  [150, 40],
  [235, 18],
  [300, 52],
  [372, 34],
  [452, 74],
  [470, 142],
  [548, 176],
  [606, 250],
  [590, 330],
  [520, 366],
  [506, 438],
  [430, 462],
  [392, 530],
  [300, 540],
  [262, 480],
  [178, 476],
  [130, 408],
  [58, 384],
  [34, 300],
  [92, 246],
  [74, 168],
  [118, 120],
];

export type Town = { id: string; name: string; x: number; y: number; reach: number; says: string };

export const TOWNS: Town[] = [
  {
    id: "harl",
    name: "Harlmouth",
    x: 212,
    y: 92,
    reach: 78,
    says: "Fast everywhere, in the harbour too.",
  },
  {
    id: "brae",
    name: "Braddle",
    x: 384,
    y: 118,
    reach: 66,
    says: "Fast in town, good on the hills around it.",
  },
  {
    id: "osk",
    name: "Oskerby",
    x: 300,
    y: 232,
    reach: 92,
    says: "Fast everywhere, and in both station halls.",
  },
  {
    id: "tamm",
    name: "Tammet",
    x: 510,
    y: 270,
    reach: 70,
    says: "Fast in town. Weak in the gorge to the north.",
  },
  {
    id: "sell",
    name: "Sellow Bay",
    x: 124,
    y: 330,
    reach: 62,
    says: "Fast on the coast, good inland.",
  },
  {
    id: "vint",
    name: "Vintry",
    x: 356,
    y: 432,
    reach: 76,
    says: "Fast everywhere but the old cellars.",
  },
];

/** The railway, town by town. */
export const LINE = ["harl", "brae", "osk", "tamm", "vint", "sell"];

const inside = (x: number, y: number) => {
  let hit = false;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [ax, ay] = COAST[i];
    const [bx, by] = COAST[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

/** Distance from a point to the railway. */
const fromLine = (x: number, y: number) => {
  let least = Number.POSITIVE_INFINITY;
  for (let i = 1; i < LINE.length; i++) {
    const a = TOWNS.find((town) => town.id === LINE[i - 1]);
    const b = TOWNS.find((town) => town.id === LINE[i]);
    if (!a || !b) continue;
    const along =
      ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
    const t = Math.min(1, Math.max(0, along));
    least = Math.min(least, Math.hypot(x - a.x - t * (b.x - a.x), y - a.y - t * (b.y - a.y)));
  }
  return least;
};

/** Two places where the signal is weak, and where we say so. */
const WEAK = [
  { x: 482, y: 186, r: 40 },
  { x: 236, y: 412, r: 46 },
];

const STEP = 15;
const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

function draw() {
  const paths = { fast: "", good: "", weak: "" };
  const count = { fast: 0, good: 0, weak: 0 };
  for (let row = 0, y = 12; y < SIZE.h; row++, y += STEP * 0.87)
    for (let x = row % 2 ? 12 : 12 + STEP / 2; x < SIZE.w; x += STEP) {
      if (!inside(x, y)) continue;
      const level =
        WEAK.some((hole) => Math.hypot(x - hole.x, y - hole.y) < hole.r) && fromLine(x, y) > 9
          ? "weak"
          : fromLine(x, y) < 17 ||
              TOWNS.some((town) => Math.hypot(x - town.x, y - town.y) < town.reach)
            ? "fast"
            : "good";
      paths[level] += dot(Math.round(x), Math.round(y), { fast: 5, good: 3.5, weak: 1.5 }[level]);
      count[level] += 1;
    }
  return { paths, count };
}

export const COUNTRY = draw();

export const RAILWAY = LINE.map((id) => TOWNS.find((town) => town.id === id))
  .map((town, index) => `${index ? "L" : "M"}${town?.x} ${town?.y}`)
  .join("");
