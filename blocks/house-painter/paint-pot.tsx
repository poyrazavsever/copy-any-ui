"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { onColour, type Paint, paint } from "./data";
import s from "./house-painter.module.css";

export type Part = "walls" | "ceiling" | "woodwork";

type Pot = {
  walls: Paint;
  before: Paint;
  /** Counts the repaints, so each one starts the roller again. */
  turn: number;
  ceiling: Paint;
  woodwork: Paint;
  brush: (part: Part, id: string) => void;
};

const Context = createContext<Pot | null>(null);

/** Holds the colours and is the root of the page, so that everything takes the colour of the wall. */
export function PaintPot({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [wall, setWall] = useState({ now: "fog", before: "fog", turn: 0 });
  const [ceiling, setCeiling] = useState("plain");
  const [woodwork, setWoodwork] = useState("plain");
  const touched = useRef(false);

  const pot = useMemo<Pot>(
    () => ({
      walls: paint(wall.now),
      before: paint(wall.before),
      turn: wall.turn,
      ceiling: paint(ceiling),
      woodwork: paint(woodwork),
      brush: (part, id) => {
        touched.current = true;
        if (part === "ceiling") setCeiling(id);
        else if (part === "woodwork") setWoodwork(id);
        else setWall((w) => (w.now === id ? w : { now: id, before: w.now, turn: w.turn + 1 }));
      },
    }),
    [wall, ceiling, woodwork],
  );

  // The first wall is painted without asking, to show what the card does.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = setTimeout(
      () => {
        if (!touched.current) setWall({ now: "pear", before: "fog", turn: 1 });
      },
      still ? 0 : 900,
    );
    return () => clearTimeout(wait);
  }, []);

  const { hex } = pot.walls;
  return (
    <Context.Provider value={pot}>
      <div
        className={s.root}
        style={
          { ...theme, "--page-accent": hex, "--page-accent-fg": onColour(hex) } as CSSProperties
        }
      >
        {children}
      </div>
    </Context.Provider>
  );
}

export function usePaint() {
  const pot = useContext(Context);
  if (!pot) throw new Error("usePaint needs a PaintPot around it");
  return pot;
}
