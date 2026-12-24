"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-training.module.css";

const REST = 90;

/** The glass button: a ninety second rest that can be paused. */
export function Rest() {
  const [left, setLeft] = useState(REST);
  const [on, setOn] = useState(false);
  const from = useRef(REST);

  useEffect(() => {
    if (!on) return;
    const start = performance.now();
    const base = from.current;
    const id = setInterval(() => {
      const v = Math.max(0, base - (performance.now() - start) / 1000);
      from.current = v || REST;
      setLeft(v || REST);
      if (!v) setOn(false);
    }, 100);
    return () => clearInterval(id);
  }, [on]);

  const secs = Math.ceil(left);
  const started = left < REST;
  return (
    <button
      type="button"
      className={s.rest}
      onClick={() => setOn(!on)}
      aria-label={on ? "Pause the rest" : started ? "Carry on resting" : "Rest for 90 seconds"}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="48" pathLength="1" strokeDashoffset={1 - left / REST} />
      </svg>
      {on ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" data-play />}
      <span role="timer">
        {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
      </span>
    </button>
  );
}
