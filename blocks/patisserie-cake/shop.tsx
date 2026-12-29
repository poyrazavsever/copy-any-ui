"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { addDays, addOpen, type Cake, isOpen, noticeFor } from "./cakes";

export const FIRST: Cake = {
  people: 48,
  filling: "raspberry",
  icing: "raspberry",
  edge: "shells",
  words: "Happy birthday Ada",
};

type Shop = {
  cake: Cake;
  change: (part: Partial<Cake>) => void;
  /** Index in PLACES. */
  place: number;
  setPlace: (place: number) => void;
  /** Unknown until the page runs in the browser. */
  today: Date | null;
  earliest: Date | null;
  day: Date | null;
  setDay: (day: Date) => void;
  ordering: boolean;
  setOrdering: (open: boolean) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}

function firstSaturday(from: Date) {
  let day = from;
  while (day.getDay() !== 6 || !isOpen(day)) day = addDays(day, 1);
  return day;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cake, setCake] = useState(FIRST);
  const [place, setPlace] = useState(0);
  const [today, setToday] = useState<Date | null>(null);
  const [wish, setDay] = useState<Date | null>(null);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => setToday(addDays(new Date(), 0)), []);

  const value = useMemo(() => {
    const earliest = today && addOpen(today, noticeFor(cake));
    const day = earliest && (wish && wish >= earliest ? wish : firstSaturday(earliest));
    return {
      cake,
      change: (part: Partial<Cake>) => setCake((old) => ({ ...old, ...part })),
      place,
      setPlace,
      today,
      earliest,
      day,
      setDay,
      ordering,
      setOrdering,
    };
  }, [cake, place, today, wish, ordering]);

  return <ShopContext value={value}>{children}</ShopContext>;
}
