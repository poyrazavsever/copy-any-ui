import { type RefObject, useCallback, useEffect, useRef } from "react";
import { OPEN, poseAt } from "./pose";

export type Step = { to: number; speed: number; after?: () => void };

/** How much a sheet darkens when it stands at this angle to the viewer. */
const shade = (degrees: number) => (0.2 * Math.abs(Math.sin((degrees * Math.PI) / 180))).toFixed(4);

function paint(stage: HTMLElement, time: number) {
  const pose = poseAt(time);
  const set = (name: string, value: string) => stage.style.setProperty(name, value);
  set("--name", pose.name.toFixed(4));
  set("--flap", `${pose.flap.toFixed(2)}deg`);
  set("--lift", pose.lift.toFixed(4));
  set("--rise", pose.rise.toFixed(4));
  set("--middle", `${(-pose.middle).toFixed(2)}deg`);
  set("--top", `${pose.top.toFixed(2)}deg`);
  set("--dim-middle", shade(pose.middle));
  set("--dim-top", shade(pose.top - pose.middle));
  stage.dataset.flap = pose.flap > 90 ? "up" : "down";
  stage.dataset.letter = time >= OPEN ? "flat" : "moving";
}

/** One clock for the whole envelope. New steps replace the old ones from wherever it stands. */
export function useStory(stage: RefObject<HTMLElement | null>) {
  const time = useRef(OPEN);
  const steps = useRef<Step[]>([]);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return useCallback(
    (next: Step[]) => {
      steps.current = [...next];
      cancelAnimationFrame(frame.current);

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (const step of next) {
          time.current = step.to;
          step.after?.();
        }
        steps.current = [];
        if (stage.current) paint(stage.current, time.current);
        return;
      }

      let last = performance.now();
      const tick = (now: number) => {
        const step = steps.current[0];
        if (!step || !stage.current) return;
        const passed = Math.min(40, Math.max(0, now - last)) * step.speed;
        last = now;
        const left = step.to - time.current;
        if (Math.abs(left) <= passed) {
          time.current = step.to;
          steps.current.shift();
          step.after?.();
        } else {
          time.current += Math.sign(left) * passed;
        }
        paint(stage.current, time.current);
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [stage],
  );
}
