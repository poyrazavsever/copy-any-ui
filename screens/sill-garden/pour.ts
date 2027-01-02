import { useEffect, useState } from "react";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** From dry to wet through. */
const FULL = 1900;

/** The water in one pot. Start and stop as often as you like; `onFull` runs once it is wet through. */
export function usePour(rest: number, onFull: () => void) {
  const still = useReducedMotion();
  const level = useSharedValue(rest);
  const [pouring, setPouring] = useState(false);

  // Watered or undone somewhere else: the pot follows by itself.
  useEffect(() => {
    level.set(still ? rest : withTiming(rest, { duration: 900, easing: Easing.out(Easing.quad) }));
  }, [rest, still, level]);

  const full = () => {
    setPouring(false);
    onFull();
  };

  const start = () => {
    if (still) {
      level.set(1);
      full();
      return;
    }
    setPouring(true);
    level.set(
      withTiming(
        1,
        { duration: Math.max(1, (1 - level.get()) * FULL), easing: Easing.linear },
        (finished) => {
          if (finished) scheduleOnRN(full);
        },
      ),
    );
  };

  /** Lets go early: the pot stays as damp as it got. */
  const stop = () => {
    if (!pouring) return;
    cancelAnimation(level);
    setPouring(false);
  };

  return { level, pouring, start, stop };
}
