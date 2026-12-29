"use client";

import { createContext, type ReactNode, useContext, useMemo, useRef, useState } from "react";
import {
  type Basket,
  EMPTY_BASKET,
  type End,
  type Entry,
  inWords,
  type KindId,
  type Load,
  metres,
  PRESETS,
  planLoad,
  type Quote,
  quoteFor,
  START,
} from "./load";

type Move = {
  entries: Entry[];
  load: Load;
  quote: Quote;
  /** Last thing that happened to the list, for screen readers and the full lorry. */
  said: string;
  full: boolean;
  add: (kind: KindId) => void;
  takeKind: (kind: KindId) => void;
  takeEntry: (id: string) => void;
  loadPreset: (id: string | null) => void;
  wePack: boolean;
  setWePack: (on: boolean) => void;
  from: End;
  setFrom: (end: End) => void;
  to: End;
  setTo: (end: End) => void;
  weeks: number;
  setWeeks: (weeks: number) => void;
  basket: Basket;
  setBasket: (basket: Basket) => void;
  date: string;
  setDate: (date: string) => void;
};

const Context = createContext<Move | null>(null);

export function useMove() {
  const move = useContext(Context);
  if (!move) throw new Error("useMove needs a MoveProvider around it");
  return move;
}

const FIRST = planLoad(START) as Load;

export function MoveProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ entries: START, load: FIRST, said: "", full: false });
  const [wePack, setWePack] = useState(true);
  const [from, setFrom] = useState<End>({ floor: 2, lift: false });
  const [to, setTo] = useState<End>({ floor: 1, lift: false });
  const [weeks, setWeeks] = useState(0);
  const [basket, setBasket] = useState(EMPTY_BASKET);
  const [date, setDate] = useState("");
  const count = useRef(0);

  const change = (entries: Entry[], what: string) => {
    const load = planLoad(entries, state.load);
    if (!load) {
      setState({ ...state, said: "That is more than one lorry holds.", full: true });
      return;
    }
    const said = `${what} ${load.boxes} boxes, ${metres(load.volume)} cubic metres, ${load.van.name}.`;
    setState({ entries, load, said, full: false });
  };

  const move: Move = {
    ...state,
    quote: useMemo(() => quoteFor(state.load, wePack, from, to), [state.load, wePack, from, to]),
    add: (kind) =>
      change(
        [...state.entries, { id: `a${count.current++}`, kind }],
        `Added ${inWords(kind, 1).slice(2)}.`,
      ),
    takeKind: (kind) => {
      const last = state.entries.findLast((e) => e.kind === kind);
      if (last) move.takeEntry(last.id);
    },
    takeEntry: (id) => {
      const entry = state.entries.find((e) => e.id === id);
      if (!entry) return;
      change(
        state.entries.filter((e) => e !== entry),
        `Took out ${inWords(entry.kind, 1).slice(2)}.`,
      );
    },
    loadPreset: (id) => {
      const preset = PRESETS.find((p) => p.id === id);
      const entries = (preset?.kinds ?? []).map((kind) => ({ id: `a${count.current++}`, kind }));
      change(entries, preset ? `${preset.name} loaded.` : "Van emptied.");
    },
    wePack,
    setWePack,
    from,
    setFrom,
    to,
    setTo,
    weeks,
    setWeeks,
    basket,
    setBasket,
    date,
    setDate,
  };

  return <Context.Provider value={move}>{children}</Context.Provider>;
}
