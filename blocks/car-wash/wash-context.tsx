"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { EXTRAS, minutesOf, type ProgrammeId, programmeOf, type SizeId, sizeOf } from "./wash";

type Wash = {
  programme: ProgrammeId;
  size: SizeId;
  extras: string[];
  total: number;
  minutes: number;
  order: string;
  setProgramme: (id: ProgrammeId) => void;
  setSize: (id: SizeId) => void;
  toggleExtra: (id: string) => void;
};

const WashContext = createContext<Wash | null>(null);

export function useWash() {
  const wash = useContext(WashContext);
  if (!wash) throw new Error("useWash needs a WashProvider");
  return wash;
}

function listed(words: string[]) {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

export function WashProvider({ children }: { children: ReactNode }) {
  const [programme, setProgramme] = useState<ProgrammeId>("scrub");
  const [size, setSize] = useState<SizeId>("family");
  const [extras, setExtras] = useState<string[]>(["mats"]);

  const value = useMemo(() => {
    const chosen = EXTRAS.filter((e) => extras.includes(e.id));
    const p = programmeOf(programme);
    const plus = chosen.length ? `, plus ${listed(chosen.map((e) => e.say))}` : "";
    return {
      programme,
      size,
      extras,
      total: p.price[size] + chosen.reduce((sum, e) => sum + e.price, 0),
      minutes: minutesOf(programme, size) + chosen.reduce((sum, e) => sum + e.minutes, 0),
      order: `${sizeOf(size).car}, ${p.name.toLowerCase()}${plus}.`,
      setProgramme,
      setSize,
      toggleExtra: (id: string) =>
        setExtras((now) => (now.includes(id) ? now.filter((e) => e !== id) : [...now, id])),
    };
  }, [programme, size, extras]);

  return <WashContext value={value}>{children}</WashContext>;
}
