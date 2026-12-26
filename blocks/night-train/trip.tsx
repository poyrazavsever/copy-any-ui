"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { DishId, Trip } from "./journey";

type Store = Trip & {
  set: (change: Partial<Trip>) => void;
  toggleBerth: (id: string) => void;
  dish: (id: DishId, by: number) => void;
};
const Shared = createContext<Store | null>(null);

/** What the visitor has chosen so far; the line, the carriage, the menu and the ticket share it. */
export function TripProvider({ children }: { children: ReactNode }) {
  const [trip, setTrip] = useState<Trip>({
    from: "marrowby",
    day: 12,
    berths: ["7a"],
    dishes: {},
  });
  const store = useMemo<Store>(
    () => ({
      ...trip,
      set: (change) => setTrip((t) => ({ ...t, ...change })),
      toggleBerth: (id) =>
        setTrip((t) => ({
          ...t,
          berths: t.berths.includes(id)
            ? t.berths.filter((b) => b !== id)
            : [...t.berths, id].sort().slice(0, 6),
        })),
      dish: (id, by) =>
        setTrip((t) => ({
          ...t,
          dishes: { ...t.dishes, [id]: Math.min(6, Math.max(0, (t.dishes[id] ?? 0) + by)) },
        })),
    }),
    [trip],
  );
  return <Shared.Provider value={store}>{children}</Shared.Provider>;
}

export function useTrip() {
  const store = useContext(Shared);
  if (!store) throw new Error("useTrip needs a TripProvider around it");
  return store;
}
