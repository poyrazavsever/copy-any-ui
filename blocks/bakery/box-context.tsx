"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

/** Cut out from Unsplash 1681218079567, 1681218424681, 1633785587635 and 1586444248902. */
export const pastries = [
  {
    id: "butter",
    name: "Croissant",
    price: 3.4,
    text: "Twenty-seven layers, dark crust, honeycomb inside.",
    w: 560,
    h: 351,
  },
  {
    id: "choc",
    name: "Pain au chocolat",
    price: 3.8,
    text: "Striped cocoa dough round two batons of 64% chocolate.",
    w: 560,
    h: 415,
  },
  {
    id: "knot",
    name: "Cinnamon knot",
    price: 3.6,
    text: "Brown butter, cinnamon and a crackle of pearl sugar.",
    w: 560,
    h: 512,
  },
  {
    id: "loaf",
    name: "Country loaf",
    price: 5.2,
    text: "Rye and wheat, floured and slashed. Keeps for four days.",
    w: 560,
    h: 424,
  },
];

export const FULL = 6;
export const pounds = (n: number) => `£${n.toFixed(2)}`;

type Item = { key: number; id: string };
type Box = {
  items: Item[];
  total: number;
  add: (id: string) => boolean;
  remove: (key: number) => void;
};

const BoxContext = createContext<Box | null>(null);

export function BoxProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const box = useMemo<Box>(
    () => ({
      items,
      total: items.reduce((sum, i) => sum + (pastries.find((p) => p.id === i.id)?.price ?? 0), 0),
      add(id) {
        if (items.length >= FULL) return false;
        setItems([...items, { key: (items.at(-1)?.key ?? 0) + 1, id }]);
        return true;
      },
      remove: (key) => setItems(items.filter((i) => i.key !== key)),
    }),
    [items],
  );
  return <BoxContext value={box}>{children}</BoxContext>;
}

export function useBox() {
  const box = useContext(BoxContext);
  if (!box) throw new Error("useBox needs a BoxProvider");
  return box;
}
