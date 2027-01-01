"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Room, type RoomId, room } from "./data";
import { playClap } from "./wave";

export type Clap = { count: number; at?: [number, number]; delay: number };

type Clapper = {
  sound: boolean;
  setSound: (on: boolean) => void;
  /** The last clap in every room; a higher count starts the rings again. */
  claps: Record<RoomId, Clap>;
  clap: (rooms: { id: RoomId; delay?: number; at?: [number, number] }[], silent?: boolean) => void;
  picked: RoomId;
  pick: (id: RoomId) => void;
};

const Context = createContext<Clapper | null>(null);
const NONE: Clap = { count: 0, delay: 0 };

export function ClapperProvider({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState(true);
  const loud = useRef(true);
  const [claps, setClaps] = useState<Record<RoomId, Clap>>({
    slip: NONE,
    boiler: NONE,
    rope: NONE,
  });
  const [picked, pick] = useState<RoomId>("slip");

  const clap = useCallback<Clapper["clap"]>((rooms, silent) => {
    setClaps((c) => {
      const next = { ...c };
      for (const r of rooms)
        next[r.id] = { count: c[r.id].count + 1, delay: r.delay ?? 0, at: r.at };
      return next;
    });
    if (silent || !loud.current) return;
    for (const r of rooms) playClap((room(r.id) as Room).echo, r.delay ?? 0);
  }, []);

  const value = useMemo(
    () => ({
      sound,
      setSound: (on: boolean) => {
        loud.current = on;
        setSound(on);
      },
      claps,
      clap,
      picked,
      pick,
    }),
    [sound, claps, clap, picked],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useClapper() {
  const c = useContext(Context);
  if (!c) throw new Error("useClapper needs a ClapperProvider around it");
  return c;
}
