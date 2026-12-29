"use client";

import { ArrowRight } from "lucide-react";
import { type CSSProperties, useEffect, useReducer } from "react";
import {
  barcodePath,
  byId,
  daysText,
  fullCode,
  limitOf,
  mostOf,
  orderOf,
  PRODUCTS,
  type Product,
  type ProductId,
  pounds,
  SUPPLIERS,
} from "./data";
import { GoodsDefs, SIZE } from "./goods";
import s from "./saas-stock.module.css";

type State = {
  stock: Record<ProductId, number>;
  /** Orders already emailed, waiting for the van. */
  sent: ProductId[];
  picked: ProductId;
  /** The count the phone showed before the last scan. */
  was: number;
  /** Goes up with each scan and restarts the scanner line. */
  scan: number;
};
type Action = { type: "sell" | "pick" | "send" | "arrive"; id: ProductId } | { type: "first" };

const START: State = {
  stock: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.start])) as State["stock"],
  sent: [],
  picked: "sardines",
  was: 3,
  scan: 0,
};

function reduce(state: State, action: Action): State {
  // The page sells one tin by itself, unless the visitor was faster.
  if (action.type === "first")
    return state.scan ? state : reduce(state, { type: "sell", id: "sardines" });
  const { id } = action;
  const now = state.stock[id];
  const next = { ...state, picked: id, scan: state.scan + 1, was: now };
  if (action.type === "sell")
    return now ? { ...next, stock: { ...state.stock, [id]: now - 1 } } : state;
  if (action.type === "send") return { ...state, sent: [...state.sent, id] };
  if (action.type === "arrive")
    return {
      ...next,
      sent: state.sent.filter((x) => x !== id),
      stock: { ...state.stock, [id]: now + orderOf(byId(id)) },
    };
  return id === state.picked ? state : next;
}

function Flip({ from, to }: { from: number; to: number }) {
  return (
    <span className={s.flip} data-moving={from !== to || undefined}>
      <span className={s.flipTop}>{to}</span>
      <span className={s.flipBottom}>{from}</span>
      <span className={s.flapOld}>{from}</span>
      <span className={s.flapNew}>{to}</span>
    </span>
  );
}

function Bay({
  product: p,
  left,
  on,
  act,
}: {
  product: Product;
  left: number;
  on: boolean;
  act: (a: Action) => void;
}) {
  const [w, h] = SIZE[p.id];
  const slots = Array.from({ length: mostOf(p) }, (_, i) => i + 1);
  return (
    <li className={s.bay} data-on={on || undefined}>
      <button
        type="button"
        className={s.stack}
        aria-label={`Show ${p.name} on the phone`}
        aria-pressed={on}
        onClick={() => act({ type: "pick", id: p.id })}
        style={{ "--w": w, "--h": h, "--across": p.across } as CSSProperties}
      >
        {slots.map((n) => (
          <svg key={`${p.id}-${n}`} aria-hidden="true" data-gone={n > left || undefined}>
            <use href={`#ss-${p.id}`} />
          </svg>
        ))}
      </button>
      <div className={s.edge}>
        <p className={s.edgeName}>
          <b>{p.name}</b>
          <span>{pounds(p.price)}</span>
        </p>
        <p className={s.edgeCount} data-low={left <= limitOf(p) || undefined}>
          <b>{left}</b> left
        </p>
        <button
          type="button"
          className={s.sell}
          disabled={!left}
          aria-label={left ? `Sell one ${p.name}` : `${p.name}, sold out`}
          onClick={() => act({ type: "sell", id: p.id })}
        >
          {left ? "Sell one" : "Sold out"}
        </button>
      </div>
    </li>
  );
}

export function Hero() {
  const [state, act] = useReducer(reduce, START);
  const p = byId(state.picked);
  const from = SUPPLIERS[p.supplier];
  const left = state.stock[p.id];
  const limit = limitOf(p);
  const amount = orderOf(p);
  const sent = state.sent.includes(p.id);
  const low = left <= limit;

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => act({ type: "first" }), still ? 0 : 1100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <GoodsDefs />
      <div className={s.lead}>
        <h1 id="hero-title">Two left on the shelf.</h1>
        <p>
          Lowshelf counts your stock while you sell it and writes the order before you run out. From
          £12 a month, and never on the back of your hand again.
        </p>
        <a className={s.cta} href="#start">
          Try it free for 30 days <ArrowRight size={20} aria-hidden="true" />
        </a>
      </div>

      <ul className={s.shelf} aria-label="A shelf that works. Sell something.">
        {PRODUCTS.map((x) => (
          <Bay key={x.id} product={x} left={state.stock[x.id]} on={x.id === p.id} act={act} />
        ))}
      </ul>

      <section className={s.phone} aria-label="The Lowshelf app">
        <div className={s.screen}>
          <div className={s.scanner}>
            <svg
              className={s.barcode}
              viewBox="0 0 95 46"
              preserveAspectRatio="none"
              role="img"
              aria-label={`Barcode ${fullCode(p.code)}`}
            >
              <path d={barcodePath(p.code, 46)} />
            </svg>
            {state.scan > 0 && <i key={state.scan} className={s.beam} aria-hidden="true" />}
          </div>
          <div className={s.reading}>
            <p>
              <b>{p.name}</b>
              <span>{fullCode(p.code)}</span>
            </p>
            <div aria-hidden="true">
              <Flip key={`${p.id}-${state.scan}`} from={state.was} to={left} />
            </div>
          </div>
          <div className={s.proposal} data-low={low || undefined}>
            {!low && !sent && (
              <>
                <h2>Enough for now</h2>
                <p>
                  You sell {p.perDay} a day and {from.name} needs {daysText(from.days)}. We ask when{" "}
                  {limit} {limit === 1 ? "is" : "are"} left.
                </p>
              </>
            )}
            {low && !sent && (
              <>
                <h2>
                  Order {amount} from {from.name}?
                </h2>
                <dl>
                  <div>
                    <dt>
                      {p.perDay} a day × {daysText(from.days)}
                    </dt>
                    <dd>{limit}</dd>
                  </div>
                  <div>
                    <dt>Reserve</dt>
                    <dd>+ {p.reserve}</dd>
                  </div>
                </dl>
                <button type="button" onClick={() => act({ type: "send", id: p.id })}>
                  Send the order
                </button>
              </>
            )}
            {sent && (
              <>
                <h2>{amount} on the way</h2>
                <p>
                  Emailed to {from.name}. The van needs {daysText(from.days)}, unless you skip
                  ahead.
                </p>
                <button type="button" onClick={() => act({ type: "arrive", id: p.id })}>
                  Scan the delivery
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <p className={s.hidden} role="status">
        {state.scan > 0 &&
          `${p.name}, ${left} left. ${sent ? `${amount} on the way.` : low ? `Order ${amount} proposed.` : ""}`}
      </p>
    </section>
  );
}
