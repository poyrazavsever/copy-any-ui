"use client";

import { Check } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";
import { ExplodedBike } from "./bike";
import {
  DIAL_MAX,
  JOBS,
  type JobId,
  nextAfter,
  number,
  pounds,
  priceOf,
  sum,
  word,
} from "./garage";
import { useGarage } from "./garage-context";
import s from "./motorcycle-garage.module.css";

/** Label corner on the drawing, how far it slides once its part has gone home, and the part's own box. */
const LABELS: Record<JobId, { x: number; y: number; slide: number; w: number; h: number }> = {
  valves: { x: 624, y: 0, slide: 60, w: 114, h: 90 },
  battery: { x: 924, y: 48, slide: 44, w: 80, h: 70 },
  pads: { x: 148, y: 673, slide: 44, w: 90, h: 70 },
  oil: { x: 468, y: 666, slide: 34, w: 64, h: 74 },
  chain: { x: 1116, y: 666, slide: 0, w: 410, h: 116 },
  tyres: { x: 1150, y: 444, slide: 0, w: 0, h: 0 },
};

const THOUSANDS = Array.from({ length: DIAL_MAX / 1000 + 1 }, (_, i) => i);

function Reading() {
  const { miles, setMiles } = useGarage();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className={s.reading}>
      <span>Your mileage</span>
      <input
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={draft ?? number(miles)}
        onFocus={(e) => {
          setDraft(String(miles));
          const field = e.currentTarget;
          requestAnimationFrame(() => field.select());
        }}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 5);
          setDraft(digits);
          if (digits) setMiles(Number(digits));
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </label>
  );
}

function Dial() {
  const { miles, setMiles } = useGarage();
  const shown = Math.min(miles, DIAL_MAX);
  return (
    <div className={s.dial} style={{ "--at": shown / DIAL_MAX } as CSSProperties}>
      <svg aria-hidden="true">
        {THOUSANDS.map((k) => (
          <line
            key={k}
            data-passed={k * 1000 <= shown || undefined}
            x1={`${(k / 48) * 100}%`}
            x2={`${(k / 48) * 100}%`}
            y1={k % 6 ? (k % 2 ? 26 : 20) : 6}
            y2="40"
          />
        ))}
      </svg>
      <i aria-hidden="true" />
      <div className={s.dialNumbers} aria-hidden="true">
        {THOUSANDS.filter((k) => k % 6 === 0).map((k) => (
          <span key={k} style={{ left: `${(k / 48) * 100}%` }}>
            {k ? `${k},000` : "0"}
          </span>
        ))}
      </div>
      <input
        type="range"
        aria-label="Mileage dial"
        aria-valuetext={`${number(miles)} miles`}
        min={0}
        max={DIAL_MAX}
        step={500}
        value={shown}
        onChange={(e) => setMiles(Number(e.target.value))}
      />
    </div>
  );
}

export function Hero() {
  const { miles, due, ticked, toggle, tickAll, jobs, touched } = useGarage();
  const isTicked = (id: JobId) => ticked.includes(id);
  const isDueId = (id: JobId) => due.some((job) => job.id === id);
  const all = due.length > 0 && ticked.length === due.length;
  const next = nextAfter(miles);

  return (
    <section className={s.hero} aria-labelledby="hero-title" data-touched={touched || undefined}>
      <div className={s.intro}>
        <h1 id="hero-title">
          Ready for
          <br />
          spring
        </h1>
        <p aria-live="polite">
          {due.length
            ? `${word(due.length)} ${due.length === 1 ? "job is" : "jobs are"} due at ${number(miles)} miles. Tick one and it goes back on the bike.`
            : `Nothing is due at ${number(miles)} miles. Next is ${next.jobs[0].name.toLowerCase()}, at ${number(next.mark)}.`}
        </p>
      </div>

      <div className={s.stage}>
        <ExplodedBike
          stateOf={(id) => (isDueId(id) ? (isTicked(id) ? "ticked" : "out") : "home")}
        />
      </div>

      <ul className={s.labels} aria-label="Jobs due">
        {JOBS.map((job) => {
          const at = LABELS[job.id];
          return (
            <li
              key={job.id}
              data-job={job.id}
              data-due={isDueId(job.id) || undefined}
              style={
                {
                  "--lx": at.x,
                  "--ly": at.y,
                  "--slide": at.slide,
                  "--pw": at.w,
                  "--ph": at.h,
                } as CSSProperties
              }
            >
              <button type="button" aria-pressed={isTicked(job.id)} onClick={() => toggle(job.id)}>
                <span className={s.box}>
                  <Check size={16} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className={s.jobName}>{job.name}</span>
                <span className={s.jobPrice}>{pounds(priceOf(job))}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={s.controls}>
        <Reading />
        <Dial />
      </div>

      <div className={s.total}>
        <p>
          <b>{pounds(sum(jobs.map(priceOf)))}</b>
          <span>
            {ticked.length
              ? `${ticked.length} of ${due.length} ticked`
              : due.length
                ? "all in, parts and work"
                : "nothing to pay"}
          </span>
        </p>
        <div>
          <button type="button" disabled={!due.length} onClick={() => tickAll(!all)}>
            {all ? "Untick all" : "Tick all"}
          </button>
          <a href="#book">Book it in</a>
        </div>
      </div>
    </section>
  );
}

/** Phones only: the sum and the way to book stay under the thumb until the booking itself is there. */
export function Dock() {
  const { jobs, van } = useGarage();
  const [away, setAway] = useState(true);
  useEffect(() => {
    const seen = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      setAway(seen.size > 0);
    });
    for (const id of ["book", "top"]) {
      const el = document.getElementById(id);
      if (el) watch.observe(el);
    }
    return () => watch.disconnect();
  }, []);
  return (
    <div className={s.dock} data-away={away || undefined}>
      <span>
        {jobs.length} {jobs.length === 1 ? "job" : "jobs"},{" "}
        {pounds(sum(jobs.map(priceOf)) + (van?.price ?? 0))}
      </span>
      <a href="#book" tabIndex={away ? -1 : undefined}>
        Book it in
      </a>
    </div>
  );
}
