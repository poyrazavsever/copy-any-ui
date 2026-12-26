/*
 * The window itself. Six tall reeds of glass lean against each other like organ pipes, short leads
 * cut across them, and one large circle lies over the upper half. Everything is counted in window
 * units: u from the far edge (0) to the near edge (1), v from the sill (0) to the top (1).
 */

export const WIDE = 3;
export const TALL = 4.6;

const ring = { u: 0.56, v: 0.665, r: 0.92 };

/** Where every reed is cut: height at its middle, and how much the cut leans. */
const cuts: [number, number][][] = [
  [
    [0.09, 0.03],
    [0.2, -0.03],
    [0.37, 0.05],
    [0.46, 0.02],
    [0.63, -0.04],
    [0.74, 0.03],
    [0.9, 0.05],
  ],
  [
    [0.14, -0.04],
    [0.29, 0.04],
    [0.41, -0.02],
    [0.55, 0.05],
    [0.69, 0.03],
    [0.83, -0.05],
    [0.94, 0.02],
  ],
  [
    [0.06, 0.03],
    [0.22, 0.05],
    [0.34, -0.03],
    [0.49, 0.04],
    [0.62, -0.03],
    [0.78, 0.05],
    [0.88, 0.02],
  ],
  [
    [0.12, 0.04],
    [0.26, -0.03],
    [0.43, 0.05],
    [0.57, 0.02],
    [0.71, -0.05],
    [0.85, 0.04],
    [0.95, -0.02],
  ],
  [
    [0.08, -0.03],
    [0.18, 0.04],
    [0.32, 0.03],
    [0.47, -0.05],
    [0.6, 0.04],
    [0.75, 0.02],
    [0.91, -0.04],
  ],
  [
    [0.15, 0.05],
    [0.28, -0.02],
    [0.39, 0.04],
    [0.53, 0.03],
    [0.67, -0.04],
    [0.81, 0.04],
  ],
];

const glass = {
  r: "#d4102f",
  w: "#8f0f3c",
  o: "#f0571b",
  a: "#ffab0a",
  y: "#ffd45c",
  g: "#0a9a62",
  d: "#05685b",
  c: "#1c43d6",
  b: "#11258f",
  s: "#4f9bf0",
  p: "#cddfee",
};
type Tone = keyof typeof glass;

/** The same colours as light on a white wall: never so deep that dark words on them get lost. */
const light: Record<Tone, string> = {
  r: "#ff4558",
  w: "#d94a7c",
  o: "#ff7b3c",
  a: "#ffb52e",
  y: "#ffe084",
  g: "#22bd7c",
  d: "#1fa594",
  c: "#4d7bff",
  b: "#6672ee",
  s: "#74b6ff",
  p: "#fbfdff",
};
const shadow = "#83859a";

const names: Record<Tone, string> = {
  r: "ruby",
  w: "wine",
  o: "flame",
  a: "amber",
  y: "straw",
  g: "emerald",
  d: "bottle green",
  c: "cobalt",
  b: "night blue",
  s: "sky blue",
  p: "clear",
};

/** Colours from the sill up, reed by reed: outside the circle and inside it. */
const outside = ["brwcsgcb", "cbrwgcsb", "bcwrcdcb", "cbsrwcbc", "bcrpgdcb", "wcbrdgc"];
const inside = ["--------", "---oaya-", "---aroo-", "---yopa-", "---royr-", "---oar-"];

/** The leaning line on the left of reed i. */
function edge(i: number, v: number) {
  if (i <= 0) return 0;
  if (i >= 6) return 1;
  const sway = Math.sin(v * 4.3 + i * 0.55 - 0.6) * 0.055 + Math.sin(v * 8.5 - i * 1.1) * 0.014;
  return i / 6 + sway * Math.sin((Math.PI * i) / 6) ** 0.5 + 0.012 * Math.cos(i * 2.4);
}

const cutAt = (reed: number, cut: number, across: number) => {
  const [mid, lean] = cuts[reed][cut];
  return mid + lean * (across - 0.5) + 0.02 * Math.sin(Math.PI * across) * Math.sign(lean);
};

const inRing = (u: number, v: number) =>
  Math.hypot((u - ring.u) * WIDE, (v - ring.v) * TALL) < ring.r;

export type Pane = { id: number; reed: number; step: number; color: string; name: string };

/** Which pane lies at a point of the window. */
export function paneAt(u: number, v: number): Pane {
  let reed = 0;
  while (reed < 5 && u > edge(reed + 1, v)) reed++;
  const [left, right] = [edge(reed, v), edge(reed + 1, v)];
  const across = Math.min(1, Math.max(0, (u - left) / (right - left)));
  let step = 0;
  while (step < cuts[reed].length && v > cutAt(reed, step, across)) step++;
  const warm = inRing(u, v) && inside[reed][step] !== "-";
  const tone = (warm ? inside : outside)[reed][step] as Tone;
  return {
    id: reed * 16 + step + (warm ? 8 : 0),
    reed,
    step,
    color: glass[tone],
    name: names[tone],
  };
}

/** Outline of one pane, before the circle cuts it. */
function outline(reed: number, step: number) {
  const points: [number, number][] = [];
  const at = (across: number, v: number): [number, number] => {
    const l = edge(reed, v);
    return [l + (edge(reed + 1, v) - l) * across, v];
  };
  const low = (a: number) => (step ? cutAt(reed, step - 1, a) : 0);
  const high = (a: number) => (step < cuts[reed].length ? cutAt(reed, step, a) : 1);
  for (let i = 0; i <= 8; i++) points.push(at(i / 8, low(i / 8)));
  for (let i = 1; i <= 14; i++) points.push(at(1, low(1) + ((high(1) - low(1)) * i) / 14));
  for (let i = 7; i >= 0; i--) points.push(at(i / 8, high(i / 8)));
  for (let i = 13; i > 0; i--) points.push(at(0, low(0) + ((high(0) - low(0)) * i) / 14));
  return points;
}

/** Glass and leads as a picture: the window itself, or without a lead colour its light. */
export function paintWindow(width: number, lead?: string) {
  const tint = lead ? glass : light;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * TALL) / WIDE);
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  const [w, h] = [canvas.width, canvas.height];
  const trace = (points: [number, number][]) => {
    c.beginPath();
    for (const [u, v] of points) c.lineTo(u * w, (1 - v) * h);
    c.closePath();
  };
  const circle = () => {
    c.beginPath();
    c.arc(ring.u * w, (1 - ring.v) * h, (ring.r / WIDE) * w, 0, Math.PI * 2);
  };
  const all = cuts.flatMap((list, reed) =>
    [...list, 0].map((_, step) => ({ reed, step, path: outline(reed, step) })),
  );
  const fill = (tones: string[]) => {
    for (const { reed, step, path } of all) {
      const tone = tones[reed][step];
      if (tone === "-") continue;
      trace(path);
      c.fillStyle = tint[tone as Tone];
      c.fill();
    }
  };
  fill(outside);
  c.save();
  circle();
  c.clip();
  fill(inside);
  c.restore();

  c.strokeStyle = lead ?? shadow;
  c.lineJoin = "round";
  c.lineWidth = w * 0.0125;
  for (const { path } of all) {
    trace(path);
    c.stroke();
  }
  c.lineWidth = w * 0.019;
  circle();
  c.stroke();
  c.lineWidth = w * 0.03;
  c.strokeRect(0, 0, w, h);
  return canvas;
}

/** The number of the pane for every point of a small grid, row 0 at the top. */
export function paneMap(w: number, h: number) {
  const map = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) map[y * w + x] = paneAt((x + 0.5) / w, 1 - (y + 0.5) / h).id;
  return map;
}
