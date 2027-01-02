import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ENDS, stepAt, TOTAL } from "./plan";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (done: () => void) => {
  const media = matchMedia(QUERY);
  media.addEventListener("change", done);
  return () => media.removeEventListener("change", done);
};

type Mode = "play" | "step" | "scrub";
/** How hard the week is pulled to its goal, and its top speed in weeks a second. */
const PULL: Record<Mode, number> = { play: 3.5, step: 3.5, scrub: 14 };

/**
 * Keeps the current week and moves it smoothly to a goal. Speed is carried over, so a new goal
 * half-way simply bends the movement. `onWeek` gets every frame, React only whole weeks.
 */
export function useBuild(first: number, onWeek: (week: number, mode: Mode) => void) {
  const still = useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => false,
  );
  const [step, setStep] = useState(stepAt(first));
  const [week, setWeek] = useState(first);
  const [playing, setPlaying] = useState(false);
  const run = useRef({
    week: first,
    speed: 0,
    top: 0,
    goals: [] as number[],
    mode: "play" as Mode,
  });
  const frame = useRef(0);
  const show = useRef(onWeek);
  useEffect(() => {
    show.current = onWeek;
  });

  const put = useCallback((now: number) => {
    const r = run.current;
    r.week = Math.min(TOTAL, Math.max(0, now));
    show.current(r.week, r.mode);
    setWeek(Math.round(r.week));
    if (r.mode !== "step") setStep(stepAt(r.week));
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    run.current.speed = 0;
    run.current.goals = [];
    setPlaying(false);
  }, []);

  const go = useCallback(
    (mode: Mode, ...goals: number[]) => {
      const r = run.current;
      r.mode = mode;
      r.goals = goals;
      const far = Math.abs(goals[0] - r.week);
      r.top = mode === "scrub" ? 80 : mode === "step" ? Math.max(4.5, far * 0.75) : 4.2;
      setPlaying(mode === "play" && !still);
      if (still) {
        put(goals[goals.length - 1]);
        stop();
        return;
      }
      if (frame.current) return;
      let before = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
        before = now;
        const goal = r.goals[0];
        const back = r.mode === "play" && goal < r.week ? 5 : 1;
        const top = r.top * back;
        const pull = PULL[r.mode];
        const want = Math.min(top, Math.max(-top, (goal - r.week) * pull));
        r.speed += (want - r.speed) * Math.min(1, dt * pull * 4);
        const next = r.week + r.speed * dt;
        if (Math.abs(goal - next) < 0.015 && Math.abs(r.speed) < 0.4) {
          put(goal);
          r.goals.shift();
          if (!r.goals.length) {
            stop();
            return;
          }
        } else put(next);
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [put, stop, still],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return {
    week,
    step,
    playing,
    still,
    pick(i: number) {
      setStep(i);
      go("step", ENDS[i]);
    },
    scrub: (to: number) => go("scrub", to),
    toggle() {
      if (playing) stop();
      else if (still) go("play", ENDS[(stepAt(run.current.week) + 1) % ENDS.length]);
      else if (run.current.week > TOTAL - 0.1) go("play", 0, TOTAL);
      else go("play", TOTAL);
    },
    finish: () => go("play", TOTAL),
  };
}
