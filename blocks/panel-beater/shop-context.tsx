"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Damage, type Mark, PANELS, START } from "./prices";

type Shop = {
  marks: Mark[];
  active: string | null;
  /** The visitor has pressed "Pull it smooth". */
  repaired: boolean;
  tap: (id: string) => void;
  setDamage: (damage: Damage) => void;
  remove: (id: string) => void;
  setRepaired: (repaired: boolean) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [marks, setMarks] = useState<Mark[]>(START);
  const [active, setActive] = useState<string | null>(START[0].id);
  const [repaired, setRepaired] = useState(false);

  const shop = useMemo<Shop>(
    () => ({
      marks,
      active,
      repaired,
      setRepaired,
      tap(id) {
        setRepaired(false);
        setActive(id);
        if (marks.some((mark) => mark.id === id)) return;
        const wanted = marks.find((mark) => mark.id === active)?.damage ?? "dent";
        const damage = PANELS[id].jobs[wanted] ? wanted : "crack";
        setMarks([...marks, { id, damage }]);
      },
      setDamage(damage) {
        setRepaired(false);
        setMarks(marks.map((mark) => (mark.id === active ? { ...mark, damage } : mark)));
      },
      remove(id) {
        const rest = marks.filter((mark) => mark.id !== id);
        setMarks(rest);
        if (id === active) setActive(rest.at(-1)?.id ?? null);
      },
    }),
    [marks, active, repaired],
  );

  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}
