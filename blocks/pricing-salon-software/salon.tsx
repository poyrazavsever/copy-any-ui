"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  cheapest,
  type ExtraId,
  MOST,
  monthly,
  type Plan,
  type PlanId,
  planById,
  START,
  YEAR,
} from "./sums";

type Salon = {
  chairs: number;
  setChairs: (n: number) => void;
  yearly: boolean;
  setYearly: (on: boolean) => void;
  on: ExtraId[];
  toggle: (id: ExtraId) => void;
  best: Plan;
  /** The plan the visitor pressed, or the cheapest one. */
  chosen: Plan;
  pick: (id: PlanId) => void;
  /** 1 for monthly, 10 for yearly prices. */
  times: number;
  period: "month" | "year";
  cost: (plan: Plan) => number;
};

const Context = createContext<Salon | null>(null);

export function useSalon() {
  const salon = useContext(Context);
  if (!salon) throw new Error("useSalon needs a SalonProvider above it");
  return salon;
}

export function SalonProvider({ children }: { children: ReactNode }) {
  const [chairs, setCount] = useState(START);
  const [yearly, setYearly] = useState(false);
  const [on, setOn] = useState<ExtraId[]>([]);
  const [picked, setPicked] = useState<PlanId | null>(null);

  const salon = useMemo<Salon>(() => {
    const best = cheapest(chairs, on);
    const wish = picked && planById(picked);
    const times = yearly ? YEAR : 1;
    return {
      chairs,
      setChairs: (n) => setCount(Math.min(MOST, Math.max(1, n))),
      yearly,
      setYearly,
      on,
      toggle: (id) =>
        setOn((was) => (was.includes(id) ? was.filter((x) => x !== id) : [...was, id])),
      best,
      chosen: wish && chairs <= wish.upTo ? wish : best,
      pick: setPicked,
      times,
      period: yearly ? "year" : "month",
      cost: (plan) => monthly(plan, chairs, on) * times,
    };
  }, [chairs, yearly, on, picked]);

  return <Context.Provider value={salon}>{children}</Context.Provider>;
}
