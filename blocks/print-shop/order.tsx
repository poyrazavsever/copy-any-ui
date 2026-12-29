"use client";

import { createContext, type ReactNode, useContext, useId, useState } from "react";
import { FIRST_ORDER, type Order, PRODUCTS, type ProductId, quote } from "./data";
import s from "./print-shop.module.css";

type Shop = {
  order: Order;
  q: ReturnType<typeof quote>;
  set: (change: Partial<Order>) => void;
  pick: (product: ProductId) => void;
};

const Context = createContext<Shop | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState(FIRST_ORDER);
  const set = (change: Partial<Order>) => setOrder((o) => ({ ...o, ...change }));
  const pick = (product: ProductId) =>
    set({ product, step: PRODUCTS[product].first, side: 0, paper: 0, finish: 0 });
  return <Context value={{ order, q: quote(order), set, pick }}>{children}</Context>;
}

export function useOrder() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useOrder needs an OrderProvider");
  return shop;
}

/** A row of joined radio buttons. */
export function Choice({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const name = useId();
  return (
    <fieldset className={s.choice}>
      <legend>{legend}</legend>
      <div>
        {options.map((option, i) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              checked={i === value}
              onChange={() => onChange(i)}
              className={s.hidden}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** On phones this keeps the price in sight while choosing. */
export function HeaderPrice() {
  const { q } = useOrder();
  return (
    <a className={s.headPrice} href="#order">
      <b>£{q.print}</b> by {q.ready}
    </a>
  );
}
