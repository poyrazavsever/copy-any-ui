"use client";

import { createContext, type ReactNode, use, useId, useState } from "react";
import { clamp, type Key, type Month, planOf, plans, start } from "./plans";
import s from "./pricing-invoices.module.css";

type Value = {
  month: Month;
  /** The plan the visitor's own numbers ask for. */
  plan: number;
  /** The plan being looked at further down: theirs, until they pick another. */
  view: number;
  set: (key: Key, n: number) => void;
  look: (plan: number) => void;
};

const Context = createContext<Value | null>(null);

export function useMonth() {
  const value = use(Context);
  if (!value) throw new Error("useMonth needs a MonthProvider");
  return value;
}

export function MonthProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(start);
  const [picked, look] = useState<number | null>(null);
  const plan = planOf(month);
  const set = (key: Key, n: number) => {
    setMonth((m) => ({ ...m, [key]: clamp(key, n) }));
    look(null);
  };
  return <Context value={{ month, plan, view: picked ?? plan, set, look }}>{children}</Context>;
}

export function PlanPicker({ from, className = "" }: { from: number; className?: string }) {
  const { view, look } = useMonth();
  const name = useId();
  return (
    <fieldset className={`${s.picker} ${className}`}>
      <legend className={s.srOnly}>Show the plan</legend>
      {plans.slice(from).map((p, i) => (
        <label key={p.name}>
          <input
            type="radio"
            name={name}
            checked={Math.max(from, view) === i + from}
            onChange={() => look(i + from)}
          />
          <span>{p.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
