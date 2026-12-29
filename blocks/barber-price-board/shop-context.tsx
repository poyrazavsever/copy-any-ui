"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { DayId } from "./diary";
import { BOARD, type Mode, pick, type Service, sum } from "./prices";

type Shop = {
  mode: Mode;
  setMode: (mode: Mode) => void;
  chosen: Service[];
  price: number;
  minutes: number;
  toggle: (id: string) => void;
  /** Said once when the board changed something the visitor did not tap. */
  notice: string;
  day: DayId | null;
  setDay: (day: DayId) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("cut");
  const [picked, setPicked] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [day, setDay] = useState<DayId | null>(null);

  const shop = useMemo<Shop>(() => {
    const chosen = BOARD[mode].filter((x) => picked.includes(x.id));
    return {
      mode,
      chosen,
      ...sum(chosen),
      notice,
      day,
      setDay,
      toggle: (id) => {
        const next = pick(mode, picked, id);
        setPicked(next.picked);
        setNotice(next.replaced ? `One haircut a head, so ${next.replaced.name} is off` : "");
      },
      setMode: (to) => {
        const kept = picked.filter((id) => BOARD[to].some((x) => x.id === id));
        const lost = chosen.filter((x) => !kept.includes(x.id)).map((x) => x.name);
        setModeState(to);
        setPicked(kept);
        setNotice(lost.length ? `Not on this list: ${lost.join(", ")}` : "");
      },
    };
  }, [mode, picked, notice, day]);

  return <ShopContext value={shop}>{children}</ShopContext>;
}
