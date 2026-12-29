"use client";

import { type CSSProperties, useState } from "react";
import { type BodyKind, WholeBike } from "./bike";
import {
  BENCH,
  benchPrice,
  hoursText,
  JOBS,
  type JobId,
  LABOUR,
  number,
  pounds,
  priceOf,
  STORAGE,
  VAN_BASE,
  VAN_FREE,
  VAN_MILE,
  VILLAGES,
  vanPrice,
} from "./garage";
import { useGarage } from "./garage-context";
import s from "./motorcycle-garage.module.css";

const LONGEST = 280;

function Bar({
  who,
  parts,
  time,
  note,
}: {
  who: string;
  parts: number;
  time: number;
  note: string;
}) {
  return (
    <div className={s.bar}>
      <p>
        <span>{who}</span>
        <b>{pounds(parts + time)}</b>
      </p>
      <div
        aria-hidden="true"
        style={{ "--parts": parts / LONGEST, "--time": time / LONGEST } as CSSProperties}
      >
        <i />
        <i />
      </div>
      <p>{note}</p>
    </div>
  );
}

export function Bench() {
  const [id, setId] = useState<JobId>("valves");
  const job = JOBS.find((j) => j.id === id) ?? JOBS[0];
  const own = benchPrice(job);
  return (
    <section className={s.bench} id="bench" aria-labelledby="bench-title">
      <h2 id="bench-title">Our hands or yours</h2>
      <p className={s.lede}>
        A mechanic costs {pounds(LABOUR)} an hour. A lift, a bench and every tool on the wall cost{" "}
        {pounds(BENCH)}, and somebody checks your work before you ride out.
      </p>
      <fieldset className={s.jobPick}>
        <legend>Pick a job</legend>
        {JOBS.map((j) => (
          <label key={j.id}>
            <input
              type="radio"
              name="bench-job"
              checked={id === j.id}
              onChange={() => setId(j.id)}
            />
            <span>{j.name}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.bars} aria-live="polite">
        <Bar
          who="We do it"
          parts={job.parts}
          time={job.hours * LABOUR}
          note={`${pounds(job.parts)} parts, ${hoursText(job.hours)} of ours`}
        />
        {own === null || job.bench === null ? (
          <div className={s.bar}>
            <p>
              <span>You do it</span>
            </p>
            <p>Not this one. The tyre machine bites, so we fit every tyre ourselves.</p>
          </div>
        ) : (
          <Bar
            who="You do it"
            parts={job.parts}
            time={job.bench * BENCH}
            note={`${pounds(job.parts)} parts, allow ${hoursText(job.bench)} on the bench`}
          />
        )}
      </div>
    </section>
  );
}

const FURTHEST = VILLAGES[VILLAGES.length - 1].miles;

export function VanRun() {
  const { van, setVan } = useGarage();
  const [index, setIndex] = useState(2);
  const [back, setBack] = useState(false);
  const stop = VILLAGES[index];
  const price = vanPrice(stop.miles) * (back ? 2 : 1);
  const added = van?.village === stop.name && van.back === back;
  return (
    <section className={s.van} id="van" aria-labelledby="van-title">
      <h2 id="van-title">Will not start? We come to it.</h2>
      <fieldset
        className={s.road}
        style={{ "--d": stop.miles / FURTHEST, "--i": index } as CSSProperties}
      >
        <legend>Where is the bike?</legend>
        <svg className={s.vanArt} viewBox="0 0 132 66" aria-hidden="true">
          <path d="M5 54V14Q5 5 14 5H86L112 28L125 33Q128 34 128 38V54Z" />
          <path d="M84 13L103 29H84Z" />
          <path d="M72 5V54M14 26H60" />
          <circle cx="30" cy="54" r="10" />
          <circle cx="104" cy="54" r="10" />
        </svg>
        <span className={s.base}>
          <b>Oxmere</b>
          <span>our door</span>
        </span>
        {VILLAGES.map((v, i) => (
          <label key={v.name} style={{ "--p": v.miles / FURTHEST } as CSSProperties}>
            <input type="radio" name="village" checked={index === i} onChange={() => setIndex(i)} />
            <b>{v.name}</b>
            <span>{v.miles} miles</span>
          </label>
        ))}
      </fieldset>
      <div className={s.fare}>
        <p aria-live="polite">
          <b>{pounds(price)}</b>
          <span>
            {stop.name} {back ? "and home again" : "to the workshop"}
          </span>
        </p>
        <label className={s.switch}>
          <input
            type="checkbox"
            role="switch"
            aria-checked={back}
            checked={back}
            onChange={(e) => setBack(e.target.checked)}
          />
          <i aria-hidden="true" />
          Bring it back too
        </label>
        <button
          type="button"
          onClick={() =>
            setVan(added ? null : { village: stop.name, miles: stop.miles, price, back })
          }
        >
          {added ? "On your booking, remove" : "Add to my booking"}
        </button>
        <p>
          {pounds(VAN_BASE)} for the first {VAN_FREE} miles, then {pounds(VAN_MILE)} a mile. Further
          away, ring us.
        </p>
      </div>
    </section>
  );
}

const MONTHS = ["October", "November", "December", "January", "February", "March", "April"];

export function Storage() {
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(5);
  const [kept, setKept] = useState(false);
  const months = to - from + 1;
  return (
    <section className={s.storage} id="storage" aria-labelledby="storage-title">
      <h2 id="storage-title">Winter in the warm</h2>
      <p className={s.lede}>
        {pounds(STORAGE)} a month in a dry, locked room. Battery on a charger, tyres off the cold
        floor, and a wash before it goes to sleep.
      </p>
      <div className={s.months} style={{ "--from": from, "--to": to + 1 } as CSSProperties}>
        <div className={s.stay} aria-hidden="true" />
        <p className={s.stayPrice} aria-live="polite">
          <b>{pounds(months * STORAGE)}</b>
          <span>
            {months} months, {MONTHS[from]} to {MONTHS[to]}
          </span>
        </p>
        <fieldset>
          <legend>Bring it in</legend>
          {MONTHS.slice(0, 3).map((m, i) => (
            <label key={m}>
              <input
                type="radio"
                name="store-from"
                checked={from === i}
                onChange={() => {
                  setFrom(i);
                  setKept(false);
                }}
              />
              <span>
                {m.slice(0, 3)}
                <span className={s.rest}>{m.slice(3)}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className={s.january}>
          Jan<span className={s.rest}>uary</span>
        </p>
        <fieldset>
          <legend>Ride it out</legend>
          {MONTHS.slice(4).map((m, i) => (
            <label key={m}>
              <input
                type="radio"
                name="store-to"
                checked={to === i + 4}
                onChange={() => {
                  setTo(i + 4);
                  setKept(false);
                }}
              />
              <span>
                {m.slice(0, 3)}
                <span className={s.rest}>{m.slice(3)}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.keep}>
        <button type="button" disabled={kept} onClick={() => setKept(true)}>
          {kept ? "Space kept" : "Keep me a space"}
        </button>
        <p role="status">
          {kept
            ? `Yours from ${MONTHS[from]}. Nothing to pay until the bike is here.`
            : "Room for 24 bikes next winter. Stay longer or leave early, you pay by the month."}
        </p>
      </div>
    </section>
  );
}

const USED: {
  kind: BodyKind;
  name: string;
  year: number;
  miles: number;
  price: number;
  faults: string[];
  dots: [number, number][];
}[] = [
  {
    kind: "roadster",
    name: "Roadster, 650 twin",
    year: 2017,
    miles: 14200,
    price: 3450,
    faults: [
      "Thumb-sized dent in the tank, paint not broken",
      "Engine cover scratched in a car park fall",
      "Front pads have about 2,000 miles left",
    ],
    dots: [
      [530, 160],
      [542, 452],
      [292, 404],
    ],
  },
  {
    kind: "trail",
    name: "Trail bike, 400 single",
    year: 2012,
    miles: 21800,
    price: 2150,
    faults: [
      "Split in the seat, taped, stays dry",
      "Old battery, turns over slowly in the cold",
      "Two spokes in the back wheel are new and shinier",
    ],
    dots: [
      [760, 186],
      [720, 286],
      [992, 372],
    ],
  },
  {
    kind: "tourer",
    name: "Tourer, 900 twin",
    year: 2014,
    miles: 38600,
    price: 4200,
    faults: [
      "Crack in the screen, 6 cm, low on the left",
      "Pannier lock sticks, needs a second try",
      "Chain is half worn, about 6,000 miles left",
    ],
    dots: [
      [364, 92],
      [856, 306],
      [790, 412],
    ],
  },
];

export function Used() {
  const [held, setHeld] = useState<string[]>([]);
  return (
    <section className={s.used} id="bikes" aria-labelledby="used-title">
      <h2 id="used-title">Three for sale, faults first</h2>
      {USED.map((b) => {
        const mine = held.includes(b.name);
        return (
          <article key={b.name}>
            <WholeBike
              kind={b.kind}
              label={`${b.name} from the left, with its three faults numbered`}
              dots={b.dots}
            />
            <div>
              <h3>{b.name}</h3>
              <p>
                {b.year}, {number(b.miles)} miles
              </p>
              <ol>
                {b.faults.map((fault) => (
                  <li key={fault}>{fault}</li>
                ))}
              </ol>
              <div className={s.sale}>
                <b>{pounds(b.price)}</b>
                <button
                  type="button"
                  aria-pressed={mine}
                  onClick={() =>
                    setHeld((list) => (mine ? list.filter((n) => n !== b.name) : [...list, b.name]))
                  }
                >
                  {mine ? "Held for you until Saturday" : "Hold it until Saturday"}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
