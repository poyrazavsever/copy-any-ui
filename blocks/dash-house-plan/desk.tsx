"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-house-plan.module.css";
import { calm, Floor } from "./floor";
import { at, type Booking, bookings, CLOSE, clock, free, heads, OPEN, people, seats } from "./plan";

const HALVES = Array.from({ length: (CLOSE - OPEN) * 2 }, (_, i) => OPEN + i / 2);
const HOURS = [8, 10, 12, 14, 16, 18, 20, 22];
const lengths = [
  { id: 1, name: "1 h" },
  { id: 2, name: "2 h" },
  { id: 4, name: "4 h" },
  { id: 99, name: "All" },
];
const across = (hour: number) => `${((hour - OPEN) / (CLOSE - OPEN)) * 100}%`;
const seatOf = (id: string) => seats.find((q) => q.id === id) ?? seats[0];
const part = (hour: number) => (hour < 12 ? "morning" : hour < 17.5 ? "afternoon" : "evening");
const mine = (b: Booking) => b.who[0] === "you";

export function Desk() {
  const [hour, setHour] = useState(18 + 5 / 6);
  const [list, setList] = useState(bookings);
  const [picked, setPicked] = useState("d8");
  const [long, setLong] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [word, setWord] = useState("");
  const film = useRef(0);
  useEffect(() => () => cancelAnimationFrame(film.current), []);

  const stop = () => {
    cancelAnimationFrame(film.current);
    setPlaying(false);
  };
  /** Lets the clock run to another hour; anything the visitor does takes over at once. */
  const run = (from: number, to: number, seconds: number, even = false) => {
    stop();
    if (calm()) return setHour(to);
    const begun = performance.now();
    film.current = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - begun) / (seconds * 1000));
      const eased = even ? t : t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      setHour(from + (to - from) * eased);
      if (t < 1) film.current = requestAnimationFrame(step);
      else setPlaying(false);
    });
  };
  const play = () => {
    if (playing) return stop();
    const from = hour > CLOSE - 0.2 ? OPEN : hour;
    run(from, CLOSE - 0.01, (CLOSE - from) * 1.1, true);
    if (!calm()) setPlaying(true);
  };

  const seat = seatOf(picked);
  const booked = at(list, picked, hour);
  const gap = free(list, picked, hour);
  const own = list.find((b) => b.seat === picked && mine(b) && b.to > hour);
  const from = gap?.from ?? 0;
  const to = gap ? Math.min(gap.to, from + long) : 0;
  const here = list.filter((b) => b.from <= hour && hour < b.to);
  const inside = heads(list, hour);
  const desks = seats.filter((q) => !q.round && !at(list, q.id, hour)).length;

  const book = () => {
    if (!gap) return;
    const left = list.find((b) => mine(b) && b.from < to && from < b.to);
    setList([...list.filter((b) => b !== left), { seat: picked, who: ["you"], from, to }]);
    setWord(
      `${seat.name} is yours, ${clock(from)} to ${clock(to)}.${left ? ` ${seatOf(left.seat).name} is free again.` : ""}`,
    );
    if (hour < from) run(hour, from + 0.1, 1.8);
  };
  const pick = (id: string) => {
    setPicked(id);
    setWord("");
  };

  const status = booked
    ? `${booked.who.map((w) => people[w].name).join(", ")}`
    : gap && gap.from <= hour
      ? "Nobody here"
      : "The house is closed";
  const until =
    own && booked !== own
      ? `Yours from ${clock(own.from)}`
      : booked
        ? `Until ${clock(booked.to)}`
        : gap && gap.from <= hour
          ? `Free until ${clock(gap.to)}`
          : "Opens at 8:00";

  return (
    <div className={s.desk}>
      <Floor hour={hour} list={list} picked={picked} onPick={pick} />

      <header className={s.top}>
        <h1>Tallow Yard</h1>
        <p>
          Thursday {part(hour)}, {inside === 0 ? "nobody" : inside}{" "}
          {inside === 1 ? "person" : inside === 0 ? "" : "people"} in, {desks} desks free
        </p>
      </header>

      <section className={s.day} aria-label="The day">
        <button type="button" className={s.play} onClick={play}>
          {playing ? (
            <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          ) : (
            <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          )}
          <span className={s.hidden}>{playing ? "Stop the day" : "Play the day"}</span>
        </button>
        <div className={s.track}>
          <div className={s.bars} aria-hidden="true">
            {HALVES.map((h) => (
              <i
                key={h}
                data-past={h + 0.5 <= hour ? "" : undefined}
                style={{ height: `${8 + heads(list, h) * 6.4}%` }}
              />
            ))}
          </div>
          <div className={s.hours} aria-hidden="true">
            {HOURS.map((h) => (
              <span key={h} style={{ left: across(h) }}>
                {h}
              </span>
            ))}
          </div>
          <div className={s.now} style={{ left: across(hour) }} aria-hidden="true">
            <b>{clock(Math.round(hour * 12) / 12)}</b>
          </div>
          <input
            type="range"
            min={OPEN}
            max={CLOSE - 1 / 12}
            step={1 / 12}
            value={hour}
            aria-label="Time of day"
            aria-valuetext={`${clock(hour)}, ${inside} in the house`}
            onChange={(e) => {
              stop();
              setHour(Number(e.target.value));
            }}
          />
        </div>
      </section>

      <aside className={s.panel} aria-label="Book a place">
        <div className={s.head}>
          <h2>{seat.name}</h2>
          <p>
            {seat.room}, {seat.note}
          </p>
        </div>

        <div className={s.who}>
          <b>{own && booked === own ? "Yours" : status}</b>
          <span>{until}</span>
        </div>

        <div
          className={s.strip}
          role="img"
          aria-label={
            list
              .filter((b) => b.seat === picked)
              .map((b) => `${clock(b.from)} to ${clock(b.to)} taken`)
              .join(", ") || "Free all day"
          }
        >
          {list
            .filter((b) => b.seat === picked)
            .map((b) => (
              <i
                key={`${b.who[0]}${b.from}`}
                data-mine={mine(b) ? "" : undefined}
                style={{ left: across(b.from), width: `${((b.to - b.from) / 14) * 100}%` }}
              />
            ))}
          {gap && !own && (
            <i data-plan="" style={{ left: across(from), width: `${((to - from) / 14) * 100}%` }} />
          )}
          <em style={{ left: across(hour) }} />
        </div>

        {own ? (
          <button
            type="button"
            className={s.back}
            onClick={() => {
              setList(list.filter((b) => b !== own));
              setWord(`${seat.name} is free again.`);
            }}
          >
            Give it back
          </button>
        ) : (
          <>
            <fieldset className={s.lengths} disabled={!gap}>
              <legend>How long</legend>
              {lengths.map((l) => (
                <label key={l.id}>
                  <input
                    type="radio"
                    name="length"
                    checked={long === l.id}
                    onChange={() => setLong(l.id)}
                  />
                  <span>{l.name}</span>
                </label>
              ))}
            </fieldset>
            <button type="button" className={s.book} disabled={!gap} onClick={book}>
              {gap ? `Book ${clock(from)} to ${clock(to)}` : "Taken until we close"}
            </button>
          </>
        )}
        <p className={s.word} role="status">
          {word}
        </p>

        <div className={s.in}>
          <h2>In the house</h2>
          {here.length === 0 && <p>Quiet for now. We open at 8:00.</p>}
          <ul>
            {here.flatMap((b) =>
              b.who.map((w) => (
                <li key={w}>
                  <button
                    type="button"
                    aria-current={picked === b.seat ? "true" : undefined}
                    onClick={() => pick(b.seat)}
                  >
                    <span>{people[w].name}</span>
                    <span>{seatOf(b.seat).name}</span>
                  </button>
                </li>
              )),
            )}
          </ul>
        </div>
      </aside>
    </div>
  );
}
