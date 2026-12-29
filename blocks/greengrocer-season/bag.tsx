"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import s from "./greengrocer-season.module.css";
import { amount, type Item, NOW, pounds } from "./shop";

export type Line = Item & { qty: number };

function useShopState() {
  const [lines, setLines] = useState<Line[]>([]);
  const [month, setMonth] = useState(NOW);
  const [said, setSaid] = useState("");

  return useMemo(() => {
    const add = (items: { item: Item; qty: number }[], words?: string) => {
      setLines((all) => {
        const next = [...all];
        for (const { item, qty } of items) {
          const at = next.findIndex((l) => l.id === item.id);
          if (at < 0) next.push({ ...item, qty });
          else next[at] = { ...next[at], qty: next[at].qty + qty };
        }
        return next.filter((l) => l.qty > 0);
      });
      const { item, qty } = items[0];
      setSaid(
        words ??
          (qty > 0
            ? `${item.name}, ${amount(item, qty)}, put in your bag`
            : `${item.name}, ${amount(item, -qty)}, taken out`),
      );
    };
    return {
      lines,
      month,
      setMonth,
      add,
      clear: () => setLines([]),
      total: lines.reduce((n, l) => n + l.qty * l.step, 0),
      said,
    };
  }, [lines, month, said]);
}

const Shop = createContext<ReturnType<typeof useShopState> | null>(null);

export function useShop() {
  const shop = useContext(Shop);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const shop = useShopState();
  return (
    <Shop.Provider value={shop}>
      {children}
      <p className={s.hidden} role="status">
        {shop.said}
      </p>
    </Shop.Provider>
  );
}

export function Stepper({ line }: { line: Line }) {
  const { add } = useShop();
  const { qty, ...item } = line;
  return (
    <span className={s.stepper}>
      <button
        type="button"
        aria-label={`Less: ${line.name}`}
        onClick={() => add([{ item, qty: -1 }])}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <b>{amount(item, qty)}</b>
      <button
        type="button"
        aria-label={`More: ${line.name}`}
        onClick={() => add([{ item, qty: 1 }])}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </span>
  );
}

export function BagLink() {
  const { total } = useShop();
  return (
    <a className={s.bagLink} href="#order">
      <ShoppingBag size={20} aria-hidden="true" />
      Bag <b>{pounds(total)}</b>
    </a>
  );
}

/** On phones the bag follows along once there is something in it, and leaves at the order itself. */
export function Dock() {
  const { lines, total } = useShop();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const order = document.getElementById("order");
    if (!order) return;
    const watch = new IntersectionObserver(([e]) =>
      setAway(e.isIntersecting || e.boundingClientRect.top < 0),
    );
    watch.observe(order);
    return () => watch.disconnect();
  }, []);
  if (!lines.length || away) return null;
  return (
    <a className={s.dock} href="#order">
      <span>
        {lines.length} {lines.length === 1 ? "thing" : "things"} in the bag
      </span>
      <b>{pounds(total)}</b>
    </a>
  );
}
