"use client";

import { ArrowLeft, Check, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  clock,
  item,
  likely,
  MENU,
  PIECES,
  pick,
  pieceName,
  pounds,
  tableAt,
  totalOf,
  unitsOf,
} from "./data";
import s from "./saas-pos.module.css";
import { ownerOf, sharesOf, sumsOf, useDay } from "./store";

/** Counts up to a new amount instead of jumping. */
export function useRolling(value: number) {
  const [shown, setShown] = useState(value);
  const now = useRef(value);
  useEffect(() => {
    const from = now.current;
    if (from === value) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = still ? 1 : Math.min(1, Math.max(0, (t - t0) / 700));
      now.current = Math.round(from + (value - from) * (1 - (1 - k) ** 4));
      setShown(now.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

export function Till() {
  const [day] = useDay();
  const today = useRolling(sumsOf(day).total);
  const last = day.sales.at(-1);
  return (
    <section className={s.tablet} id="till" aria-label="Clatter till, try it">
      <div className={s.screen}>
        <div className={s.bar}>
          <span>Dunnock Café</span>
          <span>{clock(day.sales.length)}</span>
          <span className={s.today}>
            Today <b>{pounds(today)}</b>
          </span>
        </div>
        <Menu />
        <Panel />
      </div>
      <p className={s.hidden} aria-live="polite">
        {last &&
          `Paid ${pounds(last.amount)} by ${last.method}. ${last.given > last.amount ? `Change ${pounds(last.given - last.amount)}. ` : ""}Receipt ${last.no} printed.`}
      </p>
    </section>
  );
}

function Menu() {
  const [day, act] = useDay();
  const open = day.view === "order";
  return (
    <fieldset className={s.menu} disabled={!open}>
      <legend className={s.hidden}>Menu, tap to add</legend>
      {MENU.map((m) => {
        const n = day.lines.find((l) => l.id === m.id)?.qty;
        return (
          <button
            key={m.id}
            type="button"
            data-at={m.at}
            onClick={() => act({ do: "add", id: m.id, by: 1 })}
          >
            <span>{m.name}</span>
            <span className={s.tilePrice}>{pounds(m.price)}</span>
            {n && (
              <b key={n} className={s.count}>
                {n}
                <span className={s.hidden}> on the bill</span>
              </b>
            )}
          </button>
        );
      })}
    </fieldset>
  );
}

function Panel() {
  const [day] = useDay();
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(day.view);
  useEffect(() => {
    if (before.current === day.view) return;
    before.current = day.view;
    box.current?.focus({ preventScroll: true });
  }, [day.view]);
  const name = tableAt(day.turn).name;
  return (
    <section
      className={s.panel}
      ref={box}
      tabIndex={-1}
      aria-label={`${name}, ${day.view === "order" ? "bill" : day.view}`}
      data-view={day.view}
    >
      {day.view === "order" && <Order key={day.turn} />}
      {day.view === "split" && <Split />}
      {day.view === "cash" && <Cash />}
      {day.view === "card" && <Card />}
      {day.view === "done" && <Done />}
    </section>
  );
}

function Order() {
  const [day, act] = useDay();
  const [noting, setNoting] = useState("");
  const total = totalOf(day.lines);
  return (
    <>
      <h2>{tableAt(day.turn).name}</h2>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the bill scrolls when it gets long */}
      <section className={s.lines} tabIndex={0} aria-label="Things on the bill">
        {!day.lines.length && <p className={s.empty}>Nothing yet. Tap the menu.</p>}
        <ul>
          {day.lines.map((l) => {
            const m = item(l.id);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  className={s.lineName}
                  aria-expanded={noting === l.id}
                  onClick={() => setNoting(noting === l.id ? "" : l.id)}
                >
                  {m.name}
                  <span>{l.note || "Add a note"}</span>
                </button>
                <div className={s.step}>
                  <button
                    type="button"
                    aria-label={`One ${m.name} less`}
                    onClick={() => act({ do: "add", id: l.id, by: -1 })}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <b>{l.qty}</b>
                  <button
                    type="button"
                    aria-label={`One ${m.name} more`}
                    onClick={() => act({ do: "add", id: l.id, by: 1 })}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                <span className={s.linePrice}>{pounds(m.price * l.qty)}</span>
                {noting === l.id && (
                  <div className={s.noting}>
                    {m.notes.map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={l.note === n}
                        onClick={() => act({ do: "note", id: l.id, note: l.note === n ? "" : n })}
                      >
                        {n}
                      </button>
                    ))}
                    <input
                      value={l.note}
                      maxLength={28}
                      placeholder="Or type it"
                      aria-label={`Note for ${m.name}`}
                      onChange={(e) => act({ do: "note", id: l.id, note: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && setNoting("")}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <p className={s.total}>
        <span>Total</span>
        <b>{pounds(total)}</b>
      </p>
      <div className={s.pays}>
        <button type="button" disabled={!total} onClick={() => act({ do: "view", view: "split" })}>
          Split
        </button>
        <button type="button" disabled={!total} onClick={() => act({ do: "view", view: "cash" })}>
          Cash
        </button>
        <button
          type="button"
          className={s.strong}
          disabled={!total}
          onClick={() => act({ do: "view", view: "card" })}
        >
          Card
        </button>
      </div>
    </>
  );
}

function Back({ to, label }: { to: "order" | "split"; label: string }) {
  const [, act] = useDay();
  return (
    <button type="button" className={s.back} onClick={() => act({ do: "view", view: to })}>
      <ArrowLeft size={18} aria-hidden="true" />
      {label}
    </button>
  );
}

function Split() {
  const [day, act] = useDay();
  const shares = sharesOf(day);
  const locked = day.paid.length > 0;
  return (
    <>
      <div className={s.headRow}>
        <h2>Split {pounds(totalOf(day.lines))}</h2>
        {!locked && <Back to="order" label="Bill" />}
      </div>
      <div className={s.choices}>
        <fieldset disabled={locked}>
          <legend className={s.hidden}>How many guests</legend>
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={day.guests === n}
              onClick={() => act({ do: "guests", guests: n })}
            >
              {n}
              <span className={s.hidden}> guests</span>
            </button>
          ))}
        </fieldset>
        <fieldset disabled={locked}>
          <legend className={s.hidden}>How to split</legend>
          <button
            type="button"
            aria-pressed={!day.byItem}
            onClick={() => act({ do: "byItem", on: false })}
          >
            Evenly
          </button>
          <button
            type="button"
            aria-pressed={day.byItem}
            onClick={() => act({ do: "byItem", on: true })}
          >
            Own items
          </button>
        </fieldset>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrolls when the table is large */}
      <section className={s.lines} tabIndex={0} aria-label="Who pays what">
        {day.byItem && !locked && (
          <ul className={s.units}>
            {unitsOf(day.lines).map((u) => (
              <li key={u.key}>
                <button type="button" onClick={() => act({ do: "owner", key: u.key })}>
                  {item(u.id).name}
                  <span>Guest {ownerOf(day, u) + 1}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <ul className={s.shares}>
          {shares.map((v, i) => {
            const guest = `Guest ${i + 1}`;
            return (
              <li key={guest}>
                <span>
                  {guest}
                  <b>{pounds(v)}</b>
                </span>
                {day.paid.includes(i) ? (
                  <span className={s.paid}>
                    <Check size={18} aria-hidden="true" /> Paid
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={!v}
                      aria-label={`${guest} pays cash`}
                      onClick={() => act({ do: "view", view: "cash", payer: i })}
                    >
                      Cash
                    </button>
                    <button
                      type="button"
                      className={s.strong}
                      disabled={!v}
                      aria-label={`${guest} pays by card`}
                      onClick={() => act({ do: "view", view: "card", payer: i })}
                    >
                      Card
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function Cash() {
  const [day, act] = useDay();
  const due = sharesOf(day)[day.payer];
  const options = likely(due, day.drawer);
  const [given, setGiven] = useState(options.find((g) => g > due) ?? due);
  const back = pick(given - due, day.drawer) ?? [];
  const hand = back.flatMap((n, i) => (n ? [`${n} × ${pieceName(PIECES[i])}`] : []));
  return (
    <>
      <div className={s.headRow}>
        <h2>Cash {pounds(due)}</h2>
        <Back to={day.guests > 1 ? "split" : "order"} label={day.guests > 1 ? "Guests" : "Bill"} />
      </div>
      <fieldset className={s.given}>
        <legend>They hand you</legend>
        {options.map((g) => (
          <button key={g} type="button" aria-pressed={g === given} onClick={() => setGiven(g)}>
            {g === due ? "Exact" : pounds(g)}
          </button>
        ))}
      </fieldset>
      <div className={s.change} aria-live="polite">
        <span>Give back</span>
        <b>{pounds(given - due)}</b>
        <span>{hand.length ? hand.join(", ") : "Nothing to count"}</span>
      </div>
      <button
        type="button"
        className={s.finish}
        onClick={() => act({ do: "pay", method: "cash", given })}
      >
        Done, print it
      </button>
    </>
  );
}

function Card() {
  const [day, act] = useDay();
  const due = sharesOf(day)[day.payer];
  useEffect(() => {
    const t = setTimeout(() => act({ do: "pay", method: "card", given: due }), 1500);
    return () => clearTimeout(t);
  }, [act, due]);
  return (
    <>
      <div className={s.headRow}>
        <h2>Card {pounds(due)}</h2>
        <Back to={day.guests > 1 ? "split" : "order"} label={day.guests > 1 ? "Guests" : "Bill"} />
      </div>
      <div className={s.reader}>
        <svg viewBox="0 0 160 120" aria-hidden="true">
          <rect x="8" y="34" width="144" height="78" rx="10" />
          <g>
            <rect x="34" y="8" width="92" height="58" rx="7" />
            <path d="M34 24h92" />
          </g>
        </svg>
        <p>Waiting for the tap</p>
      </div>
    </>
  );
}

function Done() {
  const [day, act] = useDay();
  const mine = day.sales.slice(-day.paid.length);
  const change = mine.reduce((n, x) => n + x.given - x.amount, 0);
  return (
    <>
      <h2>{tableAt(day.turn).name} is paid</h2>
      <div className={s.change}>
        <span>{mine.length > 1 ? `${mine.length} guests, together` : `By ${mine[0].method}`}</span>
        <b>{pounds(totalOf(day.lines))}</b>
        <span>{change ? `${pounds(change)} change given` : "Straight into today’s total"}</span>
      </div>
      <button type="button" className={s.finish} onClick={() => act({ do: "next" })}>
        Next, {tableAt(day.turn + 1).name.toLowerCase()}
      </button>
    </>
  );
}
