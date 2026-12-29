"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type ExtraId, type Layout, SATURDAYS, type Saturday } from "./seating";

type Wedding = {
  guests: number;
  setGuests: (n: number) => void;
  layout: Layout;
  setLayout: (l: Layout) => void;
  extras: ExtraId[];
  toggle: (id: ExtraId) => void;
  date: Saturday;
  setDate: (d: Saturday) => void;
};

export const FIRST = { guests: 120, layout: "long" as Layout };
const FIRST_DATE = SATURDAYS.find((d) => d.id === "6-12") ?? SATURDAYS[0];

const Context = createContext<Wedding | null>(null);

/** The one wedding this page is about: plan, bill, calendar and timetable all share it. */
export function WeddingProvider({ children }: { children: ReactNode }) {
  const [guests, setGuests] = useState(FIRST.guests);
  const [layout, setLayout] = useState<Layout>(FIRST.layout);
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [date, setDate] = useState(FIRST_DATE);
  const value = useMemo(
    () => ({
      guests,
      setGuests,
      layout,
      setLayout,
      extras,
      toggle: (id: ExtraId) =>
        setExtras((old) => (old.includes(id) ? old.filter((e) => e !== id) : [...old, id])),
      date,
      setDate,
    }),
    [guests, layout, extras, date],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useWedding() {
  const value = useContext(Context);
  if (!value) throw new Error("useWedding needs a WeddingProvider");
  return value;
}
