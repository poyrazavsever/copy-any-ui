"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { FIRST } from "./wines";

/** The glass you picked is known to the whole page. `pour` counts up with every pick. */
type Bar = { picked: number; pour: number; pick: (index: number) => void };

const BarContext = createContext<Bar>({ picked: FIRST, pour: 0, pick: () => {} });

export function BarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ picked: FIRST, pour: 0 });
  const value = useMemo(
    () => ({
      ...state,
      pick: (picked: number) => setState((old) => ({ picked, pour: old.pour + 1 })),
    }),
    [state],
  );
  return <BarContext value={value}>{children}</BarContext>;
}

export const useBar = () => useContext(BarContext);
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
