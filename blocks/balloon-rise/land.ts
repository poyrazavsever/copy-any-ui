import { LAND, MEADOW } from "./flight";

/* The country below: one river in its valley, fields with hedges, woods and a village. */

const K = (Math.PI * 2) / LAND;
const { sin, cos, abs, min, max, round, hypot, PI } = Math;
const wrap = (v: number) => v - LAND * round(v / LAND);
const smooth = (a: number, b: number, v: number) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const riverAt = (z: number) =>
  900 * sin(K * z) + 420 * sin(2 * K * z + 1.3) + 160 * sin(5 * K * z + 0.5);

/** The same hills as `landHeight` in shaders.ts. */
export function heightAt(x: number, z: number) {
  const d = abs(wrap(x - riverAt(z)));
  return (
    110 * smooth(110, 2600, d) +
    smooth(180, 1000, d) *
      (26 * sin(3 * K * x + 1) * cos(2 * K * z + 0.4) +
        14 * sin(7 * K * x + 4 * K * z) +
        10 * sin(5 * K * z - 3 * K * x + 2))
  );
}

/** Always the same numbers, so the land is the same for everybody. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CELLS = 30;
const SIDE = LAND / CELLS;
const crops = [
  "#a6c884",
  "#cfd68c",
  "#e3d3a0",
  "#8dba80",
  "#d9c39b",
  "#b4d096",
  "#c3a6a0",
  "#7fae84",
  "#efd98a",
  "#cfd6a8",
];

export type Land = {
  colours: HTMLCanvasElement;
  furrows: HTMLCanvasElement;
  /** x, z, size, shade for every tree. */
  trees: Float32Array;
  /** x, z, turn, size for every house. */
  houses: Float32Array;
};

export function makeLand(): Land {
  const roll = dice(41);
  const corner: [number, number][] = [];
  for (let j = 0; j < CELLS; j++)
    for (let i = 0; i < CELLS; i++)
      corner.push([(i + (roll() - 0.5) * 0.62) * SIDE, (j + (roll() - 0.5) * 0.62) * SIDE]);
  const at = (i: number, j: number): [number, number] => {
    const [a, b] = [((i % CELLS) + CELLS) % CELLS, ((j % CELLS) + CELLS) % CELLS];
    const [x, z] = corner[b * CELLS + a];
    return [x + (i - a) * SIDE, z + (j - b) * SIDE];
  };

  const sheet = (size: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const pen = canvas.getContext("2d") as CanvasRenderingContext2D;
    pen.scale(size / LAND, size / LAND);
    return { canvas, pen };
  };
  const map = sheet(2048);
  const rows = sheet(1024);
  /** Draws something that may hang over the edge on every side it hangs over. */
  const around = (pen: CanvasRenderingContext2D, x: number, z: number, draw: () => void) => {
    for (const ox of [-LAND, 0, LAND])
      for (const oz of [-LAND, 0, LAND]) {
        if (x + ox < -700 || x + ox > LAND + 700 || z + oz < -700 || z + oz > LAND + 700) continue;
        pen.save();
        pen.translate(ox, oz);
        draw();
        pen.restore();
      }
  };
  const inMeadow = (x: number, z: number, room = 0) =>
    hypot(wrap(x - MEADOW.x), wrap(z - MEADOW.z)) < MEADOW.wide + room;
  const inVillage = (x: number, z: number) => hypot(wrap(x + 470) / 1.25, wrap(z + 1240)) < 190;

  const trees: number[] = [];
  const plant = (x: number, z: number, size: number) => {
    if (abs(wrap(x - riverAt(z))) < 50 || inMeadow(x, z, 40)) return;
    trees.push(x, z, size, roll());
  };

  map.pen.fillStyle = rows.pen.fillStyle = "#a9bd86";
  map.pen.fillRect(0, 0, LAND, LAND);
  rows.pen.fillStyle = "#000";
  rows.pen.fillRect(0, 0, LAND, LAND);
  let before = 0;
  for (let j = 0; j < CELLS; j++)
    for (let i = 0; i < CELLS; i++) {
      const shape = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const [cx, cz] = [(shape[0][0] + shape[2][0]) / 2, (shape[0][1] + shape[2][1]) / 2];
      const same = roll() < 0.24;
      const crop = same ? before : Math.floor(roll() * crops.length);
      before = crop;
      const wood = roll() < 0.075 && !inMeadow(cx, cz, 200) && !inVillage(cx, cz);
      const path = (pen: CanvasRenderingContext2D) => {
        pen.beginPath();
        for (const [x, z] of shape) pen.lineTo(x, z);
        pen.closePath();
      };
      const angle = roll();
      around(map.pen, cx, cz, () => {
        path(map.pen);
        map.pen.fillStyle = map.pen.strokeStyle = wood ? "#5f7f6b" : crops[crop];
        map.pen.lineWidth = 6;
        map.pen.fill();
        map.pen.stroke();
      });
      around(rows.pen, cx, cz, () => {
        path(rows.pen);
        const deep = wood || crop === 0 || crop === 3 ? 0 : 255;
        rows.pen.fillStyle = `rgb(${Math.round(angle * 255)} ${deep} 0)`;
        rows.pen.fill();
      });
      if (wood) {
        for (let n = 0; n < 90; n++) {
          const [u, v] = [roll(), roll()];
          const top = [
            shape[0][0] + (shape[1][0] - shape[0][0]) * u,
            shape[0][1] + (shape[1][1] - shape[0][1]) * u,
          ];
          const low = [
            shape[3][0] + (shape[2][0] - shape[3][0]) * u,
            shape[3][1] + (shape[2][1] - shape[3][1]) * u,
          ];
          plant(top[0] + (low[0] - top[0]) * v, top[1] + (low[1] - top[1]) * v, 10 + roll() * 6);
        }
        continue;
      }
      // Hedges on two sides of every field; its neighbours bring the others.
      for (const [a, b] of [
        [shape[0], shape[1]],
        [shape[0], shape[3]],
      ]) {
        if (same && a === shape[0] && b === shape[3]) continue;
        const long = hypot(b[0] - a[0], b[1] - a[1]);
        around(map.pen, cx, cz, () => {
          map.pen.beginPath();
          map.pen.moveTo(a[0], a[1]);
          map.pen.lineTo(b[0], b[1]);
          map.pen.strokeStyle = "#6f8d70";
          map.pen.lineWidth = 9;
          map.pen.stroke();
        });
        const thick = roll();
        for (let s = 14; s < long; s += 26 + roll() * 60) {
          if (roll() > thick) continue;
          const t = s / long;
          plant(
            a[0] + (b[0] - a[0]) * t + roll() * 8 - 4,
            a[1] + (b[1] - a[1]) * t + roll() * 8 - 4,
            5 + roll() * 6,
          );
        }
      }
    }

  // Trees along the river, in loose groups.
  for (let z = 0; z < LAND; z += 34)
    for (const bank of [-1, 1])
      if (sin(z * 0.011 + bank) > -0.1 && roll() < 0.7)
        plant(riverAt(z) + bank * (62 + roll() * 34), z, 7 + roll() * 6);

  const { pen } = map;
  const stroke = (line: (z: number) => number, colour: string, width: number) => {
    for (const o of [-LAND, 0, LAND]) {
      pen.beginPath();
      for (let z = -60; z <= LAND + 60; z += 30) pen.lineTo(line(z) + o, z);
      pen.strokeStyle = colour;
      pen.lineWidth = width;
      pen.stroke();
    }
  };
  pen.lineJoin = "round";
  stroke((z) => riverAt(z) + 330 + 90 * sin(3 * K * z), "#efe3cd", 11);
  stroke(riverAt, "#9fb58b", 108);
  stroke(riverAt, "#dfe6ea", 78);

  // The meadow, mown in rings, with a white cross of cloth in the middle.
  around(pen, MEADOW.x + LAND, MEADOW.z + LAND, () => {
    const [x, z] = [MEADOW.x + LAND, MEADOW.z + LAND];
    for (let r = MEADOW.wide, n = 0; r > 20; r -= 35, n++) {
      pen.beginPath();
      pen.arc(x, z, r, 0, PI * 2);
      pen.fillStyle = n % 2 ? "#8fc27a" : "#a4d189";
      pen.fill();
    }
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = 13;
    pen.beginPath();
    pen.moveTo(x - 52, z);
    pen.lineTo(x + 52, z);
    pen.moveTo(x, z - 52);
    pen.lineTo(x, z + 52);
    pen.stroke();
  });
  around(rows.pen, MEADOW.x + LAND, MEADOW.z + LAND, () => {
    rows.pen.fillStyle = "#000";
    rows.pen.beginPath();
    rows.pen.arc(MEADOW.x + LAND, MEADOW.z + LAND, MEADOW.wide, 0, PI * 2);
    rows.pen.fill();
  });

  const houses: number[] = [];
  for (let n = 0; n < 46; n++) {
    const [a, r] = [roll() * PI * 2, 40 + roll() * 150];
    const [x, z] = [-470 + cos(a) * r * 1.25, -1240 + sin(a) * r];
    if (abs(wrap(x - riverAt(z))) < 95) continue;
    houses.push(x, z, Math.floor(roll() * 4) * 0.5 * PI * 0.5 + 0.3, 0.8 + roll() * 0.5);
  }

  // Long shadows of the early sun, towards you and to the left.
  pen.globalAlpha = 0.24;
  pen.strokeStyle = "#3e5674";
  pen.lineCap = "round";
  const shade = (x: number, z: number, size: number) => {
    const [px, pz] = [((x % LAND) + LAND) % LAND, ((z % LAND) + LAND) % LAND];
    pen.lineWidth = size * 1.7;
    pen.beginPath();
    pen.moveTo(px, pz);
    pen.lineTo(px - size * 1.9, pz + size * 4.2);
    pen.stroke();
  };
  for (let i = 0; i < trees.length; i += 4) shade(trees[i], trees[i + 1], trees[i + 2]);
  for (let i = 0; i < houses.length; i += 4) shade(houses[i], houses[i + 1], 9);

  // Mixed, so a slow computer can leave the last ones out without a hole anywhere.
  for (let i = trees.length / 4 - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    for (let k = 0; k < 4; k++)
      [trees[i * 4 + k], trees[j * 4 + k]] = [trees[j * 4 + k], trees[i * 4 + k]];
  }
  return {
    colours: map.canvas,
    furrows: rows.canvas,
    trees: new Float32Array(trees),
    houses: new Float32Array(houses),
  };
}
