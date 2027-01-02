"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { VisitId } from "./clinic";

interface VisitState {
  visit: VisitId;
  setVisit: (visit: VisitId) => void;
}

const VisitContext = createContext<VisitState | null>(null);

/** Remembers which visit was picked, so the booking opens on the right one. */
export function VisitProvider({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState<VisitId>("test");
  const value = useMemo(() => ({ visit, setVisit }), [visit]);
  return <VisitContext value={value}>{children}</VisitContext>;
}

export function useVisit() {
  const value = useContext(VisitContext);
  if (!value) throw new Error("useVisit needs a VisitProvider above it");
  return value;
}
