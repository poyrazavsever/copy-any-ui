import { PAGES, REST } from "./dive";

/*
 * One clock for the whole article. The thumb, the buttons and the strips under the figures all
 * push the same page number; everything that draws listens to it.
 */

export type Beat = {
  /** Where the thumb is, 0 to 47 with fractions. */
  at: number;
  /** The page on top. */
  page: number;
  /** Pages a second, smoothed the way an eye would. */
  speed: number;
  /** The pace of the button that is running, or 0. */
  pace: number;
  dt: number;
};

type Listener = (beat: Beat) => boolean | undefined;
type Way = "rest" | "hold" | "coast" | "run" | "back";

export type Flip = ReturnType<typeof makeFlip>;

export function makeFlip() {
  const ears = new Set<Listener>();
  const last = PAGES - 1;
  let at = REST;
  let goal = REST;
  let speed = 0;
  let push = 0;
  let way: Way = "rest";
  let pace = 0;
  let chosen = false;
  let home = REST;
  let after: (() => void) | null = null;
  let frame = 0;
  let then = 0;

  const page = () => Math.max(0, Math.min(last, Math.floor(at + 0.0001)));
  const running = () => (chosen && (way === "run" || way === "back") ? pace : 0);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000));
    then = now;
    const old = at;
    if (way === "hold") at += (goal - at) * (1 - Math.exp(-dt * 38));
    if (way === "coast") {
      at += push * dt;
      push *= Math.exp(-dt * 2.1);
      if (Math.abs(push) < 2.5) way = "rest";
    }
    if (way === "run") at += pace * dt;
    if (way === "back") at += Math.sign(home - at) * Math.min(Math.abs(home - at), 105 * dt);
    if (way === "back" && at === home) {
      way = "rest";
      const next = after;
      after = null;
      next?.();
    }
    if (at <= 0 || at >= last) {
      at = Math.max(0, Math.min(last, at));
      if ((way === "run" && at > 0) || way === "coast") {
        way = "rest";
        push = 0;
        const next = after;
        after = null;
        next?.();
      }
    }
    const real = Math.abs(at - old) / dt;
    speed +=
      ((way === "run" ? pace : real) - speed) * (1 - Math.exp(-dt * (way === "rest" ? 5 : 9)));
    if (speed < 0.35 && way !== "run") speed = 0;
    let busy = way !== "rest" || speed > 0;
    if (way === "hold" && Math.abs(goal - at) < 0.002 && speed === 0) busy = false;
    for (const ear of ears) if (ear({ at, page: page(), speed, pace: running(), dt })) busy = true;
    frame = busy ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || document.hidden) return;
    then = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const run = (rate: number, done?: () => void) => {
    chosen = !done;
    pace = rate;
    const go = () => {
      way = "run";
      after = done ?? null;
      wake();
    };
    if (at < last - 0.5) return go();
    home = 0;
    if (calm()) {
      at = 0;
      return go();
    }
    way = "back";
    after = go;
    wake();
  };

  return {
    listen(ear: Listener) {
      ears.add(ear);
      ear({ at, page: page(), speed, pace: running(), dt: 0 });
      return () => {
        ears.delete(ear);
      };
    },
    wake,
    run,
    where: () => at,
    /** Riffle quickly to a page. */
    rewind(to: number) {
      home = to;
      chosen = false;
      after = null;
      way = "back";
      wake();
    },
    hold() {
      way = "hold";
      goal = at;
      push = 0;
      after = null;
    },
    move(to: number) {
      goal = Math.max(0, Math.min(last, to));
      wake();
    },
    letGo(velocity: number) {
      push = calm() ? 0 : Math.max(-60, Math.min(60, velocity));
      way = Math.abs(push) > 4 ? "coast" : "rest";
      if (way === "rest") at = Math.max(0, Math.min(last, goal));
      wake();
    },
    step(by: number) {
      way = "rest";
      after = null;
      at = Math.max(0, Math.min(last, page() + by));
      speed = Math.max(speed, 2);
      wake();
    },
    go(to: number) {
      way = "rest";
      after = null;
      at = to;
      wake();
    },
    stop() {
      way = "rest";
      after = null;
      push = 0;
    },
    sleep() {
      cancelAnimationFrame(frame);
      frame = 0;
      way = "rest";
      after = null;
      speed = 0;
    },
  };
}
