"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Allergen, TODAY } from "./menu";

type Canteen = {
  /** The open day. The week and the office order share it. */
  day: number;
  setDay: (day: number) => void;
  avoid: Allergen[];
  toggleAvoid: (a: Allergen) => void;
  /** Index of the stop the bike brings lunch to. */
  stop: number;
  setStop: (stop: number) => void;
};

const Context = createContext<Canteen | null>(null);

export function CanteenProvider({ children }: { children: ReactNode }) {
  const [day, setDay] = useState(TODAY);
  const [avoid, setAvoid] = useState<Allergen[]>([]);
  const [stop, setStop] = useState(2);
  const value = useMemo(
    () => ({
      day,
      setDay,
      avoid,
      toggleAvoid: (a: Allergen) =>
        setAvoid((list) => (list.includes(a) ? list.filter((x) => x !== a) : [...list, a])),
      stop,
      setStop,
    }),
    [day, avoid, stop],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCanteen() {
  const value = useContext(Context);
  if (!value) throw new Error("useCanteen needs a CanteenProvider above it");
  return value;
}
