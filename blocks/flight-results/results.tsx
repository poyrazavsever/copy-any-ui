"use client";

import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Axis } from "./axis";
import { CITIES, CLOSES, cheapestOn, ENDS, euros, OPENS, share, type Way } from "./data";
import s from "./flight-results.module.css";
import { Foot } from "./foot";
import { Row } from "./row";
import { type Filter, type Sort, useSearch } from "./search";
import { useGlide } from "./use-glide";

const SORTS: [Sort, string][] = [
  ["early", "Earliest"],
  ["price", "Cheapest"],
  ["length", "Shortest"],
];
const STOPS: [Filter["stops"], string][] = [
  [2, "Any stops"],
  [1, "1 at most"],
  [0, "Direct"],
];

export function Results() {
  const search = useSearch();
  const { way, date, filter, shown, all } = search;
  const [open, setOpen] = useState<string | null>(null);
  /** Lines draw themselves after you ask for another day or way. */
  const [asked, setAsked] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const [from, to] = ENDS[way];
  const lowest = Math.min(...shown.map((f) => f.price));

  useGlide(list, `${search.sort} ${shown.map((f) => f.id).join()} ${open}`);

  const turn = (next: Way) => {
    setAsked(true);
    setOpen(null);
    search.setWay(next);
  };

  return (
    <div className={s.app}>
      <header className={s.head}>
        <h1>
          {CITIES[from].name} <ArrowRight aria-label="to" role="img" strokeWidth={2.2} />{" "}
          {CITIES[to].name}
        </h1>
        <fieldset className={s.ways}>
          <legend className={s.hidden}>Way</legend>
          {(["out", "back"] as const).map((w) => (
            <label key={w}>
              <input checked={way === w} name="way" onChange={() => turn(w)} type="radio" />
              <span>{w === "out" ? "Way out" : "Way back"}</span>
            </label>
          ))}
        </fieldset>
      </header>

      <div className={s.tools}>
        <fieldset className={s.days}>
          <legend className={s.hidden}>Day in May, with its lowest price</legend>
          {search.days.map((d) => (
            <label key={d.date}>
              <input
                checked={date === d.date}
                name="day"
                onChange={() => {
                  setAsked(true);
                  setOpen(null);
                  search.setDate(d.date);
                }}
                type="radio"
              />
              <span>
                {d.name} {d.date}
                <strong>{euros(cheapestOn(way, d.date))}</strong>
              </span>
            </label>
          ))}
        </fieldset>
        <div className={s.choices}>
          <fieldset>
            <legend className={s.hidden}>Order</legend>
            {SORTS.map(([id, name]) => (
              <label key={id}>
                <input
                  checked={search.sort === id}
                  name="sort"
                  onChange={() => search.setSort(id)}
                  type="radio"
                />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend className={s.hidden}>Stops</legend>
            {STOPS.map(([n, name]) => (
              <label key={n}>
                <input
                  checked={filter.stops === n}
                  name="stops"
                  onChange={() => search.change({ stops: n })}
                  type="radio"
                />
                <span>{name}</span>
              </label>
            ))}
            <label>
              <input
                checked={filter.cabin}
                onChange={(e) => search.change({ cabin: e.target.checked })}
                type="checkbox"
              />
              <span>Cabin bag included</span>
            </label>
          </fieldset>
        </div>
      </div>

      <Axis search={search} />

      <div className={s.scroll}>
        <div aria-hidden="true" className={s.window}>
          <i style={{ left: 0, right: `calc(100% - ${share(filter.after)})` }} />
          <i style={{ left: share(filter.before), right: 0 }} />
        </div>
        <ol className={s.list} data-draw={asked || undefined} key={`${way}${date}`} ref={list}>
          {shown.map((f) => (
            <Row
              bags={search.bagsOf(f)}
              cheapest={f.price === lowest}
              flight={f}
              key={f.id}
              onBags={(b) => search.setBags(f, b)}
              onOpen={() => setOpen(open === f.id ? null : f.id)}
              onPick={() => {
                if (way === "out" && !search.picks.back) {
                  setAsked(true);
                  setOpen(null);
                }
                search.pick(f);
              }}
              open={open === f.id}
              picked={search.picks[way]?.flight.id === f.id}
            />
          ))}
        </ol>
        <p className={s.count} role="status">
          {shown.length === all.length
            ? `${all.length} flights on this day.`
            : `${shown.length} of ${all.length} flights.`}{" "}
          Each end is in its own local time, Lisbon is an hour behind Copenhagen.
          {(shown.length < all.length || filter.after > OPENS || filter.before < CLOSES) && (
            <button onClick={search.clear} type="button">
              Show all
            </button>
          )}
        </p>
      </div>
      <Foot search={search} />
    </div>
  );
}
