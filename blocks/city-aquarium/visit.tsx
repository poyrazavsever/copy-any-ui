"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

type Visit = { reminders: string[]; toggle: (feed: string) => void };
const Context = createContext<Visit | null>(null);

/** The feeding times you picked are printed on your ticket. */
export function VisitProvider({ children }: { children: ReactNode }) {
  const [reminders, setReminders] = useState<string[]>([]);
  const value = useMemo(
    () => ({
      reminders,
      toggle: (feed: string) =>
        setReminders((r) => (r.includes(feed) ? r.filter((f) => f !== feed) : [...r, feed])),
    }),
    [reminders],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useVisit() {
  const visit = useContext(Context);
  if (!visit) throw new Error("useVisit needs a VisitProvider around it");
  return visit;
}
