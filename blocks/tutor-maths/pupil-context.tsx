"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

type Pupil = { year: number; setYear: (year: number) => void };

const Context = createContext<Pupil>({ year: 10, setYear: () => {} });

/** The school year picked in the overview is the one the request form starts with. */
export function PupilProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState(10);
  const value = useMemo(() => ({ year, setYear }), [year]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const usePupil = () => useContext(Context);
