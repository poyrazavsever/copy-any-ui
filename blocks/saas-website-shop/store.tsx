"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type ColourId, type Line, NAME_MAX, TRADES, type TradeId, tradeOf } from "./data";

type Shop = {
  /** What was typed into the name field; null until then. */
  typed: string | null;
  name: string;
  trade: TradeId;
  colour: ColourId;
  lines: Line[];
  changes: number;
  setName: (name: string) => void;
  setTrade: (trade: TradeId) => void;
  setColour: (colour: ColourId) => void;
  setLines: (lines: Line[]) => void;
  undo: () => void;
};

const Context = createContext<Shop | null>(null);

/** Every version of every trade's list, newest last. */
const START = Object.fromEntries(TRADES.map((t) => [t.id, [t.lines]])) as Record<TradeId, Line[][]>;

/** One made-up shop, shared by every demo on the page. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [typed, setTyped] = useState<string | null>(null);
  const [trade, setTrade] = useState<TradeId>("flowers");
  const [colour, setColour] = useState<ColourId>("tomato");
  const [past, setPast] = useState(START);

  const shop = useMemo<Shop>(() => {
    const versions = past[trade];
    return {
      typed,
      name: typed?.trim() || tradeOf(trade).shop,
      trade,
      colour,
      lines: versions[versions.length - 1],
      changes: versions.length - 1,
      setName: (name) => setTyped(name.slice(0, NAME_MAX)),
      setTrade,
      setColour,
      setLines: (next) => setPast((p) => ({ ...p, [trade]: [...p[trade], next] })),
      undo: () =>
        setPast((p) => (p[trade].length > 1 ? { ...p, [trade]: p[trade].slice(0, -1) } : p)),
    };
  }, [typed, trade, colour, past]);

  return <Context.Provider value={shop}>{children}</Context.Provider>;
}

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}
