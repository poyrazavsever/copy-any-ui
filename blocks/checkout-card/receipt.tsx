import type { Ref } from "react";
import s from "./checkout-card.module.css";
import { menu, money, type Order, tax, taxName } from "./order";

export type Paid = {
  order: Order;
  total: number;
  with: string;
  back: number;
  when: string;
  no: string;
};

export function Receipt({ paid, ref }: { paid: Paid; ref: Ref<HTMLDivElement> }) {
  return (
    <div className={s.receipt} ref={ref}>
      <div className={s.paper}>
        <h3>Small Hours</h3>
        <p>
          {paid.when}, order {paid.no}
        </p>
        <dl>
          {menu
            .filter((m) => paid.order[m.kind])
            .map((m) => (
              <div key={m.kind}>
                <dt>
                  {paid.order[m.kind]} {m.name}
                </dt>
                <dd>{(((m.price * paid.order[m.kind]) as number) / 100).toFixed(2)}</dd>
              </div>
            ))}
          <div className={s.sum}>
            <dt>Total</dt>
            <dd>{money(paid.total)}</dd>
          </div>
          <div>
            <dt>{taxName}</dt>
            <dd>{(tax(paid.total) / 100).toFixed(2)}</dd>
          </div>
          <div>
            <dt>{paid.with}</dt>
            <dd>{((paid.total + paid.back) / 100).toFixed(2)}</dd>
          </div>
          {paid.back > 0 && (
            <div>
              <dt>Your change</dt>
              <dd>{(paid.back / 100).toFixed(2)}</dd>
            </div>
          )}
        </dl>
        <p>Test receipt, no money moved.</p>
      </div>
    </div>
  );
}
