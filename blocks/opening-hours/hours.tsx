"use client";

import { ArrowDown, ArrowUp, Phone } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./opening-hours.module.css";
import { Sentence } from "./sentence";
import { shop } from "./shop";
import {
  answer,
  clock,
  DAY,
  dateName,
  dayName,
  exceptionOn,
  hoursOn,
  hoursText,
  nextExceptions,
  ROW_START,
  rowOf,
  shopNow,
  toMinutes,
  usualHours,
  weekday,
} from "./time";

const FIRST = toMinutes(shop.firstRender.date, shop.firstRender.time);
const TICKS = [6, 9, 12, 15, 18, 21, 24, 27, 30];

const theme = {
  "--sec-bg": "#f65f49",
  "--sec-fg": "#2c0f2e",
  "--sec-muted": "#66506a",
  "--sec-accent": "#ffffff",
  "--sec-accent-fg": "#2c0f2e",
  "--sec-soft": "#ffb3a6",
  "--sec-line": "rgba(44, 15, 46, 0.28)",
} as CSSProperties;

const part = (t: number, day: number) =>
  Math.min(1, Math.max(0, (t - day * DAY - ROW_START) / DAY));

export function Hours({ font }: { font: string }) {
  const [now, setNow] = useState(FIRST);
  const [chosen, setChosen] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const press = useRef<{ x: number; moved: boolean } | null>(null);
  const chart = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => {
      if (!document.hidden) setNow(shopNow(shop.timeZone));
    };
    tick();
    const timer = setInterval(tick, 10000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const t = chosen ?? now;
  const row = rowOf(t);
  const monday = row - weekday(row);
  const week = Array.from({ length: 7 }, (_, i) => monday + i);
  const said = answer(shop, t);
  const inRow = t - row * DAY - ROW_START;
  const place = { "--x": inRow / DAY, "--row": row - monday } as CSSProperties;

  const pick = (day: number, minute: number) => {
    const rounded = Math.round(minute / 5) * 5;
    setChosen(day * DAY + ROW_START + Math.min(DAY - 5, Math.max(0, rounded)));
  };

  const pickAt = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const index = Math.floor(((e.clientY - box.top) / box.height) * 7);
    pick(monday + Math.min(6, Math.max(0, index)), ((e.clientX - box.left) / box.width) * DAY);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    press.current = { x: e.clientX, moved: e.pointerType === "mouse" };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.pointerType === "mouse") pickAt(e);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    if (Math.abs(e.clientX - p.x) > 6) p.moved = true;
    if (!p.moved) return;
    setDragging(true);
    pickAt(e);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (press.current) pickAt(e);
    press.current = null;
    setDragging(false);
  };
  const onCancel = () => {
    press.current = null;
    setDragging(false);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = {
      ArrowRight: 15,
      ArrowUp: 15,
      ArrowLeft: -15,
      ArrowDown: -15,
      PageUp: 60,
      PageDown: -60,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    setChosen(Math.round(t / 5) * 5 + step);
  };

  const showDay = (day: number) => {
    const opens = hoursOn(shop, day)[0]?.opens ?? day * DAY + 720;
    setChosen(opens);
    chart.current?.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Opening hours"
      className={s.root}
      style={{ ...theme, "--font-display": font, "--font-body": font } as CSSProperties}
    >
      <div className={s.top} ref={chart}>
        <Sentence answer={said} time={t} />

        <div className={s.under}>
          <p className={s.detail}>
            <strong>
              {chosen === null ? "Now, " : ""}
              {dayName(Math.floor(t / DAY))} {clock(t)}.
            </strong>{" "}
            {said.detail}
          </p>
          <div className={s.actions}>
            <a className={s.call} href={`tel:${shop.phone.replaceAll(" ", "")}`}>
              <Phone aria-hidden="true" size={18} /> {shop.phone}
            </a>
            <a className={s.find} href="#opening-hours-way">
              Find us <ArrowDown aria-hidden="true" size={18} />
            </a>
          </div>
        </div>

        <div className={s.chart} data-dragging={dragging || undefined} style={place}>
          <div className={s.scrub}>
            <label className={s.scrubLabel} htmlFor="opening-hours-time">
              Try another time
            </label>
            <div className={s.rail}>
              <input
                aria-valuetext={`${dayName(Math.floor(t / DAY))} ${clock(t)}. ${said.first} ${said.second}`}
                className={s.range}
                id="opening-hours-time"
                max={DAY - 1}
                min={0}
                onBlur={() => setDragging(false)}
                onChange={(e) => pick(row, Number(e.target.value))}
                onKeyDown={onKey}
                onPointerCancel={() => setDragging(false)}
                onPointerDown={() => setDragging(true)}
                onPointerUp={() => setDragging(false)}
                step={1}
                type="range"
                value={inRow}
              />
              <span aria-hidden="true" className={s.slide}>
                <span className={s.pill}>{clock(t)}</span>
              </span>
            </div>
            <button
              className={s.now}
              disabled={chosen === null}
              onClick={() => setChosen(null)}
              type="button"
            >
              {chosen === null ? "Showing now" : "Back to now"}
            </button>
          </div>

          <div className={s.week}>
            <ul className={s.rows}>
              {week.map((day) => {
                const special = exceptionOn(shop, day);
                const spans = hoursOn(shop, day);
                return (
                  <li className={s.row} data-on={day === row || undefined} key={day}>
                    <button
                      aria-pressed={day === row}
                      className={s.day}
                      onClick={() => pick(day, inRow)}
                      type="button"
                    >
                      {dayName(day)} <span className={s.date}>{dateName(day).split(" ")[0]}</span>
                    </button>
                    <span aria-hidden="true" className={s.track}>
                      {special &&
                        usualHours(shop, day).map((span) => (
                          <span
                            className={s.usual}
                            key={span.opens}
                            style={{
                              left: `${part(span.opens, day) * 100}%`,
                              right: `${(1 - part(span.closes, day)) * 100}%`,
                            }}
                          />
                        ))}
                      {spans.map((span) => (
                        <span
                          className={s.bar}
                          key={span.opens}
                          style={{
                            left: `${part(span.opens, day) * 100}%`,
                            right: `${(1 - part(span.closes, day)) * 100}%`,
                          }}
                        />
                      ))}
                    </span>
                    <span className={s.hours}>
                      {hoursText(spans)}
                      {special && <span className={s.why}>{special.name}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div
              aria-hidden="true"
              className={s.surface}
              onPointerCancel={onCancel}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
            >
              <span className={s.slide}>
                <span className={s.thread} />
              </span>
              <span className={s.drop}>
                <span className={s.slide}>
                  <span className={s.pin} />
                </span>
              </span>
            </div>
          </div>

          <div aria-hidden="true" className={s.ticks}>
            {TICKS.map((h) => (
              <span key={h} style={{ left: `${((h - 6) / 24) * 100}%` }}>
                {h % 24}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={s.below}>
        <div className={s.holidays}>
          <h3 className={s.title}>Not the usual hours</h3>
          <ul className={s.dates}>
            {nextExceptions(shop, rowOf(now), 4).map(({ day, name }) => (
              <li key={day}>
                <button
                  aria-pressed={day === row}
                  className={s.special}
                  onClick={() => showDay(day)}
                  type="button"
                >
                  <span className={s.specialDay}>{dateName(day)}</span>
                  <span className={s.specialName}>{name}</span>
                  <span className={s.specialHours}>{hoursText(hoursOn(shop, day))}</span>
                  <ArrowUp aria-hidden="true" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.way} id="opening-hours-way">
          <h3 className={s.title}>
            {shop.name}, <span>{shop.address.join(", ")}</span>
          </h3>
          <dl className={s.steps}>
            {shop.directions.map((d) => (
              <div key={d.from}>
                <dt>{d.from}</dt>
                <dd>{d.way}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
