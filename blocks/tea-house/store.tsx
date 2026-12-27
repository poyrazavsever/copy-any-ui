"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import type { Line, Size } from "./shop";
import { minutesFor, type Tea, teaById } from "./teas";

/** The cup that is really steeping. `since` is a moment on the clock of the computer. */
type Timer = { phase: "set" | "run" | "pause"; since: number; kept: number };

type House = {
  tea: Tea;
  water: number;
  body: number;
  /** Seconds this cup needs. */
  need: number;
  pick: (id: string) => void;
  setWater: (water: number) => void;
  setBody: (body: number) => void;
  timer: Timer;
  start: () => void;
  pause: () => void;
  reset: () => void;
  lines: Line[];
  put: (tea: string, size: Size, by: number) => void;
  empty: () => void;
};

const HouseContext = createContext<House | null>(null);
const idle: Timer = { phase: "set", since: 0, kept: 0 };

export function HouseProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState("assam");
  const [water, setWater] = useState(95);
  const [body, setBody] = useState(1);
  const [timer, setTimer] = useState(idle);
  const [lines, setLines] = useState<Line[]>([]);

  const house = useMemo<House>(() => {
    const tea = teaById(id);
    return {
      tea,
      water,
      body,
      need: Math.round((minutesFor(tea, water, body) * 60) / 5) * 5,
      pick: (next) => {
        setId(next);
        setWater(teaById(next).water);
        setTimer(idle);
      },
      setWater,
      setBody,
      timer,
      start: () => setTimer((t) => ({ ...t, phase: "run", since: Date.now() })),
      pause: () =>
        setTimer((t) => ({
          phase: "pause",
          since: 0,
          kept: t.kept + (Date.now() - t.since) / 1000,
        })),
      reset: () => setTimer(idle),
      lines,
      put: (name, size, by) =>
        setLines((all) => {
          const same = (l: Line) => l.tea === name && l.size === size;
          if (!all.some(same)) return by > 0 ? [...all, { tea: name, size, count: by }] : all;
          return all
            .map((l) => (same(l) ? { ...l, count: Math.min(12, l.count + by) } : l))
            .filter((l) => l.count > 0);
        }),
      empty: () => setLines([]),
    };
  }, [id, water, body, timer, lines]);

  return <HouseContext value={house}>{children}</HouseContext>;
}

export function useHouse() {
  const house = useContext(HouseContext);
  if (!house) throw new Error("useHouse needs a HouseProvider");
  return house;
}

/** Seconds the leaves have been in the real cup. */
export function useElapsed() {
  const { timer } = useHouse();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (timer.phase !== "run") return;
    const look = () => setNow(Date.now());
    look();
    const beat = setInterval(look, 250);
    return () => clearInterval(beat);
  }, [timer.phase]);
  if (timer.phase !== "run") return timer.kept;
  return timer.kept + Math.max(0, now - timer.since) / 1000;
}
