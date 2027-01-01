"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { COURSES, type Course } from "./data";

const Context = createContext<{ course: Course; choose: (id: string) => void } | null>(null);

/** The course picked in the list is the one in the booking form. */
export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [id, choose] = useState(COURSES[0].id);
  const value = useMemo(
    () => ({ course: COURSES.find((c) => c.id === id) ?? COURSES[0], choose }),
    [id],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useChoice() {
  const choice = useContext(Context);
  if (!choice) throw new Error("useChoice needs a ChoiceProvider around it");
  return choice;
}
