"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { MOST_SWAPS, SEPTEMBER, SIZES, type Size, type VegId } from "./data";

export type Slot = { base: VegId; now: VegId; was: VegId | null; turn: number };

type Box = {
  size: Size;
  setSize: (id: Size["id"]) => void;
  slots: Slot[];
  /** Ready this week and not in the box. */
  spare: VegId[];
  left: number;
  swap: (base: VegId, to: VegId) => void;
};

const Context = createContext<Box | null>(null);

export function BoxProvider({ children }: { children: ReactNode }) {
  const [size, setSize] = useState<Size>(SIZES[1]);
  const [swaps, setSwaps] = useState<Partial<Record<VegId, VegId>>>({});
  const [last, setLast] = useState<{ base: VegId; was: VegId; turn: number } | null>(null);

  const value = useMemo<Box>(() => {
    const packed = SEPTEMBER.slice(0, size.kinds);
    const slots = packed.map((base) => ({
      base,
      now: swaps[base] ?? base,
      was: last?.base === base ? last.was : null,
      turn: last?.base === base ? last.turn : 0,
    }));
    const inside = slots.map((slot) => slot.now);
    return {
      size,
      slots,
      spare: SEPTEMBER.filter((id) => !inside.includes(id)),
      left: MOST_SWAPS - slots.filter((slot) => slot.now !== slot.base).length,
      setSize: (id) => {
        const next = SIZES.find((option) => option.id === id) ?? SIZES[1];
        const fits = SEPTEMBER.slice(0, next.kinds);
        // A larger box may already hold what you swapped in, a smaller one may not have the place
        setSwaps((old) =>
          Object.fromEntries(
            Object.entries(old).filter(
              ([base, to]) => fits.includes(base as VegId) && !fits.includes(to),
            ),
          ),
        );
        setLast(null);
        setSize(next);
      },
      swap: (base, to) => {
        setLast((old) => ({ base, was: swaps[base] ?? base, turn: (old?.turn ?? 0) + 1 }));
        setSwaps(({ [base]: _, ...rest }) => (to === base ? rest : { ...rest, [base]: to }));
      },
    };
  }, [size, swaps, last]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useBox() {
  const box = useContext(Context);
  if (!box) throw new Error("useBox needs a BoxProvider around it");
  return box;
}
