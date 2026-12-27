/*
 * The cone and its scoops as a chain of springs. The cone bends along its whole height, every scoop
 * sits on a joint of its own, falls until it touches the one below and gets squashed for a moment.
 * Lengths are in units of one scoop radius, which is 1em on the page; angles are in radians.
 */

export type Load = { id: string; pull: number };
type Scoop = Load & {
  /** Air between it and the one below, and how fast that closes. */
  gap: number;
  fall: number;
  squash: number;
  give: number;
  lean: number;
  swing: number;
};
type Lost = {
  id: string;
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  spin: number;
};

const CONE = 3;
const APART = 1.222;
export const SLICES = 22;
/** Height of the cone above and below the hole it stands in, as cut in the picture. */
const TOP = 2.8;
const LOW = -1.6;

const zero = { gap: 0, fall: 0, squash: 0, give: 0, swing: 0 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Where every joint comes to rest: more weight bends the cone, the heavier side wins. */
function rest(loads: Load[]) {
  const above = (from: number) => loads.slice(from).reduce((sum, l) => sum + l.pull, 0);
  const all = above(1);
  const side = all < 0 ? -1 : 1;
  return {
    bend: loads.length > 1 ? side * 0.024 * (loads.length - 1) + all * 0.045 : 0,
    leans: loads.map((_, i) => (i ? clamp(above(i) * 0.05, -0.09, 0.09) : 0)),
  };
}

type Place = { x: number; y: number; turn: number; sx: number; sy: number; shade: number };

/** Turns joints into places. Up is positive, the hole in the stand is the origin. */
function place(bend: number, scoops: Scoop[]) {
  const small = Math.abs(bend) < 1e-4;
  let x = small ? 0 : (CONE * (1 - Math.cos(bend))) / bend;
  let y = small ? CONE : (CONE * Math.sin(bend)) / bend;
  let turn = bend;
  return scoops.map((s, i): Place => {
    turn += s.lean;
    if (i) {
      const far = APART * (1 - (s.squash + scoops[i - 1].squash) * 0.42) + s.gap;
      x += Math.sin(turn) * far;
      y += Math.cos(turn) * far;
    }
    const next = scoops[i + 1];
    return {
      x: x + s.pull * 0.07 * Math.cos(turn),
      y: y - (i ? 0 : s.squash * 0.4),
      turn,
      sx: 1 + s.squash * 0.45,
      sy: 1 - s.squash,
      shade: next ? clamp(1 - next.gap / 1.1, 0, 1) : 0,
    };
  });
}

const n = (v: number) => Math.round(v * 1e4) / 1e4;
const put = (p: Place) =>
  `translate(${n(p.x)}em, ${n(-p.y)}em) rotate(${n(p.turn)}rad) scale(${n(p.sx)}, ${n(p.sy)})`;

/** One slice of the cone. Its angle grows with its height. */
function slice(i: number, bend: number) {
  const h = TOP - ((i + 0.5) / SLICES) * (TOP - LOW);
  const u = Math.max(0, h) / CONE;
  const a = bend * u;
  const small = Math.abs(a) < 1e-4;
  const x = small || h <= 0 ? 0 : (h * (1 - Math.cos(a))) / a;
  const y = small || h <= 0 ? h : (h * Math.sin(a)) / a;
  return `translate(${n(x)}em, ${n(-y)}em) rotate(${n(a)}rad)`;
}

const settled = (loads: Load[]) => {
  const { bend, leans } = rest(loads);
  return { bend, scoops: loads.map((l, i): Scoop => ({ ...l, ...zero, lean: leans[i] })) };
};

/** The finished picture for the first paint, before any script runs. */
export function still(loads: Load[]) {
  const { bend, scoops } = settled(loads);
  const places = place(bend, scoops);
  return {
    slices: Array.from({ length: SLICES }, (_, i) => slice(i, bend)),
    scoops: new Map(
      places.map((p, i) => [scoops[i].id, { transform: put(p), shade: p.shade, z: i }]),
    ),
  };
}

export type Tower = ReturnType<typeof makeTower>;
const STEP = 1 / 240;

export function makeTower(box: HTMLElement, first: Load[]) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const slices = [...box.querySelectorAll<HTMLElement>("[data-slice]")];
  const parts = new Map(
    [...box.querySelectorAll<HTMLElement>("[data-scoop]")].map((el) => [
      el.dataset.scoop ?? "",
      el,
    ]),
  );
  let { bend, scoops } = settled(first);
  let bow = 0;
  let goal = rest(first);
  let lost: Lost[] = [];
  let frame = 0;
  let last = 0;
  let over = 0;

  const paint = () => {
    slices.forEach((el, i) => {
      el.style.transform = slice(i, bend);
    });
    const places = place(bend, scoops);
    const seen = new Set<string>();
    scoops.forEach((s, i) => {
      const el = parts.get(s.id);
      if (!el) return;
      seen.add(s.id);
      el.style.transform = put(places[i]);
      el.style.zIndex = `${i + 1}`;
      el.style.visibility = "";
      const shade = el.querySelector<HTMLElement>("[data-shade]");
      if (shade) shade.style.opacity = `${n(places[i].shade)}`;
    });
    for (const l of lost) {
      const el = parts.get(l.id);
      if (!el || seen.has(l.id)) continue;
      seen.add(l.id);
      el.style.transform = `translate(${n(l.x)}em, ${n(-l.y)}em) rotate(${n(l.turn)}rad)`;
      el.style.zIndex = "20";
      el.style.visibility = "";
      const shade = el.querySelector<HTMLElement>("[data-shade]");
      if (shade) shade.style.opacity = "0";
    }
    for (const [id, el] of parts) if (!seen.has(id)) el.style.visibility = "hidden";
  };

  const step = (h: number) => {
    const count = scoops.length;
    /* The higher the tower, the slower it swings. */
    const slow = 8.2 / Math.sqrt(1 + 0.22 * count);
    let push = -slow * slow * (bend - goal.bend) - 2 * 0.12 * slow * bow;
    bow += push * h;
    bend = clamp(bend + bow * h, -0.42, 0.42);
    scoops.forEach((s, i) => {
      if (i) {
        const w = 12.5 / Math.sqrt(1 + 0.16 * (count - i));
        const a = -w * w * (s.lean - goal.leans[i]) - 2 * 0.15 * w * s.swing - push * 0.32;
        s.swing += a * h;
        s.lean = clamp(s.lean + s.swing * h, -0.3, 0.3);
        push = push * 0.6 + a * 0.4;
      }
      if (s.gap > 0) {
        s.fall += 30 * h;
        s.gap -= s.fall * h;
        if (s.gap <= 0) {
          s.gap = 0;
          const hit = Math.min(s.fall, 14);
          s.fall = 0;
          /* The blow runs down through the tower and bends the cone. */
          for (let k = i; k >= 0; k--) scoops[k].give += hit * 0.3 * 0.55 ** (i - k);
          s.swing += s.pull * hit * 0.035;
          bow += (s.pull || 0.2) * hit * 0.022;
        }
      }
      const e = -420 * s.squash - 13 * s.give;
      s.give += e * h;
      s.squash = clamp(s.squash + s.give * h, -0.14, 0.24);
    });
    for (const l of lost) {
      l.vy -= 34 * h;
      l.x += l.vx * h;
      l.y += l.vy * h;
      l.turn += l.spin * h;
    }
  };

  const tick = (time: number) => {
    frame = 0;
    over += Math.min(0.05, (time - last) / 1000);
    last = time;
    while (over >= STEP) {
      step(STEP);
      over -= STEP;
    }
    lost = lost.filter((l) => l.y > -8);
    const quiet =
      !lost.length &&
      Math.abs(bow) + Math.abs(bend - goal.bend) < 4e-4 &&
      scoops.every(
        (s, i) =>
          !s.gap &&
          Math.abs(s.swing) + Math.abs(s.lean - goal.leans[i]) < 8e-4 &&
          Math.abs(s.give) + Math.abs(s.squash) < 2e-3,
      );
    if (quiet) {
      bend = goal.bend;
      bow = 0;
      scoops.forEach((s, i) => {
        Object.assign(s, zero, { lean: goal.leans[i] });
      });
    }
    paint();
    if (!quiet) frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const seen = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", seen);

  return {
    /** New contents, from the bottom up. What stays keeps its motion. */
    stack(loads: Load[]) {
      goal = rest(loads);
      if (calm.matches) {
        ({ bend, scoops } = settled(loads));
        lost = [];
        paint();
        return;
      }
      const places = place(bend, scoops);
      const old = new Map(scoops.map((s, i) => [s.id, i]));
      const stays = new Set(loads.map((l) => l.id));
      let hole = 0;
      scoops.forEach((s, i) => {
        if (stays.has(s.id)) {
          s.gap += hole;
          hole = 0;
          return;
        }
        hole += APART + s.gap;
        const p = places[i];
        const way = s.pull < 0 ? -1 : 1;
        lost = lost.filter((l) => l.id !== s.id);
        lost.push({
          id: s.id,
          x: p.x,
          y: p.y,
          turn: p.turn,
          vx: way * (5 + (i % 3)),
          vy: 5.5,
          spin: way * 3.4,
        });
        bow -= way * 0.12;
      });
      let fresh = 0;
      scoops = loads.map((l) => {
        const i = old.get(l.id);
        if (i !== undefined) return scoops[i];
        lost = lost.filter((gone) => gone.id !== l.id);
        fresh++;
        return { ...l, ...zero, gap: fresh === 1 ? 5 : 2.2, fall: 2, lean: 0 };
      });
      wake();
    },
    /** A small push, so that one can see that it is not glued. */
    nudge(force: number) {
      if (calm.matches) return;
      bow += force;
      wake();
    },
    end() {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", seen);
    },
  };
}
