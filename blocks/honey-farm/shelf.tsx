"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { HONEYS, type Honey, type Size } from "./data";

/** What the page remembers: the month on the slider and the jars in the box. */
type Shelf = {
  month: number;
  honey: Honey;
  setMonth: (i: number) => void;
  size: Size;
  setSize: (n: Size) => void;
  box: number[];
  add: (i: number) => void;
  drop: (at: number) => void;
};

const Context = createContext<Shelf | null>(null);

export function ShelfProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(1);
  const [size, setSize] = useState<Size>(3);
  const [box, setBox] = useState<number[]>([1, 2]);

  const value = useMemo<Shelf>(
    () => ({
      month,
      honey: HONEYS[month],
      setMonth,
      size,
      setSize: (n) => {
        setSize(n);
        setBox((b) => b.slice(0, n));
      },
      box,
      add: (i) => setBox((b) => (b.length < size ? [...b, i] : b)),
      drop: (at) => setBox((b) => b.filter((_, k) => k !== at)),
    }),
    [month, size, box],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useShelf() {
  const shelf = useContext(Context);
  if (!shelf) throw new Error("useShelf needs a ShelfProvider around it");
  return shelf;
}
