"use client";

import { ShoppingBag, X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./compare-laptops.module.css";
import { MATTERS, pounds } from "./data";
import { Heads } from "./heads";
import { suggest } from "./judge";
import { Machine } from "./machine";
import { Rows } from "./rows";
import { type CompareState, useCompare } from "./use-compare";

function Basket({ c }: { c: CompareState }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (
        e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, [open]);
  return (
    <div ref={box} className={s.basket}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ShoppingBag aria-hidden="true" size={20} />
        <span aria-live="polite">{c.basket.length ? `Basket ${pounds(c.total)}` : "Basket"}</span>
      </button>
      {open ? (
        <div className={s.sheet}>
          {c.basket.length ? (
            <ul>
              {c.basket.map((b) => (
                <li key={b.key}>
                  <span>
                    {b.name}
                    <small>{b.detail}</small>
                  </span>
                  <b>{pounds(b.price)}</b>
                  <button
                    type="button"
                    className={s.icon}
                    aria-label={`Remove the ${b.name}`}
                    onClick={() => c.remove(b.key)}
                  >
                    <X aria-hidden="true" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing in it yet.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

const sizeWords = (c: CompareState) => {
  const [big, ...rest] = [...c.laptops].sort((a, b) => b.width - a.width);
  const small = rest[rest.length - 1];
  return `The ${big.name} is ${big.width - small.width} mm wider and ${big.depth - small.depth} mm deeper than the ${small.name}.`;
};

export function Compare() {
  const c = useCompare();
  const n = c.laptops.length;
  const tip = suggest(c.laptops, c.wishes, c.price);
  return (
    <main className={s.page} style={{ "--n": n } as CSSProperties}>
      <header className={s.top}>
        <p>Northbench</p>
        <Basket c={c} />
      </header>

      <div className={s.intro}>
        <h1>{n === 2 ? "Two laptops, drawn to scale" : "Three laptops, drawn to scale"}</h1>
        <fieldset className={s.toggle}>
          <legend className={s.srOnly}>How to look at them</legend>
          <button type="button" aria-pressed={!c.over} onClick={() => c.setOver(false)}>
            Side by side
          </button>
          <button type="button" aria-pressed={c.over} onClick={() => c.setOver(true)}>
            Over each other
          </button>
        </fieldset>
      </div>

      <div className={s.table}>
        <div className={s.stage} data-over={c.over || undefined}>
          {c.laptops.map((l, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: a place on the table, not a machine
              key={i}
              className={s.place}
              style={
                {
                  "--shift": (n - 1) / 2 - i,
                  zIndex: 1000 - l.width,
                } as CSSProperties
              }
            >
              <Machine laptop={l} />
            </div>
          ))}
          <p className={s.size} aria-live="polite">
            {c.over ? sizeWords(c) : ""}
          </p>
        </div>
        <Heads c={c} first={tip?.first.id} />
      </div>

      <div className={s.wishes}>
        <fieldset>
          <legend>What matters to you?</legend>
          {MATTERS.map((m) => (
            <label key={m.id}>
              <input
                type="checkbox"
                checked={c.wishes.includes(m.id)}
                onChange={() => c.wish(m.id)}
              />
              <span>{m.name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.tip} role="status">
          {tip ? (
            <>
              <p>We would take the {tip.first.name}.</p>
              <p>
                {tip.why} {tip.but} {tip.cost}
              </p>
            </>
          ) : (
            <p>Tick one or two things and we say which one we would take, and why.</p>
          )}
        </div>
      </div>

      <Rows c={c} />
    </main>
  );
}
