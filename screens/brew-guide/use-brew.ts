import { useEffect, useRef, useState } from "react";
import { Easing, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

/** One clock twice: whole seconds for the words, and a smooth one for the picture. */
export function useBrew(from: number, over: number) {
  const still = useReducedMotion();
  const [second, setSecond] = useState(from);
  const [running, setRunning] = useState(false);
  const at = useSharedValue(from);
  const exact = useRef(from);

  useEffect(() => {
    if (!running) return;
    // Read from the phone's clock, so a slept timer never loses a second.
    const since = Date.now() - exact.current * 1000;
    if (!still)
      at.set(withTiming(over, { duration: (over - exact.current) * 1000, easing: Easing.linear }));
    const timer = setInterval(() => {
      exact.current = Math.min(over, (Date.now() - since) / 1000);
      setSecond(Math.floor(exact.current));
      if (still) at.set(exact.current);
      if (exact.current >= over) setRunning(false);
    }, 200);
    return () => {
      clearInterval(timer);
      exact.current = Math.min(over, (Date.now() - since) / 1000);
      at.set(exact.current);
    };
  }, [running, over, still, at]);

  /** Goes to a second of the brew and waits there. */
  const jump = (to: number) => {
    setRunning(false);
    setSecond(to);
    // After the running clock has put itself away.
    requestAnimationFrame(() => {
      exact.current = to;
      at.set(still ? to : withTiming(to, { duration: 320 }));
    });
  };
  return { at, second, running, run: () => setRunning(true), pause: () => setRunning(false), jump };
}
