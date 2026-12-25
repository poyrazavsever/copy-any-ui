"use client";

import { Check, Plus, ShoppingBag, X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { euro, extras, type Frame, frames, type Lens, lenses, PRICE } from "./goods";
import s from "./product-glasses.module.css";
import { Stage } from "./stage";
import { Thing } from "./things";

type Line = { id: string; name: string; note: string; price: number; count: number };

const shade = ({ tint }: Lens) => `rgb(${tint.map((v) => Math.round(v * 225)).join(" ")})`;
const paint = ({ plate }: Frame) =>
  `rgb(${plate
    .slice(0, 3)
    .map((v) => Math.round(Math.max(v, 0.008) ** 0.4545 * 255))
    .join(" ")})`;

function Choice<T extends { id: string; name: string }>({
  name,
  all,
  value,
  color,
  onPick,
}: {
  name: string;
  all: T[];
  value: T;
  color: (one: T) => string;
  onPick: (one: T) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>
        {name} <span>{value.name}</span>
      </legend>
      <div>
        {all.map((one) => (
          <label key={one.id} style={{ "--dot": color(one) } as CSSProperties}>
            <input
              type="radio"
              name={name}
              checked={one.id === value.id}
              onChange={() => onPick(one)}
              aria-label={one.name}
            />
            <span data-look={one.id} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Shop() {
  const [lens, setLens] = useState(lenses[1]);
  const [frame, setFrame] = useState(frames[0]);
  const [bag, setBag] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  const later = useRef(0);
  const holder = useRef<HTMLDivElement>(null);

  const count = bag.reduce((n, l) => n + l.count, 0);
  const total = bag.reduce((n, l) => n + l.count * l.price, 0);
  const add = (line: Omit<Line, "count">) =>
    setBag((all) =>
      all.some((l) => l.id === line.id)
        ? all.map((l) => (l.id === line.id ? { ...l, count: l.count + 1 } : l))
        : [...all, { ...line, count: 1 }],
    );
  const less = (id: string) =>
    setBag((all) =>
      all.map((l) => (l.id === id ? { ...l, count: l.count - 1 } : l)).filter((l) => l.count > 0),
    );

  useEffect(() => () => clearTimeout(later.current), []);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => {
      if (!holder.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [open]);

  return (
    <>
      <Stage lens={lens} frame={frame}>
        <header className={s.top}>
          <a className={s.brand} href="#halm">
            Halm
          </a>
          <nav aria-label="Main">
            <a href="#glasses">Glasses</a>
            <a href="#care">Care</a>
          </nav>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: Escape closes the bag from inside */}
          <div
            className={s.bag}
            ref={holder}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
            }}
          >
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
              <ShoppingBag size={19} strokeWidth={1.6} aria-hidden="true" />
              Bag <b>{count}</b>
            </button>
            {open && (
              <section aria-label="Your bag">
                {bag.length ? (
                  <>
                    <ul>
                      {bag.map((l) => (
                        <li key={l.id}>
                          <p>
                            {l.count > 1 ? `${l.count} × ${l.name}` : l.name}
                            <small>{l.note}</small>
                          </p>
                          <span>{euro(l.count * l.price)}</span>
                          <button
                            type="button"
                            aria-label={`Take out one ${l.name}`}
                            onClick={() => less(l.id)}
                          >
                            <X size={17} aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className={s.total}>
                      Total <span>{euro(total)}</span>
                    </p>
                  </>
                ) : (
                  <p>Nothing in it yet.</p>
                )}
              </section>
            )}
          </div>
        </header>
        <div className={s.words} id="glasses">
          <h1>Noon</h1>
          <p>Sunglasses for hard light. The glare goes, the lake stays.</p>
          <Choice name="Lens" all={lenses} value={lens} color={shade} onPick={(l) => setLens(l)} />
          <p className={s.fact}>
            Lets {lens.light}% of the light through, for {lens.note}.
          </p>
          <Choice
            name="Frame"
            all={frames}
            value={frame}
            color={paint}
            onPick={(f) => setFrame(f)}
          />
          <button
            type="button"
            className={s.buy}
            onClick={() => {
              add({
                id: `noon-${lens.id}-${frame.id}`,
                name: "Noon",
                note: `${frame.name}, ${lens.name} lens`,
                price: PRICE,
              });
              setFresh(true);
              clearTimeout(later.current);
              later.current = window.setTimeout(() => setFresh(false), 1800);
            }}
          >
            {fresh ? <Check size={20} strokeWidth={1.8} aria-hidden="true" /> : null}
            {fresh ? "In your bag" : "Add to bag"}
            <span>{euro(PRICE)}</span>
          </button>
        </div>
      </Stage>

      <section className={s.care} id="care" aria-labelledby="care-title">
        <h2 id="care-title">Look after them</h2>
        <ul>
          {extras.map((x) => {
            const has = bag.find((l) => l.id === x.id)?.count ?? 0;
            return (
              <li key={x.id}>
                <Thing id={x.id} />
                <div>
                  <h3>{x.name}</h3>
                  <p>{x.about}</p>
                </div>
                <span className={s.price}>{euro(x.price)}</span>
                <button
                  type="button"
                  data-has={has ? "" : undefined}
                  aria-label={`Add ${x.name} to the bag${has ? `, ${has} in it` : ""}`}
                  onClick={() => add({ id: x.id, name: x.name, note: x.about, price: x.price })}
                >
                  {has || <Plus size={20} strokeWidth={1.7} aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <footer className={s.foot}>
        <span>Halm</span>
        <p>We tighten, polish and re-lens every pair we ever made. Just post it.</p>
      </footer>
      <span className={s.unseen} role="status">
        {count ? `${count} in the bag, ${euro(total)}` : ""}
      </span>
    </>
  );
}
