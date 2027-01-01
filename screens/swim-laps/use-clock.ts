import { useEffect, useRef } from "react";

/** Counts whole seconds while it runs, and goes on from the same second after a pause. */
export function useClock(seconds: number, running: boolean, onSeconds: (seconds: number) => void) {
  const clockAt = useRef(seconds);

  useEffect(() => {
    if (!running) return;
    // Read from the phone's clock, so a slept timer never loses a second.
    const since = Date.now() - clockAt.current * 1000;
    const timer = setInterval(() => {
      const now = Math.floor((Date.now() - since) / 1000);
      if (now === clockAt.current) return;
      clockAt.current = now;
      onSeconds(now);
    }, 200);
    return () => clearInterval(timer);
  }, [running, onSeconds]);
}
