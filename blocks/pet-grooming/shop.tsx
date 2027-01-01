"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { Choice } from "./prices";

type Shop = {
  choice: Choice;
  set: (part: Partial<Choice>) => void;
  booked: boolean;
  setBooked: (yes: boolean) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Choice>({
    service: "trim",
    size: 1,
    coat: "curly",
    extras: ["nails"],
  });
  const [booked, setBooked] = useState(false);
  const set = (part: Partial<Choice>) => {
    setBooked(false);
    setChoice((c) => ({ ...c, ...part }));
  };
  return <ShopContext value={{ choice, set, booked, setBooked }}>{children}</ShopContext>;
}

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
