"use client";

import { Banknote, CreditCard, Minus, Plus, Smartphone } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { PlasticCard } from "./card";
import s from "./checkout-card.module.css";
import { calm, intoSlot, print, tearOff, wait } from "./journey";
import {
  asDate,
  type Card,
  digits,
  type Field,
  handOver,
  inFours,
  type Kind,
  MOST,
  menu,
  money,
  type Order,
  sum,
  TEST,
  tax,
  taxName,
  wrong,
} from "./order";
import { type Paid, Receipt } from "./receipt";
import { Cash, Phone } from "./scenes";
import { Tray } from "./tray";

type Method = "card" | "phone" | "cash";
const methods = [
  { id: "card", name: "Card", Icon: CreditCard },
  { id: "phone", name: "Phone", Icon: Smartphone },
  { id: "cash", name: "Cash", Icon: Banknote },
] as const;

const blank: Card = { number: "", date: "", code: "", name: "" };
const most = { number: 16, date: 4, code: 3 };
/** Keeps password managers and autofill away: no real card belongs in here. */
const keepOut = {
  autoComplete: "off",
  autoCorrect: "off",
  spellCheck: false,
  "data-1p-ignore": true,
  "data-lpignore": "true",
  "data-bwignore": true,
  "data-form-type": "other",
};

export function Checkout() {
  const [order, setOrder] = useState<Order>({ white: 2, bun: 1, juice: 1 });
  const [method, setMethod] = useState<Method>("card");
  const [card, setCard] = useState(blank);
  const [at, setAt] = useState<Field | null>(null);
  const [back, setBack] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [given, setGiven] = useState(1);
  const [phase, setPhase] = useState<"open" | "paying" | "paid">("open");
  const [paid, setPaid] = useState<Paid | null>(null);

  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
  const caret = useRef<{ el: HTMLInputElement; digits: number } | null>(null);
  const round = useRef(0);
  const typing = useRef(0);
  const orders = useRef(41);

  const total = sum(order);
  const options = handOver(total);
  const hand = options[Math.min(given, options.length - 1)];
  const open = phase === "open";

  useEffect(
    () => () => {
      round.current = -1;
      clearInterval(typing.current);
    },
    [],
  );

  // Spaces come and go while typing; the caret stays behind the same digit.
  useEffect(() => {
    const c = caret.current;
    caret.current = null;
    if (!c || document.activeElement !== c.el) return;
    let [i, n] = [0, c.digits];
    while (n > 0 && i < c.el.value.length) if (/\d/.test(c.el.value[i++])) n--;
    c.el.setSelectionRange(i, i);
  });

  const change = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => {
    clearInterval(typing.current);
    const el = e.target;
    let value = el.value;
    if (field !== "name") {
      const before = digits(el.value.slice(0, el.selectionStart ?? 99), 99).length;
      if (before < digits(el.value, 99).length) caret.current = { el, digits: before };
      value = digits(value, most[field]);
    } else value = value.slice(0, 24);
    setCard((c) => ({ ...c, [field]: value }));
    setErrors((all) => ({ ...all, [field]: undefined }));
  };

  /** Types the test card, digit by digit. */
  const typeTest = () => {
    clearInterval(typing.current);
    setErrors({});
    setBack(false);
    if (calm()) return setCard(TEST);
    const steps = (["number", "name", "date", "code"] as const).flatMap((f) =>
      [...TEST[f]].map((_, i) => [f, TEST[f].slice(0, i + 1)] as const),
    );
    let i = 0;
    setCard(blank);
    typing.current = window.setInterval(() => {
      const [f, value] = steps[i++];
      if (f === "code") setBack(true);
      setAt(f);
      setCard((c) => ({ ...c, [f]: value }));
      if (i < steps.length) return;
      clearInterval(typing.current);
      typing.current = window.setTimeout(() => {
        setAt(null);
        setBack(false);
      }, 900);
    }, 46);
  };

  const pay = async () => {
    if (method === "card") {
      const found = wrong(card);
      setErrors(found);
      const first = (["number", "name", "date", "code"] as const).find((f) => found[f]);
      if (first) {
        inputs.current[first]?.focus();
        const el = stage.current?.querySelector("[data-goes]");
        if (el && !calm())
          el.animate(
            [0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
            { duration: 380, easing: "ease-out" },
          );
        return;
      }
    }
    clearInterval(typing.current);
    round.current++;
    const mine = round.current;
    const gone = () => round.current !== mine;
    const turned = back;
    setPhase("paying");
    setAt(null);
    setBack(false);
    const now = new Date();
    const receipt: Paid = {
      order,
      total,
      with: { card: "Card ending 4242", phone: "Phone", cash: "Cash" }[method].replace(
        "4242",
        card.number.slice(-4),
      ),
      back: method === "cash" ? hand - total : 0,
      when: now
        .toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
        .replace(",", ""),
      no: String(orders.current++),
    };
    if (!calm() && stage.current) {
      await wait(turned ? 520 : 60);
      if (gone() || !stage.current) return;
      await intoSlot(stage.current);
      await wait(method === "phone" ? 120 : 620);
    } else await wait(300);
    if (gone()) return;
    setPaid(receipt);
    setPhase("paid");
  };

  useEffect(() => {
    if (phase !== "paid") return;
    button.current?.focus({ preventScroll: true });
    if (paper.current && !calm()) print(paper.current);
  }, [phase]);

  const again = async () => {
    if (paper.current && !calm()) await tearOff(paper.current);
    setPaid(null);
    setCard(blank);
    setPhase("open");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (phase === "paid") again();
    else if (open && total) pay();
  };

  const field = (id: Field, label: string, value: string, hint: string) => (
    <label className={s.field} data-field={id}>
      <span>{label}</span>
      <input
        {...keepOut}
        ref={(el) => {
          inputs.current[id] = el;
        }}
        name={`demo-${id}`}
        inputMode={id === "name" ? "text" : "numeric"}
        placeholder={hint}
        value={value}
        onChange={change(id)}
        onFocus={() => {
          setAt(id);
          setBack(id === "code");
        }}
        onBlur={() => {
          setAt(null);
          setBack(false);
        }}
        aria-invalid={errors[id] ? true : undefined}
        aria-describedby={errors[id] ? `pay-${id}` : undefined}
      />
      {errors[id] && (
        <em id={`pay-${id}`} role="alert">
          {errors[id]}
        </em>
      )}
    </label>
  );

  const set = (kind: Kind, by: number) => setOrder((o) => ({ ...o, [kind]: o[kind] + by }));

  return (
    <>
      <section className={s.order} aria-labelledby="pay-order">
        <a className={s.brand} href="#cafe">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 1a13 13 0 1 0 13 13A10 10 0 0 1 14 1Z" />
          </svg>
          Small Hours
        </a>
        <h1 id="pay-order">Nearly breakfast</h1>
        <Tray order={order} />
        <ul className={s.items}>
          {menu.map((m) => (
            <li key={m.kind} data-none={!order[m.kind] || undefined}>
              <span className={s.name}>{m.name}</span>
              <span className={s.count}>
                <button
                  type="button"
                  aria-label={`One ${m.name.toLowerCase()} less`}
                  disabled={!open || !order[m.kind]}
                  onClick={() => set(m.kind, -1)}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <b aria-live="polite">{order[m.kind]}</b>
                <button
                  type="button"
                  aria-label={`One ${m.name.toLowerCase()} more`}
                  disabled={!open || order[m.kind] >= MOST}
                  onClick={() => set(m.kind, 1)}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </span>
              <span className={s.price}>{money(m.price * order[m.kind])}</span>
            </li>
          ))}
        </ul>
        <p className={s.total}>
          <span>
            Total
            <small>
              {taxName}, {money(tax(total))}
            </small>
          </span>
          <b>{money(total)}</b>
        </p>
      </section>

      <form
        className={s.pay}
        onSubmit={submit}
        noValidate
        autoComplete="off"
        aria-labelledby="pay-how"
      >
        <div className={s.inner}>
          <h2 id="pay-how">How would you like to pay?</h2>
          <fieldset className={s.methods} disabled={!open}>
            <legend className={s.unseen}>Payment method</legend>
            {methods.map(({ id, name, Icon }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="demo-method"
                  checked={method === id}
                  onChange={() => setMethod(id)}
                />
                <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                {name}
              </label>
            ))}
          </fieldset>

          <div className={s.work} ref={stage} data-phase={phase} data-method={method}>
            {method === "card" && phase !== "paid" && (
              <>
                <fieldset className={s.fields} disabled={!open}>
                  <legend className={s.unseen}>Card details, test values only</legend>
                  {field("number", "Card number", inFours(card.number), "0000 0000 0000 0000")}
                  {field("name", "Name on the card", card.name, "Any name")}
                  {field("date", "Runs until", asDate(card.date), "MM / YY")}
                  {field("code", "Security code", card.code, "000")}
                  <button type="button" className={s.test} onClick={typeTest}>
                    Fill in a test card
                  </button>
                </fieldset>
                <PlasticCard
                  card={card}
                  back={back}
                  at={at}
                  onTurn={() => open && setBack((b) => !b)}
                />
              </>
            )}
            {method === "phone" && phase !== "paid" && (
              <>
                <p className={s.words}>Press the button and the phone taps it for you.</p>
                <Phone total={total} />
              </>
            )}
            {method === "cash" && phase !== "paid" && (
              <>
                <fieldset className={s.hand} disabled={!open}>
                  <legend>You hand over</legend>
                  {options.map((o, i) => (
                    <label key={o}>
                      <input
                        type="radio"
                        name="demo-cash"
                        checked={o === hand}
                        onChange={() => setGiven(i)}
                      />
                      {i ? `€${o / 100}` : "The exact sum"}
                    </label>
                  ))}
                  <p aria-live="polite">
                    {hand > total ? `You get ${money(hand - total)} back.` : "No change needed."}
                  </p>
                </fieldset>
                <Cash amount={hand} />
              </>
            )}
            {paid && <Receipt paid={paid} ref={paper} />}
          </div>

          <button
            ref={button}
            className={s.go}
            type="submit"
            data-phase={phase}
            data-method={method}
            aria-disabled={!total || phase === "paying" || undefined}
          >
            <i aria-hidden="true" />
            <span key={`${phase}${total ? "" : "none"}`}>
              {phase === "paying"
                ? "One moment"
                : phase === "paid"
                  ? "Take the receipt"
                  : total
                    ? `Pay ${money(total)}`
                    : "Nothing on the tray"}
            </span>
          </button>
          <p className={s.demo}>A demo. No money moves, and nothing you type leaves this page.</p>
          <p className={s.unseen} aria-live="polite">
            {phase === "paid" && paid ? `Paid ${money(paid.total)}. Here is your receipt.` : ""}
          </p>
        </div>
      </form>
    </>
  );
}
