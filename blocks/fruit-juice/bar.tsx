"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import s from "./fruit-juice.module.css";
import { type FruitKey, MAX_PARTS, mixColour, type SizeKey, spread, wear } from "./juice";

export type Part = { id: number; key: FruitKey };
export type Saved = { keys: FruitKey[]; yoghurt: boolean; size: SizeKey };

type Glass = { parts: Part[]; yoghurt: boolean; size: SizeKey; blended: boolean; next: number };

export const FIRST: Part[] = spread([
  ["beetroot", 1],
  ["orange", 3],
]).map((key, id) => ({ id, key }));

const START: Glass = { parts: FIRST, yoghurt: false, size: "regular", blended: false, next: 10 };
const STORE = "loud-pulp-number-7";

type Bar = Glass & {
  keys: FruitKey[];
  juice: string;
  saved: Saved | null;
  isSaved: boolean;
  add: (key: FruitKey) => void;
  remove: (id: number) => void;
  setSize: (size: SizeKey) => void;
  setYoghurt: (on: boolean) => void;
  blend: () => void;
  empty: () => void;
  /** Pours a whole recipe and blends it. */
  pour: (keys: FruitKey[], yoghurt?: boolean, size?: SizeKey) => void;
  save: () => void;
};

const Ctx = createContext<Bar | null>(null);

export function useBar() {
  const bar = useContext(Ctx);
  if (!bar) throw new Error("useBar needs a JuiceBar around it");
  return bar;
}

const same = (a: Saved | null, keys: FruitKey[], yoghurt: boolean, size: SizeKey) =>
  !!a && a.yoghurt === yoghurt && a.size === size && a.keys.join() === keys.join();

export function JuiceBar({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [glass, setGlass] = useState<Glass>(START);
  const [saved, setSaved] = useState<Saved | null>(null);

  useEffect(() => {
    try {
      const found = JSON.parse(localStorage.getItem(STORE) ?? "null") as Saved | null;
      if (found?.keys?.length) setSaved(found);
    } catch {
      // A private window simply starts without a saved mix.
    }
  }, []);

  const bar = useMemo<Bar>(() => {
    const keys = glass.parts.map((p) => p.key);
    return {
      ...glass,
      keys,
      juice: mixColour(keys, glass.yoghurt),
      saved,
      isSaved: glass.blended && same(saved, keys, glass.yoghurt, glass.size),
      add: (key) =>
        setGlass((g) =>
          g.parts.length >= MAX_PARTS
            ? g
            : { ...g, parts: [...g.parts, { id: g.next, key }], next: g.next + 1, blended: false },
        ),
      remove: (id) =>
        setGlass((g) => ({ ...g, parts: g.parts.filter((p) => p.id !== id), blended: false })),
      setSize: (size) => setGlass((g) => ({ ...g, size })),
      setYoghurt: (yoghurt) => setGlass((g) => ({ ...g, yoghurt })),
      blend: () => setGlass((g) => ({ ...g, blended: g.parts.length > 0 })),
      empty: () => setGlass((g) => ({ ...g, parts: [], blended: false })),
      pour: (list, yoghurt = false, size) =>
        setGlass((g) => ({
          parts: list.map((key, i) => ({ id: g.next + i, key })),
          next: g.next + list.length,
          yoghurt,
          size: size ?? g.size,
          blended: true,
        })),
      save: () => {
        const mine = { keys, yoghurt: glass.yoghurt, size: glass.size };
        setSaved(mine);
        try {
          localStorage.setItem(STORE, JSON.stringify(mine));
        } catch {
          // Kept for this visit only.
        }
      },
    };
  }, [glass, saved]);

  const look = wear(bar.juice);
  const style = {
    ...theme,
    "--mix-bg": look.bg,
    "--mix-fg": look.ink,
    "--mix-pale": look.pale,
    "--mix-deep": look.deep,
  } as CSSProperties;

  return (
    <Ctx.Provider value={bar}>
      <div className={s.root} style={style} id="top">
        {children}
      </div>
    </Ctx.Provider>
  );
}
