"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { Bowl } from "./menu";

/** The bowl somebody is putting together; the press and the sauce list can both fill it. */
type Kitchen = { bowl: Bowl; change: (part: Partial<Bowl>) => void };

const Context = createContext<Kitchen | null>(null);

export function KitchenProvider({ children }: { children: ReactNode }) {
  const [bowl, setBowl] = useState<Bowl>({
    shape: "rigatoni",
    sauce: "ragu",
    tops: ["pecorino"],
    size: "bowl",
  });
  const value = useMemo(
    () => ({ bowl, change: (part: Partial<Bowl>) => setBowl((b) => ({ ...b, ...part })) }),
    [bowl],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useKitchen() {
  const kitchen = useContext(Context);
  if (!kitchen) throw new Error("useKitchen needs a KitchenProvider");
  return kitchen;
}
