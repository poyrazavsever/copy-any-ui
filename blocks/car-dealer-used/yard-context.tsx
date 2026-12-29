"use client";

import { createContext, type ReactNode, use, useMemo, useState } from "react";
import { byId, CARS, type Car, type Fuel, fuelPerMonth, type Gearbox } from "./cars";

export type Filter = {
  budget: number;
  seats: "any" | "4" | "5" | "7";
  fuel: "any" | Fuel;
  gearbox: "any" | Gearbox;
};
export const MAX_BUDGET = 18000;
export const NO_FILTER: Filter = { budget: MAX_BUDGET, seats: "any", fuel: "any", gearbox: "any" };

/** What the visitor typed, kept as text so a field can be emptied while typing. */
export type Typed = {
  miles: string;
  petrol: string;
  diesel: string;
  electric: string;
  insurance: string;
  upkeep: string;
  deposit: string;
  months: string;
  apr: string;
};

const START: Typed = {
  miles: "600",
  petrol: "1.38",
  diesel: "1.45",
  electric: "0.27",
  insurance: "540",
  upkeep: "35",
  deposit: "2000",
  months: "36",
  apr: "9.9",
};

export const toNumber = (text: string, max = 1_000_000) =>
  Math.min(max, Math.max(0, Number.parseFloat(text) || 0));

export const fuelKey = (car: Car) => (car.fuel === "hybrid" ? "petrol" : car.fuel);

export const matches = (c: Car, f: Filter) =>
  c.price <= f.budget &&
  (f.seats === "any" || c.seats === Number(f.seats)) &&
  (f.fuel === "any" || c.fuel === f.fuel) &&
  (f.gearbox === "any" || c.gearbox === f.gearbox);

function useYardState() {
  const [filter, setFilter] = useState(NO_FILTER);
  const [carId, setCarId] = useState("city-2018");
  const [pair, setPair] = useState<[string, string]>(["city-2018", "saloon-2020"]);
  const [typed, setTyped] = useState(START);
  const [taxes, setTaxes] = useState<Record<string, string>>({});
  const [openAll, setOpenAll] = useState(false);

  return useMemo(() => {
    const taxText = (c: Car) => taxes[c.id] ?? String(c.tax);
    const fuelCost = (c: Car) =>
      fuelPerMonth(c, toNumber(typed.miles, 10_000), toNumber(typed[fuelKey(c)], 100));
    const taxCost = (c: Car) => toNumber(taxText(c), 10_000) / 12;
    return {
      filter,
      setFilter,
      shown: CARS.filter((c) => matches(c, filter)),
      car: byId(carId),
      setCarId,
      pair,
      setPair,
      typed,
      type: (key: keyof Typed, value: string) => setTyped((t) => ({ ...t, [key]: value })),
      taxText,
      typeTax: (id: string, value: string) => setTaxes((t) => ({ ...t, [id]: value })),
      fuelCost,
      taxCost,
      /** Fuel and tax, the two costs that belong to the car and not to the driver. */
      runCost: (c: Car) => fuelCost(c) + taxCost(c),
      openAll,
      setOpenAll,
    };
  }, [filter, carId, pair, typed, taxes, openAll]);
}

const YardContext = createContext<ReturnType<typeof useYardState> | null>(null);

export function YardProvider({ children }: { children: ReactNode }) {
  return <YardContext value={useYardState()}>{children}</YardContext>;
}

export function useYard() {
  const value = use(YardContext);
  if (!value) throw new Error("useYard needs a YardProvider");
  return value;
}

/** Scrolls to a section, or jumps when the visitor asked for less motion. */
export function goTo(id: string, block: ScrollLogicalPosition = "start") {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  requestAnimationFrame(() =>
    document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block }),
  );
}
