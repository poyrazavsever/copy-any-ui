"use client";

import { Minus, Plus, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./grocer-corner.module.css";
import { byId, MINIMUM, pounds, USUAL, ZONES } from "./products";
import { useShop } from "./shop-state";

type Sent = { things: number; total: number; where: string; minutes: number };

/** Where each drawing starts on its 160 high sheet, so that short packs still look over the rim. */
const TOPS: Record<string, number> = {
  milk: 30,
  bread: 46,
  eggs: 106,
  flakes: 14,
  butter: 112,
  jam: 73,
  tea: 82,
  coffee: 46,
  cola: 70,
  lemonade: 70,
  orange: 34,
  water: 29,
  apple: 29,
  icedtea: 29,
  icedcoffee: 70,
  ginger: 29,
  loo: 58,
  washing: 34,
  sponges: 88,
  laundry: 38,
  bags: 112,
  batteries: 62,
  bulb: 76,
  matches: 98,
  crisps: 48,
  vinegar: 48,
  chocolate: 58,
  biscuits: 54,
  popcorn: 48,
  peanuts: 82,
  sweets: 72,
  crackers: 56,
};

/** The y of a pack in the basket: tall ones stand 40 over the rim, short ones as far as they reach. */
const seatOf = (id: string) => {
  const top = TOPS[id] * 0.55;
  return 66 - Math.min(40, 87 - top - 3) - top;
};

/** The red basket itself. The last seven things you took stick out of it. */
function Drawing() {
  const { units, live } = useShop();
  const seen = units.slice(-7);
  const step = seen.length > 1 ? Math.min(46, 222 / (seen.length - 1)) : 0;
  const left = 160 - (step * (seen.length - 1)) / 2 - 33;
  return (
    <div className={s.drawing} data-goal>
      <svg viewBox="0 0 320 132" aria-hidden="true" focusable="false">
        <path
          d="M82 64C92 8 228 8 238 64"
          fill="none"
          stroke="var(--sec-fg)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {seen.map((unit, i) => (
          <g
            key={unit.key}
            className={s.seat}
            style={{ transform: `translateX(${left + i * step}px)` }}
          >
            <g className={live.current ? s.landing : undefined}>
              <use href={`#pack-${unit.id}`} width="66" height="88" y={seatOf(unit.id)} />
            </g>
          </g>
        ))}
        <path d="M18 74h284l-20 50a8 8 0 0 1-8 6H46a8 8 0 0 1-8-6z" fill="var(--sec-accent)" />
        <path
          d="M62 92l5 24M95 92l3 24M128 92l1 24M160 92v24M192 92l-1 24M225 92l-3 24M258 92l-5 24"
          stroke="var(--sec-accent-deep)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x="10" y="64" width="300" height="15" rx="7.5" fill="var(--sec-accent-deep)" />
      </svg>
    </div>
  );
}

/** `onGone` runs when the last of a kind leaves, because its buttons go with it. */
function Lines({ onGone }: { onGone: () => void }) {
  const { units, count, take, putBack } = useShop();
  const ids = [...new Set(units.map((u) => u.id))];
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling list must be reachable by keyboard
    <ul className={s.lines} tabIndex={0} aria-label="In your basket">
      {ids.map((id) => {
        const { name, price, stock } = byId[id];
        const n = count(id);
        return (
          <li key={id}>
            <span className={s.lineName}>{name}</span>
            <span className={s.stepper}>
              <button
                type="button"
                aria-label={`Put one ${name} back`}
                onClick={() => {
                  putBack(id);
                  if (n === 1) onGone();
                }}
              >
                <Minus aria-hidden="true" size={16} />
              </button>
              <span>{n}</span>
              <button
                type="button"
                aria-label={`One more ${name}`}
                aria-disabled={n >= stock}
                onClick={() => take([id])}
              >
                <Plus aria-hidden="true" size={16} />
              </button>
            </span>
            <span className={s.linePrice}>{pounds(n * price)}</span>
          </li>
        );
      })}
    </ul>
  );
}

function StreetSelect({ id }: { id: string }) {
  const { street, setStreet } = useShop();
  return (
    <select id={id} value={street} onChange={(e) => setStreet(e.target.value)} required>
      <option value="">Pick your street</option>
      {ZONES.map((zone) => (
        <optgroup key={zone.id} label={`${zone.name}, ${pounds(zone.fee)}`}>
          {zone.streets.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

export function Basket() {
  const shop = useShop();
  const { units, goods, fee, minutes, missing, street, open, setOpen, count } = shop;
  const [sent, setSent] = useState<Sent | null>(null);
  const [door, setDoor] = useState("");
  const panel = useRef<HTMLElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLButtonElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const total = goods + (fee ?? 0);
  const rest = USUAL.filter((id) => count(id) === 0);
  const restPrice = rest.reduce((sum, id) => sum + byId[id].price, 0);
  const holdFocus = () => panel.current?.focus({ preventScroll: true });

  // On phones the basket is a sheet over the page: keep the focus in it and give it back after.
  useEffect(() => {
    if (!open) return;
    const root = panel.current?.closest("[data-shop]");
    const behind = [...(root?.querySelectorAll<HTMLElement>("[data-behind]") ?? [])];
    const wide = matchMedia("(min-width: 1080px)");
    const leave = () => setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && leave();
    for (const el of behind) el.inert = true;
    close.current?.focus();
    addEventListener("keydown", key);
    wide.addEventListener("change", leave);
    return () => {
      for (const el of behind) el.inert = false;
      removeEventListener("keydown", key);
      wide.removeEventListener("change", leave);
      bar.current?.focus();
    };
  }, [open, setOpen]);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  // The next thing off the shelf starts a new order.
  const started = units.length > 0;
  useEffect(() => {
    if (started) setSent(null);
  }, [started]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (missing || !minutes) return;
    setSent({ things: units.length, total, where: `${door} ${street}`, minutes });
    shop.empty();
  };

  return (
    <>
      <button
        type="button"
        className={s.scrim}
        data-open={open}
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
      <aside
        ref={panel}
        className={s.basket}
        data-open={open}
        tabIndex={-1}
        aria-label="Your basket"
        {...(open ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className={s.basketHead}>
          <h2>Your basket</h2>
          <button
            ref={close}
            type="button"
            className={s.close}
            aria-label="Close the basket"
            onClick={() => setOpen(false)}
          >
            <X aria-hidden="true" size={24} />
          </button>
        </div>
        <Drawing />

        {sent && units.length === 0 ? (
          <div className={s.sent}>
            <h3 ref={done} tabIndex={-1}>
              Packed and on the way
            </h3>
            <p>
              {sent.things} {sent.things === 1 ? "thing" : "things"} to {sent.where}, about{" "}
              {sent.minutes} minutes. Have {pounds(sent.total)} ready, card or cash.
            </p>
            <button
              type="button"
              className={s.outline}
              onClick={() => {
                setSent(null);
                holdFocus();
              }}
            >
              Start another basket
            </button>
          </div>
        ) : (
          <form className={s.till} onSubmit={send}>
            {units.length === 0 ? (
              <p className={s.nothing}>
                Nothing in it yet. Take something off the shelf, or let us pack what most people
                come in for: milk, bread, eggs, butter, tea, toilet roll and crisps.
              </p>
            ) : (
              <Lines onGone={holdFocus} />
            )}
            {rest.length > 0 && (
              <button
                type="button"
                className={s.usual}
                onClick={() => {
                  shop.takeUsual();
                  holdFocus();
                }}
              >
                <span>{rest.length < USUAL.length ? "The rest of the usual" : "The usual"}</span>
                <span>{pounds(restPrice)}</span>
              </button>
            )}
            <div className={s.where}>
              <div>
                <label htmlFor="basket-street">Street</label>
                <StreetSelect id="basket-street" />
              </div>
              <div>
                <label htmlFor="basket-door">Door</label>
                <input
                  id="basket-door"
                  value={door}
                  onChange={(e) => setDoor(e.target.value)}
                  placeholder="14b"
                  maxLength={8}
                  autoComplete="off"
                  required
                />
              </div>
            </div>
            <dl className={s.sums}>
              <div>
                <dt>Goods</dt>
                <dd>{pounds(goods)}</dd>
              </div>
              <div>
                <dt>{minutes ? `Delivery, ${minutes} minutes` : "Delivery"}</dt>
                <dd>{fee ? pounds(fee) : "by street"}</dd>
              </div>
              <div className={s.total}>
                <dt>Total</dt>
                <dd>{pounds(units.length ? total : 0)}</dd>
              </div>
            </dl>
            <div className={s.finish}>
              <button type="submit" className={s.send} aria-disabled={missing > 0}>
                {missing > 0 ? `${pounds(missing)} more to deliver` : "Send it to my door"}
              </button>
              <p>Smallest order {pounds(MINIMUM)}. You pay at the door.</p>
            </div>
          </form>
        )}
      </aside>

      <button
        ref={bar}
        type="button"
        className={s.bar}
        data-goal
        data-behind
        onClick={() => setOpen(true)}
      >
        <span className={s.barCount}>{units.length}</span>
        <span>{units.length ? `Basket, ${pounds(goods)}` : "Basket and the usual"}</span>
      </button>
    </>
  );
}
