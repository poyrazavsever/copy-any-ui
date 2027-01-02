"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { Ears, ExtraId, Tone } from "./data";

type Choice = {
  tone: Tone;
  setTone: (tone: Tone) => void;
  ears: Ears;
  setEars: (ears: Ears) => void;
  extras: ExtraId[];
  toggleExtra: (id: ExtraId) => void;
};

const ChoiceContext = createContext<Choice | null>(null);

/** The pair somebody is putting together: shared by the hero, the ear, the price and the form. */
export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [tone, setTone] = useState<Tone>("tide");
  const [ears, setEars] = useState<Ears>("both");
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const value = useMemo(
    () => ({
      tone,
      setTone,
      ears,
      setEars,
      extras,
      toggleExtra: (id: ExtraId) =>
        setExtras((now) => (now.includes(id) ? now.filter((e) => e !== id) : [...now, id])),
    }),
    [tone, ears, extras],
  );
  return <ChoiceContext.Provider value={value}>{children}</ChoiceContext.Provider>;
}

export function useChoice() {
  const value = useContext(ChoiceContext);
  if (!value) throw new Error("useChoice needs a ChoiceProvider");
  return value;
}
