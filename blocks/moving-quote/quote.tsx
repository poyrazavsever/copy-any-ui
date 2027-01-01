"use client";

import { ArrowLeft, Check } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Calendar, Counter, EndFields } from "./controls";
import {
  dayName,
  type End,
  type Item,
  KINDS,
  type Kind,
  load,
  type Move,
  PIECES,
  pounds,
  price,
  ROOMS,
  START,
  VAN,
  volume,
} from "./model";
import s from "./moving-quote.module.css";
import { Van } from "./van";

const STEPS = ["Places", "Things", "Day", "You"];

type Errors = Partial<Record<"from" | "to" | "things" | "day" | "name" | "reach", string>>;

/** What is missing on a step, next to the field it belongs to. */
function check(step: number, move: Move): Errors {
  const wrong: Errors = {};
  if (step === 0) {
    if (move.from.place.trim().length < 2) wrong.from = "Where do you live now?";
    if (move.to.place.trim().length < 2) wrong.to = "Where are you going?";
  }
  if (step === 1 && move.items.length === 0)
    wrong.things = "The van is empty. Add a room or one piece.";
  if (step === 2 && !move.date) wrong.day = "Choose a day. You can change it later.";
  if (step === 3) {
    const reach = move.reach.trim();
    if (!move.name.trim()) wrong.name = "Who should we ask for?";
    if (!/^\S+@\S+\.\S{2,}$/.test(reach) && reach.replace(/\D/g, "").length < 9)
      wrong.reach = "We need a full email address or a phone number.";
  }
  return wrong;
}

const where = (end: End) =>
  `${end.place.trim() || "Not said"}, ${end.floor === 0 ? "ground floor" : `floor ${end.floor}`}${end.lift ? " with a lift" : ""}`;

export function Quote() {
  const [move, setMove] = useState<Move>(START);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [wrong, setWrong] = useState<Errors>({});
  const [full, setFull] = useState(false);
  const [sent, setSent] = useState(false);
  const [delays, setDelays] = useState<ReadonlyMap<number, number>>(new Map());
  const next = useRef(START.items.length);
  const head = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  const vans = load(move.items);
  const sum = price(move);
  const change = (part: Partial<Move>) => {
    setMove({ ...move, ...part });
    setWrong({});
  };
  const count = (kind: Kind) => move.items.filter((item) => item.kind === kind).length;

  const add = (kinds: Kind[]) => {
    const fresh: Item[] = kinds.map((kind) => ({ id: next.current++, kind }));
    // a room goes in as far as there is space for it
    const items = [...move.items];
    for (const item of fresh) if (load([...items, item]).length <= VAN.most) items.push(item);
    const added = items.slice(move.items.length);
    setFull(added.length < fresh.length);
    setDelays(new Map([...delays, ...added.map((item, index) => [item.id, index * 130] as const)]));
    change({ items });
  };

  const takeOut = (kind: Kind) => {
    const last = move.items.findLast((item) => item.kind === kind);
    setFull(false);
    change({ items: move.items.filter((item) => item !== last) });
  };

  const go = (to: number) => {
    setStep(to);
    setReached(Math.max(reached, to));
    setWrong({});
    requestAnimationFrame(() => {
      head.current?.focus({ preventScroll: true });
      if (matchMedia("(max-width: 900px)").matches) scrollTo(0, 0);
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problems = check(step, move);
    setWrong(problems);
    if (Object.keys(problems).length > 0) {
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
    } else if (step < 3) go(step + 1);
    else {
      setSent(true);
      requestAnimationFrame(() => head.current?.focus());
    }
  };

  /** Steps that were seen stay open; going forward still needs the ones between to be right. */
  const jump = (to: number) => {
    for (let index = step; index < to; index++) {
      const problems = check(index, move);
      if (Object.keys(problems).length > 0) {
        setStep(index);
        setWrong(problems);
        return;
      }
    }
    go(to);
  };

  return (
    <main className={s.page} data-step={step}>
      <section className={s.stage} aria-label="Your van">
        <p className={s.brand}>Bellrope Removals</p>
        <h1>What moving house will cost</h1>
        <div className={s.vans} data-count={vans.length}>
          {vans.map((items, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the first van is always the first van
            <Van key={index} items={items} number={index + 1} delays={delays} />
          ))}
        </div>
        <p className={s.load} aria-live="polite">
          <b>{volume(move.items)} m³</b> in {vans.length === 1 ? "one van" : "two vans"}
        </p>
      </section>

      <form className={s.form} ref={form} onSubmit={submit} noValidate>
        {!sent && (
          <ol className={s.steps}>
            {STEPS.map((name, index) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={index === step ? "step" : undefined}
                  disabled={index > reached}
                  onClick={() => jump(index)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ol>
        )}

        {sent ? (
          <div className={s.step} role="status">
            <span className={s.done} aria-hidden="true">
              <Check size={40} strokeWidth={3} />
            </span>
            <h2 ref={head} tabIndex={-1}>
              Thank you, {move.name.trim()}
            </h2>
            <p className={s.lead}>
              We look at your list and answer to {move.reach.trim()} within one working day. Nothing
              is booked until you say yes to a fixed price.
            </p>
            <p className={s.bigPrice}>
              {pounds(sum.low)} to {pounds(sum.high)}
            </p>
            <button type="button" className={s.textButton} onClick={() => setSent(false)}>
              Change something
            </button>
          </div>
        ) : (
          <div className={s.step} key={step}>
            <h2 ref={head} tabIndex={-1}>
              {
                ["From where to where?", "What comes along?", "Which day?", "This is about right"][
                  step
                ]
              }
            </h2>

            {step === 0 && (
              <>
                <div className={s.ends}>
                  <EndFields
                    id="from"
                    title="Old home"
                    value={move.from}
                    error={wrong.from}
                    onChange={(from) => change({ from })}
                  />
                  <EndFields
                    id="to"
                    title="New home"
                    value={move.to}
                    error={wrong.to}
                    onChange={(to) => change({ to })}
                  />
                </div>
                <label className={s.miles} htmlFor="miles">
                  <span>
                    How far apart?{" "}
                    <b>
                      {move.miles} {move.miles === 1 ? "mile" : "miles"}
                    </b>
                  </span>
                  <input
                    id="miles"
                    type="range"
                    min={1}
                    max={200}
                    value={move.miles}
                    style={{ "--at": `${((move.miles - 1) / 199) * 100}%` } as React.CSSProperties}
                    onChange={(event) => change({ miles: Number(event.target.value) })}
                  />
                </label>
              </>
            )}

            {step === 1 && (
              <>
                <p className={s.lead}>
                  We began with a one bedroom flat. Add rooms, then correct the pieces.
                </p>
                <div className={s.rooms}>
                  {ROOMS.map((room) => (
                    <button key={room.id} type="button" onClick={() => add(room.has)}>
                      + {room.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={s.textButton}
                    aria-label="Empty the van"
                    disabled={move.items.length === 0}
                    onClick={() => {
                      setFull(false);
                      change({ items: [] });
                    }}
                  >
                    Empty it
                  </button>
                </div>
                <ul className={s.pieces}>
                  {KINDS.map((kind) => (
                    <li key={kind} data-none={count(kind) === 0}>
                      <span>{PIECES[kind].name}</span>
                      <Counter
                        name={PIECES[kind].name}
                        value={count(kind)}
                        max={40}
                        onChange={(value) => (value > count(kind) ? add([kind]) : takeOut(kind))}
                      />
                    </li>
                  ))}
                </ul>
                <p className={s.error} role="alert">
                  {wrong.things ??
                    (full ? "Two vans are full. For more than this we come and look first." : "")}
                </p>
              </>
            )}

            {step === 2 && (
              <>
                <Calendar value={move.date} onChange={(date) => change({ date })} />
                <p className={s.legend}>
                  <span data-kind="quiet">Costs less</span>
                  <span data-kind="busy">Costs more</span>
                  <span data-kind="full">Not free</span>
                </p>
                <fieldset className={s.times}>
                  <legend className={s.srOnly}>When do we ring the bell?</legend>
                  {(["morning", "afternoon"] as const).map((time) => (
                    <label key={time}>
                      <input
                        type="radio"
                        name="time"
                        checked={move.time === time}
                        onChange={() => change({ time })}
                      />
                      <span>
                        {time === "morning" ? "Morning, from 8:00" : "Afternoon, from 13:00"}
                      </span>
                    </label>
                  ))}
                </fieldset>
                <p className={s.error} role="alert">
                  {wrong.day}
                </p>
              </>
            )}

            {step === 3 && (
              <>
                <p className={s.bigPrice}>
                  {pounds(sum.low)} to {pounds(sum.high)}
                </p>
                <table className={s.sums}>
                  <caption className={s.srOnly}>What makes the price</caption>
                  <tbody>
                    {sum.lines.map((line) => (
                      <tr key={line.id}>
                        <th scope="row">{line.text}</th>
                        <td>{pounds(line.pounds)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">Together, about</th>
                      <td>{pounds(sum.middle)}</td>
                    </tr>
                  </tfoot>
                </table>
                <dl className={s.summary}>
                  {[
                    { to: 0, name: "From", text: where(move.from) },
                    { to: 0, name: "To", text: where(move.to) },
                    {
                      to: 1,
                      name: "Things",
                      text: `${move.items.length} pieces, ${sum.cubic} m³`,
                    },
                    {
                      to: 2,
                      name: "Day",
                      text: move.date ? `${dayName(move.date)}, ${move.time}` : "Not chosen",
                    },
                  ].map((row) => (
                    <div key={row.name}>
                      <dt>{row.name}</dt>
                      <dd>{row.text}</dd>
                      <dd>
                        <button
                          type="button"
                          className={s.textButton}
                          aria-label={`Change ${row.name.toLowerCase()}`}
                          onClick={() => go(row.to)}
                        >
                          Change
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className={s.small}>
                  An estimate from your own list, tax included. Not an offer. You get a fixed price
                  after a short call.
                </p>
                <div className={s.ends}>
                  <div>
                    <label className={s.field} htmlFor="name">
                      Your name
                      <input
                        id="name"
                        autoComplete="name"
                        value={move.name}
                        aria-invalid={Boolean(wrong.name)}
                        aria-describedby="name-error"
                        onChange={(event) => change({ name: event.target.value })}
                      />
                    </label>
                    <p className={s.error} id="name-error">
                      {wrong.name}
                    </p>
                  </div>
                  <div>
                    <label className={s.field} htmlFor="reach">
                      Email or phone
                      <input
                        id="reach"
                        value={move.reach}
                        aria-invalid={Boolean(wrong.reach)}
                        aria-describedby="reach-error"
                        onChange={(event) => change({ reach: event.target.value })}
                      />
                    </label>
                    <p className={s.error} id="reach-error">
                      {wrong.reach}
                    </p>
                  </div>
                </div>
              </>
            )}

            <div className={s.actions}>
              {step > 0 && (
                <button
                  type="button"
                  className={s.back}
                  aria-label="One step back"
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft size={24} />
                </button>
              )}
              <button type="submit" className={s.main}>
                {
                  ["Next, your things", "Next, the day", "See the price", "Ask for a fixed price"][
                    step
                  ]
                }
              </button>
            </div>
          </div>
        )}
      </form>
    </main>
  );
}
