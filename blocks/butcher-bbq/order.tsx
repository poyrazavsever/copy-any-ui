"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  EXTRA_IDS,
  EXTRAS,
  type ExtraId,
  type Guests,
  type Hunger,
  type Line,
  linesFor,
  pounds,
  type RowId,
} from "./food";

type Order = {
  guests: Guests;
  setGuest: (who: keyof Guests, n: number) => void;
  hunger: Hunger;
  setHunger: (h: Hunger) => void;
  lines: Line[];
  swap: (row: RowId) => void;
  extras: Partial<Record<ExtraId, number>>;
  setExtra: (id: ExtraId, n: number) => void;
  people: number;
  pieces: number;
  grams: number;
  total: number;
};

const Context = createContext<Order | null>(null);

export function useOrder() {
  const order = useContext(Context);
  if (!order) throw new Error("useOrder needs an OrderProvider around it");
  return order;
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [guests, setGuests] = useState<Guests>({ adults: 6, children: 2, noMeat: 1 });
  const [hunger, setHunger] = useState<Hunger>("normal");
  const [swapped, setSwapped] = useState<RowId[]>([]);
  const [extras, setExtras] = useState<Order["extras"]>({});

  const lines = useMemo(() => linesFor(guests, hunger, swapped), [guests, hunger, swapped]);
  const value = useMemo<Order>(() => {
    const sum = (key: "pieces" | "grams" | "pence") => lines.reduce((n, l) => n + l[key], 0);
    const more = EXTRA_IDS.reduce((n, id) => n + (extras[id] ?? 0) * EXTRAS[id].pence, 0);
    return {
      guests,
      setGuest: (who, n) => setGuests((g) => ({ ...g, [who]: n })),
      hunger,
      setHunger,
      lines,
      swap: (row) =>
        setSwapped((r) => (r.includes(row) ? r.filter((x) => x !== row) : [...r, row])),
      extras,
      setExtra: (id, n) => setExtras((e) => ({ ...e, [id]: n })),
      people: guests.adults + guests.children + guests.noMeat,
      pieces: sum("pieces"),
      grams: sum("grams"),
      total: sum("pence") + more,
    };
  }, [guests, hunger, lines, extras]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function Total() {
  return <>{pounds(useOrder().total)}</>;
}
