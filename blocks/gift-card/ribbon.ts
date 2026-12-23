/**
 * A small ribbon renderer. Every piece of ribbon is a strip of thin quads in space, lit by its own angle,
 * with a rib every few pixels like grosgrain. Coordinates are the scene's own: 760 x 620.
 */
export const SCENE = { w: 760, h: 620 };
const KNOT = { x: 380, y: 425 };

type V = [number, number, number];
type Point = { p: V; w: V };
type Quad = { a: V; b: V; c: V; d: V; z: number; light: number; rib: number };
type Tint = { deep: number[]; mid: number[]; lit: number[] };

const LIGHT: V = [-0.38, -0.62, 0.69];

const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V): V => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Cuts a path into quads; `upto` draws only its first part. */
function strip(at: (u: number) => Point, count: number, upto: number): Quad[] {
  const out: Quad[] = [];
  const n = Math.floor(count * upto);
  const edge = ({ p, w }: Point, k: number): V => [
    p[0] + w[0] * k,
    p[1] + w[1] * k,
    p[2] + w[2] * k,
  ];
  for (let i = 0; i < n; i++) {
    const q = at(i / count);
    const r = at((i + 1) / count);
    const t: V = [r.p[0] - q.p[0], r.p[1] - q.p[1], r.p[2] - q.p[2]];
    const face = unit(cross(t, q.w));
    const dot = face[0] * LIGHT[0] + face[1] * LIGHT[1] + face[2] * LIGHT[2];
    const back = face[2] < 0;
    out.push({
      a: edge(q, -0.5),
      b: edge(q, 0.5),
      c: edge(r, 0.5),
      d: edge(r, -0.5),
      z: (q.p[2] + r.p[2]) / 2,
      light: Math.abs(dot) * (back ? 0.72 : 1),
      rib: i % 2,
    });
  }
  return out;
}

const loop =
  (side: number, len: number, lift: number, deep: number, wide: number) =>
  (u: number): Point => {
    const out = (1 - Math.cos(2 * Math.PI * u)) / 2;
    const swing = Math.sin(2 * Math.PI * u);
    const full = Math.sin(Math.PI * u) ** 0.7;
    const z = -swing * deep;
    return {
      p: [
        KNOT.x + side * (6 + len * out ** 0.86),
        KNOT.y - lift * out ** 1.2 + z * -0.34 * full + 9 * Math.sin(Math.PI * u) * swing,
        z + 24,
      ],
      w: [side * 0.24 * wide * full, wide * (0.3 + 0.7 * full), wide * 0.2 * full],
    };
  };

const tail =
  (side: number, dx: number, dy: number, wide: number) =>
  (u: number): Point => {
    const x = side * (4 + dx * u ** 0.92);
    const y = 8 + dy * u;
    const wave = Math.sin(u * 5.2 + (side > 0 ? 0.6 : 0));
    const a = Math.atan2(dy, side * dx) + wave * 0.16;
    const w = wide * (0.5 + 0.5 * clamp(u * 3.4));
    return {
      p: [KNOT.x + x + wave * 7 * side * u, KNOT.y + y, 8 + wave * 15],
      w: [-Math.sin(a) * w, Math.cos(a) * w, Math.cos(u * 6 + side) * 9],
    };
  };

export function createRibbon(canvas: HTMLCanvasElement, tint: Tint) {
  const maybe = canvas.getContext("2d");
  const layer = document.createElement("canvas");
  const soft = layer.getContext("2d");
  if (!maybe || !soft) return null;
  const main: CanvasRenderingContext2D = maybe;
  const g: CanvasRenderingContext2D = soft;
  let k = 1;

  const colour = (light: number, rib: number) => {
    const l = clamp(light * 1.08 - 0.06 + (rib ? -0.05 : 0.05));
    const [from, to, by] =
      l < 0.55
        ? [tint.deep, tint.mid, l / 0.55]
        : [tint.mid, tint.lit, ((l - 0.55) / 0.45) ** 1.25];
    return `rgb(${from.map((v, i) => Math.round(v + ((to[i] ?? 0) - v) * by)).join(" ")})`;
  };

  const paint = (quads: Quad[]) => {
    g.lineJoin = "round";
    for (const q of quads) {
      const c = colour(q.light, q.rib);
      g.fillStyle = c;
      g.strokeStyle = c;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(q.a[0], q.a[1]);
      g.lineTo(q.b[0], q.b[1]);
      g.lineTo(q.c[0], q.c[1]);
      g.lineTo(q.d[0], q.d[1]);
      g.closePath();
      g.fill();
      g.stroke();
      // woven edges
      g.strokeStyle = colour(q.light + 0.2, 0);
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(q.a[0], q.a[1]);
      g.lineTo(q.d[0], q.d[1]);
      g.moveTo(q.b[0], q.b[1]);
      g.lineTo(q.c[0], q.c[1]);
      g.stroke();
    }
  };

  /** A swallow-tail cut across the loose end. */
  const notch = (at: (u: number) => Point, upto: number) => {
    const e = at(upto);
    const b = at(Math.max(0, upto - 0.17));
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.moveTo(e.p[0] - e.w[0] * 0.62, e.p[1] - e.w[1] * 0.62);
    g.lineTo(b.p[0], b.p[1]);
    g.lineTo(e.p[0] + e.w[0] * 0.62, e.p[1] + e.w[1] * 0.62);
    g.lineTo(e.p[0] * 2 - b.p[0], e.p[1] * 2 - b.p[1]);
    g.closePath();
    g.fill();
    g.restore();
  };

  /** Draws the layer onto the envelope with its shadow, then empties it. */
  const lay = (blur: number, drop: number, dark: number) => {
    main.save();
    main.shadowColor = `rgb(30 2 6 / ${dark})`;
    main.shadowBlur = blur * k;
    main.shadowOffsetY = drop * k;
    main.shadowOffsetX = drop * 0.4 * k;
    main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(layer, 0, 0);
    main.restore();
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, layer.width, layer.height);
    g.restore();
  };

  return {
    size() {
      const w = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!w) return;
      const h = Math.round((w * SCENE.h) / SCENE.w);
      for (const c of [canvas, layer]) {
        c.width = w;
        c.height = h;
      }
      k = w / SCENE.w;
      main.setTransform(k, 0, 0, k, 0, 0);
      g.setTransform(k, 0, 0, k, 0, 0);
    },
    /** band: 0 to 1 for the two straps, bow: 0 to 1 for loops, tails and knot. */
    draw(band: number, bow: number) {
      main.clearRect(0, 0, SCENE.w, SCENE.h);
      if (band <= 0) return;
      const across = clamp(band * 1.9);
      const down = clamp(band * 1.9 - 0.9);
      // straps bend over the edge of the envelope, so they darken at both ends
      const strap = (u: number) => Math.sin((u - 0.5) * Math.PI) * 26;
      paint(
        strip(
          (u) => ({
            p: [148 + 464 * u, KNOT.y, -(Math.abs(strap(u)) ** 1.6) * 0.14],
            w: [0, 42, 7],
          }),
          150,
          across,
        ),
      );
      lay(5, 2.5, 0.5);
      paint(
        strip(
          (u) => ({
            p: [KNOT.x, 288 + 274 * u, -(Math.abs(strap(u)) ** 1.6) * 0.09],
            w: [-42, 0, 3],
          }),
          92,
          down,
        ),
      );
      lay(5, 2.5, 0.5);
      if (bow <= 0) return;
      const t = clamp(bow * 1.5);
      const drop = 1 - (1 - t) ** 2.2;
      const left = tail(-1, 84, 122, 38);
      const right = tail(1, 76, 128, 38);
      if (drop > 0.05) {
        paint(strip(left, 52, drop));
        notch(left, Math.floor(52 * drop) / 52);
        paint(strip(right, 52, drop));
        notch(right, Math.floor(52 * drop) / 52);
        lay(9, 5, 0.5);
      }
      // loops are pulled through the knot: they start small and spring open
      const o = clamp(bow * 1.35 - 0.3);
      const open = o <= 0 ? 0 : 1 + 2.2 * (o - 1) ** 3 + 1.2 * (o - 1) ** 2;
      if (open > 0.02) {
        const quads = [
          ...strip(loop(-1, 128 * open, 34 * open, 36 * open, 58 * (0.5 + 0.5 * open)), 92, 1),
          ...strip(loop(1, 122 * open, 40 * open, 36 * open, 58 * (0.5 + 0.5 * open)), 92, 1),
        ].sort((a, b) => a.z - b.z);
        paint(quads);
        lay(10, 6, 0.55);
      }
      const tie = clamp(bow * 3);
      paint(
        strip(
          (u) => {
            const a = (u - 0.5) * 2.7;
            return {
              p: [
                KNOT.x + Math.sin(u * 3) * 1.5,
                KNOT.y + Math.sin(a) * 24 * tie,
                40 + Math.cos(a) * 17,
              ],
              w: [-(33 - Math.cos(a) * 5) * tie, 1.5, 3],
            };
          },
          18,
          1,
        ),
      );
      lay(6, 2.5, 0.6);
    },
  };
}

export type Ribbon = NonNullable<ReturnType<typeof createRibbon>>;
