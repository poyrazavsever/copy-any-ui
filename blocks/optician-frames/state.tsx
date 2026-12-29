"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { FACES, type Face } from "./faces";
import { COLOURS, type Colour, FRAMES, type Frame, LENSES, type Lens } from "./frames";

type Shop = {
  frame: Frame;
  setFrame: (f: Frame) => void;
  colour: Colour;
  setColour: (c: Colour) => void;
  face: Face;
  setFace: (f: Face) => void;
  lens: Lens;
  setLens: (l: Lens) => void;
  kept: boolean;
  setKept: (k: boolean) => void;
  total: number;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

/** The one pair being put together: frame, colour, lens. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [frame, setFrame] = useState<Frame>(FRAMES[0]);
  const [colour, setColour] = useState<Colour>(COLOURS[0]);
  const [face, setFace] = useState<Face>(FACES[0]);
  const [lens, setLens] = useState<Lens>(LENSES[0]);
  const [kept, setKept] = useState(false);
  const shop = useMemo(
    () => ({
      frame,
      setFrame,
      colour,
      setColour,
      face,
      setFace,
      lens,
      setLens,
      kept,
      setKept,
      total: frame.price + lens.price,
    }),
    [frame, colour, face, lens, kept],
  );
  return <Context.Provider value={shop}>{children}</Context.Provider>;
}
