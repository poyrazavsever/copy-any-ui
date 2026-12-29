"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { Answers } from "./rules";

type Lockout = {
  answers: Answers;
  setAnswers: (next: Answers) => void;
  district?: string;
  setDistrict: (name: string) => void;
};

const Context = createContext<Lockout | null>(null);

/** One place for what the visitor told us: the three answers and the district. */
export function LockoutProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [district, setDistrict] = useState<string>();
  return (
    <Context.Provider value={{ answers, setAnswers, district, setDistrict }}>
      {children}
    </Context.Provider>
  );
}

export function useLockout() {
  const value = useContext(Context);
  if (!value) throw new Error("useLockout needs a LockoutProvider");
  return value;
}
