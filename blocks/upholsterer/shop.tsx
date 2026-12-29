"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Fabric, type Filling, fabricOf, type Piece, pieceOf, pounds, sums } from "./data";
import s from "./upholsterer.module.css";

export const ENVELOPE_SIZE = 5;

type Shop = {
  fabric: Fabric;
  setFabric: (id: string) => void;
  piece: Piece;
  setPiece: (id: string) => void;
  metres: number;
  setMetres: (metres: number) => void;
  filling: Filling;
  setFilling: (filling: Filling) => void;
  samples: string[];
  toggleSample: (id: string) => void;
  sum: ReturnType<typeof sums>;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

/** The chosen cloth, piece, metres, filling and samples, shared by every section. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [fabricId, setFabric] = useState("tollgate");
  const [pieceId, setPieceId] = useState("arm");
  const [metres, setMetres] = useState(5);
  const [filling, setFilling] = useState<Filling>("hair");
  const [samples, setSamples] = useState(["tollgate", "drover", "lagoon"]);

  const shop = useMemo<Shop>(() => {
    const fabric = fabricOf(fabricId);
    const piece = pieceOf(pieceId);
    return {
      fabric,
      setFabric,
      piece,
      setPiece: (id) => {
        setPieceId(id);
        setMetres(pieceOf(id).metres);
      },
      metres,
      setMetres,
      filling,
      setFilling,
      samples,
      toggleSample: (id) =>
        setSamples((list) => {
          if (list.includes(id)) return list.filter((x) => x !== id);
          return list.length < ENVELOPE_SIZE ? [...list, id] : list;
        }),
      sum: sums(piece, fabric, metres, filling),
    };
  }, [fabricId, pieceId, metres, filling, samples]);

  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}

export function HeaderQuote() {
  const { piece, sum } = useShop();
  return (
    <a className={s.headerQuote} href="#quote">
      <span>{piece.name}</span> <b>{pounds(sum.total)}</b>
    </a>
  );
}
