"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { nightAt, type Status, statusAt } from "./duty";
import s from "./pharmacy-duty.module.css";

type Time = {
  day: number;
  min: number;
  status: Status;
  /** Follows the finger. */
  setMin: (min: number) => void;
  /** Lets the hours run to another moment. */
  runTo: (day: number, min: number) => void;
};

const TimeContext = createContext<Time | null>(null);

export function useTime() {
  const time = useContext(TimeContext);
  if (!time) throw new Error("useTime needs <TimeRoot>");
  return time;
}

/** The page root. It holds the chosen time and dims every colour below it.
 *  The page starts on a fixed Thursday afternoon so that server and browser agree. */
export function TimeRoot({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [day, setDay] = useState(3);
  const [min, setMinutes] = useState(980);
  const frame = useRef(0);
  const current = useRef(min);
  current.current = min;

  const setMin = useCallback((next: number) => {
    cancelAnimationFrame(frame.current);
    setMinutes(Math.min(1435, Math.max(0, Math.round(next / 5) * 5)));
  }, []);

  const runTo = useCallback((nextDay: number, to: number) => {
    cancelAnimationFrame(frame.current);
    setDay(nextDay);
    const from = current.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(to - from) < 10) {
      setMinutes(to);
      return;
    }
    const length = 700 + Math.abs(to - from) * 0.6;
    const start = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - start) / length));
      const eased = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
      setMinutes(Math.round(from + (to - from) * eased));
      if (x < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const value = useMemo(
    () => ({ day, min, status: statusAt(day, min), setMin, runTo }),
    [day, min, setMin, runTo],
  );
  const night = nightAt(min);

  return (
    <TimeContext.Provider value={value}>
      <div
        className={s.root}
        id="top"
        data-dark={night > 0.42 || undefined}
        style={{ ...theme, "--night": night.toFixed(3) } as CSSProperties}
      >
        {children}
      </div>
    </TimeContext.Provider>
  );
}
