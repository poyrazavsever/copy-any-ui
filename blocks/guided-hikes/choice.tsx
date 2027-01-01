"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { RIDGE, WALKS, type Walk } from "./data";

/** Which walk the visitor is looking at: the list, the wedges and the booking all follow it. */
const Context = createContext<{ walk: Walk; choose: (id: string) => void } | null>(null);

export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState(RIDGE.id);
  const value = useMemo(
    () => ({ walk: WALKS.find((w) => w.id === id) ?? RIDGE, choose: setId }),
    [id],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useChoice() {
  const choice = useContext(Context);
  if (!choice) throw new Error("useChoice needs a ChoiceProvider around it");
  return choice;
}
