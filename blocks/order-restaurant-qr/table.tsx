"use client";

import { Bell, BellRing } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { DishRow } from "./dish-row";
import { type Line, MENU, plates, pounds, reduce, START, sum } from "./order";
import s from "./order-restaurant-qr.module.css";
import { Ticket } from "./ticket";

/** How long the kitchen takes in this demo. Replace with events from your own kitchen. */
const COOK = 1500;
const CARRY = 9000;

export function Table() {
  const [lines, dispatch] = useReducer(reduce, START);
  const [open, setOpen] = useState<string | null>(null);
  const [here, setHere] = useState(MENU[0].id);
  const [atOrder, setAtOrder] = useState(false);
  const [called, setCalled] = useState(false);
  const [said, setSaid] = useState("");
  const menu = useRef<HTMLDivElement>(null);
  const order = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    const ids = START.filter((l) => l.stage === "way").map((l) => l.id);
    list.push(window.setTimeout(() => dispatch({ type: "move", ids, stage: "table" }), CARRY * 2));
    return () => {
      for (const t of list.splice(0)) clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setHere(e.target.id);
      },
      { rootMargin: "-20% 0px -75% 0px" },
    );
    for (const c of menu.current?.querySelectorAll("[data-category]") ?? []) seen.observe(c);
    const near = new IntersectionObserver(([e]) => setAtOrder(e.isIntersecting), {
      rootMargin: "-55% 0px -44% 0px",
    });
    if (order.current) near.observe(order.current);
    return () => {
      seen.disconnect();
      near.disconnect();
    };
  }, []);

  const add = useCallback((line: Omit<Line, "id" | "stage">) => {
    dispatch({ type: "add", line });
    setSaid(`${line.count} ${line.name} added to the order`);
  }, []);

  const start = useCallback(
    (ids: number[]) => dispatch({ type: "move", ids, stage: "sending" }),
    [],
  );

  const cook = useCallback((ids: number[]) => {
    dispatch({ type: "move", ids, stage: "kitchen" });
    setSaid("The kitchen has your order");
    ids.forEach((id, i) => {
      const step = (stage: "way" | "table", ms: number, words: string) =>
        timers.current.push(
          window.setTimeout(() => {
            dispatch({ type: "move", ids: [id], stage });
            if (i === ids.length - 1) setSaid(words);
          }, ms),
        );
      step("way", COOK + i * 520, "Your dishes are on their way");
      step("table", CARRY + i * 1400, "Your dishes are on the table");
    });
  }, []);

  const drafts = lines.filter((l) => l.stage === "draft");

  const waiter = (
    <button
      type="button"
      className={s.waiter}
      aria-pressed={called}
      onClick={() => {
        setCalled(!called);
        setSaid(called ? "Call cancelled" : "Emeka is coming to table 12");
      }}
    >
      {called ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
      <span>{called ? "Emeka is coming" : "Call a waiter"}</span>
    </button>
  );

  return (
    <div className={s.table}>
      <div className={s.menu} id="menu" ref={menu}>
        <header className={s.head}>
          <p className={s.brand}>Long Coal</p>
          {waiter}
          <h1>Table 12</h1>
          <p className={s.lead}>
            Order from here whenever you like. The grill is lit until 22:30, desserts and drinks
            until 23:00.
          </p>
        </header>

        <nav className={s.nav} aria-label="Menu categories">
          {MENU.map((c) => (
            <a key={c.id} href={`#${c.id}`} aria-current={here === c.id ? "true" : undefined}>
              {c.name}
            </a>
          ))}
        </nav>

        {MENU.map((c) => (
          <section
            key={c.id}
            id={c.id}
            data-category=""
            className={s.category}
            aria-labelledby={`${c.id}-title`}
          >
            <h2 id={`${c.id}-title`}>{c.name}</h2>
            <ul>
              {c.dishes.map((d) => (
                <DishRow
                  key={d.id}
                  dish={d}
                  open={open === d.id}
                  onToggle={() => setOpen(open === d.id ? null : d.id)}
                  onAdd={add}
                />
              ))}
            </ul>
          </section>
        ))}
        <p className={s.allergy}>
          Every dish lists the allergens in its recipe. Everything meets the same grill, so if you
          have an allergy, call a waiter before you order.
        </p>
      </div>

      <Ticket
        ref={order}
        lines={lines}
        onRemove={(id) => dispatch({ type: "remove", id })}
        onStart={start}
        onCook={cook}
      />

      <div className={s.dock}>
        {waiter}
        <a className={s.dockOrder} href={atOrder ? "#menu" : "#order"}>
          {atOrder ? (
            <span>Back to the menu</span>
          ) : (
            <>
              <span>Your order</span>
              <span key={drafts.length} className={s.dockSum}>
                {drafts.length
                  ? `${plates(drafts)} to send, ${pounds(sum(drafts))}`
                  : "See the bill"}
              </span>
            </>
          )}
        </a>
      </div>
      <p className={s.quietly} aria-live="polite">
        {said}
      </p>
    </div>
  );
}
