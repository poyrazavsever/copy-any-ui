"use client";

import { ArrowLeft, Plus, Trash2, Undo2, Volume2, VolumeX } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Abacus, Count } from "./abacus";
import s from "./split-abacus.module.css";
import {
  balances,
  beadsOf,
  type Currency,
  currencies,
  type Expense,
  evenBeads,
  type Item,
  join,
  type Mode,
  money,
  type Payment,
  people,
  readCents,
  restOf,
  settle,
  trip,
} from "./sums";
import { Threads } from "./threads";

type State = { list: Expense[]; done: Payment[]; open: number };
const modes: [Mode, string][] = [
  ["even", "Even"],
  ["share", "By share"],
  ["item", "By item"],
];

function Add({
  label,
  most,
  add,
}: {
  label: string;
  most?: number;
  add: (name: string, cents: number, payer: number) => void;
}) {
  const [wrong, setWrong] = useState("");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const cents = readCents(String(data.get("sum")));
    if (!name) return setWrong("What was it?");
    if (!cents) return setWrong("Write the sum like 12.50");
    if (most !== undefined && cents > most)
      return setWrong("That is more than what is left of the bill");
    setWrong("");
    add(name, cents, Number(data.get("payer") ?? 0));
    form.reset();
  };
  return (
    <form className={s.add} onSubmit={send} onChange={() => setWrong("")} noValidate>
      <input name="name" aria-label={label} placeholder={label} autoComplete="off" maxLength={40} />
      <input
        name="sum"
        aria-label="Sum"
        placeholder="0.00"
        inputMode="decimal"
        autoComplete="off"
      />
      {most === undefined && (
        <select name="payer" aria-label="Paid by">
          {people.map((p, i) => (
            <option key={p} value={i}>
              {p} paid
            </option>
          ))}
        </select>
      )}
      <button type="submit">Add</button>
      {wrong && <p role="alert">{wrong}</p>}
    </form>
  );
}

export function Split() {
  const [state, setState] = useState<State>({ list: trip, done: [], open: 2 });
  const [past, setPast] = useState<State[]>([]);
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [sound, setSound] = useState(false);
  const [adding, setAdding] = useState(false);
  const [say, setSay] = useState("");

  const act = (next: Partial<State>, fresh = true) => {
    if (fresh) setPast([...past.slice(-29), state]);
    setState({ ...state, ...next });
  };
  const expense = state.list.find((e) => e.id === state.open) ?? state.list[0];
  const change = (patch: Partial<Expense>, fresh = true) =>
    act({ list: state.list.map((e) => (e.id === expense.id ? { ...e, ...patch } : e)) }, fresh);

  const balance = useMemo(() => balances(state.list, state.done), [state.list, state.done]);
  const payments = useMemo(() => settle(balance), [balance]);
  const total = state.list.reduce((v, e) => v + e.cents, 0);
  const items = expense.mode === "item";
  const rest = restOf(expense);

  const choose = (mode: Mode) =>
    /* Going to shares keeps what the beads show now. */
    change(mode === "share" ? { mode, beads: beadsOf(expense) } : { mode });

  const toggle = (item: Item, p: number) => {
    const who = item.who.map((v, i) => (i === p ? !v : v));
    if (!who.some(Boolean)) return;
    change({ items: expense.items.map((i) => (i.id === item.id ? { ...i, who } : i)) });
  };

  return (
    <div className={s.screen}>
      <header className={s.top}>
        <h1>A weekend at the lake</h1>
        <div className={s.tools}>
          <button
            type="button"
            disabled={!past.length}
            onClick={() => {
              setState(past[past.length - 1]);
              setPast(past.slice(0, -1));
              setSay("Undone");
            }}
          >
            <Undo2 aria-hidden="true" />
            Undo
          </button>
          <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)}>
            {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            Sound
          </button>
          <select
            aria-label="Currency of this trip"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
          >
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </header>

      <aside className={s.side}>
        {items ? (
          <section aria-labelledby="items-title">
            <div className={s.sideHead}>
              <h2 id="items-title">Who had what</h2>
              <button
                type="button"
                className={s.round}
                aria-label="Back to all bills"
                onClick={() => choose("share")}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
            </div>
            <ul className={s.items}>
              {expense.items.map((item) => (
                <li key={item.id}>
                  <p>
                    {item.name}
                    <b>{money(item.cents, currency)}</b>
                  </p>
                  <div>
                    {people.map((name, p) => (
                      <button
                        key={name}
                        type="button"
                        data-person={p}
                        aria-pressed={item.who[p]}
                        aria-label={`${name}, ${item.name}`}
                        onClick={() => toggle(item, p)}
                      >
                        {name[0]}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            {rest > 0 && (
              <>
                <p className={s.rest}>
                  The rest, for everybody in<b>{money(rest, currency)}</b>
                </p>
                <Add
                  label="Next thing on the bill"
                  most={rest}
                  add={(name, cents) =>
                    change({
                      items: [
                        ...expense.items,
                        {
                          id: Math.max(0, ...expense.items.map((i) => i.id)) + 1,
                          name,
                          cents,
                          who: expense.inn,
                        },
                      ],
                    })
                  }
                />
              </>
            )}
          </section>
        ) : (
          <section aria-labelledby="bills-title">
            <div className={s.sideHead}>
              <h2 id="bills-title">
                <Count cents={total} currency={currency} />
              </h2>
              <button
                type="button"
                className={s.round}
                aria-label={adding ? "Close" : "Add a bill"}
                aria-expanded={adding}
                data-open={adding || undefined}
                onClick={() => setAdding(!adding)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
            {adding && (
              <Add
                label="What was it?"
                add={(name, cents, payer) => {
                  const inn = people.map(() => true);
                  const id = Math.max(0, ...state.list.map((e) => e.id)) + 1;
                  act({
                    list: [
                      ...state.list,
                      {
                        id,
                        name,
                        cents,
                        payer,
                        mode: "even",
                        inn,
                        beads: evenBeads(inn),
                        items: [],
                      },
                    ],
                    open: id,
                  });
                  setAdding(false);
                  setSay(`${name} added`);
                }}
              />
            )}
            <ul className={s.bills}>
              {state.list.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-current={e.id === expense.id ? "true" : undefined}
                    onClick={() => setState({ ...state, open: e.id })}
                  >
                    <span>
                      {e.name}
                      <small data-person={e.payer}>{people[e.payer]} paid</small>
                    </span>
                    <b>{money(e.cents, currency)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>

      <section className={s.bill} aria-labelledby="bill-title">
        <div className={s.billHead}>
          <h2 id="bill-title">{expense.name}</h2>
          <p>
            <label htmlFor="payer">Paid by</label>
            <select
              id="payer"
              value={expense.payer}
              onChange={(e) => change({ payer: Number(e.target.value) })}
            >
              {people.map((p, i) => (
                <option key={p} value={i}>
                  {p}
                </option>
              ))}
            </select>
            {state.list.length > 1 && (
              <button
                type="button"
                aria-label={`Delete ${expense.name}`}
                onClick={() => {
                  const list = state.list.filter((e) => e.id !== expense.id);
                  act({ list, open: list[0].id });
                  setSay(`${expense.name} deleted`);
                }}
              >
                <Trash2 aria-hidden="true" />
              </button>
            )}
          </p>
          <strong className={s.big}>
            <Count cents={expense.cents} currency={currency} />
          </strong>
          <fieldset className={s.modes}>
            <legend>How to split it</legend>
            {modes.map(([m, label]) => (
              <button
                key={m}
                type="button"
                aria-pressed={expense.mode === m}
                onClick={() => choose(m)}
              >
                {label}
              </button>
            ))}
          </fieldset>
        </div>
        <Abacus
          expense={expense}
          currency={currency}
          sound={sound}
          slide={(beads, fresh) => change({ mode: "share", beads }, fresh)}
          flip={(p) => {
            const next = join(expense, p);
            if (next === expense) setSay("Somebody has to pay for it");
            else change(next);
          }}
        />
      </section>

      <section className={s.debts} aria-labelledby="debts-title">
        <h2 id="debts-title" className={s.hide}>
          Who pays whom
        </h2>
        <Threads
          list={payments}
          balance={balance}
          currency={currency}
          pay={(p) => {
            act({ done: [...state.done, p] });
            setSay(`${people[p.from]} paid ${people[p.to]} ${money(p.cents, currency)}`);
          }}
        />
        <p role="status" className={s.hide}>
          {say}
        </p>
      </section>
    </div>
  );
}
