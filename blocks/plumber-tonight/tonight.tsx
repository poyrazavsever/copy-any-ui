"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FaultId } from "./data";

type Tonight = {
  fault: FaultId;
  pickFault: (id: FaultId) => void;
  /** Where the valve is heading: true is shut. */
  shut: boolean;
  turnValve: (shut: boolean) => void;
  /** 0 is fully open, 1 is fully shut. For dragging. */
  holdValve: (at: number) => void;
  valveAt: () => number;
  /** Called with every position of the valve, without rendering. */
  onValve: (fn: (at: number) => void) => () => void;
  /** Is there still water at the far end of the pipe? */
  endWet: boolean;
  setEndWet: (wet: boolean) => void;
  hour: number;
  setHour: (hour: number) => void;
  district: number;
  setDistrict: (index: number) => void;
};

const Context = createContext<Tonight | null>(null);

export const useTonight = () => {
  const value = useContext(Context);
  if (!value) throw new Error("useTonight needs TonightProvider");
  return value;
};

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function TonightProvider({ children }: { children: ReactNode }) {
  const [fault, setFault] = useState<FaultId>("burst");
  const [shut, setShut] = useState(false);
  const [endWet, setEndWet] = useState(true);
  const [hour, setHour] = useState(19);
  const [district, setDistrict] = useState(1);
  const at = useRef(0);
  const frame = useRef(0);
  const listeners = useRef(new Set<(at: number) => void>());

  const move = useCallback((next: number) => {
    at.current = next;
    for (const fn of listeners.current) fn(next);
  }, []);

  const holdValve = useCallback(
    (next: number) => {
      cancelAnimationFrame(frame.current);
      move(Math.min(1, Math.max(0, next)));
    },
    [move],
  );

  const turnValve = useCallback(
    (next: boolean) => {
      cancelAnimationFrame(frame.current);
      setShut(next);
      const from = at.current;
      const to = next ? 1 : 0;
      if (calm() || from === to) return move(to);
      const length = 350 + 750 * Math.abs(to - from);
      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / length);
        // A hand on a wheel: gets going, then slows as the valve seats.
        const eased = t < 0.35 ? 2.2 * t * t : 1 - (1 - t) ** 2.6 * 2.239;
        move(from + (to - from) * Math.min(1, eased));
        if (t < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [move],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const value = useMemo<Tonight>(
    () => ({
      fault,
      pickFault: (id) => {
        if (id === fault) return;
        setFault(id);
        turnValve(false);
      },
      shut,
      turnValve,
      holdValve,
      valveAt: () => at.current,
      onValve: (fn) => {
        listeners.current.add(fn);
        fn(at.current);
        return () => listeners.current.delete(fn);
      },
      endWet,
      setEndWet,
      hour,
      setHour,
      district,
      setDistrict,
    }),
    [fault, shut, turnValve, holdValve, endWet, hour, district],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
