import { useEffect, useRef } from "react";
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import type { Step } from "./plan";
import type { Running } from "./use-clock";

const REFILL = 260;

/** How full the screen is, 1 to 0. Runs on the UI thread and is set right at every start and stop. */
export function useDrain(step: Step, clock: Running) {
  const still = useReducedMotion();
  const level = useSharedValue(1 - (clock.at / 1000 - step.start) / step.length);
  const shown = useRef(step.start);
  const { running, read } = clock;
  const left = Math.ceil(step.start + step.length - clock.at / 1000);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `read` is new on every render and must not start this again
  useEffect(() => {
    if (still) return;
    const span = step.length * 1000;
    const rest = (step.start + step.length) * 1000 - read();
    const linear = { duration: Math.max(0, rest), easing: Easing.linear };
    const changed = shown.current !== step.start;
    shown.current = step.start;
    if (changed && rest > REFILL * 2) {
      // A new colour rises first, and lands where the clock will be by then.
      const fill = withTiming((running ? rest - REFILL : rest) / span, { duration: REFILL });
      level.set(
        running ? withSequence(fill, withTiming(0, { ...linear, duration: rest - REFILL })) : fill,
      );
      return;
    }
    level.set(rest / span);
    if (running) level.set(withTiming(0, linear));
  }, [running, step, still]);

  // Without motion the colour goes down one step a second.
  useEffect(() => {
    if (still) level.set(left / step.length);
  }, [still, left, step, level]);

  return level;
}
