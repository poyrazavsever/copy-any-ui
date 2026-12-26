"use client";

import { Check } from "lucide-react";
import { type CSSProperties, useMemo, useState } from "react";
import { fillGrid, makeGrid, names, shares } from "./cells";
import { Comb } from "./comb";
import s from "./dash-bees.module.css";
import {
  bloomOf,
  blooms,
  dates,
  hives,
  monthStarts,
  seasons,
  tasksOf,
  WEEKS,
  weather,
} from "./season";

/* The same 782 cells, lying down on a desk and standing up on a phone. */
const wide = makeGrid(34, 23);
const tall = makeGrid(23, 34);

const fixed = (v: number) => v.toFixed(1);

export function Board() {
  const [week, setWeek] = useState(12);
  const [id, setId] = useState("orchard");
  const [done, setDone] = useState<Record<string, boolean>>({ "orchard-t5": true });

  const hive = hives.find((h) => h.id === id) ?? hives[0];
  const now = seasons[id][week];
  const bloom = bloomOf(week);
  const sky = weather(week);
  const wideFill = useMemo(() => fillGrid(wide, week, now), [week, now]);
  const tallFill = useMemo(() => fillGrid(tall, week, now), [week, now]);
  const share = shares(wideFill);
  const rain =
    sky.wet === 0 ? "no rain" : sky.wet === 1 ? "one day of rain" : `${sky.wet} days of rain`;
  const side = bloom.turn > 0 ? "right" : "left";
  const label = `Frame from the ${hive.name} hive: ${share[1]} per cent honey, ${share[2]} per cent brood, ${share[3]} per cent pollen. Use the arrow keys to look into the cells.`;

  return (
    <>
      <header className={s.head}>
        <h1>{dates(week)}</h1>
        <div>
          <p>
            {bloom.name} in bloom, {sky.high}° and {rain}
          </p>
          <ul className={s.legend} aria-label="What the cells of this frame hold">
            {[1, 2, 3, 0].map((k) => (
              <li key={k} data-kind={k}>
                <svg viewBox="0 0 14 16" aria-hidden="true">
                  <path d="M7 0l7 4v8l-7 4l-7-4V4z" />
                </svg>
                {names[k]} <b>{share[k]}%</b>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <fieldset className={s.hives}>
        <legend className={s.hidden}>Hive</legend>
        {hives.map((h) => (
          <label key={h.id}>
            <input
              type="radio"
              name="dash-bees-hive"
              checked={h.id === id}
              onChange={() => setId(h.id)}
            />
            <span>{h.name}</span>
            <span className={s.kilo}>{fixed(seasons[h.id][week].honey)} kg</span>
          </label>
        ))}
      </fieldset>

      <div className={s.middle}>
        <Comb grid={wide} fill={wideFill} bloom={bloom} label={label} className={s.lying} />
        <Comb grid={tall} fill={tallFill} bloom={bloom} label={label} className={s.standing} />
      </div>

      <div className={s.side}>
        <div className={s.honey}>
          <p>
            <b>{fixed(now.honey)}</b> kg of honey
          </p>
          <p className={s.soft}>
            {now.taken
              ? `${fixed(now.taken)} kg taken off this week`
              : week === 0
                ? "What the winter left over"
                : now.change === 0
                  ? "The hive weighs the same as last week"
                  : `The hive is ${fixed(Math.abs(now.change))} kg ${now.change < 0 ? "lighter" : "heavier"} than last week`}
          </p>
        </div>
        <dl className={s.facts}>
          <div>
            <dt>Weight</dt>
            <dd>{fixed(now.weight)} kg</dd>
          </div>
          <div>
            <dt>Brood nest</dt>
            <dd>{fixed(now.nest)}°</dd>
          </div>
          <div>
            <dt>Humidity</dt>
            <dd>{now.damp}%</dd>
          </div>
        </dl>
        <div className={s.dance}>
          <svg viewBox="-32 -32 64 64" aria-hidden="true">
            <circle r="31" className={s.dial} />
            <circle cy="-22" r="4.5" className={s.sun} />
            <g style={{ rotate: `${bloom.turn}deg` } as CSSProperties} className={s.hand}>
              <path d="M0 14V-15M-6-8L0-15L6-8" />
            </g>
          </svg>
          <p>
            They dance for {bloom.place}
            <span className={s.soft}>
              {bloom.metres} m, {Math.abs(bloom.turn)}° {side} of the sun
            </span>
          </p>
        </div>
        <fieldset className={s.tasks}>
          <legend>This week at {hive.name}</legend>
          {tasksOf(week).map((t) => {
            const key = `${id}-${t.id}`;
            return (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={!!done[key]}
                  onChange={(e) => setDone((d) => ({ ...d, [key]: e.target.checked }))}
                />
                <span className={s.box}>
                  <Check aria-hidden="true" />
                </span>
                <span>{t.text}</span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <div className={s.season} style={{ "--at": (week + 0.5) / WEEKS } as CSSProperties}>
        <div className={s.months} aria-hidden="true">
          {monthStarts.map((m) => (
            <span key={m.name} style={{ left: `${(m.at / WEEKS) * 100}%` }}>
              <span className={s.long}>{m.name}</span>
              <span className={s.short}>{m.name.slice(0, 3)}</span>
            </span>
          ))}
        </div>
        <div className={s.blooms} aria-hidden="true">
          {blooms.map((b) => (
            <span
              key={b.name}
              data-on={b === bloom}
              data-past={b.to < bloom.from}
              style={{ flexGrow: b.to - b.from + 1 }}
            >
              <span>{b.name}</span>
            </span>
          ))}
        </div>
        <p className={s.short} aria-hidden="true">
          {dates(week)}, {bloom.name.toLowerCase()}
        </p>
        <span className={s.knob} aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={WEEKS - 1}
          value={week}
          aria-label="Week of the season"
          aria-valuetext={`${dates(week)}, ${bloom.name} in bloom`}
          onChange={(e) => setWeek(+e.target.value)}
        />
      </div>
    </>
  );
}
