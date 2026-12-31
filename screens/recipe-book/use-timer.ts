import { useEffect, useState } from "react";

/** One kitchen timer. It belongs to a step and goes on while you look at the others. */
export type Timer = { step: number; total: number; left: number; running: boolean };

export function useTimer(first?: Timer) {
  const [timer, setTimer] = useState(first);
  const running = timer?.running ?? false;
  const step = timer?.step;

  useEffect(() => {
    if (!running || step === undefined) return;
    // Counted from the clock, so it is still right after the phone was locked.
    let end = 0;
    const tick = setInterval(() => {
      setTimer((now) => {
        if (!now?.running) return now;
        if (end === 0) end = Date.now() + (now.left - 1) * 1000;
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        return { ...now, left, running: left > 0 };
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [running, step]);

  /** Starts, pauses or goes on. A timer on another step is replaced. */
  const press = (at: number, minutes: number) => {
    const total = minutes * 60;
    if (timer?.step === at && timer.left > 0) setTimer({ ...timer, running: !timer.running });
    else setTimer({ step: at, total, left: total, running: true });
  };
  return { timer, press };
}
