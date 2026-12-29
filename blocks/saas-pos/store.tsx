"use client";

import { createContext, type Dispatch, type ReactNode, useContext, useReducer } from "react";
import {
  clock,
  evenly,
  item,
  type Line,
  OPENING,
  OPENING_DRAWER,
  pick,
  tableAt,
  totalOf,
  unitsOf,
} from "./data";

export type Method = "cash" | "card";
export type Sale = {
  no: number;
  time: string;
  table: string;
  lines: Line[];
  /** Set when the bill was shared evenly: the whole bill, and which part this is. */
  part?: { of: number; label: string };
  guest?: string;
  amount: number;
  method: Method;
  given: number;
};

export type State = {
  turn: number;
  lines: Line[];
  view: "order" | "split" | "cash" | "card" | "done";
  guests: number;
  byItem: boolean;
  owner: Record<string, number>;
  paid: number[];
  payer: number;
  sales: Sale[];
  drawer: number[];
};

export type Action =
  | { do: "add"; id: string; by: number }
  | { do: "note"; id: string; note: string }
  | { do: "view"; view: State["view"]; payer?: number }
  | { do: "guests"; guests: number }
  | { do: "byItem"; on: boolean }
  | { do: "owner"; key: string }
  | { do: "pay"; method: Method; given: number }
  | { do: "next" };

/** The receipt already hanging out of the printer when the page opens. */
export const LAST_SALE: Sale = {
  no: OPENING.receipts,
  time: "14:02",
  table: "Table four",
  lines: [
    { id: "flat", qty: 1, note: "Oat milk" },
    { id: "carrot", qty: 1, note: "" },
  ],
  amount: 730,
  method: "card",
  given: 730,
};

const start = (turn: number) => ({
  turn,
  lines: tableAt(turn).lines,
  view: "order" as const,
  guests: 1,
  byItem: false,
  owner: {},
  paid: [],
  payer: 0,
});

const FIRST: State = { ...start(0), sales: [], drawer: OPENING_DRAWER };

export const ownerOf = (st: State, unit: { key: string; i: number }) =>
  (st.owner[unit.key] ?? unit.i) % st.guests;

export function sharesOf(st: State): number[] {
  if (!st.byItem) return evenly(totalOf(st.lines), st.guests);
  const out = Array.from({ length: st.guests }, () => 0);
  for (const u of unitsOf(st.lines)) out[ownerOf(st, u)] += item(u.id).price;
  return out;
}

function linesOf(st: State, guest: number): Line[] {
  const mine = unitsOf(st.lines).filter((u) => ownerOf(st, u) === guest);
  return st.lines
    .map((l) => ({ ...l, qty: mine.filter((u) => u.id === l.id).length }))
    .filter((l) => l.qty > 0);
}

function pay(st: State, method: Method, given: number): State {
  const shares = sharesOf(st);
  const amount = shares[st.payer];
  if (!amount || st.paid.includes(st.payer)) return st;
  const back = method === "cash" ? pick(given - amount, st.drawer) : null;
  const into = method === "cash" ? pick(given) : null;
  if (method === "cash" && !(back && into)) return st;
  const split = st.guests > 1;
  const label = `${st.payer + 1} of ${st.guests}`;
  const paid = [...st.paid, st.payer];
  const sale: Sale = {
    no: OPENING.receipts + st.sales.length + 1,
    time: clock(st.sales.length),
    table: tableAt(st.turn).name,
    lines: split && st.byItem ? linesOf(st, st.payer) : st.lines,
    part: split && !st.byItem ? { of: totalOf(st.lines), label } : undefined,
    guest: split && st.byItem ? label : undefined,
    amount,
    method,
    given,
  };
  return {
    ...st,
    paid,
    sales: [...st.sales, sale],
    drawer: back && into ? st.drawer.map((n, i) => n + into[i] - back[i]) : st.drawer,
    view: shares.every((v, i) => !v || paid.includes(i)) ? "done" : "split",
  };
}

function reduce(st: State, a: Action): State {
  switch (a.do) {
    case "add": {
      if (st.view !== "order") return st;
      const has = st.lines.some((l) => l.id === a.id);
      const lines = has
        ? st.lines.map((l) => (l.id === a.id ? { ...l, qty: Math.min(l.qty + a.by, 20) } : l))
        : [...st.lines, { id: a.id, qty: 1, note: "" }];
      return { ...st, lines: lines.filter((l) => l.qty > 0) };
    }
    case "note":
      return {
        ...st,
        lines: st.lines.map((l) => (l.id === a.id ? { ...l, note: a.note } : l)),
      };
    case "view": {
      if (a.view === "order")
        return st.paid.length ? st : { ...st, view: "order", guests: 1, payer: 0, owner: {} };
      const guests = a.view === "split" ? Math.max(2, st.guests) : st.guests;
      return { ...st, view: a.view, guests, payer: a.payer ?? 0 };
    }
    case "guests":
      return st.paid.length ? st : { ...st, guests: a.guests, owner: {} };
    case "byItem":
      return st.paid.length ? st : { ...st, byItem: a.on };
    case "owner": {
      if (st.paid.length) return st;
      const unit = unitsOf(st.lines).find((u) => u.key === a.key);
      return unit
        ? { ...st, owner: { ...st.owner, [a.key]: (ownerOf(st, unit) + 1) % st.guests } }
        : st;
    }
    case "pay":
      return pay(st, a.method, a.given);
    case "next":
      return { ...st, ...start(st.turn + 1) };
  }
}

const Store = createContext<[State, Dispatch<Action>] | null>(null);

export function DayProvider({ children }: { children: ReactNode }) {
  const value = useReducer(reduce, FIRST);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export function useDay() {
  const v = useContext(Store);
  if (!v) throw new Error("useDay needs a DayProvider around it");
  return v;
}

/** Everything the closing needs, added up from the same sales the till made. */
export function sumsOf(st: State) {
  const by = (m: Method) =>
    st.sales.filter((x) => x.method === m).reduce((n, x) => n + x.amount, 0);
  const cash = OPENING.cash + by("cash");
  const card = OPENING.card + by("card");
  return {
    cash,
    card,
    total: cash + card,
    mine: by("cash") + by("card"),
    receipts: OPENING.receipts + st.sales.length,
  };
}
