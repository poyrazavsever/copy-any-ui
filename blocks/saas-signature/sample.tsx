"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Dab } from "./ink";

export type Signed = {
  how: "drawn" | "typed";
  strokes: Dab[][];
  name: string;
  /** Seconds between opening the page and signing. */
  after: number;
};

type Sample = {
  signed: Signed | null;
  sign: (what: Omit<Signed, "after">) => void;
  reset: () => void;
};

const Context = createContext<Sample | null>(null);

/** Holds the one sample order: the hero signs it, the record section reads it. */
export function SampleProvider({ children }: { children: ReactNode }) {
  const [signed, setSigned] = useState<Signed | null>(null);
  const opened = useRef(0);

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  const value = useMemo<Sample>(
    () => ({
      signed,
      sign: (what) =>
        setSigned({ ...what, after: Math.max(1, (performance.now() - opened.current) / 1000) }),
      reset: () => setSigned(null),
    }),
    [signed],
  );
  return <Context value={value}>{children}</Context>;
}

export function useSample() {
  const value = useContext(Context);
  if (!value) throw new Error("useSample needs a SampleProvider");
  return value;
}
