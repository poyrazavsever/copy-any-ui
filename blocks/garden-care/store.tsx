"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  type Chore,
  costOf,
  type Garden,
  type Month,
  PARTS,
  type Part,
  SEPTEMBER,
  START,
  yearOf,
} from "./garden";

type Store = {
  garden: Garden;
  change: (part: Part, by: 1 | -1) => void;
  yours: Chore[];
  swap: (chore: Chore) => void;
  month: number;
  /** Goes up with every pick, so the same month can be played again. */
  visit: number;
  pick: (month: number) => void;
  extras: string[];
  toggle: (id: string) => void;
  year: Month[];
  cost: ReturnType<typeof costOf>;
};

const Context = createContext<Store | null>(null);

const flip = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

export function GardenProvider({ children }: { children: ReactNode }) {
  const [garden, setGarden] = useState(START);
  const [yours, setYours] = useState<Chore[]>(["leaves"]);
  const [extras, setExtras] = useState<string[]>([]);
  const [shown, setShown] = useState({ month: SEPTEMBER, visit: 0 });

  const store = useMemo<Store>(() => {
    const year = yearOf(garden, yours);
    return {
      garden,
      yours,
      extras,
      ...shown,
      year,
      cost: costOf(year),
      change: (part, by) =>
        setGarden((now) => {
          const rule = PARTS.find((p) => p.id === part);
          if (!rule) return now;
          const next = Math.min(rule.max, Math.max(0, now[part] + by * rule.step));
          return { ...now, [part]: next };
        }),
      swap: (chore) => setYours((now) => flip(now, chore)),
      toggle: (id) => setExtras((now) => flip(now, id)),
      pick: (month) => setShown((now) => ({ month, visit: now.visit + 1 })),
    };
  }, [garden, yours, extras, shown]);

  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useGarden() {
  const store = useContext(Context);
  if (!store) throw new Error("useGarden needs a GardenProvider");
  return store;
}
