import { Minus, Plus } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { dayMonth, lastDay, type Order, pounds, reasons, refund, things, ways } from "./data";
import s from "./my-orders.module.css";

export type Return = { back: Order["lines"]; reason: number; way: number };

function Bars({ text }: { text: string }) {
  let x = 0;
  let path = "";
  for (let i = 0; i < 46; i++) {
    const w = 1 + ((text.charCodeAt(i % text.length) * 3 + i * 5) % 3);
    if (i % 2 === 0) path += `M${x} 0h${w}v10h-${w}z`;
    x += w;
  }
  return (
    <svg
      className={s.bars}
      viewBox={`0 0 ${x - 1} 10`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function Label({
  order,
  back,
  onCancel,
}: {
  order: Order;
  back: Return;
  onCancel: () => void;
}) {
  const code = `R ${order.number} ${back.back.reduce((n, l) => n + l.count, 0)}${back.way + 1}`;
  const sum = refund(back.back, back.reason, back.way);
  const next = [
    `Show this label at the desk by ${dayMonth(lastDay(order))}.`,
    `Put it on the parcel and post it by ${dayMonth(lastDay(order))}.`,
    `Put it on the parcel. We come on ${ways[2].note}.`,
  ][back.way];
  return (
    <div className={s.done}>
      <section className={s.label} aria-label="Return label">
        <p className={s.labelTo}>
          <b>Oddlow Returns</b>2 Saffron Walk
          <br />
          Hexley ZZ4 1QD
        </p>
        <p className={s.labelWhat}>
          {back.back.map((l) => `${l.count} × ${things[l.id].name}`).join(", ")}
        </p>
        <Bars text={code} />
        <p className={s.code}>{code}</p>
      </section>
      <div role="status">
        <h4>{pounds(sum.total)} comes back to you</h4>
        <p>{next} The money is on its way within 5 working days after we have it.</p>
        <button className={s.link} type="button" onClick={onCancel}>
          Cancel this return
        </button>
      </div>
    </div>
  );
}

export function GiveBack({
  order,
  onSend,
  onClose,
}: {
  order: Order;
  onSend: (r: Return) => void;
  onClose: () => void;
}) {
  const name = useId();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(0);
  const [way, setWay] = useState(0);
  const [wrong, setWrong] = useState(false);
  const back = order.lines.flatMap((l) =>
    counts[l.id] ? [{ id: l.id, count: counts[l.id] }] : [],
  );
  const sum = refund(back, reason, way);
  const set = (id: string, n: number) => {
    setCounts((c) => ({ ...c, [id]: n }));
    setWrong(false);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (back.length) onSend({ back, reason, way });
    else setWrong(true);
  };

  return (
    <form className={s.give} onSubmit={send}>
      <fieldset>
        <legend>What goes back?</legend>
        {order.lines.map((l) => {
          const n = counts[l.id] ?? 0;
          return (
            <div key={l.id} className={s.pick}>
              <span>{things[l.id].name}</span>
              <button
                type="button"
                aria-label={`One ${things[l.id].name} less`}
                disabled={!n}
                onClick={() => set(l.id, n - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output>
                {n} of {l.count}
              </output>
              <button
                type="button"
                aria-label={`One ${things[l.id].name} more`}
                disabled={n === l.count}
                onClick={() => set(l.id, n + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
          );
        })}
        <label className={s.why}>
          <span>Why?</span>
          <select value={reason} onChange={(e) => setReason(Number(e.target.value))}>
            {reasons.map((r, i) => (
              <option key={r.text} value={i}>
                {r.text}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend>How?</legend>
        {ways.map((w, i) => (
          <label key={w.name} className={s.how}>
            <input
              type="radio"
              name={`${name}-way`}
              checked={way === i}
              onChange={() => setWay(i)}
            />
            <span>
              <b>{w.name}</b>
              {w.note}
            </span>
            <i>{w.price && !reasons[reason].ours ? pounds(w.price) : "Free"}</i>
          </label>
        ))}
      </fieldset>

      <div className={s.refund}>
        <dl>
          <div>
            <dt>Things going back</dt>
            <dd>{pounds(sum.value)}</dd>
          </div>
          <div>
            <dt>The way back</dt>
            <dd>{sum.fee ? `−${pounds(sum.fee)}` : "Free"}</dd>
          </div>
          <div>
            <dt>You get back</dt>
            <dd>{pounds(sum.total)}</dd>
          </div>
        </dl>
        <button className={s.main} type="submit">
          Get the label
        </button>
        <button className={s.link} type="button" onClick={onClose}>
          Keep everything
        </button>
        <p role="status">{wrong && "Choose at least one thing with the plus."}</p>
      </div>
    </form>
  );
}
