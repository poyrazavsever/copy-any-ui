/** Runs a car through a few steps. It always starts from where the car is, so it can be cut short. */

export type Pose = { x: number; h: number };
type Step = { key: keyof Pose; to: number; ms: number; ease: (t: number) => number; wait?: number };

/** Rolls on at speed and brakes to a stop. */
export const brake = (t: number) => 1 - (1 - t) ** 2.6;
/** Pulls away. */
export const pullOff = (t: number) => t ** 2.1;
/** A hydraulic ram: soft at both ends, steady in between. */
export const ram = (t: number) => {
  const a = 0.22;
  const v = 1 / (1 - a);
  if (t < a) return (v * t * t) / (2 * a);
  if (t > 1 - a) return 1 - (v * (1 - t) ** 2) / (2 * a);
  return v * (t - a / 2);
};

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function run(pose: Pose, steps: Step[], paint: () => void, done?: () => void) {
  let frame = 0;
  let index = 0;
  let begun = 0;
  let from = 0;
  if (still() || document.hidden) {
    for (const step of steps) pose[step.key] = step.to;
    paint();
    // Later, so that the caller has finished its own update first.
    frame = window.setTimeout(() => done?.(), 0);
    return () => window.clearTimeout(frame);
  }
  const tick = (now: number) => {
    const step = steps[index];
    if (!step) {
      done?.();
      return;
    }
    if (!begun) {
      begun = now + (step.wait ?? 0);
      from = pose[step.key];
    }
    const t = step.ms > 0 ? Math.min(1, Math.max(0, (now - begun) / step.ms)) : 1;
    pose[step.key] = from + (step.to - from) * step.ease(t);
    paint();
    if (t === 1) {
      index++;
      begun = 0;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

/** Turns the wheels by the way the car has gone. */
export function roll(car: SVGGElement, x: number) {
  for (const wheel of car.querySelectorAll<SVGGElement>("[data-wheel]"))
    wheel.setAttribute(
      "transform",
      `rotate(${((x / Number(wheel.dataset.wheel)) * 180) / Math.PI})`,
    );
}
