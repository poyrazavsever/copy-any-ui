"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { priceOf, REASONS, visitOf } from "./clinic";
import s from "./eye-clinic.module.css";
import { useVisit } from "./state";

export function Reasons() {
  const [open, setOpen] = useState(0);
  const { setVisit } = useVisit();
  return (
    <div className={s.reasons}>
      {REASONS.map((reason, index) => {
        const visit = visitOf(reason.visit);
        const on = open === index;
        return (
          <div key={reason.says} className={s.reason} data-on={on || undefined}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`reason-${index}`}
                onClick={() => setOpen(index)}
              >
                {reason.says}
                <Plus aria-hidden="true" size={26} strokeWidth={2} />
              </button>
            </h3>
            <div id={`reason-${index}`} className={s.then} hidden={!on}>
              <p className={s.thenText}>{reason.next}</p>
              <dl>
                <div>
                  <dt>You book</dt>
                  <dd>{visit.name}</dd>
                </div>
                <div>
                  <dt>It takes</dt>
                  <dd>{visit.minutes} minutes</dd>
                </div>
                <div>
                  <dt>It costs</dt>
                  <dd>{priceOf(visit.price)}</dd>
                </div>
                <div>
                  <dt>Bring</dt>
                  <dd>{reason.bring}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  setVisit(reason.visit);
                  document.getElementById("book")?.scrollIntoView();
                }}
              >
                Find a time
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
