"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { MENU } from "./data";

type Basket = {
  count: Record<string, number>;
  things: number;
  pence: number;
  change: (id: string, by: number) => void;
  empty: () => void;
};

const Context = createContext<Basket | null>(null);

export const MOST = 9;

export function BasketProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState<Record<string, number>>({});
  const value = useMemo<Basket>(
    () => ({
      count,
      things: MENU.reduce((n, m) => n + (count[m.id] ?? 0), 0),
      pence: MENU.reduce((n, m) => n + (count[m.id] ?? 0) * m.pence, 0),
      change: (id, by) =>
        setCount((c) => ({ ...c, [id]: Math.min(MOST, Math.max(0, (c[id] ?? 0) + by)) })),
      empty: () => setCount({}),
    }),
    [count],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useBasket() {
  const basket = useContext(Context);
  if (!basket) throw new Error("useBasket needs a BasketProvider around it");
  return basket;
}
