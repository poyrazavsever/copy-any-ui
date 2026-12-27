/*
 * The blanket: a net of springs whose knots are the corners of the patches. Every patch is an element
 * that is stretched between its four corners, so the seams always meet. It stops when it lies still.
 */

type Knot = { x: number; y: number; z: number; vx: number; vy: number; vz: number };

/** How crooked the corners were sewn, in hundredths of a patch. */
const CROOKED = [
  0, 2.2, -1.4, 1.8, -2, 0.8, 1.6, -2.4, 1.2, 2, -1, -1.8, 2.4, -0.6, 1.4, -2.2, 0.4, 1.9, -1.2,
];
const crooked = (n: number) => CROOKED[n % CROOKED.length] / 100;

/** The matrix that lays a square of w by h on four corners: left top, right top, right bottom, left bottom. */
export function lay(w: number, h: number, q: [number, number][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const [dx1, dy1, dx2, dy2] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2];
  const det = dx1 * dy2 - dx2 * dy1 || 1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const n = [
    (x1 - x0 + g * x1) / w,
    (y1 - y0 + g * y1) / w,
    g / w,
    (x3 - x0 + k * x3) / h,
    (y3 - y0 + k * y3) / h,
    k / h,
  ].map((v) => Number(v.toFixed(7)));
  return `matrix3d(${n[0]},${n[1]},0,${n[2]},${n[3]},${n[4]},0,${n[5]},0,0,1,0,${x0.toFixed(2)},${y0.toFixed(2)},0,1)`;
}

export function makeCloth(box: HTMLElement) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const patches = [...box.querySelectorAll<HTMLElement>("[data-cell]")];
  const edge = [...box.querySelectorAll<SVGPathElement>("[data-edge]")];
  let [cols, rows, size] = [0, 0, 0];
  let knots: Knot[] = [];
  let hand: { x: number; y: number; dx: number; dy: number } | null = null;
  let frame = 0;
  let before = 0;

  const measure = () => {
    const css = getComputedStyle(box);
    const c = Number(css.getPropertyValue("--cols"));
    if (!c || !patches.length) return;
    size = patches[0].offsetWidth;
    if (!size) return;
    if (c !== cols) {
      cols = c;
      rows = Math.ceil(patches.length / c);
      knots = Array.from({ length: (cols + 1) * (rows + 1) }, () => ({
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
      }));
    }
    draw();
  };
  const id = (c: number, r: number) => r * (cols + 1) + c;

  /** Where a knot is on the screen: high places are a little larger and further up. */
  const spot = (c: number, r: number): [number, number] => {
    const k = knots[id(c, r)];
    const near = 1 + k.z / (size * 9);
    const [mx, my] = [(cols * size) / 2, (rows * size) / 2];
    const x = (c + crooked(id(c, r))) * size + k.x;
    const y = (r + crooked(id(c, r) * 5 + 3)) * size + k.y;
    return [mx + (x - mx) * near, my + (y - my) * near - k.z * 0.16];
  };

  const draw = () => {
    patches.forEach((patch, i) => {
      const [c, r] = [i % cols, Math.floor(i / cols)];
      const corners = [spot(c, r), spot(c + 1, r), spot(c + 1, r + 1), spot(c, r + 1)];
      const [left, top] = [c * size, r * size];
      patch.style.transform = lay(
        size,
        size,
        corners.map(([x, y]) => [x - left, y - top]),
      );
      const z = (a: number, b: number) => knots[id(a, b)].z;
      const slope =
        (z(c + 1, r) + z(c + 1, r + 1) - z(c, r) - z(c, r + 1)) * 0.7 +
        z(c, r + 1) +
        z(c + 1, r + 1) -
        z(c, r) -
        z(c + 1, r);
      patch.style.setProperty("--dark", Math.min(0.4, Math.max(0, slope / size) * 0.55).toFixed(3));
      patch.style.setProperty(
        "--light",
        Math.min(0.35, Math.max(0, -slope / size) * 0.45).toFixed(3),
      );
    });
    const round: [number, number][] = [];
    for (let c = 0; c <= cols; c++) round.push(spot(c, 0));
    for (let r = 1; r <= rows; r++) round.push(spot(cols, r));
    for (let c = cols - 1; c >= 0; c--) round.push(spot(c, rows));
    for (let r = rows - 1; r > 0; r--) round.push(spot(0, r));
    const d = `M${round.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}z`;
    for (const path of edge) path.setAttribute("d", d);
  };

  const step = (dt: number) => {
    const pulled = knots.map((k, i) => {
      const [c, r] = [i % (cols + 1), Math.floor(i / (cols + 1))];
      let [fx, fy, fz] = [-k.x * 26, -k.y * 26, -k.z * 10];
      for (const [a, b] of [
        [c - 1, r],
        [c + 1, r],
        [c, r - 1],
        [c, r + 1],
      ]) {
        if (a < 0 || b < 0 || a > cols || b > rows) continue;
        const o = knots[id(a, b)];
        fx += (o.x - k.x) * 95;
        fy += (o.y - k.y) * 95;
        fz += (o.z - k.z) * 62;
      }
      if (hand) {
        const far = Math.hypot(c * size - hand.x, r * size - hand.y) / size;
        const grip = Math.exp(-far * far * 0.9);
        fx += (hand.dx - k.x) * grip * 330;
        fy += (hand.dy - k.y) * grip * 330;
        fz += (size * 0.34 - k.z) * grip * 120;
      }
      return [fx, fy, fz];
    });
    let most = 0;
    knots.forEach((k, i) => {
      const [fx, fy, fz] = pulled[i];
      const loss = Math.exp(-dt * 4.4);
      k.vx = (k.vx + fx * dt) * loss;
      k.vy = (k.vy + fy * dt) * loss;
      k.vz = (k.vz + fz * dt) * Math.exp(-dt * 2.6);
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.z += k.vz * dt;
      most = Math.max(
        most,
        Math.abs(k.vx) + Math.abs(k.vy) + Math.abs(k.vz),
        (Math.abs(k.x) + Math.abs(k.y) + Math.abs(k.z)) * 4,
      );
    });
    return most;
  };

  const run = (time: number) => {
    frame = 0;
    const dt = Math.min(0.034, (time - before) / 1000 || 0.016);
    before = time;
    let most = 0;
    for (let i = 0; i < 3; i++) most = step(dt / 3);
    if (!hand && most < 0.6) {
      for (const k of knots) Object.assign(k, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
      draw();
      return;
    }
    draw();
    if (!document.hidden) frame = requestAnimationFrame(run);
  };
  const wake = () => {
    if (frame || calm.matches || !size) return;
    before = performance.now();
    frame = requestAnimationFrame(run);
  };

  const sizes = new ResizeObserver(measure);
  sizes.observe(box);
  document.addEventListener("visibilitychange", wake);
  measure();

  return {
    /** The hand holds the cloth at (x, y) and has moved by (dx, dy), in pixels. */
    pull(x: number, y: number, dx: number, dy: number) {
      const soft = (n: number) => size * 0.9 * Math.tanh(n / (size * 1.4));
      hand = { x, y, dx: soft(dx), dy: soft(dy) };
      wake();
    },
    letGo() {
      hand = null;
      wake();
    },
    /** One stitch: the corners near it are drawn towards the middle of the patch and pushed down. */
    tug(cell: number, x: number, y: number) {
      const [c, r] = [cell % cols, Math.floor(cell / cols)];
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const k = knots[id(c + a, r + b)];
        const near = Math.max(0, 1 - Math.hypot(a - x, b - y));
        k.vx += (0.5 - a) * near * size * 0.42;
        k.vy += (0.5 - b) * near * size * 0.42;
        k.vz -= near * size * 0.5;
      }
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
export type Cloth = ReturnType<typeof makeCloth>;
