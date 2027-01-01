"use client";

import { useMemo, useState } from "react";
import { Chart } from "./chart";
import s from "./dash-visitors.module.css";
import {
  count,
  fmt,
  only,
  readers,
  type SourceId,
  sources,
  timelines,
  type ViewId,
  views,
  words,
} from "./data";
import { Live } from "./live";
import { Words } from "./words";

export function Visitors() {
  const [view, setView] = useState<ViewId>("day");
  const [at, setAt] = useState<number | null>(12);
  const [source, setSource] = useState<SourceId | null>(null);
  const [compare, setCompare] = useState(false);

  const points = timelines[view];
  const point = at === null ? null : points[at];
  // One choice of hours feeds the number, the sources and the pages.
  const { by, before, read } = useMemo(() => {
    const chosen = at === null ? points.filter((p) => p.open) : [points[at]];
    const cells = chosen.flatMap((p) => p.cells);
    return {
      by: count(cells),
      before: only(count(chosen.flatMap((p) => p.before)), source),
      read: readers(cells, source),
    };
  }, [points, at, source]);
  const people = only(by, source);
  const more = people - before;
  const name = source && sources.find((b) => b.id === source)?.name.toLowerCase();
  const from = name
    ? source === "direct"
      ? " directly"
      : ` from ${source === "letter" ? "the " : ""}${name}`
    : "";
  const then = point
    ? words[view].one
    : `${words[view].before}${view === "day" ? " by this hour" : ""}`;
  const time = point ? point.long : words[view].whole;

  return (
    <div className={s.desk}>
      <header className={s.head}>
        <h1>hazelpatch.example</h1>
        <Live />
        <fieldset className={s.views}>
          <legend className={s.hidden}>Time</legend>
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => {
                setView(v.id);
                setAt(null);
              }}
            >
              {v.name}
            </button>
          ))}
        </fieldset>
      </header>

      <div className={s.sum}>
        <p>
          <strong>{fmt(people)}</strong>
          <span>
            {people === 1 ? "person" : "people"} came by{from} {time}
            {compare && (
              <em data-more={more >= 0}>
                {more === 0
                  ? `As many as ${then}`
                  : `${fmt(Math.abs(more))} ${more > 0 ? "more" : "fewer"} than ${then}`}
              </em>
            )}
          </span>
        </p>
        <button type="button" className={s.all} disabled={at === null} onClick={() => setAt(null)}>
          {words[view].all}
        </button>
      </div>

      <fieldset className={s.sources}>
        <legend className={s.hidden}>Where they came from</legend>
        {sources.map((b, k) => (
          <button
            key={b.id}
            type="button"
            data-source={b.id}
            data-quiet={Boolean(source) && source !== b.id}
            aria-pressed={source === b.id}
            onClick={() => setSource(source === b.id ? null : b.id)}
          >
            <i />
            {b.name} <b>{fmt(by[k])}</b>
          </button>
        ))}
        <label>
          <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
          <span aria-hidden="true" />
          Compare with {words[view].before}
        </label>
      </fieldset>

      <Chart
        points={points}
        source={source}
        compare={compare}
        at={at}
        value={`${fmt(people)} people ${time}`}
        onAt={setAt}
      />

      <section className={s.read}>
        <h2>What they read</h2>
        <Words values={read} />
      </section>
    </div>
  );
}
