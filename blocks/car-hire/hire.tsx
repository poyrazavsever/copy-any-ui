"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  addDays,
  type Car,
  cars,
  daysBetween,
  type Extras,
  type PlaceId,
  type Row,
  receipt,
} from "./fleet";

export const FIRST = "2027-01-02";
export const LAST = "2027-12-30";
export const LONGEST = 28;

type Hire = {
  car: Car;
  setCar: (id: Car["id"]) => void;
  from: string;
  to: string;
  days: number;
  setFrom: (d: string) => void;
  setTo: (d: string) => void;
  place: PlaceId;
  setPlace: (p: PlaceId) => void;
  extras: Extras;
  toggle: (k: keyof Extras) => void;
  rows: Row[];
  total: number;
};

const Context = createContext<Hire | null>(null);

export function useHire() {
  const hire = useContext(Context);
  if (!hire) throw new Error("useHire needs HireProvider");
  return hire;
}

const clamp = (d: string, a: string, b: string) => (d < a ? a : d > b ? b : d);

/** One booking, shared by the road, the receipt, the season table and the two places. */
export function HireProvider({ children }: { children: ReactNode }) {
  const [id, setCar] = useState<Car["id"]>("estate");
  const [from, putFrom] = useState("2027-06-11");
  const [to, putTo] = useState("2027-06-14");
  const [place, setPlace] = useState<PlaceId>("station");
  const [extras, setExtras] = useState<Extras>({ second: true, low: false, seat: false });

  const value = useMemo<Hire>(() => {
    const car = cars.find((c) => c.id === id) ?? (cars[0] as Car);
    const days = daysBetween(from, to);
    return {
      car,
      setCar,
      from,
      to,
      days,
      // moving the first day keeps the length of the hire
      setFrom: (d) => {
        if (!d) return;
        const next = clamp(d, FIRST, addDays(LAST, -1));
        putFrom(next);
        putTo(clamp(addDays(next, days), addDays(next, 1), LAST));
      },
      setTo: (d) => {
        if (d) putTo(clamp(clamp(d, addDays(from, 1), addDays(from, LONGEST)), FIRST, LAST));
      },
      place,
      setPlace,
      extras,
      toggle: (k) => setExtras((e) => ({ ...e, [k]: !e[k] })),
      ...receipt(car, from, days, place, extras),
    };
  }, [id, from, to, place, extras]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
