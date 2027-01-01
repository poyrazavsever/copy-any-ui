"use client";

import { createContext, type ReactNode, use, useState } from "react";
import { cheapest, type PassId, type Rate } from "./passes";

type Value = {
  visits: number;
  rate: Rate;
  best: PassId;
  /** The pass in the form: the cheapest one until the visitor picks another. */
  pass: PassId;
  setVisits: (n: number) => void;
  setRate: (rate: Rate) => void;
  pick: (pass: PassId) => void;
};

const Context = createContext<Value | null>(null);

export function useChoice() {
  const value = use(Context);
  if (!value) throw new Error("useChoice needs a ChoiceProvider");
  return value;
}

export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [visits, setCount] = useState(3);
  const [rate, setBand] = useState<Rate>("full");
  const [picked, pick] = useState<PassId | null>(null);
  const best = cheapest(rate, visits);
  const setVisits = (n: number) => {
    setCount(n);
    pick(null);
  };
  const setRate = (next: Rate) => {
    setBand(next);
    pick(null);
  };
  return (
    <Context value={{ visits, rate, best, pass: picked ?? best, setVisits, setRate, pick }}>
      {children}
    </Context>
  );
}
