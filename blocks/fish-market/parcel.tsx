"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import s from "./fish-market.module.css";
import { byId, cost, type FishId, pounds } from "./shop";

export type Line = { id: FishId; cut: number; people: number };

type Parcel = {
  /** What lies on the paper right now. */
  now: Line;
  setNow: (change: Partial<Line>) => void;
  lines: Line[];
  add: (line: Line) => void;
  remove: (line: Line) => void;
  total: number;
};

const Context = createContext<Parcel | null>(null);

export const MAX_PEOPLE = 12;
export const lineCost = (l: Line) => cost(byId(l.id), l.people);

export function useParcel() {
  const value = useContext(Context);
  if (!value) throw new Error("useParcel needs a ParcelProvider around it");
  return value;
}

export function ParcelProvider({ children }: { children: ReactNode }) {
  const [now, set] = useState<Line>({ id: "mackerel", cut: 1, people: 2 });
  const [lines, setLines] = useState<Line[]>([]);

  const value = useMemo<Parcel>(() => {
    const same = (a: Line, b: Line) => a.id === b.id && a.cut === b.cut;
    return {
      now,
      setNow: (change) => set((old) => ({ ...old, ...change })),
      lines,
      add: (line) =>
        setLines((old) =>
          old.some((l) => same(l, line))
            ? old.map((l) =>
                same(l, line) ? { ...l, people: Math.min(MAX_PEOPLE, l.people + line.people) } : l,
              )
            : [...old, line],
        ),
      remove: (line) => setLines((old) => old.filter((l) => !same(l, line))),
      total: lines.reduce((sum, l) => sum + lineCost(l), 0),
    };
  }, [now, lines]);

  return <Context value={value}>{children}</Context>;
}

export function ParcelLink() {
  const { lines, total } = useParcel();
  return (
    <a className={s.parcelLink} href="#parcel">
      Your parcel <b>{lines.length ? pounds(total) : "empty"}</b>
    </a>
  );
}
