"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { ChairId, CutId } from "./menu";

export type Kid = { name: string; chair: ChairId; cut: CutId; first: boolean };

type Shop = {
  count: number;
  setCount: (count: number) => void;
  /** Always three places; only the first `count` are booked. The hero and the diploma use the first. */
  kids: Kid[];
  change: (index: number, part: Partial<Kid>) => void;
  day: string;
  setDay: (day: string) => void;
};

const Context = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(1);
  const [day, setDay] = useState("Saturday");
  const [kids, setKids] = useState<Kid[]>([
    { name: "", chair: "car", cut: "mop", first: false },
    { name: "", chair: "boat", cut: "bob", first: false },
    { name: "", chair: "rocket", cut: "crop", first: false },
  ]);

  const value = useMemo<Shop>(
    () => ({
      count,
      setCount,
      kids,
      day,
      setDay,
      change: (index, part) =>
        setKids((all) => {
          const before = all[index];
          return all.map((kid, i) => {
            if (i === index) return { ...kid, ...part };
            // There is one of each chair, so two children swap instead of sharing.
            if (part.chair && kid.chair === part.chair) return { ...kid, chair: before.chair };
            return kid;
          });
        }),
    }),
    [count, kids, day],
  );
  return <Context value={value}>{children}</Context>;
}

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
