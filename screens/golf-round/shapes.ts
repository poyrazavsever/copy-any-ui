/** A point on a hole. Every hole is drawn on a field 100 wide and 150 high, tee at the bottom. */
export type Spot = { x: number; y: number };

export const FIELD = { width: 100, height: 150 };

export const between = (a: Spot, b: Spot) => {
  "worklet";
  return Math.hypot(b.x - a.x, b.y - a.y);
};

const fix = (value: number) => Math.round(value * 100) / 100;

/** An uneven oval, for greens, sand and water. Another `seed` is another shape, always the same one. */
export function oval(x: number, y: number, rx: number, ry: number, turn = 0, seed = 0): Spot[] {
  const angle = (turn * Math.PI) / 180;
  return Array.from({ length: 14 }, (_, index) => {
    const at = (index / 14) * Math.PI * 2;
    const far = 1 + 0.13 * Math.cos(2 * at + seed) + 0.09 * Math.cos(3 * at + seed * 2);
    const px = Math.cos(at) * rx * far;
    const py = Math.sin(at) * ry * far;
    return {
      x: x + px * Math.cos(angle) - py * Math.sin(angle),
      y: y + px * Math.sin(angle) + py * Math.cos(angle),
    };
  });
}

/** A fairway from its middle line: x, y and half the width at each point. */
export function strip(middle: [number, number, number][]): Spot[] {
  const left: Spot[] = [];
  const right: Spot[] = [];
  middle.forEach(([x, y, half], index) => {
    const [ax, ay] = middle[Math.max(0, index - 1)] ?? [x, y];
    const [bx, by] = middle[Math.min(middle.length - 1, index + 1)] ?? [x, y];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / long) * half;
    const ny = ((bx - ax) / long) * half;
    left.push({ x: x + nx, y: y + ny });
    right.unshift({ x: x - nx, y: y - ny });
  });
  return [...left, ...right];
}

/** A soft closed line through the points. */
export function outline(points: Spot[]) {
  const at = (index: number) => points[(index + points.length) % points.length] ?? { x: 0, y: 0 };
  const first = at(0);
  const curves = points.map((a, index) => {
    const before = at(index - 1);
    const b = at(index + 1);
    const after = at(index + 2);
    const c = [a.x + (b.x - before.x) / 6, a.y + (b.y - before.y) / 6];
    const d = [b.x - (after.x - a.x) / 6, b.y - (after.y - a.y) / 6];
    return `C${[...c, ...d, b.x, b.y].map(fix).join(" ")}`;
  });
  return `M${fix(first.x)} ${fix(first.y)}${curves.join("")}Z`;
}

export function inside(points: Spot[], { x, y }: Spot) {
  let within = false;
  points.forEach((a, index) => {
    const b = points[(index + 1) % points.length] ?? a;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) within = !within;
  });
  return within;
}

/** Trees in loose groups wherever nothing else is, as one path. Worked out, so never different. */
export function trees(seed: number, clear: { at: Spot; room: number }[]) {
  let path = "";
  for (let row = -3; row < 14; row += 1) {
    for (let column = -3; column < 11; column += 1) {
      const grain = Math.sin(row * 12.9 + column * 78.2 + seed * 37.7) * 43758.5;
      const loose = grain - Math.floor(grain);
      const at = { x: column * 15 + loose * 8, y: row * 15 + ((loose * 7) % 1) * 8 };
      const group = Math.sin(at.x / 17 + seed * 2) + Math.cos(at.y / 21 + seed);
      const r = 7 + loose * 4;
      if (group < 0.25 || clear.some((one) => between(one.at, at) < one.room + r)) continue;
      path += `M${fix(at.x - r)} ${fix(at.y)}a${fix(r)} ${fix(r)} 0 1 0 ${fix(r * 2)} 0a${fix(r)} ${fix(r)} 0 1 0 ${fix(-r * 2)} 0Z`;
    }
  }
  return path;
}
