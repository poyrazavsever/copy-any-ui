"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { InstrumentId } from "./school";
import { wake } from "./sound";

type School = {
  /** Nothing makes a sound until somebody asks for it. */
  sound: boolean;
  setSound: (on: boolean) => void;
  /** Which instrument the timetable shows. */
  filter: InstrumentId | "all";
  setFilter: (id: InstrumentId | "all") => void;
};

const Shared = createContext<School | null>(null);

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [sound, set] = useState(false);
  const [filter, setFilter] = useState<InstrumentId | "all">("all");
  const setSound = useCallback((on: boolean) => {
    if (on) wake();
    set(on);
  }, []);
  const value = useMemo(() => ({ sound, setSound, filter, setFilter }), [sound, setSound, filter]);
  return <Shared.Provider value={value}>{children}</Shared.Provider>;
}

export function useSchool() {
  const school = useContext(Shared);
  if (!school) throw new Error("useSchool needs a SchoolProvider");
  return school;
}
