"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Bed, type ExtraId, PLANS, type Plan, type PlanId, reckon } from "./hostel";

interface Stay {
  plan: Plan;
  bed: Bed;
  arrive: number;
  nights: number;
  extras: ExtraId[];
  sums: ReturnType<typeof reckon>;
  setPlan: (id: PlanId) => void;
  setBed: (bed: Bed) => void;
  setArrive: (day: number) => void;
  setNights: (nights: number) => void;
  toggle: (id: ExtraId) => void;
}

const StayContext = createContext<Stay | null>(null);

const firstFree = (plan: Plan) =>
  plan.frames.flatMap((frame) => frame.beds).filter((bed) => !bed.taken);

/** The stay somebody is putting together. The bunk plan, the evenings and the extras all read it. */
export function StayProvider({ children }: { children: ReactNode }) {
  const [planId, setPlanId] = useState<PlanId>("eight");
  const [bed, setBed] = useState<Bed>(PLANS[0].frames[1].beds[1]);
  const [arrive, setArrive] = useState(3);
  const [nights, setNights] = useState(3);
  const [extras, setExtras] = useState<ExtraId[]>([]);

  const value = useMemo<Stay>(() => {
    const plan = PLANS.find((item) => item.id === planId) ?? PLANS[0];
    return {
      plan,
      bed,
      arrive,
      nights,
      extras,
      sums: reckon(plan, bed, arrive, nights, extras),
      setPlan: (id) => {
        const next = PLANS.find((item) => item.id === id) ?? PLANS[0];
        const free = firstFree(next);
        setPlanId(id);
        setBed(free.find((item) => item.level === bed.level) ?? free[0]);
      },
      setBed,
      setArrive,
      setNights,
      toggle: (id) =>
        setExtras((now) => (now.includes(id) ? now.filter((item) => item !== id) : [...now, id])),
    };
  }, [planId, bed, arrive, nights, extras]);

  return <StayContext value={value}>{children}</StayContext>;
}

export function useStay() {
  const value = useContext(StayContext);
  if (!value) throw new Error("useStay needs a StayProvider above it");
  return value;
}
