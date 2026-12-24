"use client";

import { ChevronDown } from "lucide-react";
import { type FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./checkout-giant.module.css";
import { Field } from "./field";
import { Coat, GarmentDefs, Trousers } from "./garments";
import {
  countries,
  empty,
  type FieldId,
  items,
  linesFor,
  money,
  needed,
  type Pay,
  shape,
  type Values,
  type WayId,
  ways,
  wrong,
} from "./order";
import { Receipt } from "./receipt";

const pictures = { coat: Coat, trousers: Trousers };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));

/** The total, each figure on its own little wheel. */
function Sum({ value }: { value: number }) {
  const text = money(value).padStart(7, " ");
  return (
    <strong className={s.sumRoll}>
      <span className={s.srOnly}>€{money(value)}</span>
      <span aria-hidden="true">
        €
        {[...text].map((c, i) =>
          c === "." ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: places in a number
            <i key={i}>.</i>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: places in a number
            <i key={i} data-gone={c === " " || undefined}>
              <b style={{ transform: `translateY(${-10 * Number(c)}%)` }}>
                {"0123456789".split("").map((d) => (
                  <u key={d}>{d}</u>
                ))}
              </b>
            </i>
          ),
        )}
      </span>
    </strong>
  );
}

export function Checkout() {
  const [values, setValues] = useState<Values>(empty);
  const [settled, setSettled] = useState<Values>(empty);
  const [seen, setSeen] = useState<FieldId[]>([]);
  const [way, setWay] = useState<WayId>("standard");
  const [pay, setPay] = useState<Pay>("card");
  const [left, setLeft] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [stage, setStage] = useState<"form" | "paying" | "torn" | "done">("form");
  const [ending, setEnding] = useState(0);
  const [note, setNote] = useState("");

  const form = useRef<HTMLFormElement>(null);
  const slip = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const from = useRef<DOMRect>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const bag = items.filter((x) => !left.includes(x.id));
  const chosen = ways.find((w) => w.id === way) ?? ways[0];
  const total = bag.reduce((sum, x) => sum + x.price, 0) + (bag.length ? chosen.price : 0);
  const must = needed(way, pay);
  const lines = linesFor(settled, way, pay);
  const inOrder = [
    ...order.flatMap((id) => lines.filter((l) => l.id === id)),
    ...lines.filter((l) => !order.includes(l.id)),
  ];

  const settle = (v: Values, w = way, p = pay) => {
    clearTimeout(timer.current);
    setSettled(v);
    const now = linesFor(v, w, p).map((l) => l.id);
    setOrder((all) => [
      ...all.filter((id) => now.includes(id)),
      ...now.filter((id) => !all.includes(id)),
    ]);
  };
  const type = (id: FieldId, raw: string) => {
    const next = { ...values, [id]: shape(id, raw) };
    setValues(next);
    setNote("");
    clearTimeout(timer.current);
    // Also for filled-in-by-the-browser fields, which are never left.
    timer.current = setTimeout(() => settle(next), 900);
  };
  const leave = (id: FieldId) => {
    if (values[id].trim() && !seen.includes(id)) setSeen([...seen, id]);
    settle(values);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const field = (id: FieldId, label: string, wide: number) => ({
    id,
    label,
    wide,
    value: values[id],
    error: seen.includes(id) && must.includes(id) ? wrong(id, values[id]) : null,
    done: !!values[id].trim() && !wrong(id, values[id]),
    onType: type,
    onLeave: leave,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (stage !== "form") return;
    const bad = must.filter((id) => wrong(id, values[id]));
    setSeen([...new Set([...seen, ...must])]);
    settle(values);
    if (!bag.length) return setNote("Your bag is empty. Put something back first.");
    if (bad.length) {
      setNote(bad.length === 1 ? "One field needs a look." : `${bad.length} fields need a look.`);
      form.current?.querySelector<HTMLElement>(`#cg-${bad[0]}`)?.focus();
      return;
    }
    setNote("");
    setStage("paying");
    await wait(500);
    for (const n of [1, 2, 3]) {
      setEnding(n);
      await wait(n === 3 ? 900 : 620);
    }
    // A pull at the right corner, the tear runs to the left, and the slip is free.
    setStage("torn");
    if (!calm() && slip.current)
      await slip.current.animate(
        [
          { transform: "none", easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" },
          { transform: "rotate(-3.2deg)", offset: 0.55, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
          { transform: "translate(-14px, -46px) rotate(-5deg)" },
        ],
        { duration: 620, fill: "forwards" },
      ).finished;
    from.current = slip.current?.getBoundingClientRect() ?? null;
    setStage("done");
  };

  useLayoutEffect(() => {
    if (stage !== "done") return;
    scrollTo({ top: 0, behavior: "instant" });
    thanks.current?.focus({ preventScroll: true });
    const el = slip.current;
    const a = from.current;
    if (!el || !a || calm()) return;
    const b = el.getBoundingClientRect();
    const x = a.left + a.width / 2 - b.left - b.width / 2;
    const y = a.top + a.height / 2 - b.top - b.height / 2;
    el.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(-5deg)` },
        { transform: `translate(${x * 0.35}px, ${y * 0.3 - 40}px) rotate(2.5deg)`, offset: 0.5 },
        { transform: "none" },
      ],
      { duration: 1100, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" },
    );
  }, [stage]);

  const again = () => {
    setValues(empty);
    setSettled(empty);
    setSeen([]);
    setOrder([]);
    setEnding(0);
    setWay("standard");
    setPay("card");
    setStage("form");
  };

  const slipFor = (
    <Receipt
      ref={slip}
      bag={bag}
      delivery={chosen}
      lines={inOrder}
      total={total}
      ending={ending}
      torn={stage === "torn" || stage === "done"}
    />
  );

  if (stage === "done")
    return (
      <div className={s.done}>
        <div>
          <h2 ref={thanks} tabIndex={-1}>
            Thank you, {values.first.trim()}.
          </h2>
          <p>
            {way === "studio"
              ? "Your order hangs ready at Hopstraat 41 from Friday, noon to seven."
              : way === "express"
                ? "We are packing now. The box is with you tomorrow before six."
                : "We pack tonight. The box is with you in three to five days."}
          </p>
          <p>This was a preview, so nothing was charged or sent.</p>
          <button type="button" className={s.pay} onClick={again}>
            Start again
          </button>
        </div>
        {slipFor}
      </div>
    );

  return (
    <div className={s.body} data-stage={stage}>
      <GarmentDefs />
      <form ref={form} className={s.form} noValidate onSubmit={submit} inert={stage !== "form"}>
        <section aria-labelledby="cg-you">
          <h2 id="cg-you">
            <span>1</span> You
          </h2>
          <div className={s.grid}>
            <Field {...field("email", "Email", 7)} type="email" autoComplete="email" />
            <Field {...field("phone", "Phone, if you like", 5)} type="tel" autoComplete="tel" />
            <Field {...field("first", "First name", 5)} autoComplete="given-name" />
            <Field {...field("last", "Last name", 7)} autoComplete="family-name" />
          </div>
        </section>

        <section aria-labelledby="cg-delivery">
          <h2 id="cg-delivery">
            <span>2</span> Delivery
          </h2>
          <fieldset className={s.choices}>
            <legend className={s.srOnly}>Delivery method</legend>
            {ways.map((w) => (
              <label key={w.id}>
                <input
                  type="radio"
                  name="cg-way"
                  checked={way === w.id}
                  onChange={() => {
                    setWay(w.id);
                    settle(values, w.id);
                  }}
                />
                <span>
                  <strong>{w.name}</strong>
                  {w.detail}
                </span>
              </label>
            ))}
          </fieldset>
          {way === "studio" ? (
            <p className={s.aside}>
              Hopstraat 41, Brussels. Ring the lower bell, the upper one is a dentist.
            </p>
          ) : (
            <div className={s.grid}>
              <Field {...field("street", "Street and number", 12)} autoComplete="address-line1" />
              <Field {...field("code", "Post code", 3)} autoComplete="postal-code" />
              <Field {...field("city", "City", 5)} autoComplete="address-level2" />
              <div className={s.field} data-wide={4} data-done>
                <select
                  id="cg-country"
                  autoComplete="country-name"
                  value={values.country}
                  onChange={(e) => {
                    const next = { ...values, country: e.target.value };
                    setValues(next);
                    settle(next);
                  }}
                >
                  {countries.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <label htmlFor="cg-country">Country</label>
                <ChevronDown aria-hidden="true" />
              </div>
            </div>
          )}
        </section>

        <section aria-labelledby="cg-payment">
          <h2 id="cg-payment">
            <span>3</span> Payment
          </h2>
          <fieldset className={s.choices}>
            <legend className={s.srOnly}>Payment method</legend>
            {(
              [
                ["card", "Card", "Charged when we ship"],
                ["transfer", "Bank transfer", "We hold it for a week"],
              ] as const
            ).map(([id, name, detail]) => (
              <label key={id}>
                <input
                  type="radio"
                  name="cg-pay"
                  checked={pay === id}
                  onChange={() => {
                    setPay(id);
                    settle(values, way, id);
                  }}
                />
                <span>
                  <strong>{name}</strong>
                  {detail}
                </span>
              </label>
            ))}
          </fieldset>
          {pay === "card" && (
            <>
              <div className={s.grid}>
                <Field
                  {...field("card", "Card number", 6)}
                  inputMode="numeric"
                  autoComplete="off"
                />
                <Field
                  {...field("until", "Month / year", 3)}
                  inputMode="numeric"
                  autoComplete="off"
                />
                <Field {...field("cvc", "CVC", 3)} inputMode="numeric" autoComplete="off" />
              </div>
              <p className={s.aside}>
                A preview: any sixteen digits will do. Please not your real ones.
              </p>
            </>
          )}
          <button type="submit" className={s.pay}>
            {stage === "form" ? `Pay €${money(total)}` : "Printing your receipt"}
          </button>
          <p className={s.warn} role="status">
            {note}
          </p>
        </section>
      </form>

      <div className={s.side}>
        <ul className={s.items}>
          {items.map((x) => {
            const Picture = pictures[x.id];
            const out = left.includes(x.id);
            return (
              <li key={x.id} data-out={out || undefined}>
                <div className={s.picture}>
                  <Picture />
                </div>
                <h3>{x.name}</h3>
                <p>{x.detail}</p>
                <p className={s.price}>€{money(x.price)}</p>
                <button
                  type="button"
                  disabled={stage !== "form"}
                  onClick={() => {
                    setNote("");
                    setLeft(out ? left.filter((id) => id !== x.id) : [...left, x.id]);
                  }}
                >
                  {out ? "Put back" : "Remove"}
                  <span className={s.srOnly}> {x.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={s.printer}>
          <div className={s.feed}>{slipFor}</div>
          <p className={s.total} aria-live="polite">
            <span>Total</span>
            <Sum value={total} />
          </p>
        </div>
      </div>
    </div>
  );
}
