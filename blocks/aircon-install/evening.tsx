"use client";

import { useState } from "react";
import s from "./aircon-install.module.css";
import { useRoom } from "./room-context";
import { EVENING } from "./sum";

export function Evening() {
  const { result } = useRoom();
  const [typed, setTyped] = useState("27");
  const pence = Number(typed.replace(",", "."));
  const valid = typed.trim() !== "" && pence > 0 && pence <= 200;
  const cost = valid ? `£${((result.kwh * pence) / 100).toFixed(2)}` : "£…";

  return (
    <section className={s.evening} aria-labelledby="evening-title">
      <h2 id="evening-title" className={s.hidden}>
        What an evening costs
      </h2>
      <p className={s.sentence}>
        If you pay{" "}
        <span className={s.pence}>
          <input
            type="text"
            inputMode="decimal"
            maxLength={5}
            aria-label="Your price per kWh in pence"
            aria-invalid={!valid}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
          p
        </span>{" "}
        per kWh, a cool evening in this room costs about <output aria-live="polite">{cost}</output>
      </p>
      <p className={s.working}>
        {valid
          ? `${EVENING.hours} hours × ${result.kw.toFixed(1)} kW, working at ${EVENING.load * 100}% on average, ÷ ${EVENING.efficiency} because the unit moves about four times the energy it uses. That is ${result.kwh.toFixed(2)} kWh. Your price per kWh is on your bill.`
          : "Type the price per kWh from your electricity bill, in pence. For example 27."}
      </p>
    </section>
  );
}
