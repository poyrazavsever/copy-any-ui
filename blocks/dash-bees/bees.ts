/* A few bees on the comb. Most of them wander; one dances. Her straight run shows the way to the flowers:
   straight up means towards the sun, and the longer she shakes, the further it is. */

type Bee = {
  x: number;
  y: number;
  a: number;
  speed: number;
  walk: number;
  rest: number;
  goal: [number, number];
  size: number;
};

export type Dance = { turn: number; metres: number };

const TAU = Math.PI * 2;
const turnTo = (a: number, b: number, k: number) => {
  const d = ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI;
  return a + d * k;
};

export function makeBees(canvas: HTMLCanvasElement, count: number) {
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const css = getComputedStyle(canvas);
  const ink = css.getPropertyValue("--sec-fg").trim();
  const pale = css.getPropertyValue("--sec-bg").trim();
  let W = 1;
  let H = 1;
  let unit = 20;
  let seed = 7;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const spots: [number, number][] = [
    [0.2, 0.24],
    [0.42, 0.5],
    [0.33, 0.82],
    [0.9, 0.2],
    [0.55, 0.16],
    [0.09, 0.66],
  ];
  const bees: Bee[] = spots.slice(0, count).map(([x, y], i) => ({
    x,
    y,
    a: 0.6 + i * 1.7,
    speed: 0,
    walk: i,
    rest: 0.4 + i * 0.7,
    goal: [x, y],
    size: 0.95 + ((i * 37) % 10) / 100,
  }));
  /* The dancer and the two bees that read her. */
  const floor = { x: 0.73, y: 0.6 };
  let step = 0;
  let round = 0;
  let dance: Dance = { turn: 40, metres: 700 };
  let from = { turn: 40 };
  const lady = { x: 0, y: 0, a: 0, walk: 0, shake: 0 };

  const draw = (x: number, y: number, a: number, walk: number, size: number, open: number) => {
    const u = unit * size;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = ink;
    /* shadow */
    g.globalAlpha = 0.22;
    g.beginPath();
    g.ellipse(-0.15 * u, 0.3 * u, 1.22 * u, 0.5 * u, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    /* legs: three move, three stand */
    g.strokeStyle = ink;
    g.lineWidth = Math.max(1, 0.085 * u);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      for (const side of [-1, 1]) {
        const swing = Math.sin(walk + (k + (side > 0 ? 0 : 1)) * Math.PI) * 0.17;
        const bx = (0.42 - k * 0.2) * u;
        const reach = [0.5, 0.02, -0.62][k];
        g.moveTo(bx, side * 0.2 * u);
        g.lineTo(bx + (reach * 0.55 + swing * 0.5) * u, side * 0.62 * u);
        g.lineTo(bx + (reach + swing) * u, side * (k === 1 ? 0.95 : 0.88) * u);
      }
    }
    /* feelers */
    g.moveTo(0.95 * u, -0.1 * u);
    g.quadraticCurveTo(1.18 * u, -0.16 * u, 1.3 * u, (-0.36 + Math.sin(walk * 0.7) * 0.05) * u);
    g.moveTo(0.95 * u, 0.1 * u);
    g.quadraticCurveTo(1.18 * u, 0.16 * u, 1.3 * u, (0.36 + Math.cos(walk * 0.7) * 0.05) * u);
    g.stroke();
    /* abdomen with pale bands */
    g.beginPath();
    g.moveTo(0.12 * u, 0);
    g.bezierCurveTo(0.1 * u, -0.46 * u, -0.72 * u, -0.56 * u, -1.24 * u, 0);
    g.bezierCurveTo(-0.72 * u, 0.56 * u, 0.1 * u, 0.46 * u, 0.12 * u, 0);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = pale;
    g.lineWidth = 0.095 * u;
    for (const [bx, w] of [
      [-0.2, 0.6],
      [-0.48, 0.6],
      [-0.76, 0.5],
    ]) {
      g.beginPath();
      g.ellipse((bx - 0.32) * u, 0, 0.34 * u, w * u, 0, -1.3, 1.3);
      g.stroke();
    }
    g.restore();
    /* thorax, soft */
    g.beginPath();
    g.ellipse(0.32 * u, 0, 0.35 * u, 0.33 * u, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 0.24;
    g.fillStyle = pale;
    g.beginPath();
    g.ellipse(0.32 * u, 0, 0.25 * u, 0.23 * u, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    /* head */
    g.fillStyle = ink;
    g.beginPath();
    g.ellipse(0.8 * u, 0, 0.19 * u, 0.27 * u, 0, 0, TAU);
    g.fill();
    /* wings */
    for (const side of [-1, 1]) {
      g.save();
      g.translate(0.3 * u, side * 0.18 * u);
      g.rotate(side * -(0.2 + open));
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(
        -0.4 * u,
        side * 0.34 * u,
        -1.22 * u,
        side * 0.36 * u,
        -1.38 * u,
        side * 0.08 * u,
      );
      g.bezierCurveTo(-1.2 * u, side * -0.12 * u, -0.5 * u, side * -0.1 * u, 0, 0);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.85)";
      g.lineWidth = Math.max(0.75, 0.035 * u);
      g.stroke();
      g.restore();
    }
    g.restore();
  };

  const stepDance = (dt: number) => {
    /* About a second of shaking for every kilometre. */
    const run = 0.55 + (dance.metres / 1000) * 0.85;
    const back = 1.35;
    step += dt;
    if (step > run + back) {
      step -= run + back;
      round++;
      from = { turn: dance.turn };
    }
    const dir = (from.turn * Math.PI) / 180 - Math.PI / 2;
    const long = unit * (2.1 + dance.metres / 900);
    const cx = floor.x * W;
    const cy = floor.y * H;
    const ux = Math.cos(dir);
    const uy = Math.sin(dir);
    const side = round % 2 ? 1 : -1;
    lady.shake = 0;
    if (step < run) {
      const t = step / run - 0.5;
      lady.shake = Math.sin(step * TAU * 13);
      const w = lady.shake * unit * 0.13;
      lady.x = cx + ux * long * t - uy * w;
      lady.y = cy + uy * long * t + ux * w;
      lady.a = dir + lady.shake * 0.13;
      lady.walk += dt * 9;
    } else {
      /* Half a ring back to the start, left and right by turns. */
      const t = (step - run) / back;
      const e = t * t * (3 - 2 * t) * Math.PI;
      const along = Math.cos(e) * long * 0.5;
      const out = Math.sin(e) * long * 0.62 * side;
      lady.x = cx + ux * along - uy * out;
      lady.y = cy + uy * along + ux * out;
      const ease = (v: number) => {
        const c = Math.min(1, Math.max(0, v));
        return c * c * (3 - 2 * c);
      };
      const end = ease((t - 0.8) / 0.2);
      lady.a = dir + side * ((Math.PI / 2 + e) * ease(t / 0.2) * (1 - end) + TAU * end);
      lady.walk += dt * 20;
    }
  };

  const paint = () => {
    g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    g.clearRect(0, 0, W, H);
    for (const b of bees) draw(b.x * W, b.y * H, b.a, b.walk, b.size, 0);
    const cx = floor.x * W;
    const cy = floor.y * H;
    for (const [ang, far] of [
      [2.5, 3.5],
      [-0.5, 3.6],
    ]) {
      const x = cx + Math.cos(ang) * unit * far;
      const y = cy + Math.sin(ang) * unit * far;
      draw(x, y, Math.atan2(lady.y - y, lady.x - x), lady.walk * 0.3, 0.95, 0);
    }
    draw(lady.x, lady.y, lady.a, lady.walk, 1.04, lady.shake ? 0.22 : 0.05);
  };

  return {
    lead(d: Dance) {
      dance = d;
    },
    resize(radius: number) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      unit = radius * 1.62;
      if (!lady.x) stepDance(0.3);
    },
    step(dt: number) {
      stepDance(dt);
      for (const b of bees) {
        const x = b.x * W;
        const y = b.y * H;
        if (b.rest > 0) {
          b.rest -= dt;
          b.speed *= 1 - Math.min(1, dt * 7);
          b.walk += dt * 0.6;
          if (b.rest <= 0) {
            /* Somewhere new, not across the dance floor. */
            for (let k = 0; k < 6; k++) {
              b.goal = [0.05 + r() * 0.9, 0.08 + r() * 0.84];
              if (Math.hypot((b.goal[0] - floor.x) * W, (b.goal[1] - floor.y) * H) > unit * 6)
                break;
            }
          }
        } else {
          const dx = b.goal[0] * W - x;
          const dy = b.goal[1] * H - y;
          const far = Math.hypot(dx, dy);
          if (far < unit * 1.4) b.rest = 1 + r() * 4;
          let want = Math.atan2(dy, dx) + Math.sin(b.walk * 0.13) * 0.5;
          const fx = x - floor.x * W;
          const fy = y - floor.y * H;
          if (Math.hypot(fx, fy) < unit * 5.4) want = Math.atan2(fy, fx);
          for (const o of bees) {
            if (o === b) continue;
            const ox = x - o.x * W;
            const oy = y - o.y * H;
            if (Math.hypot(ox, oy) < unit * 2.5) want = turnTo(want, Math.atan2(oy, ox), 0.6);
          }
          b.a = turnTo(b.a, want, Math.min(1, dt * 2.6));
          b.speed += (unit * 2.3 - b.speed) * Math.min(1, dt * 4);
        }
        b.x += (Math.cos(b.a) * b.speed * dt) / W;
        b.y += (Math.sin(b.a) * b.speed * dt) / H;
        b.x = Math.max(0.04, Math.min(0.96, b.x));
        b.y = Math.max(0.06, Math.min(0.94, b.y));
        b.walk += (b.speed / unit) * dt * 6.4;
      }
      paint();
    },
    paint,
  };
}
