"use client";

import { useRef, useState } from "react";
import { KINDS, type Kind, type Session, WEEK } from "./data";
import s from "./spa.module.css";

/** How far through the day a class starts, 0 at six in the morning and 1 at nine at night. */
const dayPart = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return Math.round(((h + m / 60 - 6) / 15) * 100);
};

/** Three practices and the weekly timetable they filter. */
export function Practice({ children }: { children: React.ReactNode }) {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [day, setDay] = useState(1);
  const [mine, setMine] = useState<string[]>([]);
  const week = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const shown = WEEK[day].sessions.filter((x) => kind === "all" || x.kind === kind);
  const booked = WEEK.flatMap((d) =>
    d.sessions.filter((x) => mine.includes(x.id)).map((x) => `${d.short} ${x.time}`),
  );

  function see(k: Kind) {
    setKind(k);
    // Land on the next day that has one.
    const hit = [0, 1, 2, 3, 4, 5, 6]
      .map((i) => (day + i) % 7)
      .find((i) => WEEK[i].sessions.some((x) => x.kind === k));
    if (hit !== undefined) setDay(hit);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    week.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  }

  function onTab(e: React.KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (day + move + 7) % 7;
    setDay(next);
    tabs.current[next]?.focus();
  }

  const toggle = (x: Session) =>
    setMine((now) => (now.includes(x.id) ? now.filter((i) => i !== x.id) : [...now, x.id]));

  return (
    <>
      <section className={s.practice} id="practice" aria-label="What we practise">
        {KINDS.map((k) => (
          <article key={k.id}>
            <h2>{k.title}</h2>
            <div className={s.cardPhoto}>
              {/* biome-ignore lint/performance/noImgElement: local webp sized for this card */}
              <img
                src={`/blocks/spa/${k.photo}.webp`}
                alt={k.alt}
                width={900}
                height={947}
                loading="lazy"
              />
            </div>
            <button type="button" className={s.btn} onClick={() => see(k.id)}>
              See times <Chevrons />
            </button>
          </article>
        ))}
      </section>

      {children}

      <section className={s.week} id="week" ref={week} aria-labelledby="spa-week">
        <div className={s.weekHead}>
          <h2 id="spa-week">
            <span>Pick a</span>
            <em>quiet hour.</em>
          </h2>
          <div className={s.kinds}>
            {[{ id: "all" as const, title: "everything" }, ...KINDS].map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => setKind(k.id)}
              >
                {k.title}
              </button>
            ))}
          </div>
        </div>

        <div className={s.table}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the tabs inside */}
          <div className={s.days} role="tablist" aria-label="Day" onKeyDown={onTab}>
            {WEEK.map((d, i) => (
              <button
                key={d.day}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`spa-tab-${i}`}
                aria-selected={day === i}
                aria-controls="spa-day"
                aria-label={d.day}
                tabIndex={day === i ? 0 : -1}
                onClick={() => setDay(i)}
              >
                {d.short}
              </button>
            ))}
          </div>
          <div id="spa-day" role="tabpanel" aria-labelledby={`spa-tab-${day}`}>
            <ul className={s.rows} key={`${day}${kind}`}>
              {shown.map((x) => {
                const on = mine.includes(x.id);
                const left = x.left - (on ? 1 : 0);
                return (
                  <li key={x.id}>
                    <span className={s.time}>
                      <i
                        style={{ "--at": `${dayPart(x.time)}%` } as React.CSSProperties}
                        aria-hidden
                      />
                      {x.time}
                    </span>
                    <span className={s.rowName}>
                      {x.name}
                      <small>
                        {x.mins} minutes, {left === 0 ? "full" : `${left} left`}
                      </small>
                    </span>
                    <button
                      type="button"
                      className={s.btn}
                      aria-pressed={on}
                      aria-label={`${on ? "Cancel" : "Book"} ${x.name}, ${WEEK[day].day} ${x.time}`}
                      onClick={() => toggle(x)}
                    >
                      {on ? "Booked" : "Book"}
                    </button>
                  </li>
                );
              })}
              {shown.length === 0 && (
                <li className={s.none}>
                  Nothing of that kind on {WEEK[day].day}. Try another day.
                </li>
              )}
            </ul>
          </div>
          <p className={s.mine} role="status">
            {booked.length
              ? `Your mat is out: ${booked.join(", ")}. Pay when you arrive.`
              : "Doors open fifteen minutes before each class."}
          </p>
        </div>
      </section>
    </>
  );
}

export function Chevrons() {
  return (
    <svg viewBox="0 0 14 8" width="14" height="8" aria-hidden className={s.chevrons}>
      <path d="M1 1l4 3-4 3M8 1l4 3-4 3" fill="none" stroke="currentColor" strokeWidth="1.300" />
    </svg>
  );
}
