"use client";

import { Star } from "lucide-react";
import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from "react";
import { asText, clock, type DayId, days, END, pairs, plan, START, talks } from "./programme";
import s from "./two-day-conference.module.css";

const place = (from: number, to: number) =>
  ({
    "--from": (from - START) / (END - START),
    "--len": (to - from) / (END - START),
  }) as CSSProperties;
const hours = [10, 11, 12, 13, 14, 15, 16];

export function Builder() {
  const [day, setDay] = useState<DayId>("thu");
  const [stars, setStars] = useState(["chair", "maps", "button", "slow"]);
  const [text, setText] = useState(false);
  const [copied, setCopied] = useState(false);
  const flight = useRef<{ id: string; from: DOMRect } | null>(null);
  const own = useRef<HTMLDivElement>(null);
  const tally = useRef<HTMLParagraphElement>(null);

  const mine = useMemo(() => plan(stars, day), [stars, day]);
  const clashes = pairs(stars, day);
  const count = (d: DayId) => plan(stars, d).length;

  // A starred talk starts where it stands in the timetable and flies into your own column.
  useLayoutEffect(() => {
    const f = flight.current;
    flight.current = null;
    if (!f || !stars.includes(f.id)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = own.current?.querySelector<HTMLElement>(`[data-talk="${f.id}"]`);
    if (!card) return;
    let to = card.getBoundingClientRect();
    let flyer = card;
    const away = to.top > innerHeight || to.bottom < 0;
    if (away && tally.current) {
      // On a phone your day is further down, so a copy flies to the line that counts.
      to = tally.current.getBoundingClientRect();
      flyer = card.cloneNode(true) as HTMLElement;
      flyer.setAttribute("aria-hidden", "true");
      flyer.inert = true;
      Object.assign(flyer.style, {
        position: "fixed",
        inset: "auto",
        left: `${to.left}px`,
        top: `${to.top}px`,
        width: `${f.from.width}px`,
        height: `${f.from.height}px`,
        pointerEvents: "none",
      });
      own.current?.append(flyer);
    }
    const dx = f.from.left - to.left;
    const dy = f.from.top - to.top;
    const sx = away ? 1 : f.from.width / to.width;
    const lift = Math.min(70, Math.abs(dx) * 0.12 + 14);
    const run = flyer.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scaleX(${sx})`, zIndex: 9 },
        {
          transform: `translate(${dx * 0.45}px, ${dy * 0.45 - lift}px) rotate(${dx < 0 ? 2.5 : -2.5}deg)`,
          offset: 0.5,
          opacity: 1,
          zIndex: 9,
        },
        { transform: away ? "scale(0.3)" : "none", opacity: away ? 0 : 1, zIndex: 9 },
      ],
      { duration: 620, easing: "cubic-bezier(0.45, 0, 0.15, 1)" },
    );
    if (away) run.onfinish = () => flyer.remove();
  }, [stars]);

  const toggle = (id: string, card: Element | null) => {
    if (!stars.includes(id) && card) flight.current = { id, from: card.getBoundingClientRect() };
    setCopied(false);
    setStars((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  };
  const copy = async () => {
    setText(true);
    try {
      await navigator.clipboard.writeText(asText(stars));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={s.builder} id="talks" aria-labelledby="talks-title" data-day={day}>
      <div className={s.top}>
        <h2 id="talks-title">Star the talks. We tell you when they clash.</h2>
        <fieldset aria-label="Day">
          {(["thu", "fri"] as const).map((d) => (
            <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}>
              <strong>{days[d].number}</strong>
              <span>
                {days[d].name}
                <br />
                {count(d)} starred
              </span>
            </button>
          ))}
        </fieldset>
      </div>

      <div className={s.both}>
        <div className={s.plan}>
          <div className={s.rooms}>
            <div className={s.hours} aria-hidden="true">
              {hours.map((h) => (
                <span key={h} style={place(h * 60, h * 60)}>
                  {h}.00
                </span>
              ))}
            </div>
            <h3>Big room</h3>
            <h3>Small room</h3>
            <ul aria-label={`Talks on ${days[day].name}`}>
              {talks
                .filter((t) => t.day === day)
                .map((t) => {
                  const on = stars.includes(t.id);
                  return (
                    <li
                      key={t.id}
                      style={place(t.from, t.to)}
                      data-small={t.room === "Small room" || undefined}
                      data-on={on || undefined}
                    >
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={(e) => toggle(t.id, e.currentTarget.closest("li"))}
                      >
                        <span className={s.time}>
                          {clock(t.from)} <i>to {clock(t.to)}</i>
                          <i className={s.where}>, {t.room.toLowerCase()}</i>
                        </span>
                        <strong>{t.title}</strong>
                        <span>{t.who}</span>
                        <Star aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>

          <div className={s.own}>
            <h3>Your {days[day].name}</h3>
            <div ref={own} className={s.lane} data-empty={mine.length === 0 || undefined}>
              {mine.length === 0 && <p>Star a talk and it lands here.</p>}
              {mine.map((t) => (
                <article
                  key={t.id}
                  data-talk={t.id}
                  data-clash={t.clash || undefined}
                  data-lane={t.clash ? t.lane : undefined}
                  style={place(t.from, t.to)}
                >
                  <span>{clock(t.from)}</span>
                  <strong>{t.title}</strong>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className={s.result}>
          <p ref={tally} role="status">
            <strong>
              {mine.length} {mine.length === 1 ? "talk" : "talks"} on {days[day].name}
            </strong>
            <span data-clash={clashes.length > 0 || undefined}>
              {clashes.length
                ? `${clashes[0][0].title} and ${clashes[0][1].title} clash at ${clock(clashes[0][1].from)}${clashes.length > 1 ? `, and ${clashes.length - 1} more` : ""}.`
                : "No clashes."}
            </span>
          </p>
          <button type="button" className={s.solid} onClick={copy}>
            {copied ? "Copied" : "Copy as text"}
          </button>
        </div>
      </div>
      {text && (
        <textarea
          className={s.text}
          readOnly
          rows={asText(stars).split("\n").length}
          aria-label="Your two days as text"
          value={asText(stars)}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </section>
  );
}
