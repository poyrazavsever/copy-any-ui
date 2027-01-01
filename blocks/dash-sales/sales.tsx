"use client";

import { X } from "lucide-react";
import { type CSSProperties, useMemo, useState } from "react";
import s from "./dash-sales.module.css";
import {
  channels,
  clock,
  days,
  hours,
  inScope,
  NOW,
  nameOf,
  type Order,
  pounds,
  type Scope,
  sum,
  TODAY,
  worth,
} from "./data";
import { Products } from "./products";
import { Roll } from "./roll";
import { Week } from "./week";

export function Sales() {
  const [day, setDay] = useState(TODAY);
  const [scope, setScope] = useState<Scope>({ channel: null, product: null });
  const { channel, product } = scope;

  // One list of orders feeds the whole screen.
  const list = useMemo(() => inScope(scope), [scope]);
  const today = list.filter((o) => o.day === day);
  const takings = sum(today);
  const totals = days.map((_, i) => sum(list.filter((o) => o.day === i)));

  const open = day === TODAY;
  const before = sum(list.filter((o) => o.day === day - 7 && (!open || o.minute <= NOW)));
  const more = takings - before;
  const what = [product && nameOf(product), channel && channels.find((c) => c.id === channel)?.name]
    .filter(Boolean)
    .join(", ");

  const shares = inScope({ channel: null, product }).filter((o) => o.day === day);

  return (
    <>
      <div className={s.day}>
        <header className={s.head}>
          <h1>{open ? "Today" : days[day].name}</h1>
          <p className={s.date}>
            {open ? `Thursday ${days[day].date}, ${clock(NOW)}` : days[day].date}
          </p>
          <p className={s.takings} aria-live="polite">
            <Roll text={pounds(takings)} />
          </p>
          <p className={s.compare}>
            {more === 0
              ? "The same as"
              : `${pounds(Math.abs(more))} ${more > 0 ? "more" : "less"} than`}{" "}
            last {days[day].name}
            {open && " at this time"}
          </p>
          {what && (
            <button
              type="button"
              className={s.only}
              onClick={() => setScope({ channel: null, product: null })}
            >
              <span>
                <span className={s.hidden}>Show everything again. Now only </span>
                {what}
              </span>
              <X aria-hidden />
            </button>
          )}
        </header>

        <Hours orders={today} open={open} />
      </div>

      <fieldset className={s.channels}>
        <legend className={s.hidden}>Where it was sold</legend>
        <button
          type="button"
          aria-pressed={!channel}
          onClick={() => setScope({ ...scope, channel: null })}
        >
          <span>All</span>
          <b>{pounds(sum(shares))}</b>
        </button>
        {channels.map((c) => {
          const part = sum(shares.filter((o) => o.channel === c.id));
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={channel === c.id}
              onClick={() => setScope({ ...scope, channel: channel === c.id ? null : c.id })}
            >
              <span>{c.name}</span>
              <b>{pounds(part)}</b>
            </button>
          );
        })}
      </fieldset>

      <Week totals={totals} day={day} onDay={setDay} />

      <section className={s.orders} aria-label="Orders">
        <header>
          <h2>
            {today.length} {today.length === 1 ? "order" : "orders"}
          </h2>
          {today.length > 0 && <p>{pounds(Math.round(takings / today.length))} on average</p>}
        </header>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling list must be reachable with the keyboard */}
        <ol tabIndex={0} aria-label="Orders, newest first">
          {[...today].reverse().map((o) => (
            <li key={o.id}>
              <span>{clock(o.minute)}</span>
              <span className={s.lines}>
                {o.lines
                  .map((l) => (l.count > 1 ? `${l.count} × ${nameOf(l.item)}` : nameOf(l.item)))
                  .join(", ")}
              </span>
              <span className={s.where}>{channels.find((c) => c.id === o.channel)?.name}</span>
              <b>{pounds(worth(o))}</b>
            </li>
          ))}
          {today.length === 0 && <li className={s.none}>Nothing sold here on this day.</li>}
        </ol>
      </section>

      <Products
        sales={inScope({ channel, product: null }).filter((o) => o.day === day)}
        chosen={product}
        onChoose={(id) => setScope({ ...scope, product: id })}
      />
    </>
  );
}

function Hours({ orders, open }: { orders: Order[]; open: boolean }) {
  const rows = hours.map((h) => ({
    ...h,
    total: sum(orders.filter((o) => o.minute >= h.from && o.minute < h.to)),
  }));
  const top = Math.max(1, ...rows.map((r) => r.total));
  return (
    <section className={s.hours} aria-label="Hour by hour">
      <ol>
        {rows.map((r) => (
          <li key={r.label} data-later={open && r.from > NOW}>
            <span>{r.label}</span>
            <span className={s.bar} style={{ "--part": r.total / top } as CSSProperties} />
            <b>{open && r.from > NOW ? "" : pounds(r.total)}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}
