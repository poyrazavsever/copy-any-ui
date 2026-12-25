import { type Body, makeBody, World } from "./physics";

/** Drawn size of each box in units; the pile picks how many pixels a unit is. */
const WIDE = {
  rows: [5, 4, 2, 1],
  sizes: [
    [196, 150],
    [180, 150],
    [206, 150],
    [176, 150],
    [192, 150],
    [186, 138],
    [204, 138],
    [178, 138],
    [192, 138],
    [198, 128],
    [184, 128],
    [196, 124],
  ],
};
const TALL = {
  rows: [3, 3, 3, 2, 1],
  sizes: [
    [196, 150],
    [184, 150],
    [200, 150],
    [186, 144],
    [202, 144],
    [182, 144],
    [198, 140],
    [180, 140],
    [190, 140],
    [190, 136],
    [198, 136],
    [196, 132],
  ],
};
const GAP = 7;

type Pose = { x: number; y: number; a: number; k: number };
type Box = {
  el: HTMLElement;
  body: Body;
  home: Pose;
  /** Scale, squash and the pose a box is being carried to, if any. */
  k: number;
  vk: number;
  squash: number;
  vs: number;
  goal: Pose | null;
  stiff: number;
  arrive: (() => void) | null;
};
type Puff = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number };

export function startPile(
  stage: HTMLElement,
  els: HTMLElement[],
  dust: HTMLCanvasElement,
  words: HTMLElement,
  ground: HTMLElement,
) {
  const world = new World();
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = dust.getContext("2d");
  const puffs: Puff[] = [];
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let unit = 1;
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  };

  const boxes: Box[] = els.map((el) => ({
    el,
    body: makeBody(1, 1),
    home: { x: 0, y: 0, a: 0, k: 1 },
    k: 1,
    vk: 0,
    squash: 0,
    vs: 0,
    goal: null,
    stiff: 120,
    arrive: null,
  }));
  world.bodies = boxes.map((b) => b.body);

  const layout = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const narrow = w < 760;
    const plan = narrow ? TALL : WIDE;
    const floor = ground.offsetTop + 14;
    const top = words.offsetTop + words.offsetHeight;
    const high = plan.rows.reduce((sum, _, r) => {
      const first = plan.rows.slice(0, r).reduce((a, b) => a + b, 0);
      return sum + plan.sizes[first][1];
    }, 0);
    unit = Math.min(
      (w - (narrow ? 36 : 120)) / (narrow ? 600 : 980),
      Math.max(0.4, (floor - top - (narrow ? 24 : 36)) / high),
      1.7,
    );
    world.width = w;
    world.floor = floor;

    let i = 0;
    let y = floor;
    for (const [r, count] of plan.rows.entries()) {
      const row = plan.sizes.slice(i, i + count);
      const total = row.reduce((sum, [bw]) => sum + bw, 0) + GAP * (count - 1);
      const lean = [0, 6, -9, 14, 4][r];
      let x = w / 2 + (lean - total / 2) * unit;
      for (const [bw, bh] of row) {
        const box = boxes[i];
        const { body, el } = box;
        const fresh = makeBody((bw * unit) / 2, (bh * unit) / 2);
        body.hw = fresh.hw;
        body.hh = fresh.hh;
        body.im = fresh.im;
        body.ii = fresh.ii;
        el.style.width = `${bw * unit}px`;
        el.style.height = `${bh * unit}px`;
        el.style.fontSize = `${unit * 10}px`;
        box.home = { x: x + body.hw, y: y - body.hh, a: 0, k: 1 };
        x += (bw + GAP) * unit;
        i++;
      }
      y -= row[0][1] * unit;
    }

    const dpr = Math.min(2, devicePixelRatio || 1);
    dust.width = Math.round(w * dpr);
    dust.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const rest = (box: Box) => {
    Object.assign(box.body, { x: box.home.x, y: box.home.y, a: 0, vx: 0, vy: 0, w: 0, live: true });
    box.goal = null;
    box.k = 1;
    box.vk = 0;
  };

  const paint = () => {
    if (ctx) {
      ctx.clearRect(0, 0, world.width, world.floor + 200);
      // Soft shadows on the ground, tighter as a box comes down.
      for (const { body, k } of boxes) {
        const reach =
          (Math.abs(Math.cos(body.a)) * body.hw + Math.abs(Math.sin(body.a)) * body.hh) * k;
        const low =
          body.y +
          (Math.abs(Math.sin(body.a)) * body.hw + Math.abs(Math.cos(body.a)) * body.hh) * k;
        const near = 1 - Math.min(1, Math.max(0, world.floor - low) / 320);
        if (near <= 0) continue;
        ctx.save();
        ctx.translate(body.x, world.floor + 4);
        ctx.scale(1, 0.07);
        const r = reach * (1.35 - near * 0.2);
        const g = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r);
        g.addColorStop(0, `rgb(38 54 74 / ${0.34 * near * near})`);
        g.addColorStop(1, "rgb(38 54 74 / 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = getComputedStyle(stage).getPropertyValue("--sec-dust") || "#fff";
      for (const p of puffs) {
        const t = p.age / p.life;
        ctx.globalAlpha = 0.75 * (1 - t) ** 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.45 + 0.9 * Math.sqrt(t)), 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    for (const { el, body, k, squash } of boxes) {
      const sx = k * (1 + squash * 0.6);
      const sy = k * (1 - squash);
      el.style.transform = `translate(${(body.x - body.hw).toFixed(2)}px, ${(body.y - body.hh).toFixed(2)}px) rotate(${body.a.toFixed(4)}rad) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
  };

  world.onHit = (x, y, speed, a, b) => {
    const hard = Math.min(1, (speed - 130) / 1100);
    for (const body of [a, b]) {
      const box = boxes.find((q) => q.body === body);
      if (box) box.vs += hard * (body === a ? 1.5 : 0.7);
    }
    if (hard < 0.12 || puffs.length > 70) return;
    for (let i = 0; i < 2 + hard * 4; i++) {
      const side = random() < 0.5 ? -1 : 1;
      puffs.push({
        x: x + side * random() * 8,
        y: y - 2,
        vx: side * (40 + random() * 190) * hard,
        vy: -(10 + random() * 70) * hard,
        r: (5 + random() * 11) * (0.5 + hard) * Math.max(0.6, unit),
        age: 0,
        life: 0.45 + random() * 0.45,
      });
    }
  };

  /** Boxes still to fall in the first show. It runs on the clock of the world, not on timers. */
  const queue: Box[] = [];
  let clock = 0;
  const drop = (box: Box) =>
    Object.assign(box.body, {
      x: box.home.x + (random() - 0.5) * 16 * unit,
      y: -box.body.hh - 20,
      vx: 0,
      vy: 700,
      a: (random() - 0.5) * 0.3,
      w: 0,
      live: true,
      guide: box.home.x,
    });
  /** From the first touch on, nobody steers the boxes any more. */
  const letGo = () => {
    while (queue.length) {
      const box = queue.shift();
      if (box) rest(box);
    }
    for (const b of boxes) b.body.guide = null;
  };

  let frame = 0;
  let last = 0;
  let seen = true;
  const loop = (now: number) => {
    const dt = Math.min(1 / 30, (now - last) / 1000 || 1 / 60);
    last = now;
    let busy = false;
    clock += dt;
    if (queue.length) {
      busy = true;
      world.wake();
      if (clock > 0.12) {
        const next = queue.shift();
        if (next) drop(next);
        clock = 0;
      }
    }
    world.advance(dt);
    if (!world.asleep) busy = true;
    for (const box of boxes) {
      const { body, goal } = box;
      if (goal) {
        busy = true;
        const damp = 2 * Math.sqrt(box.stiff) * 0.82;
        const n = 4;
        for (let i = 0; i < n; i++) {
          const h = dt / n;
          body.vx += ((goal.x - body.x) * box.stiff - body.vx * damp) * h;
          body.vy += ((goal.y - body.y) * box.stiff - body.vy * damp) * h;
          body.w += ((goal.a - body.a) * box.stiff - body.w * damp) * h;
          box.vk += ((goal.k - box.k) * box.stiff - box.vk * damp) * h;
          body.x += body.vx * h;
          body.y += body.vy * h;
          body.a += body.w * h;
          box.k += box.vk * h;
        }
        const left =
          Math.hypot(goal.x - body.x, goal.y - body.y) +
          Math.abs(goal.a - body.a) * 60 +
          Math.abs(goal.k - box.k) * 90;
        if (left < 0.5 && Math.hypot(body.vx, body.vy) < 6) {
          Object.assign(body, { x: goal.x, y: goal.y, a: goal.a, vx: 0, vy: 0, w: 0 });
          box.k = goal.k;
          box.vk = 0;
          box.goal = null;
          const then = box.arrive;
          box.arrive = null;
          then?.();
        }
      }
      box.vs += (-box.squash * 620 - box.vs * 26) * dt;
      box.squash = Math.max(-0.07, Math.min(0.07, box.squash + box.vs * dt));
      if (Math.abs(box.squash) > 0.0005 || Math.abs(box.vs) > 0.01) busy = true;
      else {
        box.squash = 0;
        box.vs = 0;
      }
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.age > p.life) puffs.splice(i, 1);
    }
    if (puffs.length) busy = true;
    paint();
    frame = busy && seen ? requestAnimationFrame(loop) : 0;
  };
  const run = () => {
    world.wake();
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  /** Puts the pile straight in place, without any movement. */
  const settle = () => {
    layout();
    letGo();
    world.forget();
    for (const box of boxes) {
      box.squash = 0;
      box.vs = 0;
      if (shown === box) {
        const spot = front(box);
        Object.assign(box.body, { ...spot, vx: 0, vy: 0, w: 0 });
        box.k = spot.k;
        box.goal = null;
        box.el.style.setProperty("--k", `${spot.k}`);
      } else rest(box);
    }
    paint();
    run();
  };

  let shown: Box | null = null;
  const front = (box: Box): Pose => {
    const wide = Math.min(world.width - 48, world.width < 760 ? 290 : 340);
    // The note must fit between the box and the words above it.
    const slot = box.el.firstElementChild as HTMLElement;
    const now = Number.parseFloat(box.el.style.getPropertyValue("--k")) || 1;
    const room = world.floor + 14 - words.offsetTop - words.offsetHeight - 14;
    const high = Math.max(120, room - slot.offsetHeight * now);
    const fit = Math.min(wide / (box.body.hw * 2), high / (box.body.hh * 2));
    // Below this width the longest sentence would no longer fit on the note.
    const k = Math.max(fit, Math.min(wide, 228) / (box.body.hw * 2));
    const turn = Math.PI * 2;
    return {
      x: world.width / 2,
      y: world.floor + 14 - box.body.hh * k,
      a: Math.round(box.body.a / turn) * turn,
      k,
    };
  };

  const carry = (box: Box, goal: Pose, stiff: number, arrive: (() => void) | null = null) => {
    box.body.live = false;
    box.goal = goal;
    box.stiff = stiff;
    box.arrive = arrive;
    if (calm.matches) {
      Object.assign(box.body, { x: goal.x, y: goal.y, a: goal.a, vx: 0, vy: 0, w: 0 });
      box.k = goal.k;
      box.goal = null;
      box.arrive = null;
      paint();
      arrive?.();
    } else run();
  };

  let size = "";
  const ro = new ResizeObserver(() => {
    const now = `${stage.clientWidth}x${stage.clientHeight}`;
    if (now === size) return;
    size = now;
    settle();
  });
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) run();
  });
  io.observe(stage);

  return {
    /** First show: a box falls for every month. */
    begin() {
      size = `${stage.clientWidth}x${stage.clientHeight}`;
      settle();
      if (!calm.matches) {
        clock = 0;
        for (const box of boxes) {
          box.body.live = false;
          box.body.y = -box.body.hh * 4;
          queue.push(box);
        }
        paint();
      }
      ro.observe(stage);
    },
    grab(i: number, x: number, y: number) {
      const { body } = boxes[i];
      if (calm.matches || !body.live) return;
      letGo();
      const c = Math.cos(body.a);
      const s = Math.sin(body.a);
      const dx = x - body.x;
      const dy = y - body.y;
      world.hold = { body, lx: c * dx + s * dy, ly: -s * dx + c * dy, x, y };
      run();
    },
    pull(x: number, y: number) {
      if (!world.hold) return;
      world.hold.x = x;
      world.hold.y = y;
      run();
    },
    release() {
      world.hold = null;
      run();
    },
    /** Takes a box out of the pile and brings it to the front. Whatever stood on it falls. */
    open(i: number) {
      letGo();
      const box = boxes[i];
      shown = box;
      const spot = front(box);
      box.el.style.setProperty("--k", `${spot.k}`);
      carry(box, spot, 110);
    },
    /** Lifts it over the pile and lets go. */
    close(i: number) {
      const box = boxes[i];
      if (shown === box) shown = null;
      const { hw, hh } = box.body;
      if (calm.matches) {
        rest(box);
        paint();
        return;
      }
      let top = world.floor;
      const x = box.home.x;
      for (const o of boxes)
        if (o !== box && o.body.live && Math.abs(o.body.x - x) < hw + o.body.hw)
          top = Math.min(top, o.body.y - Math.hypot(o.body.hw, o.body.hh));
      const y = Math.max(-hh, top - hh - 24);
      carry(box, { x, y, a: box.body.a, k: 1 }, 150, () => {
        box.body.live = true;
        box.el.style.removeProperty("--k");
        run();
      });
    },
    tidy() {
      letGo();
      world.hold = null;
      world.forget();
      let left = boxes.length;
      for (const [i, box] of boxes.entries()) {
        if (shown === box) shown = null;
        box.body.live = false;
        box.goal = { x: box.body.x, y: box.body.y, a: box.body.a, k: box.k };
        box.arrive = null;
        const turn = Math.PI * 2;
        const a = Math.round(box.body.a / turn) * turn;
        const go = () =>
          carry(box, { ...box.home, a }, 90, () => {
            box.vs += 0.5;
            box.body.a = 0;
            left--;
            // Nothing gets weight back before the last one is in place.
            if (left === 0) {
              for (const b of boxes) rest(b);
              world.forget();
              run();
            }
          });
        if (calm.matches) go();
        else later(go, i * 45);
      }
      run();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      seen = false;
      for (const t of timers) clearTimeout(t);
      ro.disconnect();
      io.disconnect();
    },
  };
}
