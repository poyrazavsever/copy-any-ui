"use client";

import { Minus, Plus } from "lucide-react";
import { MOST, useBasket } from "./basket";
import s from "./burger-van.module.css";
import { MENU, money } from "./data";

function Wheel({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 160 160" aria-hidden="true" focusable="false">
      <circle cx={80} cy={80} r={80} fill="#2c150d" />
      <circle cx={80} cy={80} r={44} fill="#fff" />
      <circle cx={80} cy={80} r={14} fill="#2c150d" />
    </svg>
  );
}

/** The van from the side, with the menu painted on it. */
export function Menu() {
  const { count, change, things, pence } = useBasket();
  return (
    <section className={s.menu} id="menu" aria-labelledby="menu-title">
      <div className={s.van}>
        <svg className={s.roofBurger} viewBox="0 0 300 150" aria-hidden="true" focusable="false">
          <path d="M22 78 C22 22 86 4 150 4 S278 22 278 78 Z" fill="#e0962a" />
          <g fill="#fff">
            <ellipse cx={96} cy={42} rx={9} ry={5} transform="rotate(-28 96 42)" />
            <ellipse cx={146} cy={26} rx={9} ry={5} />
            <ellipse cx={200} cy={40} rx={9} ry={5} transform="rotate(26 200 40)" />
            <ellipse cx={150} cy={56} rx={9} ry={5} transform="rotate(-8 150 56)" />
          </g>
          <path d="M14 78 H286 V92 H14 Z" fill="#fff" />
          <rect x={18} y={92} width={264} height={28} rx={12} fill="#3a1d12" />
          <path d="M24 120 H276 V150 H24 Z" fill="#e0962a" />
        </svg>
        <div className={s.lid} aria-hidden="true" />

        <div className={s.body}>
          <div className={s.opening}>
            <h2 id="menu-title">Six things, cooked to order</h2>
          </div>
          <ul className={s.list}>
            {MENU.map((m) => {
              const n = count[m.id] ?? 0;
              return (
                <li key={m.id} className={m.soldOut ? s.gone : undefined}>
                  <h3>
                    <span>{m.name}</span>
                  </h3>
                  <div className={s.about}>
                    <p>{m.what}</p>
                    <p className={s.allergens}>
                      <span className={s.hidden}>Allergens: </span>
                      {m.allergens}
                    </p>
                  </div>
                  <p className={s.price}>{money(m.pence)}</p>
                  {m.soldOut ? (
                    <p className={s.soldOut}>Sold out</p>
                  ) : (
                    <fieldset className={s.stepper}>
                      <legend className={s.hidden}>How many: {m.name}</legend>
                      {n > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              if (n === 1)
                                e.currentTarget.parentElement
                                  ?.querySelector<HTMLButtonElement>("button:last-of-type")
                                  ?.focus();
                              change(m.id, -1);
                            }}
                            aria-label={`One ${m.name} less`}
                          >
                            <Minus aria-hidden="true" size={20} strokeWidth={3} />
                          </button>
                          <output>{n}</output>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => change(m.id, 1)}
                        disabled={n >= MOST}
                        aria-label={`Add ${m.name}`}
                      >
                        <Plus aria-hidden="true" size={20} strokeWidth={3} />
                      </button>
                    </fieldset>
                  )}
                </li>
              );
            })}
          </ul>
          <p className={s.warning}>
            Everything is cooked in one small van, so traces can travel. Tell us about an allergy
            before you order.
          </p>
        </div>

        <svg className={s.cab} viewBox="0 0 270 440" aria-hidden="true" focusable="false">
          <path
            d="M0 0 H120 Q152 0 163 30 L214 178 L250 190 Q270 197 270 220 V440 H0 Z"
            fill="#c5221c"
          />
          <path d="M34 40 H112 Q126 40 131 54 L172 178 H34 Z" fill="#3a1d12" />
          <path d="M34 178 L98 40 H112 Q126 40 131 54 L133 60 L79 178 Z" fill="#5a3324" />
          <path d="M34 226 H78 V238 H34 Z" fill="#fff" />
          <path d="M270 236 H246 Q234 236 234 250 V270 Q234 284 246 284 H270 Z" fill="#fff" />
          <path d="M196 404 H270 V440 H196 Z" fill="#fff" />
        </svg>
        <Wheel className={s.wheelBack as string} />
        <Wheel className={s.wheelFront as string} />
      </div>
      <div className={s.tarmac} aria-hidden="true" />

      {things > 0 && (
        <a className={s.bar} href="#order">
          <span>
            {things} {things === 1 ? "thing" : "things"}, {money(pence)}
          </span>
          <b>Take a number</b>
        </a>
      )}
    </section>
  );
}
