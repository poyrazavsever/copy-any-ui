import { points, STONES } from "./rules";

/*
 * Where things lie, and how stones get there. Lengths are in units: the board is 100 wide.
 * On wide screens the stones wait beside the board, on narrow ones above and below it.
 */
export type Spot = { x: number; y: number; k: number };
export type Place = { wide: Spot; tall: Spot };
export const WIDE = { w: 122, h: 100 };
export const TALL = { w: 100, h: 122 };
const REST = 0.8;

export const pointAt = (p: number): Place => {
  const x = 8 + points[p].col * 14;
  const y = 8 + points[p].row * 14;
  return { wide: { x: x + 11, y, k: 1 }, tall: { x, y: y + 11, k: 1 } };
};
/** A place in the row of one player: their stones in hand, later the ones they took. */
export const trayAt = (side: number, slot: number): Place => {
  const along = 8 + (slot * 84) / (STONES - 1);
  return {
    wide: { x: side ? WIDE.w - 5 : 5, y: along, k: REST },
    tall: { x: along, y: side ? 5 : TALL.h - 5, k: REST },
  };
};

export type Way = "carry" | "skim" | "still";
type Run = { from: Spot; to: Spot; way: Way; begin: number; time: number };
type Stone = {
  el: HTMLElement;
  body: HTMLElement;
  shade: HTMLElement;
  goal: Place;
  now: Spot;
  z: number;
  turn: number;
  lean: { x: number; y: number };
  run: Run | null;
  /** Moments at which it is lifted for a beat. */
  beat: number;
  /** When it last touched the board, for the small give of the landing. */
  down: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const BEAT = 640;
const GIVE = 260;

export type Stage = ReturnType<typeof makeStage>;

export function makeStage(area: HTMLElement) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 899px)");
  const stones = new Map<number, Stone>();
  const spotOf = (goal: Place) => (narrow.matches ? goal.tall : goal.wide);
  const unit = () => area.clientWidth / (narrow.matches ? TALL.w : WIDE.w);
  let frame = 0;
  let last = 0;
  let held: { id: number; x: number; y: number } | null = null;

  for (const el of area.querySelectorAll<HTMLElement>("[data-stone]")) {
    const [shade, body] = el.children as unknown as [HTMLElement, HTMLElement];
    const now = { x: 0, y: 0, k: 1 };
    stones.set(Number(el.dataset.stone), {
      el,
      body,
      shade,
      goal: { wide: now, tall: now },
      now,
      z: 0,
      turn: 0,
      lean: { x: 0, y: 0 },
      run: null,
      beat: 0,
      down: 0,
    });
  }

  const paint = (s: Stone, u: number, give: number) => {
    s.el.style.transform = `translate(${s.now.x * u}px, ${s.now.y * u}px) scale(${s.now.k})`;
    s.el.style.zIndex = s.z > 0.02 ? "3" : "";
    s.body.style.transform = `translateY(${-s.z * 2.6 * u}px) perspective(${60 * u}px) rotateX(${s.lean.y}deg) rotateY(${s.lean.x}deg) rotate(${s.turn}deg) scale(${1 + s.z * 0.13 - give})`;
    s.shade.style.transform = `translate(${s.z * 2.4 * u}px, ${s.z * 3 * u}px) scale(${1 + s.z * 0.16})`;
    s.shade.style.opacity = `${1 - s.z * 0.42}`;
  };
  const settle = (s: Stone) => {
    for (const el of [s.el, s.body, s.shade]) el.style.transform = "";
    s.el.style.zIndex = "";
    s.shade.style.opacity = "";
  };

  const step = (time: number) => {
    const dt = Math.min(40, Math.max(1, time - last)) / 1000;
    last = time;
    const u = unit();
    let busy = false;
    for (const [id, s] of stones) {
      const before = { x: s.now.x, y: s.now.y };
      let lift = 0;
      let active = false;
      if (held?.id === id) {
        const pull = 1 - Math.exp(-dt * 26);
        s.now = {
          x: mix(s.now.x, held.x, pull),
          y: mix(s.now.y, held.y, pull),
          k: mix(s.now.k, 1, pull),
        };
        s.z = mix(s.z, 1, 1 - Math.exp(-dt * 16));
        active = true;
      } else if (s.run) {
        const { from, to, way, begin, time: length } = s.run;
        const t = clamp((time - begin) / length);
        active = true;
        const e = way === "carry" ? inOut(t) : 1 - (1 - t) ** 2.6;
        s.now = { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), k: mix(from.k, to.k, e) };
        if (way === "carry") {
          lift = clamp(t / 0.28) * (1 - clamp((t - 0.78) / 0.22) ** 2.2);
          s.z = t < 0.28 ? Math.max(s.z, lift) : lift;
        } else {
          /* Like a flat stone over water: three hops, each lower than the last. */
          s.z = Math.abs(Math.sin(Math.PI * 3 * t ** 0.75)) * 0.62 * (1 - t) ** 1.1;
          s.turn = 360 * e;
        }
        if (t === 1) {
          s.run = null;
          s.turn = 0;
          s.z = 0;
          if (way === "carry") s.down = time;
        }
      } else if (s.beat && time >= s.beat) {
        const t = clamp((time - s.beat) / BEAT);
        active = true;
        s.z = Math.sin(Math.PI * t ** 0.7) * 0.62;
        if (t === 1) {
          s.beat = 0;
          s.z = 0;
          s.down = time;
        }
      }
      const soft = 1 - Math.exp(-dt * 14);
      const limit = (v: number) => Math.min(22, Math.max(-22, v));
      const wantX = active && !s.turn ? limit(((s.now.x - before.x) / dt) * 0.13) : 0;
      const wantY = active && !s.turn ? limit((-(s.now.y - before.y) / dt) * 0.13) : 0;
      s.lean = { x: mix(s.lean.x, wantX, soft), y: mix(s.lean.y, wantY, soft) };
      const since = time - s.down;
      const giving = s.down > 0 && since < GIVE;
      const give = giving
        ? 0.075 * Math.exp(-since / 70) * Math.cos((since / GIVE) * Math.PI * 3)
        : 0;
      if (s.down && !giving) s.down = 0;
      if (active || giving || Math.abs(s.lean.x) + Math.abs(s.lean.y) > 0.2) {
        busy = true;
        paint(s, u, give);
      } else if (s.beat) busy = true;
      else if (s.el.style.transform) {
        s.lean = { x: 0, y: 0 };
        s.now = spotOf(s.goal);
        settle(s);
      }
    }
    frame = busy ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  /* After a turn of the phone the stones lie where the styles put them. */
  const turned = () => {
    for (const s of stones.values()) {
      s.run = null;
      s.z = 0;
      s.now = spotOf(s.goal);
      settle(s);
    }
  };
  narrow.addEventListener("change", turned);

  return {
    /** New places for the stones. `wait` holds one back; `n` counts those that move. */
    sync(places: Place[], way: (id: number) => Way, wait: (id: number, n: number) => number) {
      const time = performance.now();
      let n = 0;
      places.forEach((goal, id) => {
        const s = stones.get(id);
        if (!s) return;
        const from = s.goal;
        s.goal = goal;
        const to = spotOf(goal);
        const same = from.wide.x === goal.wide.x && from.wide.y === goal.wide.y;
        const how = way(id);
        if (same && !s.run && held?.id !== id && !s.z) {
          s.now = to;
          return;
        }
        if (still.matches || how === "still") {
          s.run = null;
          s.now = to;
          s.z = 0;
          settle(s);
          return;
        }
        if (same && s.run) return;
        const far = Math.hypot(s.now.x - to.x, s.now.y - to.y);
        s.beat = 0;
        s.run = {
          from: s.now,
          to,
          way: how,
          begin: time + wait(id, n),
          time: how === "skim" ? 980 : Math.min(760, 300 + far * 6),
        };
        n++;
        /* It must not jump to its new place before its turn comes. */
        paint(s, unit(), 0);
      });
      wake();
    },
    /** Lifts these stones for a beat, one just after the other. */
    beat(ids: number[], wait: number, gap = 70) {
      if (still.matches) return;
      const time = performance.now();
      ids.forEach((id, i) => {
        const s = stones.get(id);
        if (s) s.beat = time + wait + i * gap;
      });
      wake();
    },
    hold(id: number, x: number, y: number) {
      const s = stones.get(id);
      if (s) s.run = null;
      held = { id, x, y };
      wake();
    },
    /** Lets go. Without a new place the stone is carried back to where it was. */
    release() {
      if (!held) return;
      const s = stones.get(held.id);
      held = null;
      if (!s) return;
      const to = spotOf(s.goal);
      const far = Math.hypot(s.now.x - to.x, s.now.y - to.y);
      if (still.matches) {
        s.now = to;
        s.z = 0;
        settle(s);
        return;
      }
      s.run = { from: s.now, to, way: "carry", begin: performance.now() - 80, time: 260 + far * 5 };
      wake();
    },
    /** A point of the screen in units of the stage. */
    unitsAt(clientX: number, clientY: number) {
      const box = area.getBoundingClientRect();
      const u = unit();
      return { x: (clientX - box.left) / u, y: (clientY - box.top) / u };
    },
    spotOf,
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      narrow.removeEventListener("change", turned);
      for (const s of stones.values()) settle(s);
    },
  };
}
