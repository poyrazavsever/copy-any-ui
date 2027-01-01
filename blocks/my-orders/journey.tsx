import { type CSSProperties, useState } from "react";
import { coming, goods, here, longDay, pounds, shortDay, stops, things, weekday } from "./data";
import s from "./my-orders.module.css";
import { sway, useWay } from "./use-way";

/** The road as a line, in a box of 100 by 60 that is stretched to the width of the page. */
function road(from: number, to: number) {
  const points = [];
  for (let t = from; t <= to + 0.001; t += 0.1)
    points.push(`${(t * 25).toFixed(2)} ${(30 + sway(t)).toFixed(2)}`);
  return `M${points.join("L")}`;
}

function Workshop() {
  return (
    <svg className={s.workshop} viewBox="0 0 120 96" aria-hidden="true">
      <path className={s.ink} d="M84 6h14v34H84z" />
      <path className={s.leaf} d="M4 44 32 20v24l28-24v24l28-24v24h28v52H4z" />
      <path className={s.pane} d="M16 56h34v18H16z" />
      <path className={s.ink} d="M68 54h32v42H68z" />
    </svg>
  );
}

function Home() {
  return (
    <svg className={s.home} viewBox="0 0 120 96" aria-hidden="true">
      <path className={s.ink} d="M6 46 60 4l54 42z" />
      <path className={s.wall} d="M16 46h88v50H16z" />
      <path className={s.leaf} d="M48 56h24v40H48z" />
      <path className={s.pane} d="M26 58h14v14H26zM80 58h14v14H80z" />
    </svg>
  );
}

export function Journey() {
  const [day, setDay] = useState(coming.days[0]);
  const [changing, setChanging] = useState(false);
  const { parcel, stop, playing, go, play } = useWay(here);
  const all = stops(day);

  return (
    <section className={s.journey} aria-labelledby="journey-title">
      <div className={s.top}>
        <div>
          <h1 id="journey-title">Your parcel comes on {weekday(day)}</h1>
          <p>
            {coming.lines.map((l) => things[l.id].name).join(" and ")}, order {coming.number},{" "}
            {pounds(goods(coming.lines) + coming.delivery)}
          </p>
        </div>
        <div className={s.photos} aria-hidden="true">
          {coming.lines.map((l) => (
            // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
            <img key={l.id} src={things[l.id].photo} alt="" />
          ))}
        </div>
      </div>

      <div className={s.way}>
        <Workshop />
        <Home />
        <svg className={s.road} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.ahead} d={road(0, 4)} />
          <path className={s.behind} d={road(0, here)} />
        </svg>
        <ol>
          {all.map((x, i) => (
            <li
              key={x.name}
              style={{ "--t": i / 4, "--y": `${sway(i)}px` } as CSSProperties}
              data-past={i <= here}
            >
              <button
                type="button"
                aria-pressed={stop === i}
                aria-controls="journey-note"
                onClick={() => go(i)}
              >
                <i />
                <b>{x.name}</b>
                <span>{x.when}</span>
              </button>
            </li>
          ))}
        </ol>
        <div
          ref={parcel}
          className={s.parcel}
          style={{ "--t": here / 4, "--y": `${sway(here)}px`, "--lean": "-2deg" } as CSSProperties}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path className={s.box} d="M4 16h56v38H4z" />
            <path className={s.lid} d="M10 4h44l6 12H4z" />
            <path className={s.ribbon} d="M28 4h8l1 12v38H27V16z" />
          </svg>
        </div>
      </div>

      <div className={s.below}>
        <div className={s.note} id="journey-note" aria-live="polite">
          <p key={stop}>
            <b>
              {all[stop].name}, {stop === here ? "today" : all[stop].when}
            </b>
            {all[stop].note}
          </p>
        </div>
        <div className={s.acts}>
          <button
            className={s.main}
            type="button"
            onClick={() => setChanging(!changing)}
            aria-expanded={changing}
          >
            Change the day
          </button>
          <button className={s.link} type="button" disabled={playing} onClick={() => play(here)}>
            {playing ? "On its way" : "Show the way so far"}
          </button>
        </div>
        {changing && (
          <fieldset className={s.days}>
            <legend>Bring it on</legend>
            {coming.days.map((d) => (
              <label key={d}>
                <input
                  type="radio"
                  name="orders-day"
                  checked={d === day}
                  aria-label={longDay(d)}
                  onChange={() => {
                    setDay(d);
                    go(here);
                  }}
                />
                <span>{shortDay(d)}</span>
              </label>
            ))}
            <p role="status">
              {day === coming.days[0]
                ? "You can change it until 20:00 the day before."
                : `Changed. It now comes on ${longDay(day)}.`}
            </p>
          </fieldset>
        )}
      </div>
    </section>
  );
}
