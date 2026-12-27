import { angle, type Part, parts, TOP } from "./tide";

/*
 * The machine in numbers. Every wheel lifts or lowers its pulley by its share of the tide. The cord
 * takes up twice that at each pulley, and the pen hangs in a loop that gives half of it back, so the
 * pen moves by exactly the sum. Three layouts share this: wide, middle and phone.
 */

export type Layout = {
  id: "wide" | "middle" | "phone";
  w: number;
  h: number;
  /** Pixels per metre, for the cranks and for the paper alike. */
  scale: number;
  r: number;
  x0: number;
  yUp: number;
  yLow: number;
  hub: number;
  anchor: number;
  rail: number;
  chart: { x: number; w: number; base: number };
  font: number;
};

export const layouts: Layout[] = [
  {
    id: "wide",
    w: 1360,
    h: 392,
    scale: 50,
    r: 34,
    x0: 148,
    yUp: 112,
    yLow: 277,
    hub: 18,
    anchor: 260,
    rail: 12,
    chart: { x: 592, w: 720, base: 352 },
    font: 16,
  },
  {
    id: "middle",
    w: 780,
    h: 330,
    scale: 38,
    r: 25,
    x0: 108,
    yUp: 92,
    yLow: 226,
    hub: 14,
    anchor: 214,
    rail: 12,
    chart: { x: 432, w: 316, base: 284 },
    font: 15,
  },
  {
    id: "phone",
    w: 350,
    h: 574,
    scale: 35,
    r: 22,
    x0: 74,
    yUp: 84,
    yLow: 206,
    hub: 13,
    anchor: 194,
    rail: 12,
    chart: { x: 6, w: 298, base: 540 },
    font: 14,
  },
];

export const PEN = 8;
const f = (v: number) => Math.round(v * 100) / 100;

export const wheelAt = (l: Layout, i: number) => ({
  x: l.x0 + i * 2 * l.r,
  y: i % 2 ? l.yLow : l.yUp,
  up: i % 2 === 0,
  crank: parts[i].amp * l.scale,
  r: Math.max(parts[i].amp * l.scale + l.hub, l.r * 1.24),
});

export const levelY = (l: Layout, h: number) => f(l.chart.base - h * l.scale);
/** Hours since the left edge of the paper. */
export const hourX = (l: Layout, hours: number) => f(l.chart.x + (hours / 24) * l.chart.w);

/** Crank pin of a wheel; the pulley sits at the same height, on the wheel's own axis. */
export function pin(l: Layout, i: number, part: Part, t: number) {
  const w = wheelAt(l, i);
  const a = angle(part, t);
  const side = w.up ? 1 : -1;
  return {
    x: f(w.x + side * w.crank * Math.sin(a)),
    y: f(w.y - side * w.crank * Math.cos(a)),
  };
}

/** The whole cord: anchor, six pulleys, the guides, the loop with the pen, the far end. */
export function cord(l: Layout, t: number, tod: number, h: number) {
  const { r, rail } = l;
  let d = `M${l.x0 - r} ${l.anchor}`;
  parts.forEach((p, i) => {
    const w = wheelAt(l, i);
    d += `V${pin(l, i, p, t).y}A${r} ${r} 0 0 ${w.up ? 1 : 0} ${w.x + r} ${pin(l, i, p, t).y}`;
  });
  const x = l.x0 + 11 * r;
  const cx = hourX(l, tod);
  const y = levelY(l, h);
  const g = 8;
  const loop = (from: number, to: number, top: number) =>
    `H${from}V${y}A${PEN} ${PEN} 0 0 ${from < to ? 0 : 1} ${to} ${y}V${top}`;
  d += `V${rail + g}A${g} ${g} 0 0 1 ${x + g} ${rail}`;
  if (l.id !== "phone")
    return `${d}${loop(cx - PEN, cx + PEN, rail)}H${l.chart.x + l.chart.w + 18}`;
  const right = l.w - 4;
  const low = paperTop(l) - 22;
  return `${d}H${right - g}A${g} ${g} 0 0 1 ${right} ${rail + g}V${low - g}A${g} ${g} 0 0 1 ${right - g} ${low}${loop(Math.min(cx + PEN, right - g), cx - PEN, low)}H${Math.min(cx - PEN, 0)}`;
}

/** Length of cord in use. It has to stay the same all week. */
export function cordLength(l: Layout, t: number, h: number) {
  let length = 0;
  let y = l.anchor;
  parts.forEach((p, i) => {
    const at = pin(l, i, p, t).y;
    length += Math.abs(at - y);
    y = at;
  });
  return length + (y - l.rail) + 2 * (levelY(l, h) - l.rail);
}

export const paperTop = (l: Layout) => levelY(l, TOP);
