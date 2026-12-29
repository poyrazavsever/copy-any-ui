"use client";

import { createContext, type ReactNode, useContext, useMemo, useReducer } from "react";
import { KINDS, type KindId, kindOf, piecePrice, type SizeId, sizeOf } from "./data";

export type Item = {
  id: number;
  kind: KindId;
  /** Milliseconds before it slides in. */
  wait: number;
  /** Pieces that are there when the page opens only settle a little. */
  settle?: boolean;
};

export type RibbonId = "pink" | "white" | "honey";

type State = {
  size: SizeId;
  items: Item[];
  next: number;
  lid: boolean;
  ribbon: RibbonId;
  card: string;
  say: string;
  /** A new turn lets the syrup glint, after `wait`; `only` limits it to one piece. */
  glint: { turn: number; wait: number; only?: number };
};

type Action =
  | { do: "add"; kind: KindId }
  | { do: "less"; kind: KindId }
  | { do: "take"; id: number }
  | { do: "fill" }
  | { do: "empty" }
  | { do: "swap" }
  | { do: "size"; size: SizeId }
  | { do: "lid"; on: boolean }
  | { do: "ribbon"; ribbon: RibbonId }
  | { do: "card"; card: string };

const ROW_MS = 210;
const COL_MS = 38;

const FIRST: KindId[] = [
  ...Array<KindId>(8).fill("square"),
  ...Array<KindId>(8).fill("nest"),
  ...Array<KindId>(5).fill("carrot"),
];

const start: State = {
  size: "middle",
  items: FIRST.map((kind, i) => ({
    id: i,
    kind,
    wait: Math.floor(i / 8) * 140 + (i % 8) * 22,
    settle: true,
  })),
  next: FIRST.length,
  lid: false,
  ribbon: "pink",
  card: "For all of you. Hide one for later.",
  say: "",
  glint: { turn: 0, wait: 750 },
};

const drop = (state: State, index: number): State => {
  if (index < 0) return state;
  return {
    ...state,
    lid: false,
    items: state.items.filter((_, i) => i !== index),
    say: `${kindOf(state.items[index].kind).name} taken out.`,
  };
};

function reduce(state: State, a: Action): State {
  const { cols, rows } = sizeOf(state.size);
  const places = cols * rows;
  const turn = state.glint.turn + 1;

  switch (a.do) {
    case "add": {
      if (state.items.length >= places) {
        return { ...state, say: "The box is full. Take a piece out or choose a larger box." };
      }
      const id = state.next;
      const full = state.items.length + 1 === places;
      return {
        ...state,
        lid: false,
        next: id + 1,
        items: [...state.items, { id, kind: a.kind, wait: 0 }],
        say: `${kindOf(a.kind).name} added.${full ? " The box is full." : ""}`,
        glint: { turn, wait: 480, only: full ? undefined : id },
      };
    }
    case "less":
      return drop(
        state,
        state.items.findLastIndex((i) => i.kind === a.kind),
      );
    case "take":
      return drop(
        state,
        state.items.findIndex((i) => i.id === a.id),
      );
    case "fill": {
      // Rows that are begun go on with the same kind; new rows take kinds the box does not have yet.
      const from = state.items.length;
      const used = new Set(state.items.map((i) => i.kind));
      const order = [
        ...KINDS.filter((k) => !used.has(k.id)),
        ...KINDS.filter((k) => used.has(k.id)),
      ];
      const items = [...state.items];
      let fresh = 0;
      for (let i = from; i < places; i++) {
        const kind = i % cols ? items[i - 1].kind : order[fresh++ % order.length].id;
        items.push({
          id: state.next + i - from,
          kind,
          wait: (Math.floor(i / cols) - Math.floor(from / cols)) * ROW_MS + (i % cols) * COL_MS,
        });
      }
      return {
        ...state,
        lid: false,
        items,
        next: state.next + places - from,
        say: "The box is full.",
        glint: { turn, wait: (items.at(-1)?.wait ?? 0) + 480 },
      };
    }
    case "empty":
      return { ...state, lid: false, items: [], say: "The box is empty." };
    case "swap": {
      let n = 0;
      const items = state.items.map((item) => {
        if (!kindOf(item.kind).cream) return item;
        const kind: KindId = item.kind === "square" ? "diamond" : "fingers";
        return { id: state.next + n, kind, wait: n++ * COL_MS };
      });
      return {
        ...state,
        items,
        next: state.next + n,
        say: "Swapped. This box can travel.",
        glint: { turn, wait: n * COL_MS + 480 },
      };
    }
    case "size": {
      const to = sizeOf(a.size);
      const items = state.items.slice(0, to.cols * to.rows);
      const back = state.items.length - items.length;
      return {
        ...state,
        size: a.size,
        lid: false,
        items,
        say: back
          ? `${back} ${back === 1 ? "piece" : "pieces"} went back on the counter.`
          : `${to.name} box, ${to.cols * to.rows} places.`,
        glint: { turn, wait: 700 },
      };
    }
    case "lid":
      return { ...state, lid: a.on, say: a.on ? "The lid is on." : "The box is open." };
    case "ribbon":
      return { ...state, ribbon: a.ribbon };
    case "card":
      return { ...state, card: a.card };
  }
}

type Box = State & {
  places: number;
  grams: number;
  price: number;
  count: (kind: KindId) => number;
  act: (a: Action) => void;
};

const Context = createContext<Box | null>(null);

export function BoxProvider({ children }: { children: ReactNode }) {
  const [state, act] = useReducer(reduce, start);
  const box = useMemo<Box>(() => {
    const { cols, rows } = sizeOf(state.size);
    const kinds = state.items.map((i) => kindOf(i.kind));
    return {
      ...state,
      places: cols * rows,
      grams: kinds.reduce((sum, k) => sum + k.grams, 0),
      price: kinds.reduce((sum, k) => sum + piecePrice(k), 0),
      count: (kind) => state.items.filter((i) => i.kind === kind).length,
      act,
    };
  }, [state]);
  return <Context value={box}>{children}</Context>;
}

export function useBox() {
  const box = useContext(Context);
  if (!box) throw new Error("useBox needs a BoxProvider");
  return box;
}
