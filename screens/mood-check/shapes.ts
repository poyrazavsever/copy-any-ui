/**
 * The face is drawn in a box of 200 by 200 with 0,0 in the middle. Every line below holds one
 * measure at the five moods, awful to great; anything between two moods is a mix of the two.
 */
const M = {
  // Head: half width and height, how square, how much wider at the bottom, petals, sinking.
  wide: [82, 80, 77, 80, 80],
  tall: [64, 71, 77, 79, 80],
  square: [2.5, 2.7, 3.6, 2.7, 2],
  sag: [0.17, 0.1, 0, -0.02, 0],
  petal: [0, 0, 0, 0, 0.085],
  sink: [20, 12, 2, 0, 0],
  tilt: [-5, -3, 0, 2, 5],
  // Eyes: distance from the middle, height, size, the lid above, the lid below, slant.
  apart: [30, 30, 31, 32, 33],
  eyeY: [0, -6, -14, -17, -15],
  eyeW: [11, 11, 8.5, 9.5, 14],
  eyeH: [11, 12, 12, 14, 15],
  above: [0.05, 0.3, 1, 1.05, 1.2],
  below: [0.95, 0.95, 1, 1, -0.6],
  slant: [20, 13, 0, 0, 0],
  // Mouth: half width, height, and how far its two lips bend down.
  mouthW: [21, 18, 19, 28, 37],
  mouthY: [42, 38, 26, 18, 12],
  upper: [-36, -20, 1, 21, 7],
  lower: [-14, -20, 1, 25, 62],
  /** How full the lower lip is, from a curve to a bowl. */
  full: [0.62, 0.62, 0.62, 0.66, 0.98],
};

export type Measure = keyof typeof M;

export function at(measure: Measure, mood: number) {
  "worklet";
  const line = M[measure];
  const place = Math.min(4, Math.max(0, mood));
  const i = Math.min(3, Math.floor(place));
  const from = line[i] ?? 0;
  return from + ((line[i + 1] ?? from) - from) * (place - i);
}

const POINTS = 64;

/** A soft square that can sag like dough, or open into eight petals. */
export function headPath(mood: number) {
  "worklet";
  const wide = at("wide", mood);
  const tall = at("tall", mood);
  const square = at("square", mood);
  const sag = at("sag", mood);
  const petal = at("petal", mood);
  const sink = at("sink", mood);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < POINTS; i++) {
    const angle = (i / POINTS) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const reach =
      ((Math.abs(cos) / wide) ** square + (Math.abs(sin) / tall) ** square) ** (-1 / square) *
      (1 + petal * Math.cos(angle * 8));
    xs.push(cos * reach * (1 + sag * sin));
    ys.push(sin * reach + sink);
  }
  // Curves from half-way to half-way, with the points as handles, so no corner can show.
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const x = xs[i % POINTS] ?? 0;
    const y = ys[i % POINTS] ?? 0;
    const midX = ((x + (xs[(i + 1) % POINTS] ?? 0)) / 2).toFixed(2);
    const midY = ((y + (ys[(i + 1) % POINTS] ?? 0)) / 2).toFixed(2);
    d += i === 0 ? `M${midX} ${midY}` : `Q${x.toFixed(2)} ${y.toFixed(2)} ${midX} ${midY}`;
  }
  return `${d}Z`;
}

/** Both eyes. `shut` goes from 0 to 1 for a blink. */
export function eyesPath(mood: number, shut: number) {
  "worklet";
  const w = at("eyeW", mood);
  const h = at("eyeH", mood) * 1.33 * (1 - shut * 0.94);
  const up = -at("above", mood) * h;
  const down = at("below", mood) * h;
  const angle = (at("slant", mood) * Math.PI) / 180;
  let d = "";
  for (const side of [-1, 1]) {
    const point = (x: number, y: number) => {
      const turn = angle * side;
      const px = x * Math.cos(turn) - y * Math.sin(turn) + side * at("apart", mood);
      const py = x * Math.sin(turn) + y * Math.cos(turn) + at("eyeY", mood);
      return `${px.toFixed(2)} ${py.toFixed(2)}`;
    };
    d += `M${point(-w, 0)}C${point(-w, up)} ${point(w, up)} ${point(w, 0)}C${point(w, down)} ${point(-w, down)} ${point(-w, 0)}Z`;
  }
  return d;
}

/** Two lips between the same corners: one line when they meet, an open mouth when they part. */
export function mouthPath(mood: number) {
  "worklet";
  const w = at("mouthW", mood).toFixed(2);
  const y = at("mouthY", mood);
  const upper = (y + at("upper", mood)).toFixed(2);
  const lower = (y + at("lower", mood)).toFixed(2);
  const corner = y.toFixed(2);
  const inner = (at("mouthW", mood) * 0.62).toFixed(2);
  const bowl = (at("mouthW", mood) * at("full", mood)).toFixed(2);
  return `M-${w} ${corner}C-${inner} ${upper} ${inner} ${upper} ${w} ${corner}C${bowl} ${lower} -${bowl} ${lower} -${w} ${corner}Z`;
}
