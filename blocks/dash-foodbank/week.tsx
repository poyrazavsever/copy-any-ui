"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./dash-foodbank.module.css";
import {
  days,
  firstSeats,
  hours,
  initials,
  jobOf,
  jobs,
  type Person,
  people,
  reason,
  type Seat,
} from "./data";
import { Food } from "./food";
import { Helpers } from "./helpers";
import { Roll } from "./roll";

const TODAY = 3;
const nextOpen = (seats: Seat[], day?: number) =>
  seats.find((x) => !x.who && !x.asked.length && (day === undefined || x.day === day));
const byId = (id: string | null) => people.find((p) => p.id === id) as Person;

export function Week() {
  const [seats, setSeats] = useState<Seat[]>(firstSeats);
  const [chosen, setChosen] = useState("drive51");
  const [day, setDay] = useState(5);
  const [news, setNews] = useState("");
  const [drag, setDrag] = useState<{
    who: string;
    x: number;
    y: number;
    over: string | null;
  } | null>(null);
  const grab = useRef<{ who: string; x: number; y: number } | null>(null);
  const side = useRef<HTMLElement>(null);
  const waits = useRef<ReturnType<typeof setTimeout>[]>([]);
  const latest = useRef(seats);
  useEffect(() => {
    latest.current = seats;
  }, [seats]);
  useEffect(() => () => waits.current.forEach(clearTimeout), []);

  const seat = seats.find((x) => x.id === chosen) as Seat;
  const open = (d?: number) =>
    seats.filter((x) => !x.who && (d === undefined || x.day === d)).length;
  const set = (id: string, next: Partial<Seat>) =>
    setSeats((all) => all.map((x) => (x.id === id ? { ...x, ...next } : x)));

  const pick = (x: Seat) => {
    setChosen(x.id);
    setDay(x.day);
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    side.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  };
  const place = (who: string, id: string) => {
    const to = seats.find((x) => x.id === id);
    if (!to) return;
    const p = byId(who);
    const no = to.who ? "This place is taken" : reason(p, to, seats);
    if (no) return setNews(`${p.name} was not placed. ${no}.`);
    set(id, { who, asked: [] });
    setChosen(id);
    setNews(`${p.name} helps on ${days[to.day]}, ${jobOf(to.job).name.toLowerCase()}.`);
  };
  /** Connect your messages here. In this sample the first person says yes after a moment. */
  const ask = (who: string[]) => {
    const id = chosen;
    set(id, { asked: who });
    setNews("");
    waits.current.push(
      setTimeout(() => {
        const at = latest.current.find((x) => x.id === id);
        if (!at || at.who) return;
        const yes = who.find((w) => !reason(byId(w), at, latest.current)) ?? null;
        set(id, { who: yes, asked: [] });
        const rest = who.length > 1 ? " The others get a thank you." : "";
        setNews(yes ? `${yes} said yes.${rest}` : "Nobody has time then any more.");
      }, 2200),
    );
  };

  const seatAt = (e: PointerEvent) =>
    document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-seat]")?.dataset
      .seat ?? null;
  const start = (e: PointerEvent, who: string) => {
    if (e.button || e.pointerType !== "mouse") return;
    grab.current = { who, x: e.clientX, y: e.clientY };
  };
  const dragged = drag ? byId(drag.who) : null;

  return (
    <div
      className={s.week}
      data-dragging={drag !== null}
      onPointerMove={(e) => {
        const g = grab.current;
        if (!g || (!drag && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7)) return;
        if (!drag) e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ who: g.who, x: e.clientX, y: e.clientY, over: seatAt(e) });
      }}
      onPointerUp={() => {
        if (drag?.over) place(drag.who, drag.over);
        grab.current = null;
        setDrag(null);
      }}
      onPointerCancel={() => {
        grab.current = null;
        setDrag(null);
      }}
    >
      <header className={s.top}>
        <p>
          <Roll>{String(open())}</Roll>
        </p>
        <h1>
          {open() === 1 ? "place is" : "places are"} open this week
          <span>
            {open(5) ? `${open(5)} of them on Saturday` : "Saturday is full, thank you all"}
          </span>
        </h1>
        <p role="status">{news || "Thornby Lane Food Bank"}</p>
      </header>

      <section className={s.plan} aria-label="The week, jobs and places">
        <div className={s.days}>
          {days.map((name, d) => (
            <button
              key={name}
              type="button"
              aria-pressed={day === d}
              onClick={() => {
                setDay(d);
                const next = nextOpen(seats, d);
                if (next) setChosen(next.id);
              }}
            >
              <b>{name}</b>
              <span>
                {open(d) ? `${open(d)} open` : "full"}
                {d === TODAY && ", today"}
              </span>
            </button>
          ))}
        </div>
        {jobs.map((job) => (
          <div key={job.id} className={s.job}>
            <h2>
              {job.name}
              <span>{hours(job)}</span>
            </h2>
            {days.map((name, d) => {
              const here = seats.filter((x) => x.job === job.id && x.day === d);
              return (
                <ul key={name} data-day={day === d} aria-label={`${job.name}, ${name}`}>
                  {here.map((x, i) => {
                    const state = x.who ?? (x.asked.length ? "asked, no answer yet" : "open");
                    return (
                      <li key={x.id}>
                        <button
                          type="button"
                          className={s.seat}
                          data-seat={x.id}
                          data-state={x.who ? "taken" : x.asked.length ? "asked" : "open"}
                          data-fits={dragged !== null && !x.who && !reason(dragged, x, seats)}
                          data-over={drag?.over === x.id}
                          aria-pressed={chosen === x.id}
                          aria-label={`${job.name}, ${name}, place ${i + 1}: ${state}`}
                          title={x.who ?? undefined}
                          onClick={() => pick(x)}
                        >
                          {x.who && <i>{initials(x.who)}</i>}
                        </button>
                      </li>
                    );
                  })}
                  {here.length === 0 && <li className={s.closed}>closed</li>}
                </ul>
              );
            })}
          </div>
        ))}
      </section>

      <section ref={side} className={s.side} aria-label="Who could help">
        <Helpers
          key={`${seat.id}${seat.who}`}
          seat={seat}
          seats={seats}
          onPlace={(who) => place(who, seat.id)}
          onAsk={ask}
          onCancel={() => {
            setNews(`${seat.who} cannot come. The place is open again.`);
            set(seat.id, { who: null });
          }}
          onGrab={start}
        />
      </section>

      <Food />

      {drag && dragged && (
        <i
          className={s.ghost}
          aria-hidden="true"
          style={{ transform: `translate(${drag.x - 24}px, ${drag.y - 24}px)` }}
        >
          {initials(dragged.name)}
        </i>
      )}
    </div>
  );
}
