/**
 * The light. All cards and the short tubes between them form one path. The light is a window on
 * that path with two ends on springs: the leading end is quick, the other one catches up. Where the
 * path meets a card it splits, runs round both ways and joins again on the far side.
 */

type Point = [number, number];
type Shape = { ways: Point[][]; from: string; to: string; x0: number; x1: number };

const TUBE = 5;
const BRIDGE = 0.12;
const STEP = 1 + BRIDGE;
const BLEED = 60;

function outline(x: number, y: number, w: number, h: number, radius: number): Point[] {
  const i = TUBE / 2;
  const r = radius - i;
  const [l, t, R, b] = [x + i, y + i, x + w - i, y + h - i];
  const pts: Point[] = [];
  const line = (ax: number, ay: number, bx: number, by: number) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 4));
    for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  };
  const arc = (cx: number, cy: number, a: number) => {
    for (let k = 0; k < 14; k++) {
      const q = a + (k / 14) * (Math.PI / 2);
      pts.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
  };
  line(l + r, t, R - r, t);
  arc(R - r, t + r, -Math.PI / 2);
  line(R, t + r, R, b - r);
  arc(R - r, b - r, 0);
  line(R - r, b, l + r, b);
  arc(l + r, b - r, Math.PI / 2);
  line(l, b - r, l, t + r);
  arc(l + r, t + r, Math.PI);
  return pts;
}

/** Both ways round a card, from the point nearest to `a` to the point nearest to `b`. */
function split(ring: Point[], a: Point, b: Point): Point[][] {
  const near = (p: Point) => {
    let best = 0;
    let d = Number.POSITIVE_INFINITY;
    ring.forEach((q, i) => {
      const e = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (e < d) [best, d] = [i, e];
    });
    return best;
  };
  const [i, j, n] = [near(a), near(b), ring.length];
  const walk = (dir: 1 | -1) => {
    const out: Point[] = [ring[i]];
    for (let k = i; k !== j; ) {
      k = (k + dir + n) % n;
      out.push(ring[k]);
    }
    return out;
  };
  return [walk(1), walk(-1)];
}

export function createLight(
  canvas: HTMLCanvasElement,
  halo: HTMLCanvasElement,
  cards: HTMLElement[],
  start: number,
) {
  const ctx = canvas.getContext("2d");
  // The glow is the same light on a coarse canvas that CSS blurs, which costs next to nothing.
  const soft = halo.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let shapes: Shape[] = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let target = start;
  // The two ends of the light, in cards: card k covers k * STEP to k * STEP + 1.
  const ends = [
    { x: 0, v: 0 },
    { x: still.matches ? 1 : 0.02, v: 0 },
  ];

  const measure = () => {
    const radius = Number.parseFloat(getComputedStyle(cards[0]).borderTopLeftRadius);
    const list = cards[0].parentElement as HTMLElement;
    const box = cards.map((c) => ({
      x: c.offsetLeft + BLEED,
      y: c.offsetTop + BLEED,
      w: c.offsetWidth,
      h: c.offsetHeight,
      a: getComputedStyle(c).getPropertyValue("--a").trim(),
      b: getComputedStyle(c).getPropertyValue("--b").trim(),
    }));
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = list.offsetWidth + BLEED * 2;
    height = list.offsetHeight + BLEED * 2;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    halo.width = Math.round(width / 2);
    halo.height = Math.round(height / 2);
    soft?.setTransform(0.5, 0, 0, 0.5, 0, 0);

    const columns = box.filter((c) => c.y === box[0].y).length;
    const IN = 72;
    const doors = box.map((c, k): [Point, Point] => {
      const high = c.y + IN;
      const low = c.y + c.h - IN;
      const left = c.x + IN;
      const right = c.x + c.w - IN;
      if (columns >= 4)
        return k % 2
          ? [
              [c.x, low],
              [c.x + c.w, high],
            ]
          : [
              [c.x, high],
              [c.x + c.w, low],
            ];
      if (columns === 2)
        return (
          [
            [
              [c.x, low],
              [c.x + c.w, high],
            ],
            [
              [c.x, high],
              [right, c.y + c.h],
            ],
            [
              [left, c.y],
              [c.x + c.w, low],
            ],
            [
              [c.x, low],
              [c.x + c.w, high],
            ],
          ] as [Point, Point][]
        )[k];
      return k % 2
        ? [
            [right, c.y],
            [left, c.y + c.h],
          ]
        : [
            [left, c.y],
            [right, c.y + c.h],
          ];
    });

    shapes = [];
    box.forEach((c, k) => {
      const [a, b] = doors[k];
      const ways = split(outline(c.x, c.y, c.w, c.h, radius), a, b);
      shapes.push({ ways, from: c.a, to: c.b, x0: c.x, x1: c.x + c.w });
      const next = box[k + 1];
      if (!next) return;
      const p = b;
      const q = doors[k + 1][0];
      const pts: Point[] = [p];
      if (columns === 2 && k === 1) {
        const mid = (p[1] + q[1]) / 2;
        pts.push([p[0], mid], [q[0], mid]);
      }
      pts.push(q);
      // Cards of different heights leave a small step between two doors.
      const straight = Math.abs(p[0] - q[0]) < 1 || Math.abs(p[1] - q[1]) < 1;
      if (!straight && pts.length === 2) pts.splice(1, 0, [p[0], q[1]]);
      shapes.push({
        ways: [pts],
        from: c.b,
        to: next.a,
        x0: Math.min(p[0], q[0]),
        x1: Math.max(p[0], q[0]) + 0.01,
      });
    });
  };

  /** The part of a polyline between two fractions of its points. */
  const part = (pts: Point[], f0: number, f1: number) => {
    const n = pts.length - 1;
    const at = (f: number): Point => {
      const i = Math.min(n - 1, Math.floor(f * n));
      const m = f * n - i;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * m,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * m,
      ];
    };
    const out = [at(f0)];
    for (let i = Math.floor(f0 * n) + 1; i < f1 * n; i++) out.push(pts[i]);
    out.push(at(f1));
    return out;
  };

  const trace = (on: CanvasRenderingContext2D, pts: Point[]) => {
    on.beginPath();
    pts.forEach((p, i) => {
      if (i) on.lineTo(p[0], p[1]);
      else on.moveTo(p[0], p[1]);
    });
  };

  const paint = () => {
    if (!ctx || !soft) return;
    ctx.clearRect(0, 0, width, height);
    soft.clearRect(0, 0, width, height);
    soft.lineJoin = "round";
    soft.lineCap = "round";
    soft.lineWidth = 15;
    ctx.lineJoin = "round";
    const [tail, head] = ends[0].x < ends[1].x ? [ends[0].x, ends[1].x] : [ends[1].x, ends[0].x];

    shapes.forEach((shape, i) => {
      const k = i >> 1;
      const isCard = i % 2 === 0;
      const start = k * STEP + (isCard ? 0 : 1);
      const size = isCard ? 1 : BRIDGE;
      const f0 = Math.max(0, Math.min(1, (tail - start) / size));
      const f1 = Math.max(0, Math.min(1, (head - start) / size));
      const flip = shape.ways[0][0][0] > shape.ways[0][shape.ways[0].length - 1][0];
      const g = ctx.createLinearGradient(shape.x0, 0, shape.x1, 0);
      g.addColorStop(0, isCard || !flip ? shape.from : shape.to);
      g.addColorStop(1, isCard || !flip ? shape.to : shape.from);
      ctx.strokeStyle = g;
      if (isCard) cards[k].style.setProperty("--lit", (f1 - f0).toFixed(3));
      else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineCap = "butt";
        ctx.globalAlpha = 1;
        ctx.lineWidth = TUBE;
        trace(ctx, shape.ways[0]);
        ctx.stroke();
      }
      if (f1 - f0 < 0.002) return;

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = f1 - f0 > 0.995 ? "butt" : "round";
      for (const way of shape.ways) {
        const lit = part(way, f0, f1);
        trace(soft, lit);
        soft.strokeStyle = g;
        soft.stroke();
        trace(ctx, lit);
        ctx.strokeStyle = "#fff";
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = TUBE - 1;
        ctx.stroke();
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    });

    // White-hot tips while the light is under way.
    for (const end of ends) {
      const heat = Math.min(1, Math.abs(end.v) / 3);
      if (heat < 0.03) continue;
      const k = Math.max(0, Math.min(3, Math.floor(end.x / STEP)));
      const f = end.x - k * STEP;
      const shape = shapes[k * 2 + (f > 1 ? 1 : 0)];
      if (!shape) continue;
      const q = Math.max(0, Math.min(1, f > 1 ? (f - 1) / BRIDGE : f));
      for (const way of shape.ways) {
        const [p] = part(way, q, q);
        const r = 34;
        const glow = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        glow.addColorStop(0, "rgb(255 255 255 / 0.95)");
        glow.addColorStop(0.14, "rgb(255 255 255 / 0.5)");
        glow.addColorStop(1, "rgb(255 255 255 / 0)");
        ctx.globalAlpha = heat;
        ctx.fillStyle = glow;
        ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const goal = [target * STEP, target * STEP + 1];
    const right = goal[0] + goal[1] > ends[0].x + ends[1].x;
    let moving = false;
    ends.forEach((end, i) => {
      const w = (i === 1) === right ? 9.5 : 5.6;
      for (let n = 0; n < 4; n++) {
        end.v += (w * w * (goal[i] - end.x) - 2 * w * end.v) * (dt / 4);
        end.x += end.v * (dt / 4);
      }
      if (Math.abs(goal[i] - end.x) > 0.0015 || Math.abs(end.v) > 0.01) moving = true;
      else {
        end.x = goal[i];
        end.v = 0;
      }
    });
    paint();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const go = (plan: number) => {
    target = plan;
    if (still.matches) {
      ends[0].x = plan * STEP;
      ends[1].x = plan * STEP + 1;
      ends[0].v = ends[1].v = 0;
      paint();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const ro = new ResizeObserver(() => {
    measure();
    if (!frame) paint();
  });
  for (const c of cards) ro.observe(c);
  measure();
  go(start);

  return {
    go,
    stop() {
      ro.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
