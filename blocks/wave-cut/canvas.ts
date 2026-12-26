import { type Inks, inks, type Plan, press, type Shape, type Weather } from "./print";
import { dice } from "./sea";

export type Pose = { up: number; alpha: number; x: number; y: number; turn: number };

/** White wood grain that only shows where there is ink: the paper under it is white already. */
export function makeGrain(w: number, h: number, paper: [number, number, number]) {
  const gw = Math.max(1, Math.round(w / 3));
  const gh = Math.max(1, Math.round(h));
  const c = document.createElement("canvas");
  c.width = gw;
  c.height = gh;
  const x = c.getContext("2d");
  if (!x) return c;
  const r = dice(77);
  const table = Float32Array.from({ length: 4096 }, () => r());
  const soft = (v: number) => {
    const i = Math.floor(v);
    const f = v - i;
    const u = f * f * (3 - 2 * f);
    return table[i & 4095] * (1 - u) + table[(i + 1) & 4095] * u;
  };
  const cloud = (a: number, b: number) => {
    const i = Math.floor(b);
    const f = b - i;
    const u = f * f * (3 - 2 * f);
    return soft(a + i * 57.3) * (1 - u) + soft(a + (i + 1) * 57.3) * u;
  };
  const img = x.createImageData(gw, gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const px = i * 3;
      const bend = cloud(px / 420, j / 130) * 46 + cloud(px / 150 + 90, j / 60) * 7;
      const ring = soft((j + bend) / 5.5 + 700);
      const fine = soft((j + bend) / 1.7 + 1900);
      const patch = cloud(px / 90 + 300, j / 90);
      const speck = r() > 0.985 ? 0.28 : 0;
      const a =
        Math.max(0, ring - 0.52) * 0.34 +
        Math.max(0, fine - 0.6) * 0.2 +
        patch * 0.07 +
        speck * patch;
      const o = (j * gw + i) * 4;
      img.data[o] = paper[0];
      img.data[o + 1] = paper[1];
      img.data[o + 2] = paper[2];
      img.data[o + 3] = Math.min(255, a * 255);
    }
  }
  x.putImageData(img, 0, 0);
  return c;
}

const clear = (hex: string, alpha: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
};

function trace(g: CanvasRenderingContext2D, shape: Shape) {
  g.beginPath();
  for (const p of shape.paths) {
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    g.closePath();
  }
}

export type Look = { plan: Plan; weather: Weather; poses: Pose[]; paper: string; colours?: Inks };

/** Prints the blocks that are down, and holds the ones that are still falling above the sheet. */
export function paint(g: CanvasRenderingContext2D, { plan, weather, poses, paper }: Look) {
  const { w, h } = plan.frame;
  const all = press(plan, weather);
  const ink = inks[weather.hour];
  poses.forEach((pose, i) => {
    if (pose.alpha <= 0.004) return;
    g.save();
    const size = 1 + pose.up * 0.075;
    g.translate(w / 2 + pose.x, h / 2 + pose.y - pose.up * h * 0.05);
    g.rotate(pose.turn);
    g.scale(size, size);
    g.translate(-w / 2, -h / 2);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    for (const shape of all[i]) {
      const white = shape.ink === "paper";
      const colour = white ? paper : ink[shape.ink as keyof Inks];
      trace(g, shape);
      g.globalCompositeOperation = white ? "source-over" : "multiply";
      g.globalAlpha = pose.alpha;
      if (shape.fade) {
        const { y0, y1, from, to } = shape.fade;
        const fill = g.createLinearGradient(0, y0, 0, y1);
        for (let k = 0; k <= 4; k++) {
          const t = k / 4;
          fill.addColorStop(t, clear(colour, from + (to - from) * t * t * (3 - 2 * t)));
        }
        g.fillStyle = fill;
      } else g.fillStyle = colour;
      g.fill(shape.hole ? "evenodd" : "nonzero");
    }
    g.restore();
  });
}
