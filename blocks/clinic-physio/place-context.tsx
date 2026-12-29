"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { PlaceId } from "./physio";

type Value = { place: PlaceId; pick: (place: PlaceId) => void };

const PlaceContext = createContext<Value | null>(null);

/** The sore place is the one thing the whole page knows about you. */
export function PlaceProvider({ children }: { children: ReactNode }) {
  const [place, pick] = useState<PlaceId>("back");
  const value = useMemo(() => ({ place, pick }), [place]);
  return <PlaceContext.Provider value={value}>{children}</PlaceContext.Provider>;
}

export function usePlace() {
  const value = useContext(PlaceContext);
  if (!value) throw new Error("usePlace needs a PlaceProvider");
  return value;
}
