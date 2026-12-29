"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { BREADS, type Bread, type BreadId, DAYS, type Day, type DayId } from "./bread";

/** One single bread in the bag. The key keeps its place while others come and go. */
export type Piece = { key: number; id: BreadId };
export const MOST = 12;

type Order = {
  day: Day;
  setDay: (id: DayId) => void;
  /** What is in the bag and on the shelf that day. */
  pieces: Piece[];
  /** Chosen for another day, not baked on this one. */
  leftOut: Bread[];
  lines: { bread: Bread; count: number }[];
  count: number;
  total: number;
  /** When the last thing in the bag leaves the oven. */
  ready: number;
  of: (id: BreadId) => number;
  add: (id: BreadId) => void;
  remove: (id: BreadId) => void;
  clear: () => void;
};

const OrderContext = createContext<Order | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [dayId, setDay] = useState<DayId>("tue");
  const [all, setAll] = useState<Piece[]>([]);

  const order = useMemo<Order>(() => {
    const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];
    const pieces = all.filter((p) => day.shelf.includes(p.id));
    const of = (id: BreadId) => pieces.filter((p) => p.id === id).length;
    const lines = day.shelf
      .map((id) => ({ bread: BREADS[id], count: of(id) }))
      .filter((l) => l.count);
    return {
      day,
      setDay,
      pieces,
      lines,
      of,
      leftOut: [...new Set(all.filter((p) => !day.shelf.includes(p.id)).map((p) => p.id))].map(
        (id) => BREADS[id],
      ),
      count: pieces.length,
      total: lines.reduce((sum, l) => sum + l.count * l.bread.price, 0),
      ready: Math.max(0, ...lines.map((l) => l.bread.out)),
      add: (id) =>
        setAll((now) =>
          now.filter((p) => p.id === id).length >= MOST
            ? now
            : [...now, { key: Math.max(0, ...now.map((p) => p.key)) + 1, id }],
        ),
      remove: (id) =>
        setAll((now) => {
          const last = now.findLast((p) => p.id === id);
          return now.filter((p) => p !== last);
        }),
      clear: () => setAll([]),
    };
  }, [all, dayId]);

  return <OrderContext value={order}>{children}</OrderContext>;
}

export function useOrder() {
  const order = useContext(OrderContext);
  if (!order) throw new Error("useOrder needs an OrderProvider");
  return order;
}
