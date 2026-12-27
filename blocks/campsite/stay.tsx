"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { HIRE, type Party } from "./booking";
import { PITCHES, type Pitch } from "./meadow";
import type { TentKind } from "./tent";

interface StayState {
  pitch: Pitch;
  choosePitch: (id: number) => void;
  from: number;
  nights: number;
  chooseNights: (from: number, nights: number) => void;
  /** The tent you hire, or your own. */
  tent: TentKind | "own";
  chooseTent: (tent: TentKind | "own") => void;
  /** The tent that stands in the pictures. */
  shownTent: TentKind;
  party: Party;
  setParty: (party: Party) => void;
}

const Stay = createContext<StayState | null>(null);

/** One stay for the whole page: the hero, the meadow and the booking all read and write it. */
export function StayProvider({ children }: { children: ReactNode }) {
  const [id, choosePitch] = useState(12);
  const [[from, nights], setNights] = useState<[number, number]>([18, 2]);
  const [tent, setTent] = useState<TentKind | "own">("ridge");
  const [shownTent, setShown] = useState<TentKind>("ridge");
  const [party, setParty] = useState<Party>({ adults: 2, children: 0, dogs: 0 });

  const value = useMemo<StayState>(
    () => ({
      pitch: PITCHES[id - 1],
      choosePitch,
      from,
      nights,
      chooseNights: (first, count) => setNights([first, count]),
      tent,
      chooseTent: (next) => {
        setTent(next);
        if (next !== "own") setShown(next);
      },
      shownTent,
      party,
      setParty,
    }),
    [id, from, nights, tent, shownTent, party],
  );
  return <Stay value={value}>{children}</Stay>;
}

export function useStay() {
  const stay = useContext(Stay);
  if (!stay) throw new Error("useStay needs a StayProvider");
  return stay;
}

export { HIRE };
