import { useEffect, useState } from "react";

/** Counts seconds down from the clock, so it is still right after the phone was locked. */
export function useLeft(first: number) {
  const [left, setLeft] = useState(first);
  const [running, setRunning] = useState(first > 0);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const tick = setInterval(() => {
      const gone = Math.floor((Date.now() - last) / 1000);
      if (gone < 1) return;
      last += gone * 1000;
      setLeft((now) => Math.max(0, now - gone));
    }, 250);
    return () => clearInterval(tick);
  }, [running]);

  /** More or less time, or a new one altogether. */
  const change = (to: (now: number) => number) => {
    setLeft((now) => Math.max(0, to(now)));
    setRunning(true);
  };
  return { left, change, stop: () => setRunning(false) };
}
