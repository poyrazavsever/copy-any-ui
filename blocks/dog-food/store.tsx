"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { bowl, monthPence } from "./food";

type Dog = { name: string; kg: number; age: number; move: number; kind: number };

type Store = Dog & {
  /** The name, or a stand-in while the field is empty. */
  called: string;
  grams: number;
  month: number;
  set: (change: Partial<Dog>) => void;
};

const Context = createContext<Store | null>(null);

export function useDog() {
  const store = useContext(Context);
  if (!store) throw new Error("useDog needs the Kennel around it");
  return store;
}

export function Kennel({ children }: { children: ReactNode }) {
  const [dog, setDog] = useState<Dog>({ name: "Biscuit", kg: 14, age: 1, move: 1, kind: 0 });
  const grams = bowl(dog.kg, dog.age, dog.move);
  return (
    <Context
      value={{
        ...dog,
        called: dog.name.trim() || "Your dog",
        grams,
        month: monthPence(grams, dog.kind),
        set: (change) => setDog((now) => ({ ...now, ...change })),
      }}
    >
      {children}
    </Context>
  );
}
