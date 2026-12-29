"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { ShoeId } from "./shoes";
import { type Size, sizeFor } from "./sizes";

export type Held = { key: string; id: ShoeId; colour: number; size: number; price: number };

type Shop = {
  /** Length of the foot, in millimetres. */
  mm: number;
  setMm: (mm: number) => void;
  size: Size;
  /** Size the shelf is filtered by; null shows every size. */
  only: number | null;
  setOnly: (eu: number | null) => void;
  held: Held[];
  toggle: (pair: Held) => void;
};

const Context = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [mm, setMm] = useState(152);
  const [only, setOnly] = useState<number | null>(null);
  const [held, setHeld] = useState<Held[]>([]);
  const value = useMemo<Shop>(
    () => ({
      mm,
      setMm,
      size: sizeFor(mm),
      only,
      setOnly,
      held,
      toggle: (pair) =>
        setHeld((now) =>
          now.some((x) => x.key === pair.key)
            ? now.filter((x) => x.key !== pair.key)
            : [...now, pair],
        ),
    }),
    [mm, only, held],
  );
  return <Context value={value}>{children}</Context>;
}

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
