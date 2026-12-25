/** The journey of the letter: fold, flip, stamp, fly. Every step is a Web Animation that can be cut short. */

type Parts = {
  /** Moves over the page. */
  fly: HTMLElement;
  /** Turns in space. */
  packet: HTMLElement;
  top: HTMLElement;
  low: HTMLElement;
  flap: HTMLElement;
  mark: HTMLElement;
  shades: HTMLElement[];
  letters: HTMLElement[];
};

const FOLD = "cubic-bezier(0.55, 0.05, 0.25, 1)";
const SETTLE = "cubic-bezier(0.2, 0.9, 0.2, 1)";

export class Stopped extends Error {}

/** Collects the animations of one run, so that one call can end them all. */
export function journey() {
  const all = new Set<Animation>();
  let over = false;
  const go = (el: Element, frames: Keyframe[], how: KeyframeAnimationOptions) => {
    if (over) throw new Stopped();
    const a = el.animate(frames, { fill: "both", ...how });
    all.add(a);
    return a.finished.catch(() => {
      throw new Stopped();
    });
  };
  const stop = () => {
    over = true;
    for (const a of all) a.cancel();
    all.clear();
  };
  return { go, stop };
}
type Go = ReturnType<typeof journey>["go"];

/** From a flat sheet to a closed envelope, seen from the front. */
export async function fold(go: Go, p: Parts, drop: number) {
  const [first, second] = p.shades;
  go(p.packet, [{ transform: "none" }, { transform: "rotateX(14deg) scale(0.94)" }], {
    duration: 420,
    easing: SETTLE,
  });
  go(first, [{ opacity: 0 }, { opacity: 1 }], { duration: 560, delay: 120, easing: FOLD });
  await go(p.low, [{ transform: "rotateX(0deg)" }, { transform: "rotateX(179.8deg)" }], {
    duration: 620,
    delay: 80,
    easing: FOLD,
  });
  go(second, [{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: FOLD });
  // The upper third is cut to a flap while it stands on edge and nobody can see it.
  go(
    p.flap,
    [
      { clipPath: "polygon(0 0, 100% 0, 100% 100%, 100% 100%, 0 100%, 0 100%)" },
      { clipPath: "polygon(0 0, 100% 0, 100% 100%, 100% 100%, 0 100%, 0 100%)", offset: 0.42 },
      { clipPath: "polygon(0 0, 100% 0, 100% 4%, 54% 78%, 46% 78%, 0 4%)" },
    ],
    { duration: 640, easing: "linear" },
  );
  await go(
    p.top,
    [{ transform: "rotateX(0deg)" }, { transform: "translateZ(2.5px) rotateX(-179deg)" }],
    {
      duration: 640,
      easing: FOLD,
    },
  );
  await go(
    p.packet,
    [
      { transform: "rotateX(14deg) scale(0.94)" },
      { transform: `translateY(${-drop * 0.5}px) rotateX(-70deg) scale(0.9)`, offset: 0.45 },
      { transform: "rotateX(-180deg) scale(0.86)" },
    ],
    { duration: 720, delay: 60, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
  );
}

/** The date comes down hard; the envelope gives a little. */
export async function stamp(go: Go, p: Parts) {
  go(
    p.packet,
    [
      { transform: "rotateX(-180deg) scale(0.86)" },
      { transform: "rotateX(-180deg) rotateZ(1.6deg) scale(0.815)", offset: 0.25 },
      { transform: "rotateX(-180deg) rotateZ(0.4deg) scale(0.86)" },
    ],
    { duration: 480, delay: 190, easing: "ease-out" },
  );
  await go(
    p.mark,
    [
      { opacity: 0, transform: "rotate(-24deg) scale(2.3)" },
      { opacity: 1, transform: "rotate(-13deg) scale(0.94)", offset: 0.62, easing: "ease-out" },
      { opacity: 1, transform: "rotate(-13deg) scale(1)" },
    ],
    { duration: 330, easing: "cubic-bezier(0.7, 0, 0.9, 0.5)" },
  );
}

/** Out of the desk, through the word from right to left, and away. */
export async function fly(go: Go, p: Parts) {
  const from = p.fly.getBoundingClientRect();
  const boxes = p.letters.map((l) => l.getBoundingClientRect());
  const mid = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
  const rows = [...new Set(boxes.map((b) => Math.round(b.top)))].length;
  const top = Math.min(...boxes.map((b) => b.top));
  const tall = Math.max(...boxes.map((b) => b.bottom)) - top;
  const right = Math.max(...boxes.map((b) => b.right));
  const size = Math.min(0.82, Math.max(0.4, (tall / rows / (from.height / 3)) * 0.62));
  const away = -(from.width * size) / 2 - 80;
  const lane = top + tall * (rows > 1 ? 0.3 : 0.52);

  // A bezier up and round into the lane, then a long shallow wave.
  const turn = { x: Math.min(right - 40, mid.x - 60), y: lane };
  const path = (t: number) => {
    if (t < 0.36) {
      const u = t / 0.36;
      const v = 1 - u;
      const a = { x: mid.x + from.width * 0.42, y: mid.y + 40 };
      const b = { x: turn.x + from.width * 0.5, y: turn.y - tall * 0.12 };
      const mix = (k: "x" | "y") =>
        v ** 3 * mid[k] + 3 * v * v * u * a[k] + 3 * v * u * u * b[k] + u ** 3 * turn[k];
      return { x: mix("x"), y: mix("y") };
    }
    const u = (t - 0.36) / 0.64;
    return {
      x: turn.x + (away - turn.x) * (u * 0.72 + u * u * 0.28),
      y: turn.y + Math.sin(u * Math.PI * 2) * tall * 0.13 - u * u * tall * 0.3,
    };
  };
  const STEPS = 72;
  const ease = (t: number) => t ** 1.55 * (1 - t) + (1 - (1 - t) ** 1.15) * t;
  const spots = Array.from({ length: STEPS + 1 }, (_, i) => path(ease(i / STEPS)));
  const length = 2300;

  // Each letter leans away when the envelope brushes past.
  p.letters.forEach((letter, i) => {
    const b = boxes[i];
    const at = spots.findIndex(
      (q, k) =>
        k > STEPS * 0.25 && q.x < b.left + b.width / 2 && q.y > b.top - 40 && q.y < b.bottom + 40,
    );
    if (at < 0) return;
    go(
      letter,
      [
        { transform: "none" },
        { transform: "translate(-7px, 0) rotate(-3.2deg)", offset: 0.22, easing: "ease-in-out" },
        { transform: "translate(2px, 0) rotate(1.1deg)", offset: 0.58, easing: "ease-in-out" },
        { transform: "none" },
      ],
      { duration: 900, delay: (at / STEPS) * length - 90, easing: "ease-out", fill: "none" },
    ).catch(() => {});
  });

  go(
    p.packet,
    [
      { transform: "rotateX(-180deg) rotateZ(0.4deg) scale(0.86)" },
      { transform: "rotateX(-162deg) rotateY(24deg) rotateZ(10deg) scale(0.86)", offset: 0.24 },
      { transform: "rotateX(-196deg) rotateY(-26deg) rotateZ(-3deg) scale(0.86)", offset: 0.52 },
      { transform: "rotateX(-168deg) rotateY(-14deg) rotateZ(5deg) scale(0.86)", offset: 0.76 },
      { transform: "rotateX(-188deg) rotateY(-30deg) rotateZ(-4deg) scale(0.86)" },
    ],
    { duration: length, easing: "linear" },
  ).catch(() => {});
  await go(
    p.fly,
    spots.map((q, i) => {
      const t = i / STEPS;
      const near = Math.min(1, t / 0.45);
      const scale = 1 + (size - 1) * near * near * (3 - 2 * near);
      return {
        transform: `translate(${(q.x - mid.x).toFixed(1)}px, ${(q.y - mid.y).toFixed(1)}px) scale(${scale.toFixed(3)})`,
      };
    }),
    { duration: length, easing: "linear" },
  );
}

/** A clean sheet: the folds open one after the other. */
export async function unfold(go: Go, p: Parts) {
  go(
    p.fly,
    [
      { transform: "translateY(70px) scale(0.8)", opacity: 0 },
      { opacity: 1, offset: 0.4 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 620, easing: SETTLE },
  );
  go(p.packet, [{ transform: "rotateX(16deg)" }, { transform: "none" }], {
    duration: 1100,
    easing: SETTLE,
  });
  go(p.shades[1], [{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 240 });
  go(p.shades[0], [{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 480 });
  go(p.top, [{ transform: "translateZ(2.5px) rotateX(-179deg)" }, { transform: "rotateX(0deg)" }], {
    duration: 620,
    delay: 200,
    easing: "cubic-bezier(0.4, 0, 0.2, 1)",
  });
  await go(p.low, [{ transform: "rotateX(179.8deg)" }, { transform: "rotateX(0deg)" }], {
    duration: 680,
    delay: 440,
    easing: "cubic-bezier(0.4, 0, 0.2, 1.08)",
  });
}
