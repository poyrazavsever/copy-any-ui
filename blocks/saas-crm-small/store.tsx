"use client";

import { createContext, type Dispatch, type ReactNode, useContext, useReducer } from "react";
import { byId, CALLS, type CallId } from "./data";

type Draft = { outcome: number; note: string; day: number };

export type State = {
  drafts: Record<CallId, Draft>;
  /** Ticked calls, oldest first. */
  done: CallId[];
  /** The call shown large. Null once everybody has been called. */
  open: CallId | null;
};

export type Action =
  | { type: "open" | "finish" | "undo"; id: CallId }
  | { type: "outcome"; id: CallId; outcome: number }
  | { type: "note"; id: CallId; note: string }
  | { type: "day"; id: CallId; day: number }
  | { type: "reset" };

const draft = (id: CallId, outcome: number): Draft => {
  const { note, day } = byId(id).outcomes[outcome];
  return { outcome, note, day };
};

const START: State = {
  drafts: Object.fromEntries(CALLS.map((c) => [c.id, draft(c.id, 0)])) as State["drafts"],
  done: [],
  open: "lindqvist",
};

/** The next call down the list, or from the top again. */
function following(id: CallId, done: CallId[]) {
  const at = CALLS.findIndex((c) => c.id === id);
  const order = [...CALLS.slice(at + 1), ...CALLS.slice(0, at)];
  return order.find((c) => !done.includes(c.id))?.id ?? null;
}

function reduce(state: State, action: Action): State {
  if (action.type === "reset") return START;
  const { id } = action;
  const change = (d: Partial<Draft>) => ({
    ...state,
    drafts: { ...state.drafts, [id]: { ...state.drafts[id], ...d } },
  });
  switch (action.type) {
    case "open":
      return state.done.includes(id) ? state : { ...state, open: id };
    case "finish": {
      if (state.done.includes(id)) return state;
      const done = [...state.done, id];
      return { ...state, done, open: following(id, done) };
    }
    case "undo":
      return { ...state, done: state.done.filter((x) => x !== id), open: id };
    case "outcome":
      return change(draft(id, action.outcome));
    case "note":
      return change({ note: action.note });
    case "day":
      return change({ day: action.day });
  }
}

const Book = createContext<{ state: State; act: Dispatch<Action> } | null>(null);

export function BookProvider({ children }: { children: ReactNode }) {
  const [state, act] = useReducer(reduce, START);
  return <Book.Provider value={{ state, act }}>{children}</Book.Provider>;
}

export function useBook() {
  const book = useContext(Book);
  if (!book) throw new Error("useBook needs a BookProvider");
  return book;
}

/** Quotes that still wait for a yes, and the ones that got it today. */
export function sums({ done, drafts }: State) {
  let waiting = 0;
  let agreed = 0;
  for (const c of CALLS.filter((x) => x.quoted)) {
    const deal = done.includes(c.id) ? c.outcomes[drafts[c.id].outcome].deal : "open";
    if (deal === "open") waiting += c.worth;
    if (deal === "won") agreed += c.worth;
  }
  return { waiting, agreed };
}
