import { noise, starts, type Track } from "./records";

/** Everything is measured in radii of the record. */
export const LABEL = 0.34;
const FIRST = 0.945;
const LAST = 0.45;
const PIVOT = { x: 0.95, y: -1.05 };
const REACH = 1.47;
const FAR = Math.hypot(PIVOT.x, PIVOT.y);
const HOME = 1.13;

export const grooveAt = (part: number) => FIRST - (FIRST - LAST) * part;

/** The angle of the tone arm that puts the needle on a groove, or beside the record. */
export function armTo(part: number | null) {
  const r = part === null ? HOME : grooveAt(part);
  const open = Math.acos((FAR ** 2 + REACH ** 2 - r ** 2) / (2 * FAR * REACH));
  return ((Math.atan2(-PIVOT.y, -PIVOT.x) - open) * 180) / Math.PI;
}

/** Black vinyl: thousands of fine rings, a smooth band between two songs, a few dull spots. */
export function paintRecord(canvas: HTMLCanvasElement, tracks: Track[], size: number) {
  const px = Math.round(size * Math.min(2, devicePixelRatio || 1));
  const g = canvas.getContext("2d");
  if (!g || !px) return;
  canvas.width = px;
  canvas.height = px;
  const R = px / 2;
  g.translate(R, R);
  g.fillStyle = "#101112";
  g.beginPath();
  g.arc(0, 0, R - 0.5, 0, 7);
  g.fill();

  const from = starts(tracks);
  const gaps = from.map((v) => grooveAt(v / from[from.length - 1]));
  g.lineWidth = 1.15;
  for (let r = LABEL * R; r < R * 0.988; r += 1) {
    const at = r / R;
    const gap =
      gaps.some((v) => Math.abs(v - at) < 0.0055) || at < LAST - 0.004 || at > FIRST + 0.004;
    const light = gap ? 17 : 20 + noise(Math.round(r), 3) * 26 + Math.sin(at * 190) * 3;
    g.strokeStyle = `rgb(${light} ${light} ${light + 1})`;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.stroke();
  }
  // The run-out spiral.
  g.strokeStyle = "rgb(70 71 73)";
  g.lineWidth = Math.max(0.8, px / 900);
  g.beginPath();
  for (let a = 0; a <= Math.PI * 4; a += 0.1) {
    const r = (LAST - (a / (Math.PI * 4)) * (LAST - LABEL - 0.025)) * R;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.stroke();
  // Uneven pressing: what lets the eye see it turn.
  const dull = g.createConicGradient(0.4, 0, 0);
  for (const [at, a] of [
    [0, 0],
    [0.07, 0.06],
    [0.13, 0],
    [0.38, 0],
    [0.46, 0.045],
    [0.52, 0],
    [0.71, 0],
    [0.76, 0.055],
    [0.84, 0],
    [1, 0],
  ])
    dull.addColorStop(at, `rgb(255 255 255 / ${a})`);
  g.fillStyle = dull;
  g.beginPath();
  g.arc(0, 0, R * 0.985, 0, 7);
  g.fill();
  // The raised rim.
  g.lineWidth = R * 0.008;
  g.strokeStyle = "#2b2c2e";
  g.beginPath();
  g.arc(0, 0, R * 0.992, 0, 7);
  g.stroke();
}

/** How loud the side is at each bar, 0 to 1. Quiet ends, a verse, a chorus, and a rest between songs. */
export function loudness(tracks: Track[], count: number, seed: number) {
  const from = starts(tracks);
  const all = from[from.length - 1];
  return Array.from({ length: count }, (_, i) => {
    const sec = ((i + 0.5) / count) * all;
    const n = Math.max(
      0,
      from.findIndex((_, k) => sec < from[k + 1]),
    );
    const p = (sec - from[n]) / tracks[n].length;
    const edge = Math.min(1, p * 9, (1 - p) * 7);
    const part = 0.42 + 0.34 * Math.sin(p * Math.PI * (2 + noise(seed, n) * 3) + n) ** 2;
    return Math.max(0.05, edge * (part + 0.42 * noise(i, seed) ** 2 - 0.1));
  });
}

export type Bars = { heights: number[]; part: number; beat: number; stir: number };

export function paintBars(
  canvas: HTMLCanvasElement,
  { heights, part, beat, stir }: Bars,
  [on, off]: [string, string],
) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const { width: w, height: h } = canvas;
  g.clearRect(0, 0, w, h);
  const pitch = w / heights.length;
  const wide = Math.max(1, Math.round(pitch * 0.62));
  const head = part * heights.length;
  for (let i = 0; i < heights.length; i++) {
    const near = Math.max(0, 1 - Math.abs(i - head) / 16);
    const jump =
      near *
      stir *
      (0.55 * Math.sin(beat * 6.283 + i * 1.7) + 0.35 * Math.sin(beat * 9.1 + i * 2.9));
    const tall = Math.max(0.04, Math.min(1, heights[i] * (1 + jump))) * h;
    g.fillStyle = i < head ? on : off;
    g.fillRect(Math.round(i * pitch), h - tall, wide, tall);
  }
}
