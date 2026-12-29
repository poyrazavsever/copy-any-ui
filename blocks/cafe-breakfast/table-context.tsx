"use client";

import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { type Action, type DishId, reducer, START, type Table } from "./table";

type Shared = { table: Table; dishes: DishId[]; send: Dispatch<Action> };

const TableContext = createContext<Shared | null>(null);

/** The round table is shared: the sets fill it and the request form reads it. */
export function TableProvider({ children }: { children: ReactNode }) {
  const [table, send] = useReducer(reducer, START);
  const value = useMemo(
    () => ({ table, send, dishes: table.plates.filter((p) => !p.leaving).map((p) => p.dish) }),
    [table],
  );
  return <TableContext value={value}>{children}</TableContext>;
}

export function useTable() {
  const shared = useContext(TableContext);
  if (!shared) throw new Error("useTable needs a TableProvider above it");
  return shared;
}
