"use client";

import { ArrowRight, CalendarDays, Tag } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { flushSync } from "react-dom";
import { goTo, usePlan } from "./plan-context";
import s from "./travel.module.css";
import { kinds, pounds, trips } from "./trips";

const SHAPES = ["wide", "half", "wide", "tile", "tile", "half", "wide", "tile", "tile", "wide"];

/** A mosaic that lays itself out again for every filter; the browser moves each card to its new place. */
export function Journeys() {
  const [kind, setKind] = useState("All");
  const [all, setAll] = useState(false);
  const { choose } = usePlan();
  const shown =
    kind === "All" ? trips.slice(0, all ? 10 : 5) : trips.filter((t) => t.kind === kind);

  const change = (run: () => void) => {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      run();
      return;
    }
    document.startViewTransition(() => flushSync(run));
  };

  return (
    <section className={s.journeys} id="journeys" aria-labelledby="journeys-title">
      <fieldset className={s.filters}>
        <legend>Show</legend>
        {kinds.map((k) => (
          <label key={k}>
            <input
              type="radio"
              name="kind"
              checked={k === kind}
              onChange={() => change(() => setKind(k))}
            />
            {k}
          </label>
        ))}
      </fieldset>
      <div className={s.journeysHead}>
        <h2 id="journeys-title">
          {kind === "All" ? "Roads open this year" : `${kind}, this year`}
        </h2>
        <button
          type="button"
          className={s.outline}
          onClick={() =>
            change(() => {
              setAll(kind !== "All" || !all);
              setKind("All");
            })
          }
        >
          {kind === "All" && all ? "Show fewer" : "All ten trips"}
          <ArrowRight aria-hidden />
        </button>
      </div>
      <ul className={s.mosaic}>
        {shown.map((t, i) => {
          const shape = SHAPES[i];
          return (
            <li
              key={t.id}
              data-shape={shape}
              style={{ viewTransitionName: `trip-${t.id}` } as CSSProperties}
            >
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img
                src={`/blocks/travel/${t.id}.webp`}
                alt={t.alt}
                width={t.size[0]}
                height={t.size[1]}
                style={t.id === "barn" ? { objectPosition: "90% 50%" } : undefined}
                loading="lazy"
              />
              <div>
                <h3>{t.name}</h3>
                <p>
                  <CalendarDays aria-hidden />
                  {t.days} days
                </p>
                <p>
                  <Tag aria-hidden />
                  {pounds(t.price)}
                </p>
                <button
                  type="button"
                  className={i % 2 ? s.outline : s.button}
                  aria-label={`Take a seat on ${t.name}`}
                  onClick={() => {
                    choose(t.id);
                    goTo("plan");
                  }}
                >
                  Take a seat
                  <ArrowRight aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
