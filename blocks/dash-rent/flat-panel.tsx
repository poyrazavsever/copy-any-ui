import { type FormEvent, useState } from "react";
import s from "./dash-rent.module.css";
import {
  type Flat,
  GRACE,
  houseName,
  letter,
  money,
  ordinal,
  PAST_MONTHS,
  type Payment,
  type Repair,
  type RepairState,
  STATES,
  standing,
  TODAY,
  VISITS,
} from "./data";
import { Window } from "./window";

type Props = {
  flat: Flat;
  payments: Payment[];
  repairs: Repair[];
  visits: Record<string, number>;
  reminded: boolean;
  onPay: (amount: number) => void;
  onUndo: (id: number) => void;
  onRemind: () => void;
  onMove: (id: string, state: RepairState) => void;
  onVisit: (id: string, visit: number) => void;
};

export function FlatPanel(props: Props) {
  const { flat, payments, repairs, visits, reminded } = props;
  const now = standing(flat, payments);
  const [amount, setAmount] = useState(String(now.left));
  const [wrong, setWrong] = useState("");
  const [writing, setWriting] = useState(false);
  const mine = payments.filter((p) => p.flat === flat.id && p.day === TODAY);
  const last = mine.at(-1);

  const record = (e: FormEvent) => {
    e.preventDefault();
    const sum = Number(amount);
    if (!Number.isInteger(sum) || sum < 1) return setWrong("Write whole pounds, 1 or more.");
    if (sum > now.left) return setWrong(`Only ${money(now.left)} is open.`);
    setWrong("");
    setWriting(false);
    setAmount(String(now.left - sum));
    props.onPay(sum);
  };
  const undo = (p: Payment) => {
    setAmount(String(now.left + p.amount));
    props.onUndo(p.id);
  };

  return (
    <section className={s.panel} aria-label={`Flat ${flat.number}, ${houseName(flat.house)}`}>
      <header className={s.who}>
        <span className={s.number}>{flat.number}</span>
        <div>
          <h2>{flat.tenant}</h2>
          <p>
            {houseName(flat.house)}, since {flat.since}
          </p>
        </div>
      </header>

      <div className={s.pay}>
        <p className={s.open}>
          <b>{now.left ? money(now.left) : "Paid"}</b>
          <span>
            {now.left
              ? now.paid
                ? `open, ${money(now.paid)} of ${money(flat.rent)} is in`
                : `open, nothing in since the 1st`
              : `${money(flat.rent)}, complete on the ${ordinal(now.day)}`}
          </span>
        </p>
        {now.left > 0 && (
          <form onSubmit={record}>
            <label className={s.amount} data-wrong={Boolean(wrong)}>
              <span className={s.hidden}>Amount that came in, in pounds</span>
              <i aria-hidden="true">£</i>
              <input
                inputMode="numeric"
                value={amount}
                aria-invalid={Boolean(wrong)}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <button type="submit" className={s.main}>
              Record payment
            </button>
          </form>
        )}
        <p className={s.said} role="status">
          {wrong}
          {!wrong && last && (
            <>
              {money(last.amount)} recorded today{" "}
              <button type="button" onClick={() => undo(last)}>
                Undo
              </button>
            </>
          )}
        </p>
        {now.left > 0 &&
          (writing ? (
            <Reminder
              text={letter(flat, now)}
              name={flat.tenant}
              onSend={() => {
                props.onRemind();
                setWriting(false);
              }}
              onClose={() => setWriting(false)}
            />
          ) : reminded ? (
            <p className={s.sent}>Reminder sent today</p>
          ) : (
            <button type="button" className={s.quiet} onClick={() => setWriting(true)}>
              Write a reminder
            </button>
          ))}
      </div>

      <section className={s.months} aria-label="Last six months">
        <h3>Last six months</h3>
        <ol>
          {PAST_MONTHS.map((m, i) => (
            <li key={m} data-slow={flat.past[i] > GRACE}>
              <Window open />
              <b>{m}</b>
              <span>{ordinal(flat.past[i])}</span>
            </li>
          ))}
          <li data-slow={now.left > 0}>
            <Window open={now.left === 0} />
            <b>Mar</b>
            <span>{now.left ? "open" : ordinal(now.day)}</span>
          </li>
        </ol>
      </section>

      <section className={s.repairs} aria-label="Repairs">
        <h3>Repairs</h3>
        {repairs.length === 0 && <p className={s.none}>Nothing to mend here.</p>}
        {repairs.map((r) => (
          <article key={r.id}>
            <h4>{r.what}</h4>
            <p>{r.told}</p>
            <fieldset className={s.steps}>
              <legend className={s.hidden}>State of: {r.what}</legend>
              {STATES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={r.state === st.id}
                  onClick={() => props.onMove(r.id, st.id)}
                >
                  {st.label}
                </button>
              ))}
            </fieldset>
            {r.state === "booked" && (
              <label className={s.visit}>
                Visit
                <select
                  value={visits[r.id] ?? 0}
                  onChange={(e) => props.onVisit(r.id, Number(e.target.value))}
                >
                  {VISITS.map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </article>
        ))}
      </section>
    </section>
  );
}

function Reminder({
  text,
  name,
  onSend,
  onClose,
}: {
  text: string;
  name: string;
  onSend: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(text);
  return (
    <form
      className={s.letter}
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.trim()) onSend();
      }}
    >
      <label>
        <span className={s.hidden}>Reminder to {name}</span>
        <textarea rows={11} value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <button type="submit" className={s.main} disabled={!draft.trim()}>
        Send
      </button>
      <button type="button" className={s.quiet} onClick={onClose}>
        Not now
      </button>
    </form>
  );
}
