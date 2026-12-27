"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { GlazeId } from "./glazes";

type Studio = { glaze: GlazeId; setGlaze: (id: GlazeId) => void };
const StudioContext = createContext<Studio | null>(null);

/** Which bucket stands under the bowl. The glaze list further down can change it too. */
export function StudioProvider({ children }: { children: ReactNode }) {
  const [glaze, setGlaze] = useState<GlazeId>("cobalt");
  return <StudioContext value={{ glaze, setGlaze }}>{children}</StudioContext>;
}

export function useStudio() {
  const studio = useContext(StudioContext);
  if (!studio) throw new Error("StudioProvider is missing");
  return studio;
}
