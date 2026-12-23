"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { BAR_KG, CLASS_PRICE, type ClassId, PRICES } from "./data";

type Plan = {
  sessions: number;
  classes: ClassId[];
  price: number;
  kilos: number;
  setSessions: (n: number) => void;
  toggle: (id: ClassId) => void;
};

const PlanContext = createContext<Plan | null>(null);

/** The month you are putting together: shared by the class strip, the bar and the booking form. */
export function PlanProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState(3);
  const [classes, setClasses] = useState<ClassId[]>(["basics"]);
  const plan = useMemo<Plan>(
    () => ({
      sessions,
      classes,
      price: PRICES[sessions - 1] + classes.length * CLASS_PRICE,
      kilos: BAR_KG + sessions * 40 + classes.length * 10,
      setSessions,
      toggle: (id) =>
        setClasses((now) => (now.includes(id) ? now.filter((c) => c !== id) : [...now, id])),
    }),
    [sessions, classes],
  );
  return <PlanContext value={plan}>{children}</PlanContext>;
}

export function usePlan() {
  const plan = useContext(PlanContext);
  if (!plan) throw new Error("usePlan needs a PlanProvider");
  return plan;
}
