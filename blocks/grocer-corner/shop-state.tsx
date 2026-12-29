"use client";

import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./grocer-corner.module.css";
import { byId, MINIMUM, USUAL, zoneOf } from "./products";

type Unit = { key: string; id: string };

type Shop = {
  units: Unit[];
  count: (id: string) => number;
  goods: number;
  street: string;
  fee: number | undefined;
  minutes: number | undefined;
  missing: number;
  open: boolean;
  said: string;
  /** False until the first thing moves, so nothing animates on arrival. */
  live: RefObject<boolean>;
  take: (ids: string[]) => void;
  putBack: (id: string) => void;
  takeUsual: () => void;
  empty: () => void;
  setStreet: (street: string) => void;
  setOpen: (open: boolean) => void;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider around it");
  return shop;
}

/** Sends a copy of the front pack from its place on the shelf to the basket, in one throw. */
function fly(root: HTMLElement, layer: HTMLElement, id: string, delay: number) {
  const pack = root.querySelector<SVGElement>(`[data-slot="${id}"] [data-depth="0"] svg`);
  const goal = [...root.querySelectorAll<HTMLElement>("[data-goal]")].find(
    (el) => el.offsetWidth > 0 && getComputedStyle(el).visibility !== "hidden",
  );
  if (!pack || !goal) return;
  const a = pack.getBoundingClientRect();
  const b = goal.getBoundingClientRect();
  if (a.bottom < 0 || a.top > innerHeight || a.right < 0 || a.left > innerWidth) return;

  const outer = document.createElement("div");
  const inner = document.createElement("div");
  outer.className = s.flying;
  outer.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  inner.append(pack.cloneNode(true));
  outer.append(inner);
  layer.append(outer);

  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + b.height / 2 - a.top - a.height / 2;
  const lift = Math.min(0, y) - 46;
  const timing = { duration: 620, delay, fill: "both" as const };
  outer.animate(
    [
      { transform: "none", easing: "cubic-bezier(0.5, 0, 0.7, 0.6)" },
      { transform: `translateX(${x}px)` },
    ],
    timing,
  );
  const drop = inner.animate(
    [
      { transform: "none", opacity: 1, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
      {
        transform: `translateY(${lift}px) scale(0.9)`,
        opacity: 1,
        offset: 0.45,
        easing: "cubic-bezier(0.6, 0, 0.9, 0.7)",
      },
      { transform: `translateY(${y}px) scale(0.45)`, opacity: 1, offset: 0.96 },
      { transform: `translateY(${y}px) scale(0.45)`, opacity: 0 },
    ],
    timing,
  );
  drop.onfinish = () => outer.remove();
  drop.oncancel = () => outer.remove();
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [street, setStreet] = useState("");
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const serial = useRef(0);
  const live = useRef(false);
  const holder = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  const count = useCallback((id: string) => units.filter((u) => u.id === id).length, [units]);

  const take = useCallback(
    (ids: string[]) => {
      const allowed = ids.filter((id) => count(id) < byId[id].stock);
      if (!allowed.length) return;
      live.current = true;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && holder.current) {
        for (const [i, id] of allowed.entries()) {
          if (layer.current) fly(holder.current, layer.current, id, i * 70);
        }
      }
      setUnits((now) => [
        ...now,
        ...allowed.map((id) => {
          serial.current += 1;
          return { id, key: `${id}-${serial.current}` };
        }),
      ]);
      setSaid(
        allowed.length === 1
          ? `${byId[allowed[0]].name} is in your basket`
          : `${allowed.length} things are in your basket`,
      );
    },
    [count],
  );

  const putBack = useCallback((id: string) => {
    live.current = true;
    setUnits((now) => {
      const at = now.findLastIndex((u) => u.id === id);
      return at < 0 ? now : now.filter((_, i) => i !== at);
    });
    setSaid(`${byId[id].name} is back on the shelf`);
  }, []);

  const shop = useMemo<Shop>(() => {
    const goods = units.reduce((sum, u) => sum + byId[u.id].price, 0);
    const zone = zoneOf(street);
    return {
      units,
      count,
      goods,
      street,
      fee: zone?.fee,
      minutes: zone?.minutes,
      missing: Math.max(0, MINIMUM - goods),
      open,
      said,
      live,
      take,
      putBack,
      takeUsual: () => take(USUAL.filter((id) => count(id) === 0)),
      empty: () => {
        live.current = true;
        setUnits([]);
      },
      setStreet,
      setOpen,
    };
  }, [units, count, street, open, said, take, putBack]);

  return (
    <Context.Provider value={shop}>
      <div ref={holder}>
        {children}
        <div ref={layer} className={s.layer} aria-hidden="true" />
        <p className={s.hidden} aria-live="polite">
          {said}
        </p>
      </div>
    </Context.Provider>
  );
}
