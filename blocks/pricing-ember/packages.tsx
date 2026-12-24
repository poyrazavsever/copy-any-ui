"use client";

import { ArrowRight, Check } from "lucide-react";
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { type Flare, Heat } from "./heat";
import { money, type Pack, packs, weeksOf } from "./packs";
import s from "./pricing-ember.module.css";
import { Roll } from "./roll";

type Chosen = Record<Pack["id"], string[]>;

const total = (pack: Pack, on: string[]) => {
  const options = pack.options.filter((o) => on.includes(o.id));
  return {
    price: options.reduce((sum, o) => sum + o.price, pack.price),
    weeks: options.reduce((sum, o) => sum + o.weeks, pack.weeks),
    extras: options.map((o) => o.short),
  };
};

const ticks = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function Mark({ pack }: { pack: Pack["id"] }) {
  return (
    <span className={s.mark}>
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        {pack === "spark" ? (
          <path d="M16 3.5c.9 7.4 5.1 11.6 12.5 12.5C21.1 16.9 16.9 21.1 16 28.5 15.1 21.1 10.9 16.9 3.5 16 10.9 15.1 15.1 10.9 16 3.5Z" />
        ) : (
          <path d="M17.6 2.8c.8 4.8-1.7 7.2-4 10-2.1 2.5-4.9 5-4.9 9 0 4.4 3.3 7.4 7.3 7.4s7.3-2.9 7.3-7.3c0-3-1.5-5.2-2.7-6.7-.4 1.6-1 2.7-2.1 3.5.9-5.8.3-11.7-.9-15.9Zm-1.5 24c-1.9 0-3.2-1.3-3.2-3.1 0-2 1.7-3.2 3.3-5.3 1.5 1.9 3.1 3.2 3.1 5.3 0 1.9-1.3 3.1-3.2 3.1Z" />
        )}
      </svg>
    </span>
  );
}

export function Packages({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Chosen>({ spark: [], hearth: [] });
  const [current, setCurrent] = useState<Pack["id"]>("hearth");
  const [flare, setFlare] = useState<Flare>({ count: 0, x: 0, y: 0, on: false });
  const [sent, setSent] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const email = useRef<HTMLInputElement>(null);

  const pack = packs.find((p) => p.id === current) ?? packs[0];
  const sum = total(pack, chosen[current]);

  function flip(id: Pack["id"], option: string, button: HTMLElement) {
    const on = !chosen[id].includes(option);
    setChosen({
      ...chosen,
      [id]: on ? [...chosen[id], option] : chosen[id].filter((o) => o !== option),
    });
    setCurrent(id);
    if (id !== "hearth") return;
    const card = button.closest("article")?.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    if (card)
      setFlare({
        count: flare.count + 1,
        x: box.left - card.left + 28,
        y: box.top - card.top + box.height / 2,
        on,
      });
  }

  function choose(id: Pack["id"]) {
    setCurrent(id);
    setSent("");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    setTimeout(() => email.current?.focus({ preventScroll: true }), calm ? 0 : 700);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("email")));
  }

  return (
    <>
      <div className={s.cards}>
        {packs.map((p) => {
          const now = total(p, chosen[p.id]);
          return (
            <article
              key={p.id}
              className={s.card}
              data-ember={p.id === "hearth" || undefined}
              aria-labelledby={`ember-${p.id}`}
            >
              {p.id === "hearth" && <Heat level={chosen.hearth.length / 2} flare={flare} />}
              <div className={s.left}>
                <div className={s.title}>
                  <Mark pack={p.id} />
                  <h2 id={`ember-${p.id}`}>{p.name}</h2>
                </div>
                <p className={s.line}>{p.line}</p>
                <div className={s.options}>
                  {p.options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role="switch"
                      aria-checked={chosen[p.id].includes(o.id)}
                      className={s.switch}
                      onClick={(e) => flip(p.id, o.id, e.currentTarget)}
                    >
                      <span className={s.track}>
                        <span className={s.thumb} />
                      </span>
                      <span className={s.optionName}>{o.label}</span>
                      <span className={s.optionPrice}>+{money(o.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className={s.right}>
                <p className={s.price} aria-live="polite">
                  <span className={s.srOnly}>
                    {money(now.price)}, ready in {weeksOf(now.weeks)}
                  </span>
                  <Roll value={money(now.price)} />
                  <span className={s.weeks} aria-hidden="true">
                    in <Roll value={String(now.weeks)} /> weeks
                  </span>
                </p>
                <ul className={s.features}>
                  {p.features.map((f) => (
                    <li key={f}>
                      <Check aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button type="button" className={s.cta} onClick={() => choose(p.id)}>
                  Start with {p.name}
                  <ArrowRight aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className={s.run} aria-labelledby="ember-run">
        <div className={s.runHead}>
          <h2 id="ember-run" className={s.h2}>
            How a project runs
          </h2>
          <fieldset className={s.pick}>
            <legend className={s.srOnly}>Show the weeks for</legend>
            {packs.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="ember-pack"
                  checked={current === p.id}
                  onChange={() => setCurrent(p.id)}
                />
                <span>{p.name}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className={s.chart}>
          <ol className={s.ticks} aria-hidden="true">
            {ticks.map((t) => (
              <li key={t} data-in={t <= sum.weeks || undefined}>
                {t === 1 ? "Week 1" : t}
              </li>
            ))}
          </ol>
          <ol className={s.bars} aria-label={`${pack.name}, week by week`}>
            {pack.stages.map((stage, i) => {
              const off = stage.option ? !chosen[current].includes(stage.option) : false;
              return (
                <li
                  key={stage.name === "Shop" ? "Bookings" : stage.name}
                  data-off={off || undefined}
                  data-stage={i}
                  aria-hidden={off || undefined}
                  style={{ "--weeks": off ? 0 : stage.weeks } as React.CSSProperties}
                >
                  <span>
                    {stage.name}
                    <span className={s.srOnly}>, {weeksOf(stage.weeks)}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <ul className={s.notes}>
          <li>
            <h3>Plan</h3>
            <p>
              One long call, then a single sheet that says what we are making and what we are not.
            </p>
          </li>
          <li>
            <h3>Design</h3>
            <p>
              You see real pages with your real words. Every Friday there is something to click.
            </p>
          </li>
          <li>
            <h3>Build</h3>
            <p>I build what I drew, test it on old phones, and put it live on a quiet Tuesday.</p>
          </li>
        </ul>
      </section>

      {children}

      <section className={s.start} aria-labelledby="ember-start">
        <div>
          <h2 id="ember-start" className={s.h2}>
            Tell me what you are making
          </h2>
          <p className={s.summary} aria-live="polite">
            {pack.name}
            {sum.extras.length > 0 && ` with ${sum.extras.join(" and ")}`}. {money(sum.price)},
            ready in {weeksOf(sum.weeks)}.
          </p>
        </div>
        {sent ? (
          <p className={s.sent} role="status">
            <Check aria-hidden="true" />
            <span>
              Got it. I will write to {sent} within a day, with a time for our first call.
              <button type="button" onClick={() => setSent("")}>
                Use another address
              </button>
            </span>
          </p>
        ) : (
          <form ref={form} className={s.form} onSubmit={send}>
            <label htmlFor="ember-about">In one sentence</label>
            <input
              id="ember-about"
              name="about"
              required
              placeholder="A site for my bike workshop"
            />
            <label htmlFor="ember-email">Your email</label>
            <input
              ref={email}
              id="ember-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@workshop.com"
            />
            <button type="submit" className={s.send}>
              Send it to Juno
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
        )}
      </section>
    </>
  );
}
