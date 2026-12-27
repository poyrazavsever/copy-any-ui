"use client";

import { Check } from "lucide-react";
import { useRef, useState } from "react";
import s from "./bike-workshop.module.css";
import { extras, noises, pounds, total } from "./shop";
import { useShop } from "./workshop";

export function FaultFinder() {
  const { setTicket } = useShop();
  const [noise, setNoise] = useState(noises[2]);
  const [fault, setFault] = useState(noises[2].faults[0]);
  const [added, setAdded] = useState<string[]>([]);
  const bill = useRef<HTMLDivElement>(null);
  const lines = [...fault.lines, ...extras.filter((x) => added.includes(x.name))];
  const sum = total(lines);

  /** On a phone the bill sits below the choices, so it is brought into view. */
  const show = () => {
    if (!matchMedia("(max-width: 760px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    bill.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section className={s.fault} id="fault" aria-labelledby="fault-title">
      <h2 id="fault-title">What is it doing?</h2>

      <fieldset className={s.verbs}>
        <legend>My bike</legend>
        {noises.map((n) => (
          <label key={n.id} data-noise={n.id}>
            <input
              type="radio"
              name="noise"
              checked={noise.id === n.id}
              onChange={() => {
                setNoise(n);
                setFault(n.faults[0]);
              }}
            />
            <span>{n.verb}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.faultSide}>
        <fieldset className={s.whens}>
          <legend>It {noise.verb}</legend>
          {noise.faults.map((f) => (
            <label key={f.when}>
              <input
                type="radio"
                name="when"
                checked={fault.when === f.when}
                onChange={() => {
                  setFault(f);
                  show();
                }}
              />
              <span>{f.when}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.bill} ref={bill} aria-live="polite">
          <p className={s.cause}>{fault.cause}</p>
          {fault.lines.length > 0 && (
            <ul>
              {fault.lines.map((l) => (
                <li key={l.name}>
                  {l.name} <span>{pounds(l.price)}</span>
                </li>
              ))}
            </ul>
          )}
          <fieldset className={s.extras}>
            <legend className={s.srOnly}>While it is here</legend>
            {extras.map((x) => (
              <label key={x.name}>
                <input
                  type="checkbox"
                  checked={added.includes(x.name)}
                  onChange={(e) =>
                    setAdded(
                      e.target.checked ? [...added, x.name] : added.filter((n) => n !== x.name),
                    )
                  }
                />
                <i>
                  <Check aria-hidden="true" />
                </i>
                {x.name} <span>{pounds(x.price)}</span>
              </label>
            ))}
          </fieldset>
          <p className={s.sum}>
            <span>{sum ? "About" : "To pay"}</span>
            <strong>{sum ? pounds(sum) : "Nothing"}</strong>
          </p>
          {sum > 0 ? (
            <button
              type="button"
              className={s.button}
              onClick={() => {
                setTicket({
                  title: fault.free ? "Extras only" : `It ${noise.verb} ${fault.when}`,
                  lines,
                });
                document.getElementById("book")?.scrollIntoView();
              }}
            >
              Book this in
            </button>
          ) : (
            <p className={s.stay}>Stay home, ride on.</p>
          )}
        </div>
      </div>
    </section>
  );
}
