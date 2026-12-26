"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./recipe-scale.module.css";

export type Clock = { total: number; left: number; end: number | null };
export type Clocks = Record<number, Clock>;

/** One clock per step. They keep the right time in a hidden tab, because they count to a moment. */
export function useClocks() {
  const [clocks, setClocks] = useState<Clocks>({});
  const running = Object.values(clocks).some((c) => c.end);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const now = Date.now();
      setClocks((all) =>
        Object.fromEntries(
          Object.entries(all).map(([k, c]) => {
            if (!c.end) return [k, c];
            const left = Math.max(0, c.end - now);
            return [k, { ...c, left, end: left ? c.end : null }];
          }),
        ),
      );
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const press = (step: number, minutes: number) =>
    setClocks((all) => {
      const c = all[step];
      const total = minutes * 60000;
      if (!c) return { ...all, [step]: { total, left: total, end: Date.now() + total } };
      if (c.end) return { ...all, [step]: { ...c, end: null } };
      if (c.left) return { ...all, [step]: { ...c, end: Date.now() + c.left } };
      const { [step]: _, ...rest } = all;
      return rest;
    });
  return { clocks, press };
}

const face = (ms: number) => {
  const sec = Math.ceil(ms / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
};

export function Timer({
  label,
  minutes,
  clock,
  onPress,
}: {
  label: string;
  minutes: number;
  clock?: Clock;
  onPress: () => void;
}) {
  const part = clock ? clock.left / clock.total : 1;
  const done = clock?.left === 0;
  const state = done ? "done" : clock?.end ? "on" : clock ? "paused" : "idle";
  const says = { idle: "start", on: "pause", paused: "go on", done: "set back" }[state];
  return (
    <button
      type="button"
      className={s.timer}
      data-state={state}
      onClick={onPress}
      aria-label={`${label}, ${clock ? (done ? "ready" : `${face(clock.left)} left`) : `${minutes} minutes`}: ${says}`}
    >
      {!done && (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="13" className={s.track} />
          <circle
            cx="16"
            cy="16"
            r="13"
            pathLength="1"
            strokeDasharray={`${part} 1`}
            className={s.run}
          />
          {state === "idle" || state === "paused" ? (
            <path d="M13 10.8v10.4l8-5.2z" />
          ) : state === "on" ? (
            <path d="M12 11.5h2.8v9H12zm5.2 0H20v9h-2.8z" />
          ) : null}
        </svg>
      )}
      {done ? (
        <>
          {label} ready <RotateCcw className={s.back} aria-hidden="true" />
        </>
      ) : clock ? (
        face(clock.left)
      ) : (
        `${minutes} minutes`
      )}
    </button>
  );
}
