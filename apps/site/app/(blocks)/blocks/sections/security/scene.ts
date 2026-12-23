/**
 * The guarded cube, drawn on a 2D canvas with a tiny projection of its own.
 * Good packets ride two fixed lanes into the cube. Bad ones come from anywhere; the nearest of three orbiting
 * panes swings round to meet each one and knocks it away.
 */

type V = [number, number, number];
type Pane = { n: V; axis: V; speed: number; job: Packet | null; flash: number; kick: number };
type Packet = {
  from: V;
  r: number;
  bad: boolean;
  test: boolean;
  out: V | null;
  pos: V;
  age: number;
};
type Spark = { p: V; v: V; life: number; bad: boolean };
export type Verdict = { bad: boolean; test: boolean };

const CATCH = 2.15;
const FAR = 7.5;
const SPEED = 3.1;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V): V => mul(a, 1 / (Math.hypot(...a) || 1));
const spin = (v: V, k: V, a: number): V => {
  const c = Math.cos(a);
  return add(add(mul(v, c), cross(k, v), Math.sin(a)), k, dot(k, v) * (1 - c));
};

const YAW = 0.72;
const PITCH = -0.46;
/** Turns a direction given on screen (x right, y down, z towards you) into the cube's own space. */
const fromScreen = ([x, y, z]: V): V => {
  const v = y * Math.cos(PITCH) + z * Math.sin(PITCH);
  const d = -y * Math.sin(PITCH) + z * Math.cos(PITCH);
  return norm([x * Math.cos(YAW) - d * Math.sin(YAW), v, x * Math.sin(YAW) + d * Math.cos(YAW)]);
};

const lanes: V[] = [fromScreen([-1, 0.42, 0.3]), fromScreen([1, -0.46, -0.25])];
const corners: V[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];
// Corner order starts at the top edge so a gradient from 0 to 3 runs downwards.
const faces = [
  { c: [4, 5, 6, 7], n: [0, 0, 1] as V, tone: 1 },
  { c: [1, 0, 3, 2], n: [0, 0, -1] as V, tone: 1 },
  { c: [5, 1, 2, 6], n: [1, 0, 0] as V, tone: 2 },
  { c: [0, 4, 7, 3], n: [-1, 0, 0] as V, tone: 2 },
  { c: [0, 1, 5, 4], n: [0, -1, 0] as V, tone: 0 },
  { c: [7, 6, 2, 3], n: [0, 1, 0] as V, tone: 2 },
];

export function createScene(
  canvas: HTMLCanvasElement,
  spot: HTMLElement,
  said: (v: Verdict) => void,
) {
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const css = getComputedStyle(canvas);
  const ink = (name: string) => {
    const v = css.getPropertyValue(name).trim();
    return (a: number) => `rgb(${v} / ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  };
  const line = ink("--sec-line-rgb");
  const good = ink("--sec-good-rgb");
  const bad = ink("--sec-bad-rgb");
  const core = [ink("--sec-core-1"), ink("--sec-core-2"), ink("--sec-core-3")];
  const deep = ink("--sec-core-deep");

  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  let w = 0;
  let h = 0;
  let cx = 0;
  let cy = 0;
  let unit = 60;
  let time = 0;
  let next = 0.2;
  let count = 0;
  let pulse = 0;
  let lookX = 0;
  let lookY = 0;
  const look = { x: 0, y: 0 };
  let packets: Packet[] = [];
  let sparks: Spark[] = [];
  const panes: Pane[] = [
    {
      n: fromScreen([1, -0.7, 0.9]),
      axis: norm([0.2, 1, 0.1]),
      speed: 0.34,
      job: null,
      flash: 0,
      kick: 0,
    },
    {
      n: fromScreen([-1, -0.35, 0.6]),
      axis: norm([-0.4, 1, 0.35]),
      speed: -0.27,
      job: null,
      flash: 0,
      kick: 0,
    },
    {
      n: fromScreen([0.5, 1, -0.7]),
      axis: norm([1, 0.25, -0.5]),
      speed: 0.23,
      job: null,
      flash: 0,
      kick: 0,
    },
  ];

  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = canvas.getBoundingClientRect();
    const b = spot.getBoundingClientRect();
    cx = b.left - a.left + b.width / 2;
    cy = b.top - a.top + b.height / 2;
    unit = Math.min(b.width, b.height) / 6.3;
  };

  const view = (p: V): V => {
    const yaw = YAW + Math.sin(time * 0.16) * 0.32 + lookX * 0.35;
    const pitch = PITCH - lookY * 0.22;
    const x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
    const z = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw);
    return [
      x,
      p[1] * Math.cos(pitch) - z * Math.sin(pitch),
      p[1] * Math.sin(pitch) + z * Math.cos(pitch),
    ];
  };
  const project = (p: V): V => {
    const v = view(p);
    const k = (unit * 16) / (16 - v[2]);
    return [cx + v[0] * k, cy + v[1] * k, v[2]];
  };

  const send = (isBad: boolean, test = false) => {
    let from = lanes[count % 2];
    if (isBad) {
      // From the open side and towards the viewer, so the hit is always in sight and clear of the text.
      const a = -2.1 + rnd() * 3.5;
      from = fromScreen([Math.cos(a), Math.sin(a), 0.55 + rnd() * 0.5]);
    }
    count++;
    packets.push({ from, r: FAR, bad: isBad, test, out: null, pos: mul(from, FAR), age: 0 });
  };

  const burst = (p: V, n: V, isBad: boolean, total: number) => {
    for (let i = 0; i < total; i++) {
      const side = norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]);
      sparks.push({
        p,
        v: mul(add(mul(n, 0.7), side, 0.9), 1.2 + rnd() * 2.6),
        life: 1,
        bad: isBad,
      });
    }
  };

  const step = (dt: number) => {
    time += dt;
    lookX += (look.x - lookX) * (1 - Math.exp(-dt * 2.5));
    lookY += (look.y - lookY) * (1 - Math.exp(-dt * 2.5));
    pulse *= Math.exp(-dt * 2.6);
    next -= dt;
    if (next <= 0) {
      send(count % 5 === 1 || count % 5 === 3);
      next = 0.85 + rnd() * 0.5;
    }

    for (const q of packets) {
      q.age += dt;
      if (q.out) {
        q.pos = add(q.pos, q.out, dt);
        q.r += dt * 3;
        continue;
      }
      q.r -= dt * SPEED;
      q.pos = mul(q.from, q.r);
      if (q.bad) {
        if (q.r < 5.6 && !panes.some((p) => p.job === q)) {
          const free = panes.filter((p) => !p.job);
          if (free.length)
            free.reduce((a, b) => (dot(b.n, q.from) > dot(a.n, q.from) ? b : a)).job = q;
        }
        if (q.r <= CATCH + 0.05) {
          const p = panes.find((x) => x.job === q);
          if (p) {
            p.flash = 1;
            p.kick = 1;
            p.job = null;
          }
          const side = norm(cross(q.from, [rnd() - 0.5, 1, rnd() - 0.5]));
          q.out = mul(norm(add(mul(q.from, 0.75), side, rnd() < 0.5 ? 1 : -1)), 4.6);
          burst(q.pos, q.from, true, 14);
          said({ bad: true, test: q.test });
        }
      } else if (q.r < 0.5) {
        pulse = 1;
        q.r = -1;
        said({ bad: false, test: false });
      }
    }
    packets = packets.filter((q) => (q.out ? q.r < CATCH + 3.4 : q.r > 0));

    for (const p of panes) {
      p.flash *= Math.exp(-dt * 2.4);
      p.kick *= Math.exp(-dt * 7);
      if (p.job) {
        const axis = cross(p.n, p.job.from);
        const len = Math.hypot(...axis);
        if (len > 0.001) {
          const angle = Math.atan2(len, dot(p.n, p.job.from));
          const eta = Math.max(0.05, (p.job.r - CATCH) / SPEED);
          p.n = norm(
            spin(p.n, mul(axis, 1 / len), Math.min(angle, angle * dt * Math.max(5, 2.6 / eta))),
          );
        }
      } else {
        p.n = norm(spin(p.n, p.axis, p.speed * dt));
      }
    }
    for (const k of sparks) {
      k.p = add(k.p, k.v, dt);
      k.v = mul(k.v, Math.exp(-dt * 2.8));
      k.life -= dt * 1.7;
    }
    sparks = sparks.filter((k) => k.life > 0);
  };

  const poly = (pts: V[]) => {
    g.beginPath();
    pts.forEach((p, i) => {
      if (i) g.lineTo(p[0], p[1]);
      else g.moveTo(p[0], p[1]);
    });
    g.closePath();
  };

  const box = (half: number, lift: number, glass: boolean, front: boolean) => {
    const pts = corners.map((c) => project([c[0] * half, c[1] * half + lift, c[2] * half]));
    for (const f of faces) {
      const facing = view(f.n)[2] > 0;
      if (facing !== front) continue;
      const q = f.c.map((i) => pts[i]);
      const mid = (a: V, b: V) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const [x0, y0] = mid(q[0], q[1]);
      const [x1, y1] = mid(q[2], q[3]);
      const fill = g.createLinearGradient(x0, y0, x1, y1);
      if (glass) {
        const k = front ? 1 : 0.5;
        fill.addColorStop(0, line((f.tone === 0 ? 0.16 : 0.09) * k));
        fill.addColorStop(0.62, line(0.02 * k));
        fill.addColorStop(1, line((0.1 + pulse * 0.12) * k));
      } else {
        fill.addColorStop(0, core[f.tone](0.96));
        fill.addColorStop(1, f.tone === 0 ? core[1](0.96) : deep(0.92));
      }
      poly(q);
      g.fillStyle = fill;
      g.fill();
      if (!glass && pulse > 0.02) {
        g.fillStyle = good(pulse * 0.45);
        g.fill();
      }
      g.lineWidth = 1;
      g.strokeStyle = glass ? line(front ? 0.5 + pulse * 0.35 : 0.16) : line(0.35);
      g.stroke();
    }
  };

  const pane = (p: Pane) => {
    const c = mul(p.n, CATCH - p.kick * 0.28);
    const right = norm(cross([0, 1, 0], p.n));
    const up = cross(p.n, right);
    const s = 0.92;
    const q = [
      [-s, -s],
      [s, -s],
      [s, s],
      [-s, s],
    ].map(([a, b]) => project(add(add(c, right, a), up, b)));
    const near = Math.max(0, Math.min(1, (view(c)[2] + CATCH) / (CATCH * 2)));
    poly(q);
    g.fillStyle = line(0.015 + near * 0.03);
    g.fill();
    g.lineWidth = 1.1;
    g.strokeStyle = line(0.16 + near * 0.42);
    g.stroke();
    if (p.flash > 0.02) {
      const m = project(c);
      const glow = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], unit * 1.25);
      glow.addColorStop(0, bad(p.flash * 0.6));
      glow.addColorStop(1, bad(0));
      g.fillStyle = glow;
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = bad(p.flash);
      g.stroke();
    }
  };

  const packet = (q: Packet) => {
    const tint = q.bad ? bad : good;
    const dir = q.out ? norm(q.out) : mul(q.from, -1);
    const fade = q.out ? 1 - (q.r - CATCH) / 3.4 : Math.min(1, q.age * 1.6);
    const a = project(q.pos);
    const b = project(add(q.pos, dir, q.out ? -0.7 : -1.5));
    const tail = g.createLinearGradient(a[0], a[1], b[0], b[1]);
    tail.addColorStop(0, tint(0.85 * fade));
    tail.addColorStop(1, tint(0));
    g.strokeStyle = tail;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    const halo = g.createRadialGradient(a[0], a[1], 0, a[0], a[1], 13);
    halo.addColorStop(0, tint(0.5 * fade));
    halo.addColorStop(1, tint(0));
    g.fillStyle = halo;
    g.fillRect(a[0] - 13, a[1] - 13, 26, 26);
    g.fillStyle = tint(fade);
    g.beginPath();
    g.arc(a[0], a[1], 2.8, 0, Math.PI * 2);
    g.fill();
  };

  const draw = () => {
    g.clearRect(0, 0, w, h);
    for (const l of lanes) {
      const a = project(mul(l, 1.05));
      const b = project(mul(l, 11));
      const fade = g.createLinearGradient(a[0], a[1], b[0], b[1]);
      fade.addColorStop(0, line(0.34));
      fade.addColorStop(1, line(0));
      g.strokeStyle = fade;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    const behind = (p: V) => view(p)[2] < 0;
    for (const p of panes) if (behind(p.n)) pane(p);
    for (const q of packets) if (behind(q.pos)) packet(q);
    const lift = -0.24 + Math.sin(time * 0.9) * 0.06;
    box(1, 0, true, false);
    box(0.6, lift, false, true);
    for (const q of packets) if (!q.bad && q.r < 1.75 && !behind(q.pos)) packet(q);
    box(1, 0, true, true);
    for (const q of packets) if (!behind(q.pos) && (q.bad || q.r >= 1.75)) packet(q);
    for (const p of panes) if (!behind(p.n)) pane(p);
    for (const k of sparks) {
      const a = project(k.p);
      const b = project(add(k.p, k.v, -0.07));
      g.strokeStyle = (k.bad ? bad : good)(k.life);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
  };

  return { resize, step, draw, send, look };
}
