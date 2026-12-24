/** Letters as buoys. Everything is measured in the units of the drawing: 1780 wide, water at 418. */

export const WIDE = 1780;
export const LEVEL = 418;
const FLOOR = 900;
const N = 178;

/** Middle, width and height of every letter where it floats at rest; all of them reach down to 600. */
export const letters = [
  { id: "d", x: 296, w: 400, h: 590 },
  { id: "o", x: 736, w: 400, h: 400 },
  { id: "b", x: 1176, w: 400, h: 590 },
  { id: "l", x: 1468, w: 104, h: 590 },
  { id: "i", x: 1622, w: 124, h: 590 },
];
export const BOTTOM = 600;

export type Buoy = {
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  va: number;
  wet: boolean;
  drip: number;
};
type Drop = { x: number; y: number; vx: number; vy: number; r: number };
export type Grip = { i: number; gx: number; gy: number; x: number; y: number };

export function makeWater() {
  const up = new Float32Array(N);
  const v = new Float32Array(N);
  const buoys: Buoy[] = letters.map(() => ({
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    va: 0,
    wet: true,
    drip: 0,
  }));
  const bead = { x: 0, y: 0, vx: 0, vy: 0 };
  let drops: Drop[] = [];
  let time = 0;
  let calmness = 0;

  const at = (x: number) => Math.max(0, Math.min(N - 1.001, (x / WIDE) * (N - 1)));
  /** How far the surface stands above (negative) or below its level. */
  const surface = (x: number) => {
    const f = at(x);
    const j = Math.floor(f);
    const own = up[j] + (up[j + 1] - up[j]) * (f - j);
    // Tall waves round off instead of piling up.
    return (
      95 * Math.tanh(own / 95) +
      calmness *
        (Math.sin(x * 0.0052 + time * 1.15) * 5.5 + Math.sin(x * 0.0117 - time * 1.7) * 2.6)
    );
  };

  const press = (x: number, force: number, wide: number) => {
    for (let j = 0; j < N; j++) {
      const d = ((j / (N - 1)) * WIDE - x) / wide;
      if (Math.abs(d) < 3) v[j] += force * Math.exp(-d * d);
    }
  };

  const spray = (x: number, wide: number, force: number) => {
    const n = Math.min(16, Math.round(force / 90));
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const f = Math.random();
      drops.push({
        x: x + side * wide * (0.42 + f * 0.12),
        y: LEVEL + surface(x) - 4,
        vx: side * (60 + f * 260),
        vy: -force * (0.35 + Math.random() * 0.45),
        r: 4 + Math.random() * 8,
      });
    }
    drops = drops.slice(-70);
  };

  const step = (dt: number, grip?: Grip, hover?: { x: number; y: number }) => {
    time += dt;
    calmness = Math.min(1, calmness + dt * 0.8);
    for (let j = 0; j < N; j++) {
      const l = up[Math.max(0, j - 1)];
      const r = up[Math.min(N - 1, j + 1)];
      v[j] += ((l + r - 2 * up[j]) * 2300 - up[j] * 9 - v[j] * 1.9) * dt;
    }
    for (let j = 0; j < N; j++) up[j] = Math.max(-150, Math.min(110, up[j] + v[j] * dt));

    buoys.forEach((b, i) => {
      const l = letters[i];
      const draft = BOTTOM - LEVEL;
      const x = l.x + b.x;
      const s = surface(x);
      const deep = b.y - s * 0.6;
      const wet = deep > -draft;
      if (grip?.i === i) {
        // Held by a point of the letter; the rest of it hangs from there.
        const sin = Math.sin(b.a);
        const cos = Math.cos(b.a);
        const hx = grip.gx * cos - grip.gy * sin;
        const hy = grip.gx * sin + grip.gy * cos;
        b.vx += ((grip.x - hx - b.x) * 260 - b.vx * 24) * dt;
        b.vy += ((grip.y - hy - b.y) * 260 - b.vy * 24) * dt;
        const hang = Math.max(
          -0.55,
          Math.min(0.55, -Math.atan2(grip.gx, Math.max(l.h * 0.32, Math.abs(grip.gy)))),
        );
        b.va += ((hang - b.a) * 34 - b.va * 3.4 + b.vx * 0.012) * dt;
      } else {
        const push = Math.max(-2900, Math.min(5200, deep * 16));
        b.vy += (-push - b.vy * (wet ? 2.5 : 0.15)) * dt;
        b.vx += (-b.x * (wet ? 13 : 9) - b.vx * (wet ? 3 : 0.8)) * dt;
        const slope = (surface(x + l.w * 0.4) - surface(x - l.w * 0.4)) / (l.w * 0.8);
        b.va += ((slope * 0.8 - b.a) * 24 - b.va * 2.2 + b.vx * 0.004) * dt;
        if (hover && hover.y > -40) {
          const d = (hover.x - x) / (l.w * 0.5 + 90);
          b.vy -= 1350 * Math.exp(-d * d) * dt;
          b.va += d * Math.exp(-d * d) * -1.3 * dt;
        }
      }
      // Crossing the surface throws water; moving in it makes waves.
      const speed = b.vy;
      if (wet !== b.wet) {
        if (Math.abs(speed) > 160) {
          press(x, Math.max(-620, Math.min(900, speed * 0.6)), l.w * 0.45);
          spray(x, l.w, Math.min(1500, Math.abs(speed)));
        }
        if (!wet) b.drip = 1;
        b.wet = wet;
      }
      if (wet) press(x, speed * dt * 0.9, l.w * 0.5);
      else if (b.drip > 0) {
        b.drip -= dt * 0.9;
        if (Math.random() < dt * 26 * b.drip)
          drops.push({
            x: x + (Math.random() - 0.5) * l.w * 0.7,
            y: BOTTOM + b.y - 26,
            vx: b.vx * 0.3,
            vy: Math.max(0, b.vy * 0.4),
            r: 4 + Math.random() * 6,
          });
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
    });

    // Neighbours push each other aside, unless one is held high above the rest.
    for (let k = 0; k < 3; k++)
      for (let i = 1; i < buoys.length; i++) {
        const [p, q] = [buoys[i - 1], buoys[i]];
        const [a, b] = [letters[i - 1], letters[i]];
        const clear = Math.max(0, 1 - Math.abs(p.y - q.y) / 330);
        const lean = (Math.abs(Math.sin(p.a)) * a.h + Math.abs(Math.sin(q.a)) * b.h) * 0.22;
        const over = (a.w + b.w) / 2 + 12 + lean - (b.x + q.x - a.x - p.x);
        if (over <= 0 || !clear) continue;
        const move = over * 0.5 * clear;
        const pm = grip?.i === i - 1 ? 0 : grip?.i === i ? 2 : 1;
        p.x -= move * pm;
        q.x += move * (2 - pm);
        const rush = p.vx - q.vx;
        if (rush > 0) {
          p.vx -= rush * 0.5 * pm * clear;
          q.vx += rush * 0.5 * (2 - pm) * clear;
          p.va -= rush * 0.0006;
          q.va += rush * 0.0006;
        }
      }
    buoys.forEach((b, i) => {
      const l = letters[i];
      const lo = l.w / 2 + 8 - l.x;
      const hi = WIDE - l.w / 2 - 8 - l.x;
      if (grip?.i !== i && (b.x < lo || b.x > hi)) {
        b.x = Math.max(lo, Math.min(hi, b.x));
        b.vx *= -0.3;
      }
    });

    // The dot rides on its letter by a loose spring.
    const i = buoys[4];
    const head = -letters[4].h / 2;
    const tx = i.x - Math.sin(i.a) * head;
    const ty = i.y + (Math.cos(i.a) - 1) * head;
    bead.vx += ((tx - bead.x) * 210 - bead.vx * 11) * dt;
    bead.vy += ((ty - bead.y) * 120 - bead.vy * 6) * dt;
    bead.x += bead.vx * dt;
    bead.y += bead.vy * dt;
    if (bead.y > ty + 26) {
      bead.y = ty + 26;
      bead.vy = Math.min(bead.vy, i.vy);
    }

    for (const d of drops) {
      d.vy += 2300 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    drops = drops.filter((d) => {
      if (d.vy < 0 || d.y < LEVEL + surface(d.x)) return d.y < FLOOR;
      press(d.x, d.r * 9, 14);
      return false;
    });
  };

  const waterPath = () => {
    let d = `M0 ${FLOOR}`;
    for (let x = 0; x <= WIDE; x += 10) d += `L${x} ${(LEVEL + surface(x)).toFixed(1)}`;
    return `${d}L${WIDE} ${FLOOR}Z`;
  };
  const dropPath = () =>
    drops
      .map(
        (d) =>
          `M${(d.x - d.r).toFixed(1)} ${d.y.toFixed(1)}a${d.r.toFixed(1)} ${d.r.toFixed(1)} 0 1 0 ${(2 * d.r).toFixed(1)} 0a${d.r.toFixed(1)} ${d.r.toFixed(1)} 0 1 0 ${(-2 * d.r).toFixed(1)} 0Z`,
      )
      .join("");

  /** A wave from the left that every letter rides in turn. */
  const swell = () => {
    let x = -60;
    const roll = () => {
      press(x, -230, 90);
      x += 62;
      return x < WIDE + 60;
    };
    return roll;
  };

  return { buoys, bead, step, press, waterPath, dropPath, swell };
}
