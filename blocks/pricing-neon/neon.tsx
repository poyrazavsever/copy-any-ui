"use client";

import { Check, Minus } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { Dial } from "./dial";
import { createLight } from "./light";
import { groups, planFor, plans } from "./plans";
import s from "./pricing-neon.module.css";

function sum(people: number) {
  const plan = plans[planFor(people)];
  if (people === 1) return `One person fits in ${plan.name}. It costs nothing.`;
  const each = (plan.price / people).toFixed(2);
  return `${people} people fit in ${plan.name}: $${plan.price} a month, about $${each} each.`;
}

export function Neon({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState(7);
  const [sent, setSent] = useState("");
  const plan = planFor(people);
  const canvas = useRef<HTMLCanvasElement>(null);
  const halo = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const light = useRef<ReturnType<typeof createLight>>(null);
  const first = useRef(plan);

  useEffect(() => {
    if (!canvas.current || !halo.current || !list.current) return;
    const cards = [...list.current.children] as HTMLElement[];
    light.current = createLight(canvas.current, halo.current, cards, first.current);
    return () => light.current?.stop();
  }, []);

  useEffect(() => light.current?.go(plan), [plan]);

  const pick = (i: number) => {
    if (i !== plan) setPeople(plans[i].from);
  };

  return (
    <>
      <header className={s.head}>
        <h1>How big is your team?</h1>
        <p aria-live="polite">{sum(people)}</p>
      </header>

      <Dial people={people} onChange={setPeople} />

      <section className={s.plans} aria-label="Plans">
        <ul ref={list} className={s.cards}>
          {plans.map((p, i) => (
            <li key={p.name} className={s.card} data-plan={i} data-on={i === plan || undefined}>
              <div className={s.name}>
                <h2>
                  <button type="button" aria-pressed={i === plan} onClick={() => pick(i)}>
                    {p.name}
                  </button>
                </h2>
              </div>
              <div className={s.row}>
                <p className={s.tab}>
                  <strong>${p.price}</strong> a month
                </p>
              </div>
              <div className={s.body}>
                <div className={s.fold}>
                  <p className={s.blurb}>{p.blurb}</p>
                  <ul className={s.features}>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={s.cta}
                    onClick={() => {
                      pick(i);
                      setSent("");
                      requestAnimationFrame(() => {
                        email.current?.scrollIntoView({ block: "center" });
                        email.current?.focus({ preventScroll: true });
                      });
                    }}
                  >
                    <span aria-hidden="true">{p.cta}</span>
                    {p.cta}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div aria-hidden="true">
          <canvas ref={halo} className={s.halo} />
          <canvas ref={canvas} className={s.light} />
        </div>
      </section>

      <section className={s.compare} aria-labelledby="neon-compare">
        <h2 id="neon-compare" className={s.h2}>
          Side by side
        </h2>
        <fieldset className={s.choose}>
          <legend className={s.srOnly}>Plan to show</legend>
          {plans.map((p, i) => (
            <label key={p.name} data-plan={i}>
              <input
                type="radio"
                name="neon-plan"
                checked={i === plan}
                onChange={() => pick(i)}
                className={s.srOnly}
              />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.frame} data-plan={plan}>
          <div className={s.sheet}>
            <span className={s.beam} style={{ "--k": plan } as CSSProperties} aria-hidden="true" />
            <table data-show={plan}>
              <thead>
                <tr>
                  <td />
                  {plans.map((p, i) => (
                    <th key={p.name} scope="col" data-col={i}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.name}>
                  <tr className={s.group}>
                    <th colSpan={5} scope="rowgroup">
                      <span>{g.name}</span>
                    </th>
                  </tr>
                  {g.rows.map(([label, ...cells]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {cells.map((c, i) => (
                        <td key={plans[i].name} data-col={i}>
                          {typeof c === "string" ? (
                            c
                          ) : c ? (
                            <Check role="img" aria-label="Included" />
                          ) : (
                            <Minus role="img" aria-label="Not included" data-none />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      {children}

      <footer className={s.close} data-plan={plan}>
        <h2 className={s.h2}>We leave the light on.</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(email.current?.value ?? "");
          }}
        >
          <label htmlFor="neon-email">
            Porchlight {plans[plan].name}, ${plans[plan].price} a month. Where do we send the keys?
          </label>
          <div className={s.field}>
            <input
              ref={email}
              id="neon-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@yourapp.dev"
              onChange={() => sent && setSent("")}
            />
            <button type="submit">{sent ? "Sent" : "Send"}</button>
          </div>
          <p role="status">{sent && `Look for a setup link at ${sent}.`}</p>
        </form>
      </footer>
    </>
  );
}
