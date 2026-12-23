"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./cleaning.module.css";
import { CLEANS, type CleanId, EXTRAS, FIRST, OFTEN, price, type Quote } from "./prices";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TIMES = ["8:30 am", "11:00 am", "2:00 pm"];
const IDS = Object.keys(CLEANS) as CleanId[];

/** A number whose digits roll to their new value. */
function Rolling({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <strong className={s.total}>
      <span className={s.hidden}>${value}</span>
      <span aria-hidden="true">$</span>
      {digits.map((digit, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a reel belongs to its place, counted from the units
        <span key={digits.length - i} className={s.reel} aria-hidden="true">
          <span style={{ transform: `translateY(${Number(digit) * -10}%)` }}>
            {"0123456789".split("").map((n) => (
              <i key={n}>{n}</i>
            ))}
          </span>
        </span>
      ))}
    </strong>
  );
}

function Stepper(props: { label: string; value: number; max: number; set: (n: number) => void }) {
  const { label, value, max, set } = props;
  return (
    <fieldset className={s.stepper}>
      <legend>{label}</legend>
      <button
        type="button"
        aria-label={`One fewer: ${label}`}
        disabled={value === 1}
        onClick={() => set(value - 1)}
      >
        <Minus aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`One more: ${label}`}
        disabled={value === max}
        onClick={() => set(value + 1)}
      >
        <Plus aria-hidden="true" />
      </button>
    </fieldset>
  );
}

export function Planner() {
  const [quote, setQuote] = useState<Quote>(FIRST);
  const [stage, setStage] = useState<"price" | "book" | "done">("price");
  const [day, setDay] = useState("Wed");
  const [time, setTime] = useState(TIMES[1]);
  const [name, setName] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const { lines, total, hours } = price(quote);
  const deep = quote.clean !== "regular";
  const change = (next: Partial<Quote>) => {
    setQuote({ ...quote, ...next });
    if (stage === "done") setStage("price");
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: focus follows each new step
  useEffect(() => {
    if (first.current) first.current = false;
    else
      panel.current
        ?.querySelector<HTMLElement>("input, h3[tabindex]")
        ?.focus({ preventScroll: true });
  }, [stage]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setName(String(new FormData(event.currentTarget).get("name")).trim().split(" ")[0]);
    setStage("done");
  };

  return (
    <>
      <section className={s.packages} id="cleans" aria-labelledby="cleans-title">
        <h2 id="cleans-title">Three ways to clean a home</h2>
        <p className={s.lead}>Prices are for one bedroom and one bathroom. We bring everything.</p>
        <ul>
          {IDS.map((id) => {
            const chosen = quote.clean === id;
            return (
              <li key={id} data-chosen={chosen}>
                <h3>{CLEANS[id].name}</h3>
                <p className={s.from}>
                  <strong>${price({ ...FIRST, clean: id, beds: 1, extras: [] }).total}</strong>
                  <span>about {price({ ...FIRST, clean: id, beds: 1 }).hours} hours</span>
                </p>
                <ul>
                  {CLEANS[id].jobs.map((job) => (
                    <li key={job}>
                      <Check aria-hidden="true" />
                      {job}
                    </li>
                  ))}
                </ul>
                {/* biome-ignore lint/a11y/useValidAnchor: it does navigate to #price, the click also picks the clean */}
                <a href="#price" onClick={() => change({ clean: id })}>
                  {chosen ? "Chosen, see the price" : `Choose ${CLEANS[id].short.toLowerCase()}`}
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.price} id="price" aria-labelledby="price-title">
        <h2 id="price-title">Add it up yourself</h2>
        <p className={s.lead}>This is the price you pay. Nobody will call you to change it.</p>
        <div className={s.sums}>
          <div className={s.choices}>
            <fieldset className={s.tabs}>
              <legend className={s.hidden}>Kind of clean</legend>
              {IDS.map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="clean"
                    checked={quote.clean === id}
                    onChange={() => change({ clean: id })}
                  />
                  <span>{CLEANS[id].short}</span>
                </label>
              ))}
            </fieldset>
            <div className={s.rooms}>
              <Stepper
                label="Bedrooms"
                value={quote.beds}
                max={6}
                set={(beds) => change({ beds })}
              />
              <Stepper
                label="Bathrooms"
                value={quote.baths}
                max={4}
                set={(baths) => change({ baths })}
              />
            </div>
            <label className={s.often}>
              How often
              <select
                value={quote.clean === "moving" ? 0 : quote.often}
                disabled={quote.clean === "moving"}
                onChange={(event) => change({ often: Number(event.target.value) })}
              >
                {OFTEN.map(({ name: label, off }, i) => (
                  <option key={label} value={i}>
                    {label}
                    {off ? ` (${off * 100}% off)` : ""}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className={s.extras}>
              <legend>While we are there</legend>
              {EXTRAS.map((extra) => {
                const included = extra.inDeep && deep;
                return (
                  <label key={extra.name}>
                    <input
                      type="checkbox"
                      checked={included || quote.extras.includes(extra.name)}
                      disabled={included}
                      onChange={(event) =>
                        change({
                          extras: event.target.checked
                            ? [...quote.extras, extra.name]
                            : quote.extras.filter((item) => item !== extra.name),
                        })
                      }
                    />
                    <i>
                      <Check aria-hidden="true" />
                    </i>
                    <span>{extra.name}</span>
                    <b>{included ? "included" : `$${extra.price}`}</b>
                  </label>
                );
              })}
            </fieldset>
          </div>

          <div className={s.receipt} ref={panel}>
            {stage === "done" ? (
              <div className={s.done}>
                <h3 tabIndex={-1}>Thank you, {name}. We will be there.</h3>
                <p>
                  {day} at {time}, about {hours} hours, ${total}. You pay after the clean, once you
                  have walked round and looked.
                </p>
                <button type="button" onClick={() => setStage("price")}>
                  Change something
                </button>
              </div>
            ) : (
              <>
                <Rolling value={total} />
                <p className={s.hours} aria-live="polite">
                  <span className={s.hidden}>Total ${total}, </span>about {hours} hours for two
                  people
                </p>
                {stage === "price" ? (
                  <>
                    <dl>
                      {lines.map((line) => (
                        <div key={line.name}>
                          <dt>{line.name}</dt>
                          <dd>{line.amount < 0 ? `−$${-line.amount}` : `$${line.amount}`}</dd>
                        </div>
                      ))}
                    </dl>
                    <button type="button" className={s.main} onClick={() => setStage("book")}>
                      Book this clean
                    </button>
                  </>
                ) : (
                  <form onSubmit={send}>
                    <fieldset className={s.slots}>
                      <legend>Next week</legend>
                      {[DAYS, TIMES].map((list, row) => (
                        <div key={list[0]}>
                          {list.map((item) => (
                            <label key={item}>
                              <input
                                type="radio"
                                name={row ? "time" : "day"}
                                checked={(row ? time : day) === item}
                                onChange={() => (row ? setTime(item) : setDay(item))}
                              />
                              <span>{item}</span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </fieldset>
                    <label className={s.field}>
                      Your name
                      <input name="name" autoComplete="name" required />
                    </label>
                    <label className={s.field}>
                      Street and number
                      <input name="street" autoComplete="street-address" required />
                    </label>
                    <button type="submit" className={s.main}>
                      Book {day}, {time}
                    </button>
                    <button type="button" className={s.back} onClick={() => setStage("price")}>
                      Back to the price
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
