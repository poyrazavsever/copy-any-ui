"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Filter, type Kind, kindOf, MOST_RIDERS, type Slot, WEEK } from "./lessons";

type School = {
  kind: Kind;
  ten: boolean;
  riders: number;
  /** A private lesson is for one. */
  most: number;
  filter: Filter;
  slot: Slot | undefined;
  setPrice: (kind: Kind, ten: boolean) => void;
  setRiders: (riders: number) => void;
  setFilter: (filter: Filter) => void;
  pick: (slot: Slot) => void;
};

const Context = createContext<School | null>(null);

/** What the prices, the level finder and the week plan agree on. */
export function SchoolProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<Kind>("group");
  const [ten, setTen] = useState(false);
  const [riders, setRiders] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [slotId, setSlotId] = useState<string>();

  const value = useMemo<School>(() => {
    const slot = WEEK.flatMap((d) => d.slots).find((x) => x.id === slotId);
    const change = (next: Kind) => {
      setKind(next);
      if (next === "private") setRiders(1);
    };
    return {
      kind,
      ten,
      riders,
      most: kind === "private" ? 1 : MOST_RIDERS,
      filter,
      slot,
      setPrice(next, pack) {
        change(next);
        setTen(pack);
        if (filter !== "all" && kindOf(filter) !== next) setFilter("all");
        if (slot && kindOf(slot.what) !== next) setSlotId(undefined);
      },
      setRiders(next) {
        setRiders(next);
        if (slot && slot.free < next) setSlotId(undefined);
      },
      setFilter(next) {
        setFilter(next);
        if (next !== "all") change(kindOf(next));
        else if (!slot) change("group");
        if (slot && next !== "all" && slot.what !== next) setSlotId(undefined);
      },
      pick(next) {
        setSlotId(next.id);
        change(kindOf(next.what));
      },
    };
  }, [kind, ten, riders, filter, slotId]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** To the week plan, with the focus, as a link would do. */
export function showWeek() {
  const week = document.getElementById("week");
  week?.scrollIntoView();
  week?.focus({ preventScroll: true });
}

export function useSchool() {
  const value = useContext(Context);
  if (!value) throw new Error("useSchool needs a SchoolProvider");
  return value;
}
