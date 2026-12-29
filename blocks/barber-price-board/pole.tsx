"use client";

import { useEffect, useState } from "react";
import s from "./barber-price-board.module.css";

const REST_AFTER = 20_000;

/** The pole at the edge. It turns while somebody is here and stops after twenty quiet seconds. */
export function Pole() {
  const [turning, setTurning] = useState(true);

  useEffect(() => {
    let timer = 0;
    const wake = () => {
      setTurning(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setTurning(false), REST_AFTER);
    };
    wake();
    const events = ["scroll", "pointermove", "pointerdown", "keydown"];
    for (const e of events) addEventListener(e, wake, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const e of events) removeEventListener(e, wake);
    };
  }, []);

  return (
    <div className={s.pole} data-turning={turning} aria-hidden="true">
      <span className={s.stripes} />
    </div>
  );
}
