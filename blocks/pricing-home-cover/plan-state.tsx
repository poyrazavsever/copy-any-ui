"use client";

import { createContext, type ReactNode, use, useState } from "react";
import { type Plan, type SystemId, start } from "./plan";

type Value = {
  plan: Plan;
  change: (part: Partial<Plan>) => void;
  toggle: (id: SystemId) => void;
};

const Context = createContext<Value | null>(null);

export function usePlan() {
  const value = use(Context);
  if (!value) throw new Error("usePlan needs a PlanProvider");
  return value;
}

export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState(start);
  const change = (part: Partial<Plan>) => setPlan((p) => ({ ...p, ...part }));
  const toggle = (id: SystemId) =>
    setPlan((p) => ({
      ...p,
      on: p.on.includes(id) ? p.on.filter((x) => x !== id) : [...p.on, id],
    }));
  return <Context value={{ plan, change, toggle }}>{children}</Context>;
}
