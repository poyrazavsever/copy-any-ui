"use client";

import { ArrowDown, Clock } from "lucide-react";
import { type CSSProperties, type PointerEvent, useRef } from "react";
import { clock, DAY_MINUTES, dayAt, PHARMACIES, pharmacy, sentence, signClock, WEEK } from "./duty";
import s from "./pharmacy-duty.module.css";
import { useTime } from "./time";

/** A cross with arms a little over a third wide, drawn `inset` units inside a 600 unit square. */
const cross = (inset: number) => {
  const a = 190 + inset;
  const b = 410 - inset;
  const o = inset;
  const e = 600 - inset;
  return `M${a} ${o}H${b}V${a}H${e}V${b}H${b}V${e}H${a}V${b}H${o}V${a}H${a}Z`;
};
const TUBES = [46, 31, 16];

function Sign() {
  const { min, status } = useTime();
  return (
    <div className={s.sign} data-lit={status.kind !== "closed" || undefined} aria-hidden="true">
      <span className={s.bracket} />
      <svg aria-hidden="true" className={s.glow} viewBox="0 0 600 600">
        <path d={cross(0)} />
      </svg>
      <svg aria-hidden="true" className={s.cross} viewBox="0 0 600 600">
        <path className={s.crossBody} d={cross(0)} />
        {TUBES.map((inset, i) => (
          <g key={inset} style={{ "--i": i } as CSSProperties}>
            <path className={s.tubeOff} d={cross(inset)} />
            <path className={s.tube} d={cross(inset)} />
          </g>
        ))}
        <text className={s.signTime} x="300" y="341" textAnchor="middle">
          {signClock(min)}
        </text>
      </svg>
    </div>
  );
}

function Answers() {
  const { day, status } = useTime();
  const other = pharmacy(status.duty);
  if (status.kind === "closed") {
    return (
      <>
        <p>
          <strong>{other.name}</strong> keeps the night, {other.street}, until {clock(status.until)}
          {status.tomorrow ? " tomorrow" : ""}.
        </p>
        <p>
          You can still leave your prescription in our green letterbox. We start on it at{" "}
          {clock(status.until)}. If you need it tonight, take it to {other.name}.
        </p>
      </>
    );
  }
  if (status.kind === "night") {
    return (
      <>
        <p>
          <strong>{status.who}</strong> is the pharmacist on duty, until {clock(status.until)}
          {status.tomorrow ? " tomorrow" : ""}.
        </p>
        <p>Yes, you can leave your prescription now. Hand it in at the night hatch by the door.</p>
      </>
    );
  }
  return (
    <>
      <p>
        <strong>{status.who}</strong> is the pharmacist on duty.{" "}
        {status.allNight
          ? `From ${clock(dayAt(day).close)} we serve at the night hatch.`
          : `After ${clock(dayAt(day).close)}, go to ${pharmacy(dayAt(day).duty).name}.`}
      </p>
      <p>Yes, you can leave your prescription now. Hand it in at the counter, no appointment.</p>
    </>
  );
}

const at = (min: number) => `${(min / DAY_MINUTES) * 100}%`;

function DayStrip() {
  const { day, min, status, setMin } = useTime();
  const strip = useRef<HTMLDivElement>(null);
  const today = dayAt(day);
  const before = dayAt(day - 1).duty;
  const parts = [
    { key: "early", from: 0, to: today.open, duty: before },
    { key: "day", from: today.open, to: today.close, duty: null },
    { key: "late", from: today.close, to: DAY_MINUTES, duty: today.duty },
  ];

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const box = strip.current?.getBoundingClientRect();
    if (box) setMin(((e.clientX - box.left) / box.width) * DAY_MINUTES);
  };

  return (
    <div className={s.stripWrap}>
      <div
        className={s.strip}
        ref={strip}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          follow(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && follow(e)}
      >
        <input
          type="range"
          min={0}
          max={1435}
          step={5}
          value={min}
          onChange={(e) => setMin(Number(e.target.value))}
          aria-label={`Time on ${today.name}`}
          aria-valuetext={`${clock(min)}, ${status.kind === "closed" ? `closed, ${pharmacy(status.duty).name} is open` : "open"}`}
        />
        {parts.map((p) => (
          <span
            key={p.key}
            className={s.part}
            data-kind={p.duty === null ? "day" : p.duty === "vennor" ? "ours" : "theirs"}
            style={{ left: at(p.from), width: at(p.to - p.from) }}
          >
            <b>
              {p.duty === null ? "Open" : p.duty === "vennor" ? "Night" : pharmacy(p.duty).name}
            </b>
            <i>
              {clock(p.from)} to {p.to === DAY_MINUTES ? "24:00" : clock(p.to)}
            </i>
          </span>
        ))}
        <span className={s.needle} style={{ left: at(min) }} aria-hidden="true">
          <span className={s.knob} />
        </span>
      </div>
    </div>
  );
}

function Rota() {
  const { day, runTo } = useTime();

  const pick = (night: number) => {
    runTo(night, 1380);
    // On a phone the sentence is above the list: bring the answer to the eye.
    if (matchMedia("(max-width: 700px)").matches) window.scrollTo({ top: 0 });
  };

  return (
    <fieldset className={s.rota}>
      <legend>Who is open at night this week. Pick a night.</legend>
      {WEEK.map((d, i) => (
        <button
          key={d.short}
          type="button"
          aria-pressed={i === day}
          data-ours={d.duty === "vennor" || undefined}
          onClick={() => pick(i)}
        >
          <span>
            {d.short}
            <span className={s.srOnly}>{d.name.slice(3)} night</span>
          </span>
          <b>{pharmacy(d.duty).name}</b>
        </button>
      ))}
    </fieldset>
  );
}

export function Tonight() {
  const { day, min, status, runTo } = useTime();
  const lines = sentence(status);

  const showMyClock = () => {
    const now = new Date();
    runTo((now.getDay() + 6) % 7, now.getHours() * 60 + now.getMinutes());
  };

  return (
    <section className={s.tonight} aria-labelledby="tonight-title">
      <Sign />
      <div className={s.say}>
        <div aria-live="polite" aria-atomic="true">
          <h1 id="tonight-title">
            {lines.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
        </div>
        <div className={s.answers}>
          <Answers />
        </div>
        <div className={s.actions}>
          <a className={s.primary} href="#prescription">
            Reserve a prescription
            <ArrowDown aria-hidden="true" size={19} />
          </a>
          <button type="button" className={s.quiet} onClick={showMyClock}>
            <Clock aria-hidden="true" size={19} />
            Use my clock
          </button>
        </div>
      </div>
      <p className={s.stripTitle}>
        <b>
          {dayAt(day).name}, {clock(min)}
        </b>
        <span>Slide the time</span>
      </p>
      <DayStrip />
      <Rota />
    </section>
  );
}

const nightsOf = (id: string) => WEEK.filter((d) => d.duty === id).map((d) => d.name);

export function Neighbours() {
  const { status } = useTime();
  return (
    <section className={s.neighbours} aria-labelledby="four-title">
      <h2 id="four-title">Four pharmacies, one always awake</h2>
      <p>
        We all keep the same hours by day. When we close, one of us stays on until the others open
        again.
      </p>
      <ul>
        {PHARMACIES.map((p) => {
          const now = status.duty === p.id || status.kind === "day";
          return (
            <li key={p.id} data-now={now || undefined}>
              <b>{p.name}</b>
              <span className={s.street}>{p.street}</span>
              <span className={s.nights}>{nightsOf(p.id).join(" and ")} night</span>
              <a href={`tel:${p.phone.replaceAll(" ", "")}`}>{p.phone}</a>
              <span className={s.state}>{now ? "Open" : "Closed"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
