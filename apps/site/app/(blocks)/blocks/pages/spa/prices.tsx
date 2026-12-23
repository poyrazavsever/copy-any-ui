"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import { PLANS } from "./data";
import { Chevrons } from "./practice";
import s from "./spa.module.css";

export function Prices() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const [name, setName] = useState("");
  const plan = PLANS[at];

  return (
    <>
      <ul className={s.plans}>
        {PLANS.map((p, i) => (
          <li key={p.id} data-plan={p.id}>
            <h3>{p.name}</h3>
            <p className={s.price}>{p.price}</p>
            <p className={s.note}>{p.note}</p>
            <button
              type="button"
              className={s.btn}
              aria-label={`Sign up for the ${p.name}`}
              onClick={() => {
                setAt(i);
                setName("");
                dialog.current?.showModal();
              }}
            >
              Sign up <Chevrons />
            </button>
          </li>
        ))}
      </ul>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button cover the keyboard */}
      <dialog
        ref={dialog}
        className={s.sheet}
        data-plan={plan.id}
        aria-labelledby="spa-sheet"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <button
            type="button"
            className={s.close}
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={22} aria-hidden />
          </button>
          {name ? (
            <div role="status">
              <h3 id="spa-sheet">see you soon, {name}</h3>
              <p>
                Your {plan.name} starts with your first visit. Socks are welcome, phones sleep in
                the basket by the door.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const given = String(new FormData(e.currentTarget).get("name")).trim();
                setName(given.split(" ")[0] || "friend");
              }}
            >
              <h3 id="spa-sheet">
                {plan.name}, {plan.price}
              </h3>
              <label>
                Your name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Email
                <input name="email" type="email" required autoComplete="email" />
              </label>
              <button type="submit" className={s.btn}>
                Keep a place for me
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
