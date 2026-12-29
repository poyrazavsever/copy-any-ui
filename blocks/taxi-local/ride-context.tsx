"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Quote, quote, type Ride } from "./fleet";

type RideStore = { ride: Ride; bill: Quote; change: (next: Partial<Ride>) => void };

const RideContext = createContext<RideStore | null>(null);

/** One ride for the whole page: the map orders it, the tariff at the end explains it. */
export function RideProvider({ children }: { children: ReactNode }) {
  const [ride, setRide] = useState<Ride>({
    from: "netherfold",
    to: "hotel",
    night: false,
    people: 2,
    cases: 1,
    chair: false,
  });

  const store = useMemo<RideStore>(
    () => ({
      ride,
      bill: quote(ride),
      change: (next) =>
        setRide((old) => {
          const now = { ...old, ...next };
          // The same place twice means the two ends change over.
          if (now.from === now.to) {
            if (next.to) now.from = old.to;
            else now.to = old.from;
          }
          if (now.chair) {
            now.people = Math.min(now.people, 4);
            now.cases = Math.min(now.cases, 2);
          }
          return now;
        }),
    }),
    [ride],
  );

  return <RideContext.Provider value={store}>{children}</RideContext.Provider>;
}

export function useRide() {
  const store = useContext(RideContext);
  if (!store) throw new Error("useRide needs a RideProvider above it");
  return store;
}
