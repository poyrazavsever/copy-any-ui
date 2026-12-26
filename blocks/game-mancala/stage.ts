import { type Hole, type Plan, stones, tall, wide } from "./layout-map";
import type { Move } from "./rules";

/*
 * The hand and the stones. A scooped stone hangs on the hand like on a short spring, falls with
 * gravity, knocks into the ones that lie there and slides down the bowl until it finds its place.
 */

type Way = "lying" | "held" | "falling" | "flying";
type Stone = {
  el: HTMLElement;
  glass: HTMLElement;
  shade: HTMLElement;
  cup: number;
  way: Way;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  offX: number;
  offY: number;
  order: number;
  /** Hopping for joy: in the air, but it still counts where it lay. */
  hop: boolean;
  flight?: { x: number; y: number; tx: number; ty: number; t: number; wait: number; long: number };
};

const SIZE = 37;
const GAP = 29;
const STEP = 1 / 120;
const FALL = 2500;
const HIGH = 74;

export type Stage = ReturnType<typeof makeStage>;

export function makeStage(
  root: HTMLElement,
  tell: { count: (cups: number[]) => void; click: (force: number, side: number) => void },
) {
  let plan: Plan = wide;
  let unit = 1;
  let frame = 0;
  let last = 0;
  let spare = 0;
  let quiet = 0;
  let rate = 1;
  let order = 48;
  let bump = 1;
  let placed = false;
  const hand = { x: 0, y: 0, z: 0, vx: 0, vy: 0 };
  /** Things that happen on the stage's own clock, so that they can be hurried or paused. */
  let script: { left: number; run: () => void }[] = [];
  let leg: { from: Hole; to: Hole; t: number; long: number } | null = null;

  const all: Stone[] = [...root.querySelectorAll<HTMLElement>("[data-stone]")].map((el, i) => ({
    el,
    glass: el.children[1] as HTMLElement,
    shade: el.children[0] as HTMLElement,
    cup: stones[i].cup,
    way: "lying",
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    offX: 0,
    offY: 0,
    order: i,
    hop: false,
  }));

  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lying = (cup: number) => all.filter((s) => s.cup === cup && s.way === "lying");
  const tally = () => {
    const cups = new Array(14).fill(0);
    for (const s of all) if (s.way === "lying" || s.hop) cups[s.cup]++;
    tell.count(cups);
  };
  /* A repeatable little unevenness; the game itself knows no chance. */
  const wobble = () => {
    bump = (bump * 16807) % 2147483647;
    return bump / 2147483647 - 0.5;
  };

  const draw = () => {
    for (const s of all) {
      const half = SIZE / 2;
      s.el.style.transform = `translate(${((s.x - half) * unit).toFixed(2)}px, ${((s.y - half) * unit).toFixed(2)}px)`;
      s.el.style.zIndex = String(s.way === "lying" ? s.order : 1000 + s.order);
      s.glass.style.transform = `translateY(${(-s.z * 0.55 * unit).toFixed(2)}px) scale(${(1 + s.z / 420).toFixed(3)})`;
      s.shade.style.transform = `translate(${(s.z * 0.3 * unit).toFixed(2)}px, ${(s.z * 0.34 * unit).toFixed(2)}px) scale(${(1 + s.z / 260).toFixed(3)})`;
      s.shade.style.opacity = (1 - Math.min(0.62, s.z / 150)).toFixed(2);
    }
  };

  /** Nearest point on the middle line of a hole: a point for a cup, a short line for a store. */
  const middle = (h: Hole, x: number, y: number) => ({
    x: Math.max(h.x - h.hx, Math.min(h.x + h.hx, x)),
    y: Math.max(h.y - h.hy, Math.min(h.y + h.hy, y)),
  });

  const land = (s: Stone, force: number) => {
    s.way = "lying";
    s.hop = false;
    s.z = 0;
    s.order = ++order;
    tell.click(force, (s.x / plan.w) * 2 - 1);
    tally();
  };

  const bowls = () => {
    let speed = 0;
    for (let c = 0; c < 14; c++) {
      const here = lying(c);
      if (!here.length) continue;
      const h = plan.holes[c];
      const room = h.r - 15;
      /* Many stones lie on top of one another, so they may come closer. */
      const gap = GAP * Math.min(1, Math.sqrt((h.hx + h.hy ? 19 : 7) / here.length));
      for (const s of here) {
        const m = middle(h, s.x, s.y);
        const dx = s.x - m.x;
        const dy = s.y - m.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const slope = 260 * (d / h.r) ** 1.5;
        s.vx -= (dx / d) * slope * STEP;
        s.vy -= (dy / d) * slope * STEP;
        const v = Math.hypot(s.vx, s.vy);
        const keep = Math.max(0, 1 - (95 * STEP) / Math.max(v, 0.001)) * Math.exp(-STEP * 3.2);
        s.vx *= keep;
        s.vy *= keep;
        s.x += s.vx * STEP;
        s.y += s.vy * STEP;
        const n = middle(h, s.x, s.y);
        const ex = s.x - n.x;
        const ey = s.y - n.y;
        const e = Math.hypot(ex, ey);
        if (e > room) {
          const out = (s.vx * ex + s.vy * ey) / e;
          s.x = n.x + (ex / e) * room;
          s.y = n.y + (ey / e) * room;
          if (out > 0) {
            s.vx -= (ex / e) * out * 1.4;
            s.vy -= (ey / e) * out * 1.4;
          }
        }
      }
      for (let i = 0; i < here.length; i++)
        for (let k = i + 1; k < here.length; k++) {
          const a = here[i];
          const b = here[k];
          const dx = b.x - a.x || 0.01;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d >= gap) continue;
          const nx = dx / d;
          const ny = dy / d;
          const push = (gap - d) * 0.09;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
          const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (closing < 0) {
            const j = closing * 0.68;
            a.vx += nx * j;
            a.vy += ny * j;
            b.vx -= nx * j;
            b.vy -= ny * j;
          }
        }
      for (const s of here) speed = Math.max(speed, Math.hypot(s.vx, s.vy));
    }
    return speed;
  };

  const step = () => {
    const t = STEP;
    for (const s of script) s.left -= t * rate;
    const due = script.filter((s) => s.left <= 0);
    if (due.length) {
      script = script.filter((s) => s.left > 0);
      for (const s of due) s.run();
    }

    if (leg) {
      leg.t = Math.min(1, leg.t + (t * rate) / leg.long);
      const e = leg.t * leg.t * (3 - 2 * leg.t);
      const x = leg.from.x + (leg.to.x - leg.from.x) * e;
      const y = leg.from.y + (leg.to.y - leg.from.y) * e;
      hand.vx = (x - hand.x) / t;
      hand.vy = (y - hand.y) / t;
      hand.x = x;
      hand.y = y;
      hand.z = HIGH + Math.sin(Math.PI * leg.t) * 26;
    }

    let busy = script.length > 0;
    for (const s of all) {
      if (s.way === "held") {
        busy = true;
        /* Each one a little later than the hand, the outer ones most. */
        const pull = (330 - Math.hypot(s.offX, s.offY) * 5) * rate * rate;
        const drag = 25 * rate;
        s.vx += ((hand.x + s.offX - s.x) * pull - s.vx * drag) * t;
        s.vy += ((hand.y + s.offY - s.y) * pull - s.vy * drag) * t;
        s.vz += ((hand.z - s.z) * pull * 0.8 - s.vz * drag) * t;
        s.x += s.vx * t;
        s.y += s.vy * t;
        s.z = Math.max(0, s.z + s.vz * t);
      } else if (s.way === "falling") {
        busy = true;
        const h = plan.holes[s.cup];
        const m = middle(h, s.x, s.y);
        s.vz -= FALL * rate * rate * t;
        s.x += s.vx * t + (m.x - s.x) * 5 * rate * t;
        s.y += s.vy * t + (m.y - s.y) * 5 * rate * t;
        s.z += s.vz * t;
        if (s.z <= 0) {
          s.vx = s.vx * 0.5 + wobble() * 70;
          s.vy = s.vy * 0.5 + wobble() * 70;
          land(s, Math.min(1, -s.vz / 620 / rate));
        }
      } else if (s.way === "flying" && s.flight) {
        busy = true;
        const f = s.flight;
        f.wait -= t * rate;
        if (f.wait > 0) continue;
        f.t = Math.min(1, f.t + (t * rate) / f.long);
        const e = f.t < 0.5 ? 2 * f.t * f.t : 1 - (-2 * f.t + 2) ** 2 / 2;
        s.x = f.x + (f.tx - f.x) * e;
        s.y = f.y + (f.ty - f.y) * e;
        s.z = Math.sin(Math.PI * f.t) * 105;
        if (f.t === 1) {
          s.vx = (f.tx - f.x) * 0.12 + wobble() * 60;
          s.vy = (f.ty - f.y) * 0.12 + wobble() * 60;
          land(s, 0.6);
        }
      }
    }
    const speed = bowls();
    quiet = busy || speed > 4 ? 0 : quiet + t;
  };

  const tick = (now: number) => {
    frame = 0;
    spare += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (spare >= STEP) {
      spare -= STEP;
      step();
    }
    draw();
    if (quiet < 0.35) wake();
  };
  const wake = () => {
    if (frame || document.hidden) return;
    last = performance.now() - 8;
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    quiet = 0;
    wake();
  };
  const later = (seconds: number, run: () => void) => {
    script.push({ left: seconds, run });
    start();
  };

  const flyTo = (s: Stone, cup: number, wait: number) => {
    const h = plan.holes[cup];
    s.way = "flying";
    s.cup = cup;
    const near = middle(h, s.x, s.y);
    const long = 0.42 + Math.hypot(h.x - s.x, h.y - s.y) / 2600;
    s.flight = {
      x: s.x,
      y: s.y,
      tx: near.x + wobble() * 34,
      ty: near.y + wobble() * 34,
      t: 0,
      wait,
      long,
    };
  };

  /** Without movement: everybody lies where they belong. */
  const settle = () => {
    script = [];
    leg = null;
    for (const s of all) {
      if (s.way !== "lying") {
        const h = plan.holes[s.cup];
        const m = middle(h, s.x, s.y);
        s.x = m.x + wobble() * 40;
        s.y = m.y + wobble() * 40;
      }
      s.way = "lying";
      s.z = 0;
      s.vx = 0;
      s.vy = 0;
    }
    for (let i = 0; i < 420; i++) bowls();
    draw();
    tally();
  };

  /** Moves as few stones as it takes to make the board look like `board`. */
  const arrange = (board: number[]) => {
    script = [];
    leg = null;
    rate = 1;
    for (const s of all)
      if (s.way !== "lying") {
        s.way = "lying";
        s.hop = false;
        s.z = 0;
      }
    const loose = board.flatMap((n, c) =>
      all
        .filter((s) => s.cup === c)
        .sort((a, b) => a.order - b.order)
        .slice(n),
    );
    let k = 0;
    board.forEach((n, c) => {
      for (let i = all.filter((s) => s.cup === c && !loose.includes(s)).length; i < n; i++) {
        const s = loose.pop();
        if (s) flyTo(s, c, k++ * 0.018);
      }
    });
    tally();
    if (still()) settle();
    start();
  };

  const play = (move: Move, done: () => void) => {
    rate = 1;
    const taken = [...move.captured, ...move.swept];
    /* What is left goes to its owner; a capture goes to whoever sowed. */
    const storeFor = (cup: number) =>
      move.captured.includes(cup) ? (move.from < 7 ? 6 : 13) : cup < 7 ? 6 : 13;
    const own = lying(move.from).sort((a, b) => b.order - a.order);

    if (still()) {
      own.forEach((s, i) => {
        s.way = "flying";
        s.cup = move.path[i];
        s.x = plan.holes[s.cup].x;
        s.y = plan.holes[s.cup].y;
      });
      for (const s of all)
        if (taken.includes(s.cup)) {
          s.way = "flying";
          s.cup = storeFor(s.cup);
        }
      settle();
      setTimeout(done, 350);
      return;
    }

    const from = plan.holes[move.from];
    Object.assign(hand, { x: from.x, y: from.y, z: HIGH, vx: 0, vy: 0 });
    own.forEach((s, i) => {
      const a = i * 2.4;
      const r = 8.5 * Math.sqrt(i);
      s.way = "held";
      s.vx = 0;
      s.vy = 0;
      s.vz = 0;
      s.offX = Math.cos(a) * r;
      s.offY = Math.sin(a) * r;
    });
    tally();

    const beat = Math.max(0.17, 0.29 - own.length * 0.008);
    const next = (i: number) => {
      const s = own[i];
      if (!s) return;
      leg = {
        from: plan.holes[i ? move.path[i - 1] : move.from],
        to: plan.holes[move.path[i]],
        t: 0,
        long: beat,
      };
      later(beat * 0.86, () => {
        s.way = "falling";
        s.cup = move.path[i];
        s.vx = hand.vx * 0.1;
        s.vy = hand.vy * 0.1;
        s.vz = 0;
      });
      later(beat, () => {
        if (i + 1 < own.length) next(i + 1);
        else {
          leg = null;
          later(0.42, finish);
        }
      });
    };
    const finish = () => {
      let k = 0;
      for (const cup of taken) for (const s of lying(cup)) flyTo(s, storeFor(cup), k++ * 0.045);
      if (k) tally();
      later(k ? 0.75 + k * 0.045 : 0.05, done);
    };
    later(0.3, () => next(0));
  };

  const fit = () => {
    const turned = matchMedia("(max-width: 760px)").matches;
    const before = plan;
    plan = turned ? tall : wide;
    unit = root.clientWidth / plan.w;
    if (before !== plan || !placed) {
      for (const s of all) {
        /* From one board to the other: a quarter turn round the middle of the same hole. */
        const a = before.holes[s.cup];
        const b = plan.holes[s.cup];
        const home = stones[all.indexOf(s)];
        if (!placed) {
          s.x = b.x + home.dx;
          s.y = b.y + home.dy;
        } else {
          const dx = s.x - a.x;
          const dy = s.y - a.y;
          s.x = b.x + (turned ? -dy : dy);
          s.y = b.y + (turned ? dx : -dx);
        }
      }
      placed = true;
      root.dataset.live = "true";
    }
    draw();
    start();
  };
  const size = new ResizeObserver(fit);
  size.observe(root);
  fit();
  document.addEventListener("visibilitychange", wake);

  return {
    play,
    arrange,
    /** The rest of this move three times as fast. */
    hurry: () => {
      rate = 3;
    },
    /** Stones in a store hop once, one after another. */
    cheer: (cup: number) => {
      if (still()) return;
      lying(cup).forEach((s, i) => {
        later(0.2 + i * 0.035, () => {
          if (s.way !== "lying") return;
          s.way = "falling";
          s.hop = true;
          s.vz = 520 + wobble() * 160;
        });
      });
    },
    stop: () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
