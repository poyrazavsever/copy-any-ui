"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Pattern, sumUp, type Tile, tileOf } from "./tiles";

type Floor = {
  tile: Tile;
  setTile: (id: string) => void;
  pattern: Pattern;
  setPattern: (pattern: Pattern) => void;
  joint: string;
  setJoint: (id: string) => void;
  /** Both sides in whole centimetres. */
  width: number;
  setWidth: (cm: number) => void;
  length: number;
  setLength: (cm: number) => void;
  sum: ReturnType<typeof sumUp>;
};

const FloorContext = createContext<Floor | null>(null);

export function FloorProvider({ children }: { children: ReactNode }) {
  const [tileId, setTile] = useState("harbour");
  const [pattern, setPattern] = useState<Pattern>("herringbone");
  const [joint, setJoint] = useState("white");
  const [width, setWidth] = useState(300);
  const [length, setLength] = useState(400);

  const value = useMemo(() => {
    const tile = tileOf(tileId);
    return {
      tile,
      setTile,
      pattern,
      setPattern,
      joint,
      setJoint,
      width,
      setWidth,
      length,
      setLength,
      sum: sumUp(width, length, tile, pattern),
    };
  }, [tileId, pattern, joint, width, length]);

  return <FloorContext.Provider value={value}>{children}</FloorContext.Provider>;
}

export function useFloor() {
  const floor = useContext(FloorContext);
  if (!floor) throw new Error("useFloor needs a FloorProvider above it");
  return floor;
}
