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
import { type Part, priceOf, type Quality, type Year } from "./data";

type Shop = {
  part: Part;
  year: Year;
  quality: Quality;
  price: number;
  /** The phone is spread out in its layers. */
  open: boolean;
  /** Parts that are whole. A part leaves the list when you touch it and returns once swapped. */
  whole: Record<Part, boolean>;
  /** Counts the swaps of each part, so a second swap starts with a broken one again. */
  runs: Record<Part, number>;
  touch: (part: Part) => void;
  choose: (part: Part) => void;
  close: () => void;
  setYear: (year: Year) => void;
  setQuality: (quality: Quality) => void;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [part, setPart] = useState<Part>("screen");
  const [year, setYear] = useState<Year>("mid");
  const [quality, setQuality] = useState<Quality>("original");
  const [open, setOpen] = useState(false);
  const [whole, setWhole] = useState<Record<Part, boolean>>({
    screen: false,
    battery: true,
    camera: true,
    port: true,
    back: true,
    water: true,
  });
  const [runs, setRuns] = useState<Record<Part, number>>({
    screen: 0,
    battery: 0,
    camera: 0,
    port: 0,
    back: 0,
    water: 0,
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const touch = useCallback(
    (next: Part) => {
      clearTimeout(timer.current);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPart(next);
      setRuns((r) => ({ ...r, [next]: r[next] + 1 }));
      // Whatever was half-way through a swap is finished; only the touched part is broken.
      setWhole({
        screen: true,
        battery: true,
        camera: true,
        port: true,
        back: true,
        water: true,
        [next]: false,
      });
      timer.current = setTimeout(
        () => setWhole((w) => ({ ...w, [next]: true })),
        still ? 60 : open ? 420 : 980,
      );
      setOpen(true);
    },
    [open],
  );

  const close = useCallback(() => setOpen(false), []);

  const shop = useMemo(
    () => ({
      part,
      year,
      quality,
      price: priceOf(part, year, quality),
      open,
      whole,
      runs,
      touch,
      choose: setPart,
      close,
      setYear,
      setQuality,
    }),
    [part, year, quality, open, whole, runs, touch, close],
  );
  return <Context value={shop}>{children}</Context>;
}
