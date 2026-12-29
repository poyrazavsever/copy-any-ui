"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Season, type Service, type Size, START, settle, type Tier } from "./sizes";

type Shop = {
  size: Size;
  setSize: (change: Partial<Size>) => void;
  season: Season;
  setSeason: (s: Season) => void;
  tier: Tier;
  setTier: (t: Tier) => void;
  service: Service;
  setService: (s: Service) => void;
};

const Ctx = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [size, set] = useState<Size>(START);
  const [season, setSeason] = useState<Season>("winter");
  const [tier, setTier] = useState<Tier>("better");
  const [service, setService] = useState<Service>("store");
  const value = useMemo(
    () => ({
      size,
      setSize: (change: Partial<Size>) => set((now) => settle({ ...now, ...change })),
      season,
      setSeason,
      tier,
      setTier,
      service,
      setService,
    }),
    [size, season, tier, service],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop() {
  const shop = useContext(Ctx);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
