"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type LaneId, lanes, swimming } from "./lido";

type Pool = {
  hour: number;
  setHour: (hour: number) => void;
  /** The lane and hour you asked for. */
  mine: { lane: LaneId; hour: number } | null;
  swim: (lane: LaneId) => void;
  leave: () => void;
  /** Caps in each lane now, yours included. */
  caps: number[];
};

const PoolContext = createContext<Pool | null>(null);

export function PoolProvider({ children }: { children: ReactNode }) {
  const [hour, setHour] = useState(10);
  const [mine, setMine] = useState<Pool["mine"]>(null);
  const pool = useMemo<Pool>(
    () => ({
      hour,
      setHour,
      mine,
      swim: (lane) => setMine({ lane, hour }),
      leave: () => setMine(null),
      caps: lanes.map(
        (l, i) => swimming(hour, i) + (mine?.lane === l.id && mine.hour === hour ? 1 : 0),
      ),
    }),
    [hour, mine],
  );
  return <PoolContext value={pool}>{children}</PoolContext>;
}

export function usePool() {
  const pool = useContext(PoolContext);
  if (!pool) throw new Error("usePool needs a PoolProvider");
  return pool;
}
