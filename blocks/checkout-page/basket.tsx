import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./checkout-page.module.css";
import { type ItemId, items, type Order, pounds, sums } from "./data";

export function Basket({
  order,
  done,
  onCount,
  onDiscount,
}: {
  order: Order;
  done: boolean;
  onCount: (id: ItemId, n: number) => void;
  onDiscount: (on: boolean) => void;
}) {
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const { goods, off, delivery, total, tax } = sums(order);

  const apply = (e: FormEvent) => {
    e.preventDefault();
    const typed = code.trim().toUpperCase();
    if (typed === "SPRING") {
      onDiscount(true);
      setNote("");
    } else setNote(typed ? `We do not know the code ${typed}.` : "Write a code first.");
  };

  return (
    <section className={s.basket} aria-labelledby="basket-title">
      <h2 id="basket-title" className={s.hidden}>
        In the parcel
      </h2>
      <ul className={s.items}>
        {items.map((i) => {
          const n = order.counts[i.id];
          return (
            <li key={i.id} data-gone={n === 0}>
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img src={i.photo} alt="" />
              <p>
                <b>{i.name}</b>
                <span>{i.note}</span>
              </p>
              {done ? (
                <span className={s.fixed}>{n} ×</span>
              ) : (
                <fieldset className={s.count}>
                  <legend className={s.hidden}>How many: {i.name}</legend>
                  <button
                    type="button"
                    aria-label={`One ${i.name} less`}
                    disabled={n === 0}
                    onClick={() => onCount(i.id, n - 1)}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <output>{n}</output>
                  <button
                    type="button"
                    aria-label={`One ${i.name} more`}
                    disabled={n === 9}
                    onClick={() => onCount(i.id, n + 1)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </fieldset>
              )}
              <span className={s.price}>{pounds(i.price * n)}</span>
            </li>
          );
        })}
      </ul>

      {!done && !order.discount && (
        <form className={s.code} onSubmit={apply} noValidate>
          <label>
            <span className={s.hidden}>Discount code</span>
            <input
              value={code}
              placeholder="Discount code, try SPRING"
              autoComplete="off"
              aria-describedby="code-note"
              onChange={(e) => {
                setCode(e.target.value);
                setNote("");
              }}
            />
          </label>
          <button type="submit">Use it</button>
          <p id="code-note" role="status">
            {note}
          </p>
        </form>
      )}

      <dl className={s.sums}>
        <div>
          <dt>Goods</dt>
          <dd>{pounds(goods)}</dd>
        </div>
        {order.discount && (
          <div>
            <dt>
              SPRING, 10% off
              {!done && (
                <button type="button" onClick={() => onDiscount(false)}>
                  Remove
                </button>
              )}
            </dt>
            <dd>−{pounds(off)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery</dt>
          <dd>{delivery ? pounds(delivery) : "Free"}</dd>
        </div>
        <div className={s.total}>
          <dt>Total</dt>
          <dd>{pounds(total)}</dd>
        </div>
        <div className={s.tax}>
          <dt>VAT at 20%, already in the total</dt>
          <dd>{pounds(tax)}</dd>
        </div>
      </dl>
    </section>
  );
}
