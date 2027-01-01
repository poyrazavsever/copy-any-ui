import { useEffect, useRef, useState } from "react";
import { Easing, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

/** Seconds for the words, and a smooth 0 to 1 for the colour. Over time it just stays dark. */
export function useSteep(from: number, long: number) {
  const still = useReducedMotion();
  const [second, setSecond] = useState(from);
  const [running, setRunning] = useState(from > 0);
  const drawn = useSharedValue(from / long);
  const gone = useRef(from);

  useEffect(() => {
    if (!running) return;
    // Read from the phone's clock, so a slept timer never loses a second.
    const since = Date.now() - gone.current * 1000;
    if (!still)
      drawn.set(
        withTiming(1, {
          duration: Math.max(0, long - gone.current) * 1000,
          easing: Easing.linear,
        }),
      );
    const timer = setInterval(() => {
      gone.current = (Date.now() - since) / 1000;
      setSecond(Math.floor(gone.current));
      if (still) drawn.set(Math.min(1, gone.current / long));
    }, 200);
    return () => clearInterval(timer);
  }, [running, long, still, drawn]);

  return { second, running, drawn, run: () => setRunning(true) };
}
