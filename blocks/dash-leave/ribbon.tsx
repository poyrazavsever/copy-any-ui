import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./dash-leave.module.css";
import {
  bankHolidays,
  dayText,
  isWork,
  kinds,
  type Leave,
  longDay,
  ME,
  type Person,
  range,
  rangeText,
  split,
  TODAY,
  teams,
  weekday,
  workDays,
  YEAR,
} from "./data";
import type { Span } from "./planner";

const place = (from: number, to: number) => ({ "--at": from, "--long": to - from + 1 });
const clamp = (d: number) => Math.max(TODAY, Math.min(YEAR - 1, d));
const dayCount = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export function Ribbon({
  people,
  leaves,
  start,
  chosen,
  draft,
  onChoose,
  onDraft,
}: {
  people: Person[];
  leaves: Leave[];
  start: number;
  chosen: string;
  draft: Span | null;
  onChoose: (id: string) => void;
  onDraft: (span: Span | null) => void;
}) {
  const days = range(start, start + 41);
  const own = useRef<HTMLButtonElement>(null);
  /** The day where the hand went down, or where the arrow keys began. */
  const anchor = useRef<number | null>(null);
  const head = useRef(TODAY + 1);

  const dayAt = (x: number) => {
    const el = own.current;
    if (!el) return TODAY;
    const box = el.getBoundingClientRect();
    const span = Number(getComputedStyle(el).getPropertyValue("--span"));
    return clamp(
      start + Math.max(0, Math.min(span - 1, Math.floor(((x - box.left) / box.width) * span))),
    );
  };
  const draw = (a: number, b: number) => onDraft({ from: Math.min(a, b), to: Math.max(a, b) });

  const press = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    anchor.current = dayAt(e.clientX);
    head.current = anchor.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    onChoose(ME);
    // A finger may only be scrolling past: it draws once it moves sideways.
    if (e.pointerType !== "touch") draw(anchor.current, anchor.current);
  };
  const pull = (e: PointerEvent) => {
    if (anchor.current === null) return;
    const day = dayAt(e.clientX);
    if (day === head.current && draft) return;
    head.current = day;
    draw(anchor.current, day);
  };
  const steer = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (e.key === "Escape") onDraft(null);
    if (!by) return;
    e.preventDefault();
    const day = draft ? clamp(head.current + by) : clamp(Math.max(start, TODAY + 1));
    if (!e.shiftKey || anchor.current === null || !draft) anchor.current = day;
    head.current = day;
    draw(anchor.current, day);
  };

  const awayOn = (d: number) =>
    people.filter((p) =>
      leaves.some((l) => l.who === p.id && l.state === "approved" && l.from <= d && l.to >= d),
    ).length;

  return (
    <div className={s.ribbon} style={{ "--start": start } as CSSProperties}>
      <div className={s.scale} aria-hidden="true">
        {days.map((d) => (
          <span
            key={d}
            data-off={!isWork(d)}
            data-today={d === TODAY}
            data-out={d < 0 || d >= YEAR}
          >
            {weekday(d) === 0 && <b>{d < 0 ? "2026" : dayText(d)}</b>}
            <i>{d >= 0 && d < YEAR && split(d).day}</i>
          </span>
        ))}
      </div>

      <div className={s.rows}>
        <div className={s.stripes} aria-hidden="true">
          {days.map((d) => (
            <span
              key={d}
              data-off={!isWork(d)}
              data-monday={weekday(d) === 0}
              title={bankHolidays.get(d)}
            />
          ))}
          <span
            className={s.now}
            style={{ "--at": TODAY } as CSSProperties}
            data-seen={TODAY >= start && TODAY < start + 42}
          />
        </div>

        {teams.map((t) => {
          const members = people.filter((p) => p.team === t);
          if (!members.length) return null;
          return (
            <section key={t} className={s.team} style={{ flexGrow: members.length }}>
              <h2 className={s.hidden}>{t}</h2>
              {members.map((p, i) => (
                <div key={p.id} className={s.row} data-chosen={chosen === p.id}>
                  <button
                    type="button"
                    className={s.name}
                    aria-pressed={chosen === p.id}
                    onClick={() => onChoose(p.id)}
                  >
                    <b>
                      {p.name.split(" ")[0]} <span>{p.name.split(" ").slice(1).join(" ")}</span>
                    </b>
                    <small>{p.id === ME ? "You" : i === 0 ? t : ""}</small>
                  </button>
                  <div className={s.lane} data-own={p.id === ME}>
                    {p.id === ME && (
                      <button
                        ref={own}
                        type="button"
                        className={s.own}
                        aria-label={
                          draft
                            ? `${longDay(draft.from)} to ${longDay(draft.to)}, ${dayCount(workDays(draft.from, draft.to))}`
                            : "Your days. Arrow keys choose a day, Shift and arrow keys make it longer"
                        }
                        onPointerDown={press}
                        onPointerMove={pull}
                        onPointerUp={() => {
                          anchor.current = draft ? anchor.current : null;
                        }}
                        onLostPointerCapture={() => {
                          anchor.current = null;
                        }}
                        onKeyDown={steer}
                      >
                        {!draft && <span>Drag over the days you want</span>}
                      </button>
                    )}
                    {leaves
                      .filter((l) => l.who === p.id)
                      .map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          className={s.bar}
                          data-kind={l.kind}
                          data-state={l.state}
                          data-seen={l.to >= start && l.from < start + 42}
                          style={place(l.from, l.to) as CSSProperties}
                          aria-label={`${p.name}, ${kinds[l.kind]}, ${rangeText(l.from, l.to)}, ${dayCount(workDays(l.from, l.to))}${l.state === "asked" ? ", waiting for an answer" : ""}`}
                          onClick={() => onChoose(p.id)}
                        >
                          <span className={s.fill} />
                        </button>
                      ))}
                    {p.id === ME && draft && (
                      <span
                        className={s.draft}
                        style={place(draft.from, draft.to) as CSSProperties}
                        aria-hidden="true"
                      >
                        {workDays(draft.from, draft.to)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>

      <div className={s.count}>
        <p>Away</p>
        <div aria-hidden="true">
          {days.map((d) => (
            <span key={d}>{isWork(d) && d >= 0 && d < YEAR ? awayOn(d) || "" : ""}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
