"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { MONTHS, NOW } from "./data";

const Context = createContext<{ month: number; setMonth: (m: number) => void } | null>(null);

/** The month decides how cold the lake is: the thermometer and the water section share it. */
export function WaterProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(NOW);
  const value = useMemo(() => ({ month, setMonth }), [month]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useWater() {
  const water = useContext(Context);
  if (!water) throw new Error("useWater needs a WaterProvider around it");
  return { ...water, lake: MONTHS[water.month].degrees };
}
