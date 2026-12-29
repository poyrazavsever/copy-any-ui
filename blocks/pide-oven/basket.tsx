"use client";

import { ShoppingBag } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import s from "./pide-oven.module.css";
import {
  BRANCHES,
  type Branch,
  type BranchId,
  minutesFor,
  pounds,
  TRAY_BOAT,
  type Tray,
  trayBoats,
  trayTimes,
} from "./shop";

/** `places` is how much room one of these takes in the oven. */
export type Item = { id: string; name: string; pence: number; places: number };
export type Line = Item & { qty: number };

function useBasketState() {
  const [lines, setLines] = useState<Line[]>([]);
  const [tray, setTray] = useState<Tray | null>(null);
  const [branchId, setBranch] = useState<BranchId>("ferry");
  const [said, setSaid] = useState("");

  return useMemo(() => {
    const branch: Branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
    const change = (item: Item, by: number) => {
      setLines((all) => {
        const old = all.find((l) => l.id === item.id);
        if (!old) return by > 0 ? [...all, { ...item, qty: by }] : all;
        return all
          .map((l) => (l.id === item.id ? { ...l, qty: Math.min(20, l.qty + by) } : l))
          .filter((l) => l.qty > 0);
      });
      setSaid(by > 0 ? `${item.name} added to your order` : `One ${item.name} taken off`);
    };
    const boats = tray ? trayBoats(tray.people) : 0;
    const count = lines.reduce((n, l) => n + l.qty, 0) + (tray ? 1 : 0);
    const total = lines.reduce((n, l) => n + l.qty * l.pence, 0) + boats * TRAY_BOAT;
    const places = lines.reduce((n, l) => n + l.qty * l.places, 0) + boats;
    return {
      lines,
      tray,
      setTray: (t: Tray | null) => {
        setTray(t);
        setSaid(t ? `Football tray for ${t.people} in your order` : "Football tray taken off");
      },
      branch,
      setBranch,
      change,
      clear: () => {
        setLines([]);
        setTray(null);
      },
      count,
      total,
      time: minutesFor(places, branch),
      pickup: tray ? trayTimes(tray).pickup : null,
      said,
    };
  }, [lines, tray, branchId, said]);
}

const Basket = createContext<ReturnType<typeof useBasketState> | null>(null);

export function useBasket() {
  const basket = useContext(Basket);
  if (!basket) throw new Error("useBasket needs a BasketProvider");
  return basket;
}

export function BasketProvider({ children }: { children: ReactNode }) {
  const basket = useBasketState();
  return (
    <Basket.Provider value={basket}>
      {children}
      <p className={s.hidden} role="status">
        {basket.said}
      </p>
    </Basket.Provider>
  );
}

/** Add button that turns into a stepper once the item is in the order. */
export function Add({ item }: { item: Item }) {
  const { lines, change } = useBasket();
  const qty = lines.find((l) => l.id === item.id)?.qty ?? 0;
  return (
    <span className={s.add}>
      {qty > 0 ? (
        <>
          <button
            type="button"
            aria-label={`One ${item.name} less`}
            onClick={() => change(item, -1)}
          >
            <span aria-hidden="true">−</span>
          </button>
          <b>{qty}</b>
        </>
      ) : null}
      <button type="button" aria-label={`Add ${item.name}`} onClick={() => change(item, 1)}>
        <span aria-hidden="true">+</span>
      </button>
    </span>
  );
}

export function OrderLink() {
  const { count } = useBasket();
  return (
    <a className={s.orderLink} href="#pickup">
      <ShoppingBag size={20} aria-hidden="true" />
      Your order
      {count ? <b>{count}</b> : null}
    </a>
  );
}

/** Follows the visitor once something is ordered, and steps aside at the order itself. */
export function Dock() {
  const { count, total, time, pickup } = useBasket();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const target = document.getElementById("pickup");
    if (!target) return;
    const watch = new IntersectionObserver(([e]) => setAway(e.isIntersecting), {
      rootMargin: "0px 0px -25% 0px",
    });
    watch.observe(target);
    return () => watch.disconnect();
  }, []);
  if (!count || away) return null;
  return (
    <a className={s.dock} href="#pickup">
      <b>{pounds(total)}</b>
      <span>{pickup ? `Ready ${pickup}` : time.total ? `${time.total} minutes` : "Ready now"}</span>
      <strong>Pick up</strong>
    </a>
  );
}
