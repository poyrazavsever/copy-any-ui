"use client";

import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { each, euro, MOST, passes, rows, tiers } from "./data";
import s from "./pricing-tickets.module.css";
import { Offcuts, Ticket, type TicketHandle } from "./ticket";

type Stage = "choosing" | "torn" | "sent";

function Has({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <Check aria-hidden="true" className={s.tick} />
      <span className={s.srOnly}>Yes</span>
    </>
  ) : (
    <>
      <span aria-hidden="true" className={s.none} />
      <span className={s.srOnly}>No</span>
    </>
  );
}

function PassSwitch({
  pass,
  onPick,
  name,
  label,
}: {
  pass: number;
  onPick: (i: number) => void;
  name: string;
  label: string;
}) {
  return (
    <fieldset className={s.switch} style={{ "--at": pass } as React.CSSProperties}>
      <legend className={s.srOnly}>{label}</legend>
      <span className={s.thumb} aria-hidden="true" />
      {passes.map((p, i) => (
        <label key={p.id}>
          <input type="radio" name={name} checked={i === pass} onChange={() => onPick(i)} />
          <span>{p.name}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Counter() {
  const [pass, setPass] = useState(1);
  const [count, setCount] = useState(1);
  const [stage, setStage] = useState<Stage>("choosing");
  const [mail, setMail] = useState("");
  const ticket = useRef<TicketHandle>(null);
  const top = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const chosen = passes[pass];
  const one = each(chosen.price, count);
  const total = one * count;

  const mend = () => {
    ticket.current?.mend();
    setStage("choosing");
  };
  const pick = (i: number) => {
    if (stage !== "choosing") mend();
    setPass(i);
  };
  const many = (n: number) => {
    if (stage !== "choosing") mend();
    setCount(Math.max(1, Math.min(MOST, n)));
  };
  const show = () =>
    top.current?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
  const send = (e: FormEvent) => {
    e.preventDefault();
    setStage("sent");
  };

  return (
    <>
      <div className={s.bar}>
        <PassSwitch pass={pass} onPick={pick} name="pass" label="Which pass" />
      </div>

      <div ref={top} className={s.counter}>
        <Ticket
          ref={ticket}
          pass={pass}
          count={count}
          onTorn={() => {
            setStage((was) => (was === "choosing" ? "torn" : was));
            setTimeout(() => field.current?.focus({ preventScroll: true }), 60);
          }}
        />

        {stage === "choosing" ? (
          <div className={s.buy}>
            <p className={s.price}>
              <b>{euro(one)}</b>
              <span>{count > 1 ? "each, " : ""}VAT included</span>
            </p>
            <ul className={s.gets}>
              {chosen.gets.map((g) => (
                <li key={g}>
                  <ArrowRight aria-hidden="true" />
                  {g}
                </li>
              ))}
            </ul>
            <div className={s.count}>
              <span id="many">Tickets</span>
              <div>
                <button
                  type="button"
                  aria-label="One ticket fewer"
                  disabled={count === 1}
                  onClick={() => many(count - 1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output aria-labelledby="many">{count}</output>
                <button
                  type="button"
                  aria-label="One ticket more"
                  disabled={count === MOST}
                  onClick={() => many(count + 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </div>
            <button type="button" className={s.pay} onClick={() => ticket.current?.tear()}>
              Tear off for {euro(total)}
            </button>
          </div>
        ) : (
          <div className={s.buy} data-torn>
            <div aria-live="polite">
              <h2 className={s.tornTitle}>
                {stage === "torn" ? "Where should they go?" : "On their way."}
              </h2>
              <p className={s.tornText}>
                {stage === "torn"
                  ? `${count} ${chosen.name} ${count > 1 ? "tickets" : "ticket"}, ${euro(total)}. We keep ${count > 1 ? "them" : "it"} for you for 20 minutes.`
                  : `${count} ${chosen.name} ${count > 1 ? "tickets" : "ticket"} and an invoice for ${euro(total)} will reach ${mail} in a minute.`}
              </p>
            </div>
            {stage === "torn" && (
              <form onSubmit={send} className={s.mail}>
                <label htmlFor="mail">Email</label>
                <input
                  ref={field}
                  id="mail"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={mail}
                  onChange={(e) => setMail(e.target.value)}
                />
                <button type="submit" className={s.pay}>
                  Send my {count > 1 ? "tickets" : "ticket"}
                </button>
              </form>
            )}
            <button type="button" className={s.back} onClick={mend}>
              {stage === "torn" ? "Put the stub back" : "Buy another"}
            </button>
          </div>
        )}
      </div>

      <section className={s.opens} aria-labelledby="opens">
        <h2 id="opens">What each pass opens</h2>
        <div className={s.tableSwitch}>
          <PassSwitch pass={pass} onPick={pick} name="table-pass" label="Pass to compare" />
        </div>
        <table className={s.table} data-pick={pass}>
          <thead>
            <tr>
              <td />
              {passes.map((p, i) => (
                <th key={p.id} scope="col" data-pass={p.id} data-on={i === pass || undefined}>
                  <span className={s.colName}>{p.name}</span>
                  <span className={s.colPrice}>{euro(p.price)}</span>
                </th>
              ))}
            </tr>
          </thead>
          {rows.map((g) => (
            <tbody key={g.group}>
              <tr>
                <th scope="rowgroup" className={s.group}>
                  {g.group}
                </th>
                {passes.map((p, i) => (
                  <td key={p.id} data-on={i === pass || undefined} />
                ))}
              </tr>
              {g.rows.map((r) => (
                <tr key={r.what} className={s.row}>
                  <th scope="row">{r.what}</th>
                  {r.has.map((v, i) => (
                    <td key={passes[i].id} data-on={i === pass || undefined}>
                      <Has value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot>
            <tr>
              <td />
              {passes.map((p, i) => (
                <td key={p.id} data-on={i === pass || undefined}>
                  <button
                    type="button"
                    className={s.choose}
                    onClick={() => {
                      pick(i);
                      show();
                    }}
                  >
                    Take {p.name}
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </section>

      <section className={s.crowd} aria-labelledby="crowd">
        <div className={s.crowdText}>
          <h2 id="crowd">Bring the whole workshop</h2>
          <p>Five people or more pay less each. One invoice, names can wait until the day.</p>
          <ul>
            {tiers.map((t) => (
              <li key={t.from}>
                <button
                  type="button"
                  onClick={() => {
                    many(t.from);
                    show();
                  }}
                >
                  <span>{t.label}</span>
                  <span className={s.off}>{t.off}% off</span>
                  <b>{euro(each(chosen.price, t.from))}</b>
                  <ArrowRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className={s.basis}>Price of one {chosen.name} pass.</p>
        </div>
        <Offcuts className={s.art} />
      </section>
    </>
  );
}
