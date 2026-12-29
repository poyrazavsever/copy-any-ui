"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useReducer } from "react";
import { type FromId, fromShade, type Plan, planFor, type Shade, type ToId, toShade } from "./plan";

/** One coat of colour on the drawn hair. Coats stack, so a new pick may interrupt the last one. */
export type Coat = {
  id: number;
  tones: Shade["tones"];
  mode: "still" | "fade" | "flow";
  /** 1 covers the hair to the ends. */
  reach: number;
};

type State = { from: FromId; to: ToId; coats: Coat[]; next: number };
type Action = { type: "from"; id: FromId } | { type: "to"; id: ToId } | { type: "settle" };

/** A jump we will not make stops part of the way down. */
const flow = (id: number, from: FromId, to: ToId): Coat => ({
  id,
  tones: toShade(to).tones,
  mode: "flow",
  reach: planFor(from, to).possible ? 1 : 0.45,
});

function reducer(state: State, action: Action): State {
  if (action.type === "settle") {
    const base = state.coats.findLastIndex((c) => c.reach === 1);
    return base > 0 ? { ...state, coats: state.coats.slice(base) } : state;
  }
  const from = action.type === "from" ? action.id : state.from;
  const to = action.type === "to" ? action.id : state.to;
  if (from === state.from && to === state.to) return state;
  const coats = [...state.coats];
  let next = state.next;
  if (action.type === "from" || !planFor(from, to).possible) {
    coats.push({ id: next++, tones: fromShade(from).tones, mode: "fade", reach: 1 });
  }
  coats.push(flow(next++, from, to));
  return { from, to, next, coats: coats.slice(-6) };
}

const start: State = {
  from: "brown",
  to: "copper",
  coats: [
    { id: 0, tones: fromShade("brown").tones, mode: "still", reach: 1 },
    flow(1, "brown", "copper"),
  ],
  next: 2,
};

type Value = State & { plan: Plan; setFrom: (id: FromId) => void; setTo: (id: ToId) => void };
const Colour = createContext<Value | null>(null);

export function ColourProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, start);
  const newest = state.next;

  // Once the newest coat has run down, the ones it hides can go.
  useEffect(() => {
    if (!newest) return;
    const t = setTimeout(
      () => dispatch({ type: "settle" }),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2900,
    );
    return () => clearTimeout(t);
  }, [newest]);

  const value = useMemo<Value>(
    () => ({
      ...state,
      plan: planFor(state.from, state.to),
      setFrom: (id) => dispatch({ type: "from", id }),
      setTo: (id) => dispatch({ type: "to", id }),
    }),
    [state],
  );
  return <Colour.Provider value={value}>{children}</Colour.Provider>;
}

export function useColour() {
  const value = useContext(Colour);
  if (!value) throw new Error("useColour needs a ColourProvider");
  return value;
}
