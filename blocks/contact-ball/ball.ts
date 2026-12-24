import { findPerches, type Glyph, type Perch, readGlyphs, touch } from "./ink";

const G = 2700;
const STEP = 1 / 240;

/** A thin line under a field: a string that gives when something lands on it. */
type Wire = { path: SVGPathElement; box: HTMLElement; sag: number; v: number };

type Aim = {
  x: number;
  y: number;
  size: number;
  /** Seconds left in the air. */
  left: number;
  then: "perch" | "wire" | "fall";
};

export function makeBall(
  root: HTMLElement,
  ball: HTMLElement,
  letters: HTMLElement[],
  wires: Map<string, Wire>,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let glyphs: Glyph[] = [];
  let perches: Perch[] = [];
  let big = 30;
  let w = 0;
  let h = 0;
  let frame = 0;
  let last = 0;
  let rest = 0;
  let seen = true;
  let way = 1;

  const b = { x: 0, y: -200, vx: 0, vy: 0, size: 1, squash: 0, vs: 0 };
  let aim: Aim | undefined;
  let home: Perch | undefined;
  let wire: string | undefined;
  let held: { x: number; y: number; t: number }[] | undefined;
  let gone: (() => void) | undefined;

  const small = () => 12 / big;
  const wireSpot = (id: string) => {
    const it = wires.get(id);
    if (!it) return;
    const base = root.getBoundingClientRect();
    const box = it.box.getBoundingClientRect();
    return { x: box.right - base.left - 14, y: box.bottom - base.top - 12.5 };
  };

  const show = () => {
    const speed = Math.hypot(b.vx, b.vy);
    // In the air it stretches along its way; on contact it goes flat for a moment.
    const long = held ? 0 : Math.min(0.2, speed / 9000);
    const a = Math.atan2(b.vy, b.vx);
    const flat = Math.max(-0.3, Math.min(0.42, b.squash));
    ball.style.transform = `translate(${b.x}px, ${b.y + flat * big * b.size}px) scale(${b.size * (1 + flat * 0.7)}, ${b.size * (1 - flat)}) rotate(${a}rad) scale(${1 + long}, ${1 - long * 0.8}) rotate(${-a}rad)`;
    for (const g of glyphs)
      g.el.style.transform =
        Math.abs(g.dy) + Math.abs(g.lean) > 0.02
          ? `translateY(${g.dy}px) rotate(${g.lean}deg)`
          : "";
    for (const [id, it] of wires) {
      const wide = it.box.clientWidth;
      const at = id === wire || Math.abs(it.sag) > 0.05 ? wide - 14 : wide / 2;
      it.path.setAttribute("d", `M0 20Q${at} ${20 + it.sag * 2} ${wide} 20`);
    }
  };

  /** Throws the ball so that it comes down exactly there. */
  const hop = (to: { x: number; y: number }, size: number, then: Aim["then"], lift = 0) => {
    const top = Math.min(b.y, to.y) - (lift || Math.min(190, 46 + Math.abs(to.x - b.x) * 0.24));
    const up = Math.sqrt((2 * Math.max(1, b.y - top)) / G);
    const down = Math.sqrt((2 * Math.max(1, to.y - top)) / G);
    b.vy = -G * up;
    b.vx = (to.x - b.x) / (up + down);
    b.squash = 0;
    b.vs = -3;
    aim = { ...to, size, left: up + down, then };
    home = undefined;
    wire = undefined;
    rest = 0;
    wake();
  };

  const land = (hit: number) => {
    b.vs += Math.min(9, hit / 130);
  };

  const step = () => {
    const dt = STEP;
    for (const g of glyphs) {
      g.vy += (-g.dy * 520 - g.vy * 15) * dt;
      g.dy += g.vy * dt;
      g.vl += (-g.lean * 460 - g.vl * 13) * dt;
      g.lean += g.vl * dt;
    }
    for (const it of wires.values()) {
      it.v += (-it.sag * 900 - it.v * 11) * dt;
      it.sag += it.v * dt;
    }
    b.vs += (-b.squash * 620 - b.vs * 24) * dt;
    b.squash += b.vs * dt;
    if (held) return;

    const goal = aim?.size ?? (wire ? small() : 1);
    b.size += (goal - b.size) * (1 - Math.exp(-dt * 11));

    b.vy += G * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (aim) {
      aim.left -= dt;
      if (aim.left > 0) return;
      const { then } = aim;
      b.x = aim.x;
      if (then === "perch") {
        b.y = Math.min(b.y, aim.y);
        home = perches.find((p) => p.x === aim?.x && p.y === aim?.y);
        b.vx *= 0.06;
      } else if (then === "wire") b.vx = 0;
      else b.vx = 0;
      if (then !== "fall") aim = undefined;
      else aim.left = Number.POSITIVE_INFINITY;
      if (then === "wire") wire = next;
      return;
    }

    if (wire) {
      const it = wires.get(wire);
      const spot = wireSpotNow;
      if (!it || !spot) return;
      b.x += (spot.x - b.x) * 0.1;
      const floor = spot.y + it.sag * 0.55;
      if (b.y > floor) {
        const hit = b.vy;
        b.y = floor;
        if (hit > 70) {
          it.v += hit * 0.42;
          b.vy = -hit * 0.46;
          land(hit * 0.7);
        } else b.vy = 0;
      }
      return;
    }

    const r = big * b.size;
    if (home && Math.abs(b.x - home.x) < r * 1.4) b.vx += ((home.x - b.x) * 150 - b.vx * 9) * dt;
    const t = touch(glyphs, b.x, b.y, r);
    if (t) {
      const into = b.vx * t.nx + b.vy * t.ny;
      b.x += t.nx * Math.min(t.deep, 3) * 0.5;
      b.y += t.ny * Math.min(t.deep, 3) * 0.5;
      if (into < 0) {
        const bounce = into < -90 ? 0.5 : 0;
        b.vx -= (1 + bounce) * into * t.nx;
        b.vy -= (1 + bounce) * into * t.ny;
        b.vx *= 0.996;
        if (into < -90) {
          const g = t.glyph;
          g.vy += Math.max(0, -t.ny) * -into * 0.36;
          g.vl += ((b.x - g.x - g.w / 2) / g.w) * -into * 0.16;
          land(-into);
        }
      }
    }
    if (b.x < r || b.x > w - r) {
      b.x = Math.max(r, Math.min(w - r, b.x));
      b.vx *= -0.6;
    }
    if (b.y > h - r) {
      b.y = h - r;
      if (b.vy > 90) land(b.vy);
      b.vy = b.vy > 90 ? -b.vy * 0.55 : 0;
      b.vx *= 0.985;
    }
  };

  let next: string | undefined;
  let wireSpotNow: { x: number; y: number } | undefined;
  let spare = 0;

  const run = (now: number) => {
    const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
    last = now;
    wireSpotNow = wire ? wireSpot(wire) : undefined;
    spare += dt;
    while (spare > STEP) {
      step();
      spare -= STEP;
    }
    show();
    if (gone && b.y > h + 60) {
      const f = gone;
      gone = undefined;
      aim = undefined;
      f();
    }

    const slow =
      !aim && !held && Math.hypot(b.vx, b.vy) < 60 && Math.abs(b.squash) + Math.abs(b.vs) < 0.05;
    rest = slow ? rest + dt : 0;
    const quiet = [...glyphs].every((g) => Math.abs(g.dy) + Math.abs(g.vy) < 0.2);
    // Lying still on a field costs nothing; on the letters it gets bored and moves on.
    if (wire && rest > 0.8 && quiet) {
      frame = 0;
      last = 0;
      return;
    }
    if (!wire && rest > (home ? 1.9 : 0.5)) wander();
    frame = seen ? requestAnimationFrame(run) : 0;
    if (!frame) last = 0;
  };

  const wake = () => {
    if (calm.matches) return settle();
    if (!frame && seen) {
      last = 0;
      frame = requestAnimationFrame(run);
    }
  };

  /** Without movement the ball is simply where it belongs. */
  const settle = () => {
    if (aim) {
      const { x, y, size, then } = aim;
      if (then === "wire") wire = next;
      Object.assign(b, { x, y, size, vx: 0, vy: 0, squash: 0, vs: 0 });
      aim = undefined;
    }
    show();
  };

  const wander = () => {
    if (!perches.length) return;
    let i = home ? perches.indexOf(home) : -1;
    if (i < 0)
      i = perches.reduce(
        (a, p, k) => (Math.abs(p.x - b.x) < Math.abs(perches[a].x - b.x) ? k : a),
        0,
      );
    else {
      if (!perches[i + way]) way = -way;
      i += perches[i + way] ? way : 0;
    }
    const p = perches[i];
    hop(p, 1, "perch");
  };

  const measure = () => {
    const base = root.getBoundingClientRect();
    w = base.width;
    h = base.height;
    big = ball.offsetWidth / 2;
    glyphs = readGlyphs(letters, base);
    perches = findPerches(glyphs, big);
    home = undefined;
  };

  return {
    start() {
      measure();
      const p = perches[2] ?? perches[0];
      if (!p) return;
      if (calm.matches) {
        Object.assign(b, { x: p.x, y: p.y });
        home = p;
        show();
      } else {
        // It falls in from above the page.
        Object.assign(b, { x: p.x, y: -big * 2, vx: 0, vy: 0 });
        home = p;
        wake();
      }
      ball.dataset.on = "yes";
    },
    resize() {
      measure();
      if (wire) {
        const spot = wireSpot(wire);
        if (spot) Object.assign(b, { x: spot.x, y: spot.y });
        show();
      } else if (!held && !gone) {
        aim = undefined;
        const p = perches[2] ?? perches[0];
        if (p) Object.assign(b, { x: p.x, y: p.y, vx: 0, vy: 0 });
        home = p;
        show();
        wake();
      }
    },
    toField(id: string) {
      const spot = wireSpot(id);
      if (!spot || gone || (wire === id && !aim)) return;
      next = id;
      hop(spot, small(), "wire");
    },
    /** A key was pressed: a small jump on the spot. */
    tick() {
      if (!wire || aim || calm.matches) return;
      if (Math.abs(b.vy) < 40) b.vy = -210;
      wake();
    },
    home() {
      if (gone || held || !(wire || aim?.then === "wire")) return;
      wander();
    },
    toLetter(x: number, y: number) {
      if (gone || !perches.length) return;
      const near = perches.reduce((a, p) =>
        Math.hypot(p.x - x, p.y - y) < Math.hypot(a.x - x, a.y - y) ? p : a,
      );
      hop(near, 1, "perch");
    },
    /** Over the arrow and down through it, off the page. */
    drop(target: HTMLElement, done: () => void) {
      if (calm.matches) return done();
      const base = root.getBoundingClientRect();
      const box = target.getBoundingClientRect();
      gone = done;
      hop(
        { x: box.left - base.left + box.width / 2, y: box.top - base.top + box.height / 2 },
        small(),
        "fall",
        190,
      );
    },
    comeBack() {
      wire = undefined;
      aim = undefined;
      gone = undefined;
      measure();
      const p = perches[2] ?? perches[0];
      if (!p) return;
      Object.assign(b, { x: p.x, y: calm.matches ? p.y : -big * 2, vx: 0, vy: 0, size: 1 });
      home = p;
      show();
      wake();
    },
    grab(x: number, y: number) {
      if (gone) return;
      held = [{ x, y, t: performance.now() }];
      aim = undefined;
      home = undefined;
      wire = undefined;
      b.vx = 0;
      b.vy = 0;
      b.size = 1;
      wake();
    },
    drag(x: number, y: number) {
      if (!held) return;
      b.x = Math.max(big, Math.min(w - big, x));
      b.y = Math.min(h - big, y);
      held.push({ x, y, t: performance.now() });
      if (held.length > 5) held.shift();
      if (calm.matches) show();
    },
    release() {
      if (!held) return;
      const a = held[0];
      const z = held[held.length - 1];
      const t = Math.max(16, performance.now() - a.t) / 1000;
      held = undefined;
      const cap = (v: number) => Math.max(-2600, Math.min(2600, v));
      b.vx = cap((z.x - a.x) / t);
      b.vy = cap((z.y - a.y) / t);
      // Let go inside a letter, it would be stuck: lift it out first.
      for (let i = 0; i < 400 && touch(glyphs, b.x, b.y, big); i++) b.y -= 2;
      if (calm.matches) {
        const p = perches[0];
        if (p) Object.assign(b, { x: p.x, y: p.y, vx: 0, vy: 0 });
        show();
      } else wake();
    },
    sight(on: boolean) {
      seen = on;
      if (on) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    stop() {
      cancelAnimationFrame(frame);
    },
  };
}
