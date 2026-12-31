"use client";

import { type CSSProperties, createContext, type ReactNode, useContext, useState } from "react";
import s from "./e-bike.module.css";
import { PAINTS, type Paint } from "./facts";

type Store = {
  paint: Paint;
  setPaint: (p: Paint) => void;
  height: number;
  setHeight: (cm: number) => void;
};

const Context = createContext<Store | null>(null);

export function useBike() {
  const store = useContext(Context);
  if (!store) throw new Error("useBike needs the Showroom around it");
  return store;
}

/** Holds the chosen paint and body height. Every drawing on the page takes its colour from here. */
export function Showroom({ children }: { children: ReactNode }) {
  const [paint, setPaint] = useState<Paint>(PAINTS[0]);
  const [height, setHeight] = useState(170);
  return (
    <Context value={{ paint, setPaint, height, setHeight }}>
      <div style={{ "--paint": `var(${paint.token})` } as CSSProperties}>{children}</div>
    </Context>
  );
}

export function Swatches({ name }: { name: string }) {
  const { paint, setPaint } = useBike();
  return (
    <fieldset className={s.swatches}>
      <legend>
        Frame in <b>{paint.name}</b>
      </legend>
      {PAINTS.map((p) => (
        <label key={p.name} style={{ "--dot": `var(${p.token})` } as CSSProperties}>
          <input
            type="radio"
            name={name}
            aria-label={p.name}
            checked={paint.name === p.name}
            onChange={() => setPaint(p)}
          />
          <span />
        </label>
      ))}
    </fieldset>
  );
}
