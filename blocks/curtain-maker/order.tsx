"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { type Order, START } from "./shop";

type Shared = { order: Order; change: (part: Partial<Order>) => void };

const OrderContext = createContext<Shared | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState(START);
  return (
    <OrderContext.Provider
      value={{ order, change: (part) => setOrder((old) => ({ ...old, ...part })) }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const shared = useContext(OrderContext);
  if (!shared) throw new Error("useOrder needs an OrderProvider above it");
  return shared;
}
