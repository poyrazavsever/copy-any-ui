import { LAST, type Stop, samples, stops } from "./climb";
import { type Contour, contours, heightAt, TOP } from "./terrain";

export type View = {
  /** Radians the mountain is turned by, and how steeply it is seen from above. */
  yaw: number;
  tilt: number;
  /** Where on the route we are, in samples. */
  pos: number;
  /** 0 is a flat map, 1 is full height. */
  rise: number;
  over?: string;
};

export type Ink = {
  land: string;
  peak: string;
  line: string;
  fg: string;
  accent: string;
  accentFg: string;
  ring: string;
  warm: string;
  font: string;
};

/** How tall the mountain stands for its width, and how far away we are. */
const LIFT = 0.88;
const FAR = 4.4;

const GRID = 96;
let ground: Float32Array | undefined;
let rings: Contour[] | undefined;

/** A coarse copy of the heights, quick enough to look through on every frame. */
function floor() {
  if (!ground) {
    ground = new Float32Array((GRID + 1) ** 2);
    for (let j = 0; j <= GRID; j++)
      for (let i = 0; i <= GRID; i++)
        ground[j * (GRID + 1) + i] = heightAt((i / GRID) * 2 - 1, (j / GRID) * 2 - 1);
  }
  return ground;
}

export function painter(canvas: HTMLCanvasElement, ink: Ink) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  rings ??= contours(46);
  const lines = rings;
  const land = floor();
  let w = 0;
  let h = 0;
  let size = 0;
  let cx = 0;
  let cy = 0;
  let sin = 0;
  let cos = 1;
  let up = 0;
  let along = 1;
  let rise = 1;
  let pins: { stop: Stop; x: number; y: number }[] = [];
  let r = 17;

  /** World to screen. x right, y towards the reader at rest, z up. */
  const put = (x: number, y: number, z: number): [number, number, number] => {
    const X = x * cos - y * sin;
    const Y = x * sin + y * cos;
    const Z = z * LIFT * rise;
    const k = FAR / (FAR - Y * along - Z * up);
    return [cx + X * k * size, cy + (Y * up - Z * along) * k * size, k];
  };

  /** Is the mountain standing between this spot and the reader? */
  const hidden = (x: number, y: number, z: number) => {
    // Straight towards the reader, in the mountain's own directions.
    const dx = sin * along;
    const dy = cos * along;
    const dz = up / (LIFT * Math.max(0.05, rise));
    for (let i = 1; i < 34; i++) {
      const t = 0.02 + i * 0.028;
      const px = x + dx * t;
      const py = y + dy * t;
      const pz = z + 0.02 + dz * t;
      if (pz > TOP || px <= -1 || py <= -1 || px >= 1 || py >= 1) return false;
      const gx = ((px + 1) / 2) * GRID;
      const gy = ((py + 1) / 2) * GRID;
      const k = Math.round(gy) * (GRID + 1) + Math.round(gx);
      if (land[k] > pz + 0.015) return true;
    }
    return false;
  };

  const disc = (radius: number) => {
    g.beginPath();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const [x, y] = put(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      g.lineTo(x, y);
    }
    g.closePath();
  };

  const compass = () => {
    disc(1.035);
    g.fillStyle = ink.land;
    g.fill();
    g.strokeStyle = ink.ring;
    g.lineWidth = size > 220 ? 2 : 1.5;
    g.stroke();
    for (const strong of [false, true]) {
      g.beginPath();
      for (let i = 0; i < 144; i++) {
        if ((i % 6 === 0) !== strong) continue;
        // Room for the four letters.
        if ((i + 3) % 36 < 7) continue;
        const a = (i / 144) * Math.PI * 2;
        const [x0, y0] = put(Math.cos(a) * 1.095, Math.sin(a) * 1.095, 0);
        const far = strong ? 1.175 : 1.145;
        const [x1, y1] = put(Math.cos(a) * far, Math.sin(a) * far, 0);
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
      }
      g.strokeStyle = strong ? ink.fg : ink.line;
      g.globalAlpha = strong ? 0.9 : 0.6;
      g.lineWidth = strong ? 1.5 : 1;
      g.stroke();
    }
    g.globalAlpha = 1;
    // Letters lie flat on the ground and turn with it.
    g.fillStyle = ink.fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const { a: ratio } = g.getTransform();
    ["E", "S", "W", "N"].forEach((letter, i) => {
      const a = (i * Math.PI) / 2;
      const x = Math.cos(a);
      const y = Math.sin(a);
      const [px, py] = put(x * 1.135, y * 1.135, 0);
      const [ax, ay] = put(x * 1.135 - y * 0.05, y * 1.135 + x * 0.05, 0);
      const [bx, by] = put(x * 1.085, y * 1.085, 0);
      const front = py > cy ? -1 : 1;
      g.save();
      g.setTransform(
        (((ax - px) * front) / 50) * ratio,
        (((ay - py) * front) / 50) * ratio,
        (((bx - px) * front) / 50) * ratio,
        (((by - py) * front) / 50) * ratio,
        px * ratio,
        py * ratio,
      );
      g.font = `700 ${size > 220 ? 88 : 110}px ${ink.font}`;
      g.fillText(letter, 0, 0);
      g.restore();
    });
  };

  const mountain = (level: number) => {
    const [, foot] = put(0, 0.9, 0);
    const [, head] = put(0, 0, TOP);
    const light = g.createLinearGradient(cx - size * 0.7, head, cx + size * 0.5, foot);
    light.addColorStop(0, ink.fg);
    light.addColorStop(0.42, ink.line);
    light.addColorStop(1, ink.line);
    const body = g.createLinearGradient(0, head, 0, foot);
    body.addColorStop(0, ink.peak);
    body.addColorStop(1, ink.land);
    g.lineJoin = "round";
    const gap = lines[1].z - lines[0].z;
    lines.forEach(({ z, loops }, i) => {
      g.beginPath();
      for (const loop of loops) {
        const n = loop.length / 2;
        let [lx, ly] = put(loop[2 * n - 2], loop[2 * n - 1], z);
        const [fx, fy] = put(loop[0], loop[1], z);
        g.moveTo((lx + fx) / 2, (ly + fy) / 2);
        lx = fx;
        ly = fy;
        for (let k = 1; k <= n; k++) {
          const m = k % n;
          const [x, y] = put(loop[2 * m], loop[2 * m + 1], z);
          g.quadraticCurveTo(lx, ly, (lx + x) / 2, (ly + y) / 2);
          lx = x;
          ly = y;
        }
      }
      g.fillStyle = body;
      g.fill("evenodd");
      g.strokeStyle = light;
      g.lineWidth = i % 5 === 0 ? 1.35 : 0.9;
      g.globalAlpha = i % 5 === 0 ? 0.95 : 0.62;
      g.stroke();
      // The line you are standing on lights up all the way round.
      const near = Math.exp(-(((z - level) / (gap * 0.9)) ** 2));
      if (near > 0.03) {
        g.globalAlpha = near;
        g.strokeStyle = ink.accent;
        g.lineWidth = 1 + near;
        g.stroke();
      }
      g.globalAlpha = 1;
    });
  };

  const spot = (pos: number) => {
    const i = Math.min(LAST - 1, Math.floor(pos));
    const t = pos - i;
    const a = samples[i];
    const b = samples[i + 1];
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    return { x, y, z: heightAt(x, y) };
  };

  const route = (pos: number) => {
    const part = (from: number, to: number, done: boolean) => {
      let last = put(0, 0, 0);
      let shut = false;
      g.beginPath();
      const runs: { shut: boolean; path: Path2D }[] = [];
      for (let p = from; p <= to + 0.001; p += 0.5) {
        const { x, y, z } = spot(Math.min(p, to));
        const now = put(x, y, z + 0.012);
        const off = hidden(x, y, z);
        if (p === from || off !== shut) {
          const path = new Path2D();
          path.moveTo(...((p === from ? now : last).slice(0, 2) as [number, number]));
          runs.push({ shut: off, path });
        }
        runs[runs.length - 1].path.lineTo(now[0], now[1]);
        last = now;
        shut = off;
      }
      g.lineCap = "round";
      for (const run of runs) {
        g.globalAlpha = run.shut ? 0.28 : 1;
        if (!run.shut) {
          g.setLineDash([]);
          g.strokeStyle = ink.land;
          g.lineWidth = 6;
          g.stroke(run.path);
        }
        g.setLineDash(done ? [] : [0.1, 6]);
        g.strokeStyle = done ? ink.accent : ink.fg;
        g.lineWidth = done ? 3 : 2.8;
        g.stroke(run.path);
      }
      g.setLineDash([]);
      g.globalAlpha = 1;
    };
    if (pos < LAST) part(pos, LAST, false);
    if (pos > 0) part(0, pos, true);
  };

  const pin = (stop: Stop, view: View) => {
    const { x, y, z } = samples[stop.at];
    const tall = { S: 0.34, F: 0.34, camp: 0.36, top: 0.15 }[stop.pin];
    const [bx, by] = put(x, y, z);
    const [, ty] = put(x, y, z + tall / Math.max(0.3, rise));
    const off = hidden(x, y, z);
    const small = stop.pin === "S" || stop.pin === "F";
    const over = view.over === stop.id;
    const rad = (small ? r * 0.72 : r) * (over ? 1.14 : 1);
    pins.push({ stop, x: bx, y: ty });
    g.globalAlpha = off ? 0.35 : 1;
    g.strokeStyle = ink.fg;
    g.lineWidth = 1.25;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx, ty + rad);
    g.stroke();
    g.fillStyle = ink.fg;
    g.beginPath();
    g.ellipse(bx, by, 4, 4 * up, 0, 0, 7);
    g.fill();
    g.globalAlpha = off ? 0.6 : 1;
    g.beginPath();
    g.arc(bx, ty, rad, 0, 7);
    g.fillStyle = stop.pin === "camp" ? ink.ring : stop.pin === "top" ? ink.warm : ink.fg;
    g.fill();
    g.save();
    g.translate(bx, ty);
    g.scale(rad / 17, rad / 17);
    g.strokeStyle = ink.accentFg;
    g.fillStyle = ink.accentFg;
    g.lineWidth = 1.7;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    if (stop.pin === "camp") {
      g.moveTo(-7.5, 6);
      g.lineTo(7.5, 6);
      g.moveTo(-6, 6);
      g.lineTo(1, -7);
      g.moveTo(6, 6);
      g.lineTo(-1, -7);
      g.moveTo(-2.4, 6);
      g.lineTo(0, 1.4);
      g.lineTo(2.4, 6);
      g.stroke();
    } else if (stop.pin === "top") {
      g.moveTo(-4, 8);
      g.lineTo(-4, -7);
      g.stroke();
      g.beginPath();
      g.moveTo(-4, -7);
      g.lineTo(7, -3.2);
      g.lineTo(-4, 0.8);
      g.fill();
    } else {
      g.font = `700 18px ${ink.font}`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.fillText(stop.pin, 0, 6.4);
    }
    g.restore();
    g.globalAlpha = 1;
  };

  const walker = (pos: number) => {
    const { x, y, z } = spot(pos);
    const [px, py] = put(x, y, z + 0.012);
    g.globalAlpha = 0.22;
    g.fillStyle = ink.accent;
    g.beginPath();
    g.arc(px, py, 17, 0, 7);
    g.fill();
    g.globalAlpha = 1;
    g.beginPath();
    g.arc(px, py, 8, 0, 7);
    g.fill();
    g.strokeStyle = ink.accentFg;
    g.lineWidth = 2.5;
    g.stroke();
  };

  return {
    resize(width: number, height: number) {
      const ratio = Math.min(2, devicePixelRatio || 1);
      w = width;
      h = height;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      size = Math.min(w / 2.62, (h - 44) / 1.9);
      cx = w / 2;
      r = Math.max(14, Math.min(24, size * 0.055));
    },
    draw(v: View) {
      sin = Math.sin(v.yaw);
      cos = Math.cos(v.yaw);
      up = Math.sin(v.tilt);
      along = Math.cos(v.tilt);
      rise = v.rise;
      // Between the flag and the near edge of the compass, whatever the tilt.
      const above = r + 6 + size * Math.max((TOP + 0.15) * LIFT * along * 1.12, up);
      const below = (size * 1.18 * up * FAR) / (FAR - 1.18 * along);
      cy = above + (h - above - below) / 2;
      pins = [];
      g.clearRect(0, 0, w, h);
      compass();
      const here = spot(v.pos);
      mountain(here.z);
      route(v.pos);
      const depth = (p: Stop) => samples[p.at].x * sin + samples[p.at].y * cos;
      const row = [...stops].sort((a, b) => depth(a) - depth(b));
      const mine = here.x * sin + here.y * cos;
      for (const p of row) if (depth(p) <= mine) pin(p, v);
      walker(v.pos);
      for (const p of row) if (depth(p) > mine) pin(p, v);
    },
    hit(x: number, y: number) {
      return pins.find((p) => Math.hypot(p.x - x, p.y - y) < Math.max(20, r + 4))?.stop;
    },
  };
}
