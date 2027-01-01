import { useEffect, useState } from "react";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Counts whole seconds for the number, and runs the bar smoothly beside it until `stopped`. */
export function useClock(seconds: number, stopped: boolean) {
  const still = useReducedMotion();
  const [left, setLeft] = useState(seconds);
  const bar = useSharedValue(1);
  const running = !stopped && left > 0;

  useEffect(() => {
    if (!running) {
      cancelAnimation(bar);
      return;
    }
    const timer = setInterval(() => setLeft((now) => now - 1), 1000);
    return () => clearInterval(timer);
  }, [running, bar]);

  useEffect(() => {
    if (!running) return;
    // One second at a time, so the bar never drifts from the number.
    const goal = still ? left / seconds : (left - 1) / seconds;
    bar.set(still ? goal : withTiming(goal, { duration: 1000, easing: Easing.linear }));
  }, [left, running, still, seconds, bar]);

  return { left, bar };
}
