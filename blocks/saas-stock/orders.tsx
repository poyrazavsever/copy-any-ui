"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { daysText, orderOf, PRODUCTS, pounds, SUPPLIERS, type SupplierId } from "./data";
import s from "./saas-stock.module.css";

const ALL = Object.values(SUPPLIERS);

export function Orders() {
  const [who, setWho] = useState<SupplierId>("brightwater");
  const [sent, setSent] = useState<SupplierId[]>([]);
  const to = SUPPLIERS[who];
  const lines = PRODUCTS.filter((p) => p.supplier === who);
  const total = lines.reduce((t, p) => t + orderOf(p) * p.cost, 0);
  const done = sent.includes(who);

  return (
    <section className={s.orders} id="orders" aria-labelledby="orders-title">
      <div className={s.ordersSide}>
        <h2 id="orders-title">Your suppliers just get an email</h2>
        <p>
          No portal, no login for them. You read it, change what you like and send it from your own
          address.
        </p>
        <fieldset className={s.suppliers}>
          <legend className={s.hidden}>Supplier</legend>
          {ALL.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="supplier"
                checked={x.id === who}
                onChange={() => setWho(x.id)}
              />
              <b>{x.name}</b>
              <span>{sent.includes(x.id) ? "Sent" : daysText(x.days)}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <article className={s.mail} aria-label={`Order to ${to.name}`}>
        <dl className={s.mailHead}>
          <div>
            <dt>To</dt>
            <dd>{to.email}</dd>
          </div>
          <div>
            <dt>Subject</dt>
            <dd>
              <b>Order for Gannet Stores</b>
            </dd>
          </div>
        </dl>
        <p>Hello {to.person}, could you please send us:</p>
        <table>
          <thead className={s.hidden}>
            <tr>
              <th scope="col">Quantity</th>
              <th scope="col">Product</th>
              <th scope="col">Cost</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((p) => (
              <tr key={p.id}>
                <td>{orderOf(p)}</td>
                <th scope="row">
                  {p.name} <span>at {pounds(p.cost)}</span>
                </th>
                <td>{pounds(orderOf(p) * p.cost)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              <th scope="row">Before VAT</th>
              <td>{pounds(total)}</td>
            </tr>
          </tfoot>
        </table>
        <p>
          Side door, please, any time before noon.
          <br />
          Thank you, Rosalind at Gannet Stores
        </p>
        <button
          type="button"
          aria-disabled={done}
          onClick={() => !done && setSent((all) => [...all, who])}
        >
          {done ? (
            <>
              <Check size={20} aria-hidden="true" /> Sent to {to.person}
            </>
          ) : (
            "Send this email"
          )}
        </button>
        <p className={s.hidden} role="status">
          {done ? `Order sent to ${to.name}` : ""}
        </p>
      </article>
    </section>
  );
}
