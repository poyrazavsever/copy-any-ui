"use client";

import { Minus, Plus, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Covers } from "./covers";
import s from "./dash-restaurant-floor.module.css";
import { Plan, WORD } from "./plan";
import {
  ALL_SEATS,
  advance,
  arrive,
  fits,
  guestsIn,
  hhmm,
  isLate,
  limitOf,
  longest,
  NOW,
  OPENING,
  type Party,
  partner,
  type Shift,
  type Sitting,
  type Stage,
  seat,
  seatsOf,
  sittingAt,
  stageAt,
  strike,
  TABLES,
  togglePair,
  type Unit,
  unitName,
  unitOf,
  walkIn,
  walkInId,
} from "./shift";

type Pick = { table: number } | { party: string };

const STAGES: Stage[] = ["free", "seated", "ordered", "eating", "paying"];
const STEP = {
  seated: "Order taken",
  ordered: "Food is on the table",
  eating: "Bill asked for",
  paying: "Paid, clear the table",
};
const guests = (n: number) => (n === 1 ? "1 guest" : `${n} guests`);
const surname = (p: Party) => (p.due === undefined ? "the walk-in" : p.name.split(" ").at(-1));

function story(x: Sitting) {
  const since = hhmm(x.since);
  if (x.stage === "seated") return `Sat down at ${since}, not ordered yet.`;
  if (x.stage === "ordered") return `Ordered at ${since}, food is not out yet.`;
  if (x.stage === "eating") return `Eating since ${since}, here since ${hhmm(x.party.sat ?? NOW)}.`;
  return `Asked for the bill at ${since}.`;
}

export function Host() {
  const [shift, setShift] = useState<Shift>(OPENING);
  const [past, setPast] = useState<{ shift: Shift; pick: Pick }[]>([]);
  const [pick, setPick] = useState<Pick>({ table: 9 });
  const [aimed, setAimed] = useState(0);
  const [show, setShow] = useState<Stage>();
  const [size, setSize] = useState(2);
  const [moving, setMoving] = useState(0);
  const [news, setNews] = useState("");
  const floor = useRef<HTMLDivElement>(null);

  /* Tables only glide after an action, never while the window is resized. */
  useEffect(() => {
    if (moving === 0) return;
    const timer = setTimeout(() => setMoving(0), 2000);
    return () => clearTimeout(timer);
  }, [moving]);

  const party = "party" in pick ? shift.list.find((p) => p.id === pick.party) : undefined;
  const units = party ? fits(shift, party.size) : [];
  const aim = units[aimed] ?? units[0];
  const table = "table" in pick ? pick.table : undefined;
  const ids = table === undefined ? [] : unitOf(shift, table);
  const sitting = table === undefined ? undefined : sittingAt(shift, table);
  const late = longest(shift);

  const phone = () => matchMedia("(max-width: 639px)").matches;
  const calm = (): ScrollBehavior =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  const choose = (next: Pick) => {
    setPick(next);
    setAimed(0);
    setShow(undefined);
  };
  const act = (next: Shift, then: Pick, said: string) => {
    setPast((all) => [...all.slice(-19), { shift, pick }]);
    setShift(next);
    setMoving((n) => n + 1);
    choose(then);
    setNews(said);
  };
  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    setPast(past.slice(0, -1));
    setShift(last.shift);
    setMoving((n) => n + 1);
    choose(last.pick);
    setNews("Undone");
  };

  const sit = (p: Party, unit: Unit) => {
    act(seat(shift, p.id, unit), { table: unit.ids[0] }, `${p.name} seated, ${unitName(unit.ids)}`);
    if (phone()) {
      document
        .getElementById(`dash-restaurant-floor-${unit.ids[0]}`)
        ?.scrollIntoView({ block: "center", behavior: calm() });
    }
  };
  const chooseParty = (id: string) => {
    choose({ party: id });
    if (phone()) floor.current?.scrollIntoView({ block: "start", behavior: calm() });
  };
  const onTable = (id: number) => {
    const unit = units.find((u) => u.ids.includes(id));
    if (party?.here !== undefined && unit) sit(party, unit);
    else choose({ table: id });
  };

  const mate = table === undefined ? undefined : partner(shift, table);
  const atDoor =
    table !== undefined && !sitting
      ? shift.list.filter((p) => p.here !== undefined && p.size <= seatsOf(ids)).slice(0, 2)
      : [];
  const paying = TABLES.filter((t) => stageAt(shift, t.id) === "paying").map((t) => t.id);

  return (
    <div className={s.screen}>
      <header className={s.top}>
        <h1>
          {late ? (
            <>
              {unitName(late.ids)} {late.ids.length > 1 ? "have" : "has"} waited{" "}
              <em>{late.minutes} minutes</em> {late.what}
            </>
          ) : (
            "Nobody is waiting too long"
          )}
        </h1>
        <p className={s.house}>
          <b>{hhmm(NOW)}</b>
          <span>
            Fennel Yard, Friday
            <br />
            {guestsIn(shift)} of {ALL_SEATS} seats taken
          </span>
        </p>
      </header>

      <div className={s.floor} ref={floor}>
        <Plan
          shift={shift}
          picked={ids}
          fitting={party ? units.flatMap((u) => u.ids) : undefined}
          aim={aim?.ids ?? []}
          show={show}
          moving={moving > 0}
          onTable={onTable}
        />
      </div>

      <fieldset className={s.stages}>
        <legend className={s.hidden}>Show tables by state</legend>
        {STAGES.map((stage) => (
          <button
            key={stage}
            type="button"
            aria-pressed={show === stage}
            onClick={() => setShow(show === stage ? undefined : stage)}
          >
            <b>{TABLES.filter((t) => stageAt(shift, t.id) === stage).length}</b> {WORD[stage]}
          </button>
        ))}
      </fieldset>

      <section className={s.panel} aria-label="Selected">
        {party ? (
          <>
            <h2>{party.name}</h2>
            <p className={s.facts}>
              {guests(party.size)}
              {party.due === undefined ? "" : `, booked for ${hhmm(party.due)}`}
            </p>
            <p>
              {party.here === undefined
                ? "Not here yet."
                : party.here === NOW
                  ? "Just came in."
                  : `At the door for ${NOW - party.here} minutes.`}
              {units.length === 0
                ? ` Nothing free fits ${party.size}.${paying.length > 0 ? ` Paying now: ${paying.join(", ")}.` : ""}`
                : ""}
            </p>
            <div className={s.actions}>
              {party.here === undefined ? (
                <button
                  type="button"
                  className={s.main}
                  onClick={() =>
                    act(arrive(shift, party.id), { party: party.id }, `${party.name} is here`)
                  }
                >
                  They are here
                </button>
              ) : (
                units.map((u, i) => (
                  <button
                    key={u.ids[0]}
                    type="button"
                    className={i === 0 ? s.main : s.other}
                    onPointerEnter={() => setAimed(i)}
                    onFocus={() => setAimed(i)}
                    onClick={() => sit(party, u)}
                  >
                    {u.join ? `Join ${u.ids[0]} and ${u.ids[1]}` : unitName(u.ids)}
                    <span>{u.seats} seats</span>
                  </button>
                ))
              )}
            </div>
            <div className={s.foot}>
              <button
                type="button"
                onClick={() =>
                  act(strike(shift, party.id), { table: 9 }, `${party.name} taken off the list`)
                }
              >
                Take off the list
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>{unitName(ids)}</h2>
            <p className={s.facts}>
              {sitting
                ? `${sitting.party.name}, ${guests(sitting.party.size)}`
                : `Free, ${seatsOf(ids)} seats`}
            </p>
            {sitting ? (
              <p>
                {story(sitting)}
                {isLate(sitting) ? ` That is over the ${limitOf(sitting)} minutes we allow.` : ""}
              </p>
            ) : (
              <p>
                {atDoor.length > 0 ? "Fits guests at the door." : "Nobody at the door fits here."}
              </p>
            )}
            <div className={s.actions}>
              {sitting && table !== undefined ? (
                <button
                  type="button"
                  className={s.main}
                  onClick={() =>
                    act(
                      advance(shift, table),
                      { table },
                      `${unitName(ids)}: ${STEP[sitting.stage].toLowerCase()}`,
                    )
                  }
                >
                  {STEP[sitting.stage]}
                </button>
              ) : null}
              {atDoor.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  className={i === 0 ? s.main : s.other}
                  onClick={() => sit(p, { ids, seats: seatsOf(ids), join: false })}
                >
                  Seat {surname(p)}
                  <span>{guests(p.size)}</span>
                </button>
              ))}
              {table !== undefined && !sitting && (mate || ids.length > 1) ? (
                <button
                  type="button"
                  className={s.other}
                  onClick={() =>
                    act(
                      togglePair(shift, table),
                      { table },
                      mate ? `Tables ${table} and ${mate} joined` : `${unitName(ids)} apart again`,
                    )
                  }
                >
                  {mate ? `Join with table ${mate}` : "Move them apart"}
                  <span>{mate ? `${seatsOf([table, mate])} seats` : ""}</span>
                </button>
              ) : null}
            </div>
          </>
        )}
        {past.length > 0 ? (
          <button type="button" className={s.undo} onClick={undo}>
            <Undo2 aria-hidden="true" /> Undo
          </button>
        ) : null}
      </section>

      <section className={s.list} aria-labelledby="dash-restaurant-floor-list">
        <h2 id="dash-restaurant-floor-list">Still to seat</h2>
        <div className={s.walk}>
          <span>Walk-in for</span>
          <button
            type="button"
            aria-label="One guest fewer"
            disabled={size === 1}
            onClick={() => setSize(size - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-label="Guests">{size}</output>
          <button
            type="button"
            aria-label="One guest more"
            disabled={size === 8}
            onClick={() => setSize(size + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.find}
            onClick={() => {
              const id = walkInId(shift);
              act(walkIn(shift, size), { party: id }, `Walk-in, ${guests(size)}`);
              if (phone()) floor.current?.scrollIntoView({ block: "start", behavior: calm() });
            }}
          >
            Find a table
          </button>
        </div>
        <ul>
          {shift.list.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={party?.id === p.id}
                data-here={p.here !== undefined || undefined}
                onClick={() => chooseParty(p.id)}
              >
                <span>{hhmm(p.due ?? p.here ?? NOW)}</span>
                <b>{p.name}</b>
                {p.here === undefined ? null : <i>Here</i>}
                <strong>
                  {p.size}
                  <span className={s.hidden}> guests</span>
                </strong>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Covers shift={shift} chosen={party?.id ?? sitting?.party.id} />

      <p className={s.hidden} role="status">
        {news}
      </p>
    </div>
  );
}
