"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { PlaceId } from "./data";

type Roof = {
  chosen: PlaceId;
  choose: (id: PlaceId) => void;
  mended: PlaceId[];
  toggle: (id: PlaceId) => void;
  /** What the booking form is about, empty when the visitor is not sure. */
  about: PlaceId | "";
  setAbout: (id: PlaceId | "") => void;
};

const RoofContext = createContext<Roof | null>(null);

export function RoofProvider({ children }: { children: ReactNode }) {
  const [chosen, choose] = useState<PlaceId>("tile");
  const [mended, setMended] = useState<PlaceId[]>([]);
  const [about, setAbout] = useState<PlaceId | "">("");
  const toggle = (id: PlaceId) =>
    setMended((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  return (
    <RoofContext value={{ chosen, choose, mended, toggle, about, setAbout }}>
      {children}
    </RoofContext>
  );
}

export function useRoof() {
  const roof = useContext(RoofContext);
  if (!roof) throw new Error("useRoof needs a RoofProvider");
  return roof;
}
