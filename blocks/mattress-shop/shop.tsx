"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { BEDS, type BedId, bedFor, firmness, SIZES, type Sleeper, SPLIT, TAKE_AWAY } from "./data";

type Shop = {
  people: Sleeper[];
  two: boolean;
  active: number;
  setTwo: (two: boolean) => void;
  setActive: (i: number) => void;
  change: (part: Partial<Sleeper>) => void;
  advised: BedId;
  bed: BedId;
  size: number;
  choose: (bed: BedId, size: number) => void;
  takeAway: boolean;
  setTakeAway: (on: boolean) => void;
  /** Firmness in words: "firmness 2" or "firmness 2 left, 4 right". */
  feel: string;
  wantsSplit: boolean;
  split: boolean;
  total: number;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [both, setBoth] = useState<Sleeper[]>([
    { pose: "side", weight: 1, heat: "even", pick: null },
    { pose: "back", weight: 2, heat: "even", pick: null },
  ]);
  const [two, setTwo] = useState(false);
  const [side, setSide] = useState(0);
  const [picked, setPicked] = useState<BedId | null>(null);
  const [size, setSize] = useState(2);
  const [takeAway, setTakeAway] = useState(false);

  const shop = useMemo<Shop>(() => {
    const people = two ? both : both.slice(0, 1);
    const active = two ? side : 0;
    const advised = bedFor(people);
    const bed = picked ?? advised;
    const firm = people.map(firmness);
    const wantsSplit = two && firm[0] !== firm[1];
    const split = wantsSplit && SIZES[size].split;
    const price = BEDS.find((b) => b.id === bed)?.prices[size] ?? 0;
    return {
      people,
      two,
      active,
      setTwo,
      setActive: setSide,
      change: (part) => setBoth((all) => all.map((p, i) => (i === active ? { ...p, ...part } : p))),
      advised,
      bed,
      size,
      choose: (nextBed, nextSize) => {
        setPicked(nextBed);
        setSize(nextSize);
      },
      takeAway,
      setTakeAway,
      feel: wantsSplit ? `firmness ${firm[0]} left, ${firm[1]} right` : `firmness ${firm[0]}`,
      wantsSplit,
      split,
      total: price + (split ? SPLIT : 0) + (takeAway ? TAKE_AWAY : 0),
    };
  }, [both, two, side, picked, size, takeAway]);

  return <Context value={shop}>{children}</Context>;
}
