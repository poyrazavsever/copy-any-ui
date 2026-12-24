"use client";

import { ArrowRight, Check, Minus } from "lucide-react";
import { type CSSProperties, type FormEvent, type ReactNode, useState } from "react";
import { Pile } from "./coins";
import {
  cheapest,
  costOf,
  crossings,
  type Group,
  MAX,
  MIN,
  type Plan,
  pounds,
  STEP,
} from "./plans";
import s from "./pricing-forest.module.css";

const COIN = 200;
const PENNY = 4;

export function Till({
  plans,
  groups,
  children,
}: {
  plans: Plan[];
  groups: Group[];
  children: ReactNode;
}) {
  const [takings, setTakings] = useState(6400);
  const [chosen, setChosen] = useState<number | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const best = cheapest(plans, takings);
  const column = shown ?? best;
  const plan = chosen ?? best;
  const at = (n: number) => (n - MIN) / (MAX - MIN);
  const cuts = [0, ...crossings(plans).map(at), 1];

  return (
    <>
      <section className={s.panel} id="plans" aria-labelledby="takings-label">
        <div className={s.asker}>
          <h2 className={s.ask}>
            <label id="takings-label" htmlFor="takings">
              In a normal month I take
            </label>
            <output htmlFor="takings">{pounds(takings)}</output>
          </h2>
          <div className={s.slider} style={{ "--at": at(takings) } as CSSProperties}>
            <input
              id="takings"
              type="range"
              min={MIN}
              max={MAX}
              step={STEP}
              value={takings}
              aria-valuetext={`${pounds(takings)} a month, ${plans[best].name} is cheapest`}
              onChange={(e) => setTakings(Number(e.target.value))}
            />
            <div className={s.zones} aria-hidden="true">
              {plans.map((p, i) => (
                <span
                  key={p.id}
                  data-on={i === best || undefined}
                  style={{ left: `${cuts[i] * 100}%`, width: `${(cuts[i + 1] - cuts[i]) * 100}%` }}
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <ul className={s.cards}>
          {plans.map((p, i) => {
            const cost = costOf(p, takings);
            return (
              <li key={p.id} className={s.slot} data-best={i === best || undefined}>
                <p className={s.strip} aria-hidden={i !== best}>
                  Cheapest at {pounds(takings)} a month
                </p>
                <article className={s.card}>
                  <h3>{p.name}</h3>
                  <p className={s.who}>{p.who}</p>
                  <p className={s.price}>
                    <strong>{pounds(p.monthly)}</strong>
                    <span>
                      a month <br />
                      and {p.rate}% a payment
                    </span>
                  </p>
                  <div className={s.stage}>
                    <Pile
                      kind="keep"
                      count={Math.max(1, Math.round((takings - cost) / COIN))}
                      room={MAX / COIN}
                      amount={pounds(takings - cost)}
                      label="you keep"
                    />
                    <Pile
                      kind="cost"
                      count={Math.max(1, Math.round(cost / PENNY))}
                      room={Math.ceil(costOf(plans[0], MAX) / PENNY)}
                      amount={pounds(cost)}
                      label="it costs"
                    />
                  </div>
                  {/* biome-ignore lint/a11y/useValidAnchor: a real link that also remembers the plan */}
                  <a href="#start" className={s.choose} onClick={() => setChosen(i)}>
                    Choose {p.name}
                  </a>
                  <ul className={s.features}>
                    {p.features.map((f) => (
                      <li key={f}>
                        <span className={s.tick}>
                          <Check aria-hidden="true" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ul>
        <p className={s.key}>
          A green coin is {pounds(COIN)}, a copper one is {pounds(PENNY)}.
        </p>
      </section>

      <section className={s.compare} id="compare" aria-labelledby="compare-title">
        <h2 id="compare-title" className={s.title}>
          Side by side
        </h2>
        <fieldset className={s.pick}>
          <legend className={s.srOnly}>Plan to show</legend>
          {plans.map((p, i) => (
            <label key={p.id}>
              <input
                type="radio"
                name="shown"
                checked={column === i}
                onChange={() => setShown(i)}
              />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>
        <table className={s.table} data-best={best} data-shown={column}>
          <caption className={s.srOnly}>What each plan includes</caption>
          <thead>
            <tr>
              <td />
              {plans.map((p) => (
                <th key={p.id} scope="col">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.name}>
              <tr>
                <th scope="rowgroup" className={s.group}>
                  {g.name}
                </th>
                {plans.map((p) => (
                  <td key={p.id} aria-hidden="true" />
                ))}
              </tr>
              {g.rows.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  {r.values.map((v, i) => (
                    <td key={plans[i].id}>
                      {typeof v === "string" ? (
                        v
                      ) : (
                        <>
                          {v ? (
                            <Check className={s.yes} aria-hidden="true" />
                          ) : (
                            <Minus className={s.no} aria-hidden="true" />
                          )}
                          <span className={s.srOnly}>{v ? "Yes" : "No"}</span>
                        </>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </section>

      {children}

      <Start plan={plans[plan]} plans={plans} onPick={setChosen} />
    </>
  );
}

function Start({
  plan,
  plans,
  onPick,
}: {
  plan: Plan;
  plans: Plan[];
  onPick: (i: number) => void;
}) {
  const [sent, setSent] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };
  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <h2 id="start-title">Open on Saturday</h2>
      <div aria-live="polite">
        {sent ? (
          <p className={s.sent}>
            You are down for {plan.name}. The setup link is on its way to {sent}.
            <button type="button" onClick={() => setSent("")}>
              Change it
            </button>
          </p>
        ) : (
          <form onSubmit={submit}>
            <label className={s.srOnly} htmlFor="start-plan">
              Plan
            </label>
            <select
              id="start-plan"
              value={plan.id}
              onChange={(e) => onPick(e.target.selectedIndex)}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}, {pounds(p.monthly)} a month
                </option>
              ))}
            </select>
            <label className={s.srOnly} htmlFor="start-email">
              Email
            </label>
            <input
              id="start-email"
              name="email"
              type="email"
              required
              placeholder="you@yourstall.co.uk"
              autoComplete="email"
            />
            <button type="submit">
              Send my reader
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
