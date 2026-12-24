import {
  areaOf,
  brokenPane,
  type Crack,
  type Hole,
  middle,
  openEdges,
  type P,
  type Piece,
  seeded,
  strike,
} from "./shatter";

type V3 = [number, number, number];

type Shard = {
  c: P;
  poly: Piece;
  axis: V3;
  turn: number;
  v: V3;
  wait: number;
  /** Seconds since it came loose; below zero it still hangs. */
  t: number;
  /** When it has left the window. */
  end: number;
  from: number;
  order: number;
  hover: number;
  thick: number;
};

export type Inks = { pane: string; shade: string; deep: string; edge: string; lit: string };
export type Print = (pen: CanvasRenderingContext2D) => void;

const EYE = 1150;
const THICK = 15;
const PULL = 1650;
/** Light comes from the upper left, a little in front of the glass. */
const LIGHT: V3 = [-0.46, -0.66, 0.6];
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** Slivers that hang in the hole from the start: angle, distance, size, stretch, turn. */
const slivers = [
  [-108, 0.76, 34, 1.9, 0.5],
  [-133, 0.84, 13, 1.5, 2.1],
  [187, 0.86, 12, 1.4, 0.9],
  [150, 0.84, 17, 1.6, 4],
  [14, 0.87, 15, 1.4, 3.1],
  [58, 0.93, 20, 1.8, 1.2],
  [94, 0.86, 22, 2.4, 0.1],
];

export function glassScene(canvas: HTMLCanvasElement, inks: Inks, print: Print) {
  const pen = canvas.getContext("2d") as CanvasRenderingContext2D;
  const face = document.createElement("canvas");
  const wall = document.createElement("canvas");
  const ramp = [inks.deep, inks.edge, inks.lit].map(rgb);
  const tone = (v: number) => {
    const t = clamp(v) * 2;
    const i = t < 1 ? 0 : 1;
    const f = t - i;
    return `rgb(${ramp[i].map((a, n) => Math.round(a + (ramp[i + 1][n] - a) * f)).join(" ")})`;
  };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let hole: Hole = { x: 0, y: 0, rx: 1, ry: 1 };
  let whole: Piece[] = [];
  let pane: Piece[] = [];
  let edges: ReturnType<typeof openEdges> = [];
  let cracks: { line: Crack; grown: number }[] = [];
  let shards: Shard[] = [];
  let rnd = seeded(4021);
  let mending = -1;
  let mendFrom = 1;
  let hits = 0;
  let clock = 0;
  let glint = 2;
  let stale = true;
  const jolt = { x: 0, y: 0, vx: 0, vy: 0 };

  const floaters = () =>
    slivers.map(([angle, far, size, long, turn], i): Shard => {
      const a = (angle * Math.PI) / 180;
      const s = size * clamp(hole.rx / 300, 0.62, 1.1);
      const c: P = [hole.x + Math.cos(a) * hole.rx * far, hole.y + Math.sin(a) * hole.ry * far];
      const poly: Piece = [
        [-s * 0.5, -s * long * 0.5],
        [s * 0.62, -s * long * 0.22],
        [-s * 0.12, s * long * 0.62],
      ].map(([x, y]) => [
        x * Math.cos(turn) - y * Math.sin(turn),
        x * Math.sin(turn) + y * Math.cos(turn),
      ]) as Piece;
      return {
        c,
        poly,
        axis: unit([Math.cos(i * 2.2), Math.sin(i * 2.2), 0.3]),
        turn: 2.4 + (i % 3),
        v: [Math.cos(a) * 60, -40, 120 + i * 20],
        wait: 0.05 * i,
        t: Number.NEGATIVE_INFINITY,
        end: 1.6,
        from: 0,
        order: 0,
        hover: 0.35 + i * 0.7,
        thick: Math.min(THICK, s * 0.4),
      };
    });

  /** The picture on the glass: its own faint sheen and the printed words. */
  const paintFace = () => {
    face.width = canvas.width;
    face.height = canvas.height;
    const f = face.getContext("2d") as CanvasRenderingContext2D;
    f.scale(dpr, dpr);
    const sheen = f.createLinearGradient(0, 0, w * 0.86, h * 1.1);
    sheen.addColorStop(0, inks.pane);
    sheen.addColorStop(0.42, inks.pane);
    sheen.addColorStop(1, inks.shade);
    f.fillStyle = sheen;
    f.fillRect(0, 0, w, h);
    print(f);
  };

  const trace = (c: CanvasRenderingContext2D, poly: Piece) => {
    c.moveTo(poly[0][0], poly[0][1]);
    for (const [x, y] of poly) c.lineTo(x, y);
    c.closePath();
  };

  const paintWall = () => {
    wall.width = canvas.width;
    wall.height = canvas.height;
    const f = wall.getContext("2d") as CanvasRenderingContext2D;
    f.scale(dpr, dpr);
    f.lineJoin = "round";
    f.fillStyle = "#000";
    f.strokeStyle = "#000";
    f.lineWidth = 0.9;
    f.beginPath();
    for (const p of pane) trace(f, p);
    f.fill();
    f.stroke();
    // Hairline cracks that end in the glass.
    f.globalCompositeOperation = "destination-out";
    const thin = clamp(hole.rx / 300, 0.6, 1.2);
    for (const { line, grown } of cracks) {
      const n = (line.length - 1) * grown;
      if (n < 0.1) continue;
      const left: P[] = [];
      const right: P[] = [];
      for (let i = 0; i <= Math.ceil(n); i++) {
        const k = Math.min(i, n);
        const j = Math.min(Math.floor(k), line.length - 2);
        const [ax, ay] = line[j];
        const [bx, by] = line[j + 1];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const wide = 3.6 * thin * (1 - k / n) ** 1.2 + 0.25;
        const x = ax + (bx - ax) * (k - j);
        const y = ay + (by - ay) * (k - j);
        left.push([x - ((by - ay) / len) * wide, y + ((bx - ax) / len) * wide]);
        right.unshift([x + ((by - ay) / len) * wide, y - ((bx - ax) / len) * wide]);
      }
      f.beginPath();
      trace(f, [...left, ...right]);
      f.fill();
    }
    f.globalCompositeOperation = "source-in";
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.drawImage(face, 0, 0);
    f.setTransform(dpr, 0, 0, dpr, 0, 0);

    // The cut side of the glass, seen from the middle of the window.
    f.globalCompositeOperation = "destination-over";
    const back = EYE / (EYE + THICK * 1.7);
    const vx = w / 2;
    const vy = h / 2;
    for (const e of edges) {
      const mx = (e.a[0] + e.b[0]) / 2;
      const my = (e.a[1] + e.b[1]) / 2;
      if ((vx - mx) * e.nx + (vy - my) * e.ny <= 0) continue;
      const lit = -(e.nx * LIGHT[0] + e.ny * LIGHT[1]);
      const colour = tone(0.32 + lit * 0.62);
      f.fillStyle = colour;
      f.strokeStyle = colour;
      f.lineWidth = 0.6;
      f.beginPath();
      trace(f, [
        e.a,
        e.b,
        [vx + (e.b[0] - vx) * back, vy + (e.b[1] - vy) * back],
        [vx + (e.a[0] - vx) * back, vy + (e.a[1] - vy) * back],
      ]);
      f.fill();
      f.stroke();
    }
    stale = false;
  };

  const settle = () => {
    edges = openEdges(pane, w, h);
    stale = true;
  };

  /** One shard, turned and thrown, drawn as a slab with a lit cut edge. */
  const drawShard = (s: Shard) => {
    const t = Math.max(0, s.t);
    const hanging = t === 0;
    if (t >= s.end) return;
    const sway = s.hover ? Math.sin(clock * 0.8 + s.hover * 5) * 0.22 + s.hover * 0.4 : 0;
    const angle = sway + s.turn * t * (1 + t * 0.25);
    const [ax, ay, az] = s.axis;
    const co = Math.cos(angle);
    const si = Math.sin(angle);
    const k = 1 - co;
    const m = [
      co + ax * ax * k,
      ax * ay * k - az * si,
      ax * az * k + ay * si,
      ay * ax * k + az * si,
      co + ay * ay * k,
      ay * az * k - ax * si,
      az * ax * k - ay * si,
      az * ay * k + ax * si,
      co + az * az * k,
    ];
    const px = s.c[0] + s.v[0] * t;
    const py =
      s.c[1] + s.v[1] * t + (PULL * t * t) / 2 + (s.hover ? Math.sin(clock + s.hover * 3) * 3 : 0);
    const pz = s.v[2] * t;
    const vx = w / 2;
    const vy = h / 2;
    const cast = (x: number, y: number, z: number): P => {
      const q = EYE / Math.max(120, EYE - (pz + m[6] * x + m[7] * y + m[8] * z));
      return [
        vx + (px + m[0] * x + m[1] * y + m[2] * z - vx) * q,
        vy + (py + m[3] * x + m[4] * y + m[5] * z - vy) * q,
      ];
    };
    const front = s.poly.map(([x, y]) => cast(x, y, 0));

    if (!hanging || s.hover) {
      const back = s.poly.map(([x, y]) => cast(x, y, -s.thick));
      const [cx, cy] = cast(0, 0, -s.thick / 2);
      s.poly.forEach((a, i) => {
        const j = (i + 1) % s.poly.length;
        const b = s.poly[j];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        let nx = (b[1] - a[1]) / len;
        let ny = (a[0] - b[0]) / len;
        if (nx * a[0] + ny * a[1] < 0) {
          nx = -nx;
          ny = -ny;
        }
        const wx = m[0] * nx + m[1] * ny;
        const wy = m[3] * nx + m[4] * ny;
        const wz = m[6] * nx + m[7] * ny;
        const mx = (front[i][0] + front[j][0]) / 2;
        const my = (front[i][1] + front[j][1]) / 2;
        if (wz * EYE - (mx - vx) * wx - (my - vy) * wy < 0 && (mx - cx) * wx + (my - cy) * wy < 0)
          return;
        const lit = wx * LIGHT[0] + wy * LIGHT[1] + wz * LIGHT[2];
        pen.fillStyle = tone(0.3 + lit * 0.45 + clamp(lit - 0.72) * 3);
        pen.beginPath();
        trace(pen, [front[i], front[j], back[j], back[i]]);
        pen.fill();
      });
    }

    const nz = m[8];
    const seen = m[2] * (vx - px) + m[5] * (vy - py) + nz * (EYE - pz) > 0;
    const lean = Math.abs(m[2] * LIGHT[0] + m[5] * LIGHT[1] + nz * LIGHT[2]);
    pen.save();
    pen.beginPath();
    trace(pen, seen ? front : s.poly.map(([x, y]) => cast(x, y, -s.thick)));
    if (seen) {
      pen.clip();
      const q = EYE / Math.max(120, EYE - pz);
      const [ox, oy] = cast(0, 0, 0);
      pen.transform(m[0] * q, m[3] * q, m[1] * q, m[4] * q, ox, oy);
      const xs = s.poly.map((p) => p[0]);
      const ys = s.poly.map((p) => p[1]);
      // A margin, because the picture is laid on flat while the outline is in perspective.
      const x0 = clamp(s.c[0] + Math.min(...xs) * 1.4 - 4, 0, w);
      const y0 = clamp(s.c[1] + Math.min(...ys) * 1.4 - 4, 0, h);
      const x1 = clamp(s.c[0] + Math.max(...xs) * 1.4 + 4, 0, w);
      const y1 = clamp(s.c[1] + Math.max(...ys) * 1.4 + 4, 0, h);
      pen.fillStyle = inks.pane;
      pen.fillRect(-w, -h, w * 2, h * 2);
      if (!s.hover && x1 > x0 && y1 > y0)
        pen.drawImage(
          face,
          x0 * dpr,
          y0 * dpr,
          (x1 - x0) * dpr,
          (y1 - y0) * dpr,
          x0 - s.c[0],
          y0 - s.c[1],
          x1 - x0,
          y1 - y0,
        );
      const dark = hanging && !s.hover ? 0 : clamp((0.62 - lean) * 0.85);
      if (dark > 0.01) {
        pen.globalAlpha = dark;
        pen.fillStyle = inks.deep;
        pen.fillRect(-w, -h, w * 2, h * 2);
      }
    } else {
      pen.fillStyle = tone(0.5 + lean * 0.45);
      pen.fill();
    }
    pen.restore();
    if (hanging && !s.hover) {
      // Broken but not yet falling: the cracks between the shards.
      pen.strokeStyle = inks.deep;
      pen.lineWidth = 1.1;
      pen.beginPath();
      trace(pen, front);
      pen.stroke();
    }
  };

  const draw = () => {
    if (stale) paintWall();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(dpr, 0, 0, dpr, jolt.x * dpr, jolt.y * dpr);
    const deep = [...shards].sort((a, b) => a.v[2] * Math.max(0, a.t) - b.v[2] * Math.max(0, b.t));
    for (const s of deep) if (s.v[2] < 0 || s.t <= 0) drawShard(s);
    pen.drawImage(wall, 0, 0, w, h);
    if (glint < 1) {
      // Mended: one pass of light over the glass.
      pen.globalCompositeOperation = "source-atop";
      const x = (glint * 1.7 - 0.35) * w;
      const g = pen.createLinearGradient(x - w * 0.16, 0, x + w * 0.16, h * 0.16);
      g.addColorStop(0, "rgb(255 255 255 / 0)");
      g.addColorStop(0.5, `${inks.lit}99`);
      g.addColorStop(1, "rgb(255 255 255 / 0)");
      pen.fillStyle = g;
      pen.fillRect(0, 0, w, h);
      pen.globalCompositeOperation = "source-over";
    }
    for (const s of deep) if (s.v[2] >= 0 && s.t > 0) drawShard(s);
  };

  const reset = () => {
    pane = whole;
    cracks = [];
    shards = floaters();
    hits = 0;
    mending = -1;
    settle();
  };

  return {
    get broken() {
      return hits > 0;
    },
    /** How much of the starting glass is still up. */
    get left() {
      return pane.reduce((n, p) => n + areaOf(p), 0) / whole.reduce((n, p) => n + areaOf(p), 1);
    },
    get pieces() {
      return pane;
    },
    resize(width: number, height: number, ratio: number, next: Hole) {
      w = width;
      h = height;
      dpr = ratio;
      hole = next;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      whole = brokenPane(w, h, hole);
      rnd = seeded(4021);
      paintFace();
      reset();
      draw();
    },
    repaint() {
      paintFace();
      stale = true;
      draw();
    },
    /** Breaks the glass at a point. False where there is none left. */
    hit(x: number, y: number, still: boolean) {
      const r = clamp(Math.min(w, h) * 0.2, 86, 210) * (0.85 + rnd() * 0.35);
      const near = pane.some((p) => p.some((v) => Math.hypot(v[0] - x, v[1] - y) < r * 0.8));
      const found = strike(pane, x, y, r, w, h, rnd);
      if (!found.fallen.length || (!near && !found.fallen.some((p) => areaOf(p) > 60)))
        return false;
      if (mending >= 0) {
        // Changed your mind: what was on its way up falls again.
        mending = -1;
        for (const s of shards) s.t = Math.max(s.t, 0);
      }
      hits++;
      pane = found.stay;
      cracks = cracks.map((c) => ({ ...c, grown: 1 }));
      for (const line of found.cracks)
        if (line.length > 1) cracks.push({ line, grown: still ? 1 : 0 });
      for (const poly of found.fallen) {
        const c = middle(poly);
        const dx = c[0] - x;
        const dy = c[1] - y;
        const far = Math.hypot(dx, dy) || 1;
        const kick = 330 * Math.exp(-far / r) + 30;
        const away = rnd() < 0.3;
        const small = clamp(1.5 - Math.sqrt(areaOf(poly)) / 90, 0.45, 1.5);
        const wait = 0.05 + (far / r) * 0.11 + rnd() * 0.05 + Math.max(0, far / r - 1) * 0.12;
        const vy = (dy / far) * kick * 0.8 - 60 - rnd() * 130;
        const drop = h - c[1] + 190;
        shards.push({
          c,
          poly: poly.map(([px, py]) => [px - c[0], py - c[1]]),
          axis: unit([
            -dy / far + (rnd() - 0.5) * 0.9,
            dx / far + (rnd() - 0.5) * 0.9,
            (rnd() - 0.5) * 0.7,
          ]),
          turn: (1.3 + rnd() * 3.2) * small * (rnd() < 0.5 ? -1 : 1),
          v: [(dx / far) * kick, vy, away ? -140 - rnd() * 260 : 90 + rnd() * 430],
          wait,
          t: still ? 9 : -wait,
          end: (-vy + Math.sqrt(vy * vy + 2 * PULL * drop)) / PULL,
          from: 0,
          order: hits,
          hover: 0,
          thick: Math.min(11, 5 + Math.sqrt(areaOf(poly)) * 0.12),
        });
      }
      for (const s of shards) if (s.hover && s.t < -99) s.t = still ? 9 : -s.wait - 0.08;
      if (!still) {
        const a = Math.atan2(y - h / 2, x - w / 2);
        jolt.vx += Math.cos(a) * 190;
        jolt.vy += Math.sin(a) * 190 + 40;
      }
      settle();
      return true;
    },
    mend(still: boolean) {
      if (!hits || mending >= 0) return;
      if (still) {
        reset();
        draw();
        return;
      }
      for (const s of shards) s.from = Math.min(Math.max(s.t, 0), s.end);
      mending = 0;
      mendFrom = Math.min(2.6, 1.15 + hits * 0.16);
    },
    /** Moves everything on. Returns whether anything still needs drawing. */
    step(dt: number) {
      clock += dt;
      glint += dt * 1.15;
      for (const a of ["x", "y"] as const) {
        const v = a === "x" ? "vx" : "vy";
        jolt[v] += (-jolt[a] * 900 - jolt[v] * 22) * dt;
        jolt[a] += jolt[v] * dt;
      }
      if (mending >= 0) {
        mending += dt / mendFrom;
        for (const s of shards) {
          // Last broken, first mended; and in each break the outermost first.
          const late =
            ((hits - s.order) / Math.max(1, hits)) * 0.42 + clamp(0.2 - s.wait * 0.6, 0, 0.2);
          const q = clamp((mending - late * 0.72) / 0.55);
          s.t = s.from * (1 - q) ** 1.25;
        }
        const back = 1 - smooth(clamp(mending * 1.4));
        for (const c of cracks) c.grown = Math.min(c.grown, back);
        stale = true;
        if (mending >= 1) {
          reset();
          glint = 0;
          return "mended";
        }
      } else {
        for (const s of shards) if (s.t > -99) s.t += dt;
        for (const c of cracks)
          if (c.grown < 1) {
            c.grown = Math.min(1, c.grown + dt * 7);
            stale = true;
          }
      }
      draw();
      return "";
    },
    draw,
  };
}

function unit([x, y, z]: V3): V3 {
  const n = Math.hypot(x, y, z) || 1;
  return [x / n, y / n, z / n];
}
