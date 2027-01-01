"use client";

import { Play, Square } from "lucide-react";
import { useRef, useState } from "react";
import s from "./dash-automation.module.css";
import { firstRuns, follow, orders, type Run, TRIGGER } from "./data";
import { Drawing } from "./drawing";
import { Ground } from "./ground";
import { column, fork } from "./plan";
import { Settings } from "./settings";
import { useRule } from "./use-rule";
import { useTest } from "./use-test";

export function Workshop() {
  const book = useRule();
  const { rule, chosen, growing } = book;
  const [on, setOn] = useState(true);
  const [orderId, setOrderId] = useState(orders[0].id);
  const [runs, setRuns] = useState<Run[]>(firstRuns);
  const waiting = useRef<Omit<Run, "id"> | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const test = useTest(() => {
    const run = waiting.current;
    if (run) setRuns((all) => [{ ...run, id: all[0].id + 1 }, ...all].slice(0, 8));
    waiting.current = null;
  });
  const walks = test.walk !== null && !test.walk.over;

  const start = () => {
    const order = orders.find((o) => o.id === orderId) ?? orders[0];
    const { way, text } = follow(rule, order);
    waiting.current = { who: `${order.who}, €${order.amount}`, text, when: "Test" };
    // On a phone the rule lies above the button, so it comes back into sight.
    if (top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    test.start(way);
  };
  const stop = () => {
    waiting.current = null;
    test.stop();
  };
  /** A changed rule has not been tested yet, so the ticks go. */
  const edited =
    <A extends unknown[]>(run: (...args: A) => void) =>
    (...args: A) => {
      stop();
      run(...args);
    };
  const edits = {
    ...book,
    setRule: edited(book.setRule),
    change: edited(book.change),
    remove: edited(book.remove),
    move: edited(book.move),
  };
  const drawing = {
    rule,
    chosen,
    walk: test.walk,
    onChoose: book.choose,
    onAdd: edited(book.add),
  };

  return (
    <div className={s.shop} data-on={on}>
      <div className={s.canvas} ref={top}>
        <header className={s.top}>
          <h1>Thank you for big orders</h1>
          <label className={s.switch}>
            <input
              type="checkbox"
              role="switch"
              aria-checked={on}
              checked={on}
              onChange={(e) => setOn(e.target.checked)}
            />
            <i aria-hidden="true" />
            {on ? "On" : "Off, new orders pass by"}
          </label>
        </header>
        <div className={s.wide}>
          <Ground>
            <Drawing {...drawing} plan={fork(rule, growing)} />
          </Ground>
        </div>
        <div className={s.narrow}>
          <Drawing {...drawing} plan={column(rule, growing)} follows />
        </div>
      </div>

      <aside className={s.side}>
        <Settings key={chosen || TRIGGER} book={edits} />
        <section className={s.test} aria-label="Test">
          <h2>Test it with an order</h2>
          <fieldset>
            <legend className={s.hidden}>Order</legend>
            {orders.map((o) => (
              <label key={o.id}>
                <input
                  type="radio"
                  name="order"
                  checked={o.id === orderId}
                  onChange={() => {
                    setOrderId(o.id);
                    stop();
                  }}
                />
                <span>
                  {o.who}, {o.what}
                </span>
                <b>€{o.amount}</b>
              </label>
            ))}
          </fieldset>
          <button type="button" className={s.go} onClick={walks ? stop : start}>
            {walks ? (
              <Square size={15} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={17} fill="currentColor" aria-hidden="true" />
            )}
            {walks ? "Stop" : "Run the test"}
          </button>
        </section>
        <section className={s.log} aria-label="Last runs">
          <h2>Last runs</h2>
          <ol aria-live="polite">
            {runs.map((r) => (
              <li key={r.id} data-test={r.when === "Test"}>
                <b>{r.who}</b>
                <span>{r.when}</span>
                <p>{r.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}
