"use client";

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react";

type Store = { day: number; setDay: (day: number) => void };
const Context = createContext<Store | null>(null);

export function useDay() {
  const store = useContext(Context);
  if (!store) throw new Error("useDay needs the Month around it");
  return store;
}

const FIRST = 11;
const REST = 14;

/** The day the whole page looks at. On arrival three evenings pass by, unless somebody takes over. */
export function Month({ children }: { children: ReactNode }) {
  const [day, set] = useState(FIRST);
  const timer = useRef(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let at = FIRST;
    function next() {
      at += 1;
      set(at);
      if (at < REST) timer.current = window.setTimeout(next, 750);
    }
    timer.current = window.setTimeout(next, 900);
    return () => clearTimeout(timer.current);
  }, []);

  function setDay(next: number) {
    clearTimeout(timer.current);
    set(next);
  }

  return <Context value={{ day, setDay }}>{children}</Context>;
}
