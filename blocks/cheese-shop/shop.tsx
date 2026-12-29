"use client";

import { createContext, type ReactNode, useContext, useMemo, useRef, useState } from "react";
import { addUp, type Piece } from "./cheeses";

type Shop = {
  /** The wheel under the knife. */
  wheel: string;
  setWheel: (id: string) => void;
  /** What lies on the visitor's board. */
  pieces: Piece[];
  add: (cheese: string, grams: number) => string;
  remove: (key: string) => void;
  replace: (pieces: Piece[]) => void;
  sum: { grams: number; pence: number };
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ShopProvider({ children }: { children: ReactNode }) {
  const [wheel, setWheel] = useState("saffron-ditch");
  const [pieces, setPieces] = useState<Piece[]>([
    { key: "first", cheese: "long-alder", grams: 260 },
    { key: "second", cheese: "nightjar", grams: 210 },
  ]);
  const count = useRef(0);
  const shop = useMemo<Shop>(
    () => ({
      wheel,
      setWheel,
      pieces,
      add: (cheese, grams) => {
        count.current += 1;
        const key = `cut-${count.current}`;
        setPieces((all) => [...all, { key, cheese, grams }]);
        return key;
      },
      remove: (key) => setPieces((all) => all.filter((p) => p.key !== key)),
      replace: (next) => {
        count.current += 1;
        setPieces(next.map((p) => ({ ...p, key: `${p.key}-${count.current}` })));
      },
      sum: addUp(pieces),
    }),
    [wheel, pieces],
  );
  return <Context.Provider value={shop}>{children}</Context.Provider>;
}
