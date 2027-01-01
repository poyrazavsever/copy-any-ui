/**
 * A moon jellyfish on a 2D canvas. The bell is a real surface of revolution: a point has a turn
 * around the axis and a distance from the top, everything else (rim, canals, rings) lies on it.
 */
export type Jelly = {
  x: number;
  y: number;
  /** Radius of the open bell in pixels. */
  r: number;
  /** Lean in the picture plane, in radians. */
  lean: number;
  /** 0 open, 1 pulled together. */
  pull: number;
  /** Seconds, for the slow movement of arms and fringe. */
  time: number;
  /** How far away it is: 1 near, 0 far. */
  near: number;
  seed: number;
};

const TILT = 0.34;
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);
const TAU = Math.PI * 2;
type Point = [number, number];

/** Radius and height of the bell at s, from 0 at the top to 1 at the rim. */
function bell(s: number, pull: number): Point {
  const curl = s > 0.72 ? ((s - 0.72) / 0.28) ** 2 : 0;
  const radius = Math.sin(s * 1.62) * (1 - 0.2 * pull) * (1 - curl * (0.05 + 0.2 * pull));
  const height = (1 - Math.cos(s * 1.62)) * (0.44 + 0.34 * pull) + curl * 0.05;
  return [radius, height];
}

/** A point of the surface on the screen, in bell radii. */
function on(turn: number, s: number, pull: number): Point {
  const [radius, height] = bell(s, pull);
  return [radius * Math.cos(turn), height * COS + radius * Math.sin(turn) * SIN];
}

/** The outline: for every direction the ring of the bell that reaches furthest. */
function outline(pull: number): Point[] {
  const rings = Array.from({ length: 41 }, (_, i) => {
    const [radius, height] = bell(i / 40, pull);
    return { rx: radius, ry: radius * SIN, y: height * COS };
  });
  return Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TAU;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    let best: Point = [0, 0];
    let far = Number.NEGATIVE_INFINITY;
    for (const ring of rings) {
      const reach = Math.hypot(ring.rx * nx, ring.ry * ny) || 1e-6;
      if (reach + ring.y * ny > far) {
        far = reach + ring.y * ny;
        best = [(ring.rx * ring.rx * nx) / reach, ring.y + (ring.ry * ring.ry * ny) / reach];
      }
    }
    return best;
  });
}

export function drawJelly(c: CanvasRenderingContext2D, j: Jelly) {
  const { pull, time, near, seed } = j;
  const light = 0.45 + 0.55 * near;
  const hair = Math.max(0.0035, 0.8 / j.r);
  c.save();
  c.translate(j.x, j.y);
  c.rotate(j.lean);
  c.scale(j.r, j.r);
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  c.lineJoin = "round";

  // The light it gives off
  const halo = c.createRadialGradient(0, 0.35, 0.1, 0, 0.35, 1.9);
  halo.addColorStop(0, `rgba(96, 190, 255, ${0.26 * light})`);
  halo.addColorStop(0.45, `rgba(60, 120, 235, ${0.1 * light})`);
  halo.addColorStop(1, "rgba(30, 60, 180, 0)");
  c.fillStyle = halo;
  c.fillRect(-2, -1.6, 4, 4);

  // The fringe: a hundred fine tentacles along the rim, those behind first and fainter
  const fringe = (back: boolean) => {
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const turn = (i / 180) * TAU;
      if (Math.sin(turn) < 0 !== back) continue;
      const [x, y] = on(turn, 1, pull);
      const long = 0.25 + 0.07 * Math.sin(i * 2.4 + seed);
      const out = Math.cos(turn) * (0.05 - 0.24 * pull);
      const sway = 0.045 * Math.sin(time * 0.9 + i * 0.35 + seed);
      c.moveTo(x, y);
      c.bezierCurveTo(
        x + out * 0.4,
        y + long * 0.35,
        x + out + sway,
        y + long * 0.7,
        x + out * 0.6 + sway * 2,
        y + long,
      );
    }
    c.lineWidth = hair;
    c.strokeStyle = `rgba(176, 224, 255, ${(back ? 0.13 : 0.3) * light})`;
    c.stroke();
  };
  fringe(true);

  // Four frilled arms from the mouth, each a ribbon with a ruffled edge on both sides
  const root = bell(0.5, pull)[1] * COS + 0.06;
  for (let a = 0; a < 4; a++) {
    const side = [-0.2, 0.17, -0.07, 0.3][a];
    const long = [1.45, 1.62, 1.85, 1.3][a] * (1 - 0.06 * pull);
    const left: Point[] = [];
    const right: Point[] = [];
    for (let k = 0; k <= 130; k++) {
      const t = k / 130;
      const drift =
        0.15 * t * Math.sin(time * 0.55 - t * 2.6 + a * 1.9 + seed) +
        0.05 * t * Math.sin(time * 1.1 - t * 6 + a);
      const x = side * (0.45 + t * 0.9 - 0.3 * pull * t) + drift;
      const y = root + t * long;
      const wide = 0.075 * Math.sin(Math.min(1, t * 5 + 0.25) * 1.5708) * (1 - t) ** 0.62;
      const ruff = 0.02 * (1 - t * 0.4) * (1 + 0.5 * Math.sin(t * 17 + a * 2));
      left.push([x - wide - ruff * Math.sin(t * 74 + a + time * 0.7), y]);
      right.push([x + wide + ruff * Math.sin(t * 66 + a * 2 - time * 0.7), y + 0.01]);
    }
    const ribbon = c.createLinearGradient(0, root, 0, root + long);
    ribbon.addColorStop(0, `rgba(190, 216, 255, ${0.06 * light})`);
    ribbon.addColorStop(0.16, `rgba(206, 226, 255, ${0.26 * light})`);
    ribbon.addColorStop(0.55, `rgba(160, 196, 255, ${0.17 * light})`);
    ribbon.addColorStop(1, "rgba(130, 170, 255, 0)");
    c.beginPath();
    for (const [x, y] of left) c.lineTo(x, y);
    for (const [x, y] of right.reverse()) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = ribbon;
    c.fill();
    c.strokeStyle = ribbon;
    c.lineWidth = hair * 1.8;
    c.stroke();
    // The fold down the middle of each arm
    c.beginPath();
    left.forEach(([x, y], k) => {
      const mid = right[right.length - 1 - k];
      c.lineTo(x * 0.6 + mid[0] * 0.4 + x * 0.05 * Math.sin(k * 0.4), y);
    });
    c.lineWidth = 0.016;
    c.stroke();
  }

  // The bell: clear in the middle, bright where you look along its wall
  const edge = outline(pull);
  c.beginPath();
  for (const [x, y] of edge) c.lineTo(x, y);
  c.closePath();
  const wall = c.createRadialGradient(-0.12, 0.42, 0.12, 0, 0.36, 1.02);
  wall.addColorStop(0, `rgba(104, 170, 255, ${0.08 * light})`);
  wall.addColorStop(0.55, `rgba(126, 190, 255, ${0.17 * light})`);
  wall.addColorStop(0.88, `rgba(176, 222, 255, ${0.38 * light})`);
  wall.addColorStop(1, `rgba(226, 244, 255, ${0.6 * light})`);
  c.fillStyle = wall;
  c.fill();
  const shine = c.createRadialGradient(-0.3, 0.02, 0, -0.26, 0.1, 0.72);
  shine.addColorStop(0, `rgba(236, 250, 255, ${0.42 * light})`);
  shine.addColorStop(1, "rgba(160, 210, 255, 0)");
  c.fillStyle = shine;
  c.fill();
  c.strokeStyle = `rgba(232, 247, 255, ${0.5 * light})`;
  c.lineWidth = hair * 1.5;
  c.stroke();

  // Canals run from the middle to the rim, every second one forks
  c.beginPath();
  for (let i = 0; i < 24; i++) {
    const turn = (i / 24) * TAU + 0.05;
    for (const fork of i % 2 ? [0] : [-0.04, 0.04]) {
      for (let k = 0; k <= 8; k++) {
        const s = 0.5 + (k / 8) * 0.48;
        const [x, y] = on(turn + fork * Math.max(0, (s - 0.68) / 0.3), s, pull);
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
    }
  }
  c.strokeStyle = `rgba(190, 228, 255, ${0.13 * light})`;
  c.lineWidth = hair;
  c.stroke();

  // The four horseshoes that give the moon jelly away: soft light inside the wall, not a line on it
  c.save();
  c.beginPath();
  for (const [x, y] of edge) c.lineTo(x, y);
  c.clip();
  for (let q = 0; q < 4; q++) {
    const turn = (q / 4) * TAU + 0.68;
    const front = 0.62 + 0.38 * Math.sin(turn);
    c.beginPath();
    for (let k = 0; k <= 36; k++) {
      const u = -2.35 + (k / 36) * 4.7;
      const s = 0.285 + 0.1 * Math.cos(u);
      const [x, y] = on(turn + (0.125 * Math.sin(u)) / s, s, pull);
      if (k) c.lineTo(x, y + 0.035);
      else c.moveTo(x, y + 0.035);
    }
    for (const [width, alpha] of [
      [0.13, 0.07],
      [0.09, 0.1],
      [0.055, 0.15],
      [0.026, 0.2],
    ]) {
      c.strokeStyle = `rgba(226, 158, 255, ${alpha * front * light})`;
      c.lineWidth = width;
      c.stroke();
    }
  }
  c.restore();

  // The rim, scalloped in eight
  c.beginPath();
  for (let i = 0; i <= 160; i++) {
    const turn = (i / 160) * TAU;
    const [x, y] = on(turn, 1 - 0.012 * (1 + Math.cos(turn * 8)), pull);
    c.lineTo(x, y);
  }
  c.strokeStyle = `rgba(222, 243, 255, ${0.4 * light})`;
  c.lineWidth = hair * 1.4;
  c.stroke();
  fringe(false);
  c.restore();
}

/** A short pull and a long glide, as they swim. */
export function pullAt(beat: number) {
  const p = beat - Math.floor(beat);
  if (p < 0.3) return 0.5 - 0.5 * Math.cos((p / 0.3) * Math.PI);
  const t = (p - 0.3) / 0.7;
  return (1 - t) ** 2 * (1 + 2 * t);
}
