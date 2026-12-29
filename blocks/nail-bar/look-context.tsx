"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import type { DayId, ExtraId, Look, PersonId, SkinId } from "./studio";

type State = Look & {
  skin: SkinId;
  person: PersonId | "anyone";
  day: DayId | null;
  at: number | null;
};

export const START: State = {
  skin: "brown",
  shape: "round",
  length: "medium",
  polish: "cherry-stone",
  tidy: false,
  extras: [],
  person: "anyone",
  day: null,
  at: null,
};

type Value = State & { set: (patch: Partial<State>) => void; toggle: (id: ExtraId) => void };
const Context = createContext<Value | null>(null);

export function LookProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(START);
  const set = useCallback((patch: Partial<State>) => setState((s) => ({ ...s, ...patch })), []);
  const toggle = useCallback(
    (id: ExtraId) =>
      setState((s) => ({
        ...s,
        extras: s.extras.includes(id) ? s.extras.filter((e) => e !== id) : [...s.extras, id],
      })),
    [],
  );
  const value = useMemo(() => ({ ...state, set, toggle }), [state, set, toggle]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useLook() {
  const value = useContext(Context);
  if (!value) throw new Error("useLook needs a LookProvider");
  return value;
}
