"use client";

import { Check, Minus, Plus, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./cart-basket.module.css";
import {
  change,
  euro,
  FREE_FROM,
  first,
  type Good,
  good,
  goods,
  type Line,
  MOST,
  type Slot,
  slots,
  sums,
  TAX,
  vouchers,
} from "./shop";
import { makeStage, type Stage } from "./stage";

const pictures: Record<Good, string> = {
  tomato: "/blocks/cart-basket/tomato.webp",
  pear: "/blocks/cart-basket/pear.webp",
  squash: "/blocks/cart-basket/squash.webp",
  aubergine: "/blocks/cart-basket/aubergine.webp",
  onion: "/blocks/cart-basket/onion.webp",
  apple: "/blocks/cart-basket/apple.webp",
};

const Picture = ({ id }: { id: Good }) => (
  // biome-ignore lint/performance/noImgElement: a small drawing that is already the right size
  <img src={pictures[id]} alt="" width={56} height={56} />
);

export function Cart() {
  const [lines, setLines] = useState<Line[]>(first);
  const [gone, setGone] = useState<{ line: Line; at: number } | null>(null);
  const [voucher, setVoucher] = useState<string | null>(null);
  const [wrong, setWrong] = useState("");
  const [slot, setSlot] = useState<Slot>("thu");
  const [sent, setSent] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);

  const sum = sums(lines, voucher);
  const rest = goods.filter((g) => !lines.some((l) => l.id === g.id) && gone?.line.id !== g.id);
  const when = slots.find((x) => x.id === slot) ?? slots[0];

  useEffect(() => {
    const section = root.current?.closest("section");
    if (!section || !box.current) return;
    const images = Object.fromEntries(
      Object.entries(pictures).map(([id, src]) => {
        const im = new Image();
        im.src = src;
        return [id, im];
      }),
    ) as Record<Good, HTMLImageElement>;
    const made = makeStage(
      section,
      box.current,
      { lines: first, worth: sums(first, null).worth },
      images,
    );
    stage.current = made;
    return () => made.end();
  }, []);

  /** What was pressed has just left the page, so the focus moves to what took its place. */
  const focus = (what: string) =>
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>(`[data-focus="${what}"]`)
        ?.focus({ preventScroll: true }),
    );
  const put = (next: Line[]) => {
    setLines(next);
    setSent(false);
    stage.current?.set(next, sums(next, null).worth);
  };
  const set = (id: Good, count: number) => {
    const at = lines.findIndex((l) => l.id === id);
    if (count < 1 && at >= 0) {
      setGone({ line: lines[at], at });
      focus("undo");
    } else setGone(null);
    put(change(lines, id, count));
  };
  const bring = () => {
    if (!gone) return;
    put([...lines.slice(0, gone.at), gone.line, ...lines.slice(gone.at)]);
    setGone(null);
    focus(gone.line.id);
  };
  const redeem = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("voucher")).trim().toUpperCase();
    if (!code) return setWrong("Type a code first.");
    if (!vouchers[code]) return setWrong(`We do not know ${code}. Try ORCHARD10.`);
    setWrong("");
    setVoucher(code);
    focus("voucher");
  };

  const news = !sum.worth
    ? "Put something in and it starts to grow."
    : sum.missing
      ? `${euro(sum.missing)} more and we deliver for free.`
      : "Up to the rim. We deliver for free.";

  return (
    <div className={s.page} ref={root}>
      <div className={s.left}>
        <h1 id="cart-basket-title">Your basket</h1>
        <p className={s.news} role="status">
          {news}
        </p>
        <div className={s.stage} ref={box} aria-hidden="true">
          <span className={s.still} />
        </div>
      </div>

      <div className={s.panel}>
        <ul className={s.lines} aria-label="In the basket">
          {lines.map((l) => {
            const g = good(l.id);
            return (
              <li key={l.id}>
                <Picture id={l.id} />
                <p>
                  <b>{g.name}</b>
                  <span>
                    {g.pack}, {euro(g.price)}
                  </span>
                </p>
                <div className={s.count}>
                  <button
                    type="button"
                    data-focus={l.id}
                    aria-label={l.count > 1 ? `One less, ${g.name}` : `Remove ${g.name}`}
                    onClick={() => set(l.id, l.count - 1)}
                  >
                    {l.count > 1 ? <Minus aria-hidden="true" /> : <X aria-hidden="true" />}
                  </button>
                  <output aria-label={`Amount, ${g.name}`}>{l.count}</output>
                  <button
                    type="button"
                    aria-label={`One more, ${g.name}`}
                    aria-disabled={l.count >= MOST || undefined}
                    onClick={() => l.count < MOST && set(l.id, l.count + 1)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
                <span className={s.price}>{euro(g.price * l.count)}</span>
              </li>
            );
          })}
        </ul>

        {gone ? (
          <p className={s.gone}>
            <span role="status">{good(gone.line.id).name} taken out.</span>
            <button type="button" data-focus="undo" onClick={bring}>
              Undo
            </button>
          </p>
        ) : null}

        {rest.length ? (
          <ul className={s.more} aria-label="Also ripe this week">
            {rest.map((g) => (
              <li key={g.id}>
                <button type="button" onClick={() => set(g.id, 1)}>
                  <Picture id={g.id} />
                  <span>
                    <span className={s.hidden}>Add </span>
                    {g.name}
                  </span>
                  <Plus aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <fieldset className={s.slots}>
          <legend>Delivery</legend>
          {slots.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="cart-basket-slot"
                checked={slot === x.id}
                onChange={() => {
                  setSlot(x.id);
                  setSent(false);
                }}
              />
              <span>
                <b>{x.day}</b>
                {x.hours}
              </span>
            </label>
          ))}
        </fieldset>

        {voucher ? null : (
          <form className={s.voucher} onSubmit={redeem} noValidate>
            <label htmlFor="cart-basket-voucher">Voucher</label>
            <input
              id="cart-basket-voucher"
              name="voucher"
              data-focus="code"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={wrong ? true : undefined}
              aria-describedby="cart-basket-wrong"
              onChange={() => setWrong("")}
            />
            <button type="submit">Use it</button>
            <p id="cart-basket-wrong" role="alert">
              {wrong}
            </p>
          </form>
        )}

        <dl className={s.sums}>
          <div>
            <dt>Goods</dt>
            <dd>{euro(sum.worth)}</dd>
          </div>
          {voucher ? (
            <div>
              <dt>
                {voucher}, {vouchers[voucher]}% off
                <button
                  type="button"
                  aria-label={`Remove voucher ${voucher}`}
                  data-focus="voucher"
                  onClick={() => {
                    setVoucher(null);
                    focus("code");
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              </dt>
              <dd>{euro(-sum.off)}</dd>
            </div>
          ) : null}
          <div>
            <dt>Delivery, free from {euro(FREE_FROM).replace(".00", "")}</dt>
            <dd>{sum.worth && !sum.missing ? "Free" : euro(sum.delivery)}</dd>
          </div>
          <div className={s.total}>
            <dt>Total</dt>
            <dd>{euro(sum.total)}</dd>
          </div>
          <div className={s.tax}>
            <dt>{TAX}% tax included</dt>
            <dd>{euro(sum.tax)}</dd>
          </div>
        </dl>

        <button
          type="button"
          className={s.order}
          data-sent={sent || undefined}
          aria-disabled={!sum.worth || undefined}
          onClick={() => sum.worth && setSent(true)}
        >
          {sent ? <Check aria-hidden="true" /> : null}
          <span aria-live="polite">
            {sent ? `Packed for ${when.day}, ${when.hours}` : `Order for ${when.day}`}
          </span>
        </button>
      </div>
    </div>
  );
}
