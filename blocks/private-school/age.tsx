"use client";

import { createContext, type ReactNode, useContext, useId, useState } from "react";
import { AGES, type Age } from "./data";
import s from "./private-school.module.css";

const AgeContext = createContext<{ age: Age; setAge: (age: Age) => void }>({
  age: 7,
  setAge: () => {},
});

/** One age for the whole page: the desk, the day, the subjects and the clubs follow it. */
export function AgeProvider({ children }: { children: ReactNode }) {
  const [age, setAge] = useState<Age>(7);
  return <AgeContext value={{ age, setAge }}>{children}</AgeContext>;
}

export const useAge = () => useContext(AgeContext);

export function AgeSwitch({ legend, big = false }: { legend: string; big?: boolean }) {
  const { age, setAge } = useAge();
  const name = useId();
  return (
    <fieldset className={`${s.ages} ${big ? s.agesBig : ""}`}>
      <legend>{legend}</legend>
      <div>
        {AGES.map((a) => (
          <label key={a}>
            <input type="radio" name={name} checked={a === age} onChange={() => setAge(a)} />
            <span>{a}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
