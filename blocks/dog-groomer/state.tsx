"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  type Coat,
  minutesFor,
  PUPPY_MINUTES,
  PUPPY_PRICE,
  priceOf,
  sizeOf,
  type Visit,
} from "./salon";

type Salon = {
  coat: Coat;
  setCoat: (coat: Coat) => void;
  kg: number;
  setKg: (kg: number) => void;
  visit: Visit;
  setVisit: (visit: Visit) => void;
  size: number;
  /** Of a full groom for this size and coat. */
  price: number;
  minutes: number;
  /** Of the visit that is being booked. */
  bookPrice: number;
  bookMinutes: number;
};

const Context = createContext<Salon | null>(null);

/** One dog for the whole page: what you answer in one place is known everywhere. */
export function SalonProvider({ children }: { children: ReactNode }) {
  const [coat, setCoat] = useState<Coat>("long");
  const [kg, setKg] = useState(14);
  const [visit, setVisit] = useState<Visit>("groom");
  const value = useMemo(() => {
    const size = sizeOf(kg);
    const price = priceOf(size, coat);
    const minutes = minutesFor(size, coat);
    const puppy = visit === "puppy";
    return {
      coat,
      setCoat,
      kg,
      setKg,
      visit,
      setVisit,
      size,
      price,
      minutes,
      bookPrice: puppy ? PUPPY_PRICE : price,
      bookMinutes: puppy ? PUPPY_MINUTES : minutes,
    };
  }, [coat, kg, visit]);
  return <Context value={value}>{children}</Context>;
}

export function useSalon() {
  const salon = useContext(Context);
  if (!salon) throw new Error("useSalon needs a SalonProvider above it");
  return salon;
}
