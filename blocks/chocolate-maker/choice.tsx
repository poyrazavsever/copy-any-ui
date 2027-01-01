"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import s from "./chocolate-maker.module.css";
import { BARS, type Bar, BOX, START } from "./data";

type Choice = {
  bar: Bar;
  choose: (id: string) => void;
  box: string[];
  add: (id: string) => void;
  take: (slot: number) => void;
};
const Context = createContext<Choice | null>(null);

/** The chosen bar gives the whole page its colours. The box is kept here too. */
export function ChoiceProvider({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [id, choose] = useState(START.id);
  const [box, setBox] = useState<string[]>(["ghana", "madagascar"]);
  const bar = BARS.find((b) => b.id === id) ?? START;
  const value = useMemo(
    () => ({
      bar,
      choose,
      box,
      add: (next: string) => setBox((b) => (b.length < BOX.holds ? [...b, next] : b)),
      take: (slot: number) => setBox((b) => b.filter((_, i) => i !== slot)),
    }),
    [bar, box],
  );
  const colours = { "--bar": bar.paper, "--bar-ink": bar.ink, "--choc": bar.choc };
  return (
    <Context.Provider value={value}>
      <div className={s.root} style={{ ...theme, ...colours } as CSSProperties}>
        {children}
      </div>
    </Context.Provider>
  );
}

export function useChoice() {
  const choice = useContext(Context);
  if (!choice) throw new Error("useChoice needs a ChoiceProvider around it");
  return choice;
}
