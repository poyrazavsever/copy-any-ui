"use client";

import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Beds } from "./beds";
import s from "./dash-garden-wheel.module.css";
import {
  CROPS,
  dateOf,
  FIRST_YEAR,
  FROST,
  GROUPS,
  groupIn,
  inText,
  JOBS,
  type Job,
  length,
  MONTHS,
  mod,
  monthOf,
  nextUp,
  PICKS,
  REACH,
  ROTATION,
  spans,
  tasks,
  WEEKS,
} from "./data";
import { PlantSheet } from "./plants";
import { type DiscName, Wheel, type WheelHandle } from "./wheel";

const DOING: Record<Job, string> = { sow: "Sow", plant: "Plant", pick: "Pick" };
const START = { week: 25, crop: CROPS.findIndex((c) => c.id === "beetroot"), job: 0 };

/** The whole year of one vegetable, twelve months wide. */
function Year({ crop, week, frost }: { crop: number; week: number; frost: number }) {
  const c = CROPS[crop];
  const rows = JOBS.filter((job) => c[job].length);
  const pct = (weeks: number) => `${(weeks / WEEKS) * 100}%`;
  return (
    <div className={s.year}>
      <dl>
        {rows.map((job) => (
          <div key={job}>
            <dt>{DOING[job]}</dt>
            <dd>
              <span className={s.hidden}>
                {spans(c, job, frost)
                  .map(([from, to]) => `${dateOf(from)} to ${dateOf(to)}`)
                  .join(" and ")}
              </span>
              {spans(c, job, frost).flatMap((span) => {
                const over = span[0] + length(span) - WEEKS;
                const bars = [{ from: span[0], long: length(span) - Math.max(0, over) }];
                if (over > 0) bars.push({ from: 0, long: over });
                return bars.map((bar) => (
                  <i
                    key={`${span[0]}-${bar.from}`}
                    data-job={job}
                    style={{ left: pct(bar.from), width: pct(bar.long) }}
                  />
                ));
              })}
            </dd>
          </div>
        ))}
      </dl>
      <div className={s.months} aria-hidden="true">
        {MONTHS.map((month, i) => (
          <span key={month} data-now={i === monthOf(week)}>
            {month[0]}
          </span>
        ))}
      </div>
      <div className={s.now} aria-hidden="true">
        <i style={{ left: pct(week + 0.5) }} />
      </div>
    </div>
  );
}

export function Planner() {
  const [turned, setTurned] = useState(START);
  const [frost, setFrost] = useState(FROST);
  const [year, setYear] = useState(FIRST_YEAR);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const wheel = useRef<WheelHandle>(null);

  const { week } = turned;
  const only = PICKS[turned.job];
  const crop = CROPS[turned.crop];
  const list = tasks(week, frost, only);
  const next = only !== "all" && list.length === 0 ? nextUp(week, frost, only) : null;
  const after = GROUPS[groupIn(ROTATION.indexOf(crop.group), FIRST_YEAR + 1)];

  const show = (id: string) =>
    wheel.current?.turnTo(
      "crop",
      CROPS.findIndex((c) => c.id === id),
    );

  return (
    <div className={s.planner}>
      <PlantSheet />
      <header className={s.top}>
        <h1 aria-live="polite">{MONTHS[monthOf(week)]} at Sorrel Yard</h1>
        <div className={s.dials}>
          <fieldset className={s.stepper} aria-label="Last frost">
            <button
              type="button"
              aria-label="A week earlier"
              disabled={frost <= FROST - REACH}
              onClick={() => setFrost(frost - 1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <p aria-live="polite">
              Last frost <b>{dateOf(frost)}</b>
            </p>
            <button
              type="button"
              aria-label="A week later"
              disabled={frost >= FROST + REACH}
              onClick={() => setFrost(frost + 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </fieldset>
          <fieldset className={s.stepper} aria-label="Year of the bed plan">
            <button
              type="button"
              aria-label="Year before"
              disabled={year <= FIRST_YEAR}
              onClick={() => setYear(year - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <p aria-live="polite">
              Beds in <b>{year}</b>
            </p>
            <button
              type="button"
              aria-label="Year after"
              disabled={year >= FIRST_YEAR + 3}
              onClick={() => setYear(year + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </fieldset>
        </div>
      </header>

      <Wheel
        handle={wheel}
        value={turned}
        frost={frost}
        onTurn={(disc: DiscName, index: number) => setTurned((t) => ({ ...t, [disc]: index }))}
      />

      <Beds week={week} frost={frost} year={year} crop={crop.id} only={only} onCrop={show} />

      <section className={s.week} aria-labelledby="gw-week">
        <h2 id="gw-week">Week of {dateOf(week)}</h2>
        {next ? (
          <p className={s.none}>
            Nothing new to {only}. Next is{" "}
            <button type="button" onClick={() => wheel.current?.turnTo("week", mod(next.week))}>
              {inText(next.crop)}, {dateOf(next.week)}
            </button>
          </p>
        ) : (
          <ul>
            {list.map((task) => {
              const key = `${week}-${task.id}`;
              return (
                <li key={key}>
                  <label data-job={task.job}>
                    <input
                      type="checkbox"
                      checked={done[key] ?? false}
                      onChange={(e) => setDone({ ...done, [key]: e.target.checked })}
                    />
                    <i aria-hidden="true">
                      <Check />
                    </i>
                    <span>{task.text}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={s.card} aria-labelledby="gw-crop">
        <h2 id="gw-crop">{crop.name}</h2>
        <Year crop={turned.crop} week={week} frost={frost} />
        <p>{crop.tip}</p>
        <p className={s.after}>
          {GROUPS[crop.group].why} Next year: {after.name.toLowerCase()}.
        </p>
      </section>
    </div>
  );
}
