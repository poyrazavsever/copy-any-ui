"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

const Plan = createContext<{ id: string; choose: (id: string) => void }>({
  id: "skye",
  choose: () => {},
});

/** The trip that the booking form is filled in for. Any "Take a seat" button on the page sets it. */
export function PlanProvider({ children }: { children: ReactNode }) {
  const [id, choose] = useState("skye");
  return <Plan value={{ id, choose }}>{children}</Plan>;
}

export const usePlan = () => useContext(Plan);

export function goTo(id: string) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
}
