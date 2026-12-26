"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { type Flip, makeFlip } from "./flip";

const Context = createContext<Flip | null>(null);

export function FlipProvider({ children }: { children: ReactNode }) {
  const [flip] = useState(makeFlip);
  return <Context value={flip}>{children}</Context>;
}

export function useFlip() {
  const flip = useContext(Context);
  if (!flip) throw new Error("useFlip needs a FlipProvider above it");
  return flip;
}
