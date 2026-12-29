"use client";

import { Printer } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import s from "./pharmacy-duty.module.css";

/** Drawn on a 100 x 90 field, standing on its lower edge. g = green, w = white, a = amber. */
const ITEMS: { id: string; name: string; pence: number; art: ReactNode }[] = [
  {
    id: "plasters",
    name: "Plasters",
    pence: 295,
    art: (
      <>
        <rect className={s.g} x="12" y="34" width="76" height="54" />
        <rect className={s.w} x="22" y="51" width="56" height="20" rx="10" />
        <path d="M42 51v20M58 51v20" />
      </>
    ),
  },
  {
    id: "gauze",
    name: "Gauze dressings",
    pence: 340,
    art: (
      <>
        <rect className={s.w} x="16" y="70" width="68" height="18" />
        <rect className={s.g} x="16" y="52" width="68" height="18" />
        <rect className={s.w} x="16" y="34" width="68" height="18" />
      </>
    ),
  },
  {
    id: "crepe",
    name: "Crepe bandage",
    pence: 260,
    art: (
      <>
        <path className={s.w} d="M22 36v42c0 6 12 10 28 10s28-4 28-10V36" />
        <ellipse className={s.w} cx="50" cy="36" rx="28" ry="11" />
        <ellipse className={s.g} cx="50" cy="36" rx="11" ry="4.5" />
      </>
    ),
  },
  {
    id: "triangle",
    name: "Triangular bandage",
    pence: 210,
    art: (
      <>
        <path className={s.w} d="M6 88 50 30l44 58z" />
        <path className={s.g} d="M28 59 50 88l22-29-22-29z" />
      </>
    ),
  },
  {
    id: "tape",
    name: "Sticky tape",
    pence: 185,
    art: (
      <>
        <circle className={s.a} cx="50" cy="58" r="30" />
        <circle className={s.w} cx="50" cy="58" r="15" />
      </>
    ),
  },
  {
    id: "scissors",
    name: "Scissors",
    pence: 450,
    art: (
      <>
        <path className={s.w} d="M38 66 59 8l5 14-17 46z" />
        <path className={s.w} d="M62 66 41 8l-5 14 17 46z" />
        <circle className={s.g} cx="35" cy="75" r="13" />
        <circle className={s.g} cx="65" cy="75" r="13" />
        <circle className={s.w} cx="35" cy="75" r="6" />
        <circle className={s.w} cx="65" cy="75" r="6" />
      </>
    ),
  },
  {
    id: "tweezers",
    name: "Tweezers",
    pence: 325,
    art: <path className={s.g} d="M43 10h14l9 52-6 26-3-1 1-25-8-36-8 36 1 25-3 1-6-26z" />,
  },
  {
    id: "gloves",
    name: "Disposable gloves",
    pence: 390,
    art: (
      <>
        <path className={s.w} d="M36 58V30c0-7 9-7 9 0 0-8 10-8 10 0 0-6 9-6 9 1v27" />
        <rect className={s.g} x="10" y="50" width="80" height="38" />
        <ellipse className={s.w} cx="50" cy="61" rx="22" ry="5" />
      </>
    ),
  },
  {
    id: "eye",
    name: "Eye dressing",
    pence: 175,
    art: (
      <>
        <rect className={s.w} x="18" y="30" width="64" height="58" />
        <ellipse className={s.g} cx="50" cy="59" rx="22" ry="15" />
      </>
    ),
  },
  {
    id: "wipes",
    name: "Alcohol-free wipes",
    pence: 240,
    art: (
      <>
        <path className={s.a} d="M8 50h84v38H8z" />
        <rect className={s.w} x="31" y="58" width="38" height="18" rx="5" />
      </>
    ),
  },
  {
    id: "pins",
    name: "Safety pins",
    pence: 120,
    art: (
      <>
        <path className={s.line} d="M76 52H26a13 13 0 1 0 0 26h50" />
        <path className={s.g} d="M72 46h8a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12h-8z" />
      </>
    ),
  },
  {
    id: "thermometer",
    name: "Thermometer",
    pence: 890,
    art: (
      <>
        <rect className={s.a} x="46" y="70" width="8" height="18" />
        <path className={s.w} d="M38 20a12 12 0 0 1 24 0v42l-6 10H44l-6-10z" />
        <rect className={s.g} x="44" y="22" width="12" height="22" />
      </>
    ),
  },
];

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export function Cupboard() {
  const [have, setHave] = useState(() => new Set(["plasters", "tape", "scissors", "crepe"]));
  const section = useRef<HTMLElement>(null);
  const missing = ITEMS.filter((x) => !have.has(x.id));
  const total = missing.reduce((sum, x) => sum + x.pence, 0);

  const toggle = (id: string) =>
    setHave((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const print = () => {
    const page = section.current?.closest<HTMLElement>("#top");
    if (!page) return;
    page.dataset.printing = "";
    window.addEventListener("afterprint", () => delete page.dataset.printing, { once: true });
    window.print();
  };

  return (
    <section className={s.cupboard} ref={section} id="cupboard" aria-labelledby="cupboard-title">
      <div className={s.cupboardText}>
        <h2 id="cupboard-title">What is in your first aid cupboard?</h2>
        <p>Tap what you have at home. Whatever stays empty goes on your list.</p>
        <p className={s.count} aria-live="polite">
          {missing.length === 0 ? (
            <>
              <b>All there</b>
              <span>Check the dates once a year.</span>
            </>
          ) : (
            <>
              <b>{missing.length} to get</b>
              <span>{pounds(total)} at our counter</span>
            </>
          )}
        </p>
        <button type="button" className={s.primary} onClick={print}>
          <Printer aria-hidden="true" size={19} />
          Print the list
        </button>
      </div>

      <fieldset className={s.shelves}>
        <legend className={s.srOnly}>Things you have at home</legend>
        {ITEMS.map((x) => (
          <label key={x.id}>
            <input type="checkbox" checked={have.has(x.id)} onChange={() => toggle(x.id)} />
            <svg viewBox="0 0 100 90" aria-hidden="true">
              {x.art}
            </svg>
            <span className={s.shelfLabel}>
              <b>{x.name}</b>
              <span>{pounds(x.pence)}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.sheet} aria-hidden="true">
        <p className={s.sheetTitle}>First aid cupboard</p>
        <ul>
          {ITEMS.map((x) => (
            <li key={x.id}>
              <span>{have.has(x.id) ? "☑" : "☐"}</span>
              <span>{x.name}</span>
              <span>{have.has(x.id) ? "at home" : pounds(x.pence)}</span>
            </li>
          ))}
        </ul>
        <p>
          {missing.length} to get, {pounds(total)}. Vennor Pharmacy, 14 Bellhouse Road, Osmerby.
          01632 960857
        </p>
      </div>
    </section>
  );
}
