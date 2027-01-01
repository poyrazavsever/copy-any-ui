"use client";

import { useEffect, useRef, useState } from "react";
import { BookingForm } from "./booking-form";
import { EVENT, firstPlace, HOSTS, MOST, SEATS, seatWords } from "./event";
import s from "./event-page.module.css";
import { Table } from "./table";
import { type BookingState, useBooking } from "./use-booking";

const FREE = SEATS.filter((v) => !v.name).length;

const glide = (id: string, block: ScrollLogicalPosition) =>
  document.getElementById(id)?.scrollIntoView({
    block,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });

/** Stays at the foot of the screen while you walk along the table. */
function Bar({ b }: { b: BookingState }) {
  const find = () => {
    const place = firstPlace(b.party);
    if (!place.length) return;
    b.sit(place[0]);
    glide(`seat-${place[0]}`, "center");
  };
  return (
    <div className={s.bar}>
      <fieldset>
        <legend>How many?</legend>
        {Array.from({ length: MOST }, (_, i) => i + 1).map((n) => (
          <label key={n}>
            <input type="radio" name="party" checked={b.party === n} onChange={() => b.size(n)} />
            <span>{n}</span>
          </label>
        ))}
      </fieldset>
      <p role="status">
        {b.message ||
          (b.enough ? `Yours: ${seatWords(b.seats).replace(/^seats? /, "")}` : "Pick a free chair")}
      </p>
      {b.enough ? (
        <button type="button" className={s.main} onClick={() => glide("seat", "start")}>
          Take {b.party > 1 ? "them" : "it"}
        </button>
      ) : (
        <button type="button" className={s.main} onClick={find}>
          Find us one
        </button>
      )}
    </div>
  );
}

export function Evening() {
  const b = useBooking();
  const table = useRef<HTMLDivElement>(null);
  const [along, setAlong] = useState(true);

  useEffect(() => {
    const el = table.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setAlong(e.isIntersecting), {
      rootMargin: "-20% 0px -35% 0px",
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <main>
      <div ref={table}>
        <header className={s.hero}>
          <h1>{EVENT.title}</h1>
          <div className={s.when}>
            <p>
              {EVENT.day}
              <br />
              18:30 to 22:00
            </p>
          </div>
          <div className={s.where}>
            <p>
              {EVENT.place}
              <br />
              {b.booked ? FREE - b.party : FREE} of {SEATS.length} seats free
            </p>
          </div>
        </header>
        <Table b={b} />
      </div>

      <section id="seat" className={s.seatSection} aria-label="Your seat">
        <BookingForm b={b} />
      </section>

      <section className={s.know} aria-label="Good to know">
        <div>
          <h2>If it rains</h2>
          <p>
            The same table, in the school hall at number 12. Same seats, same neighbours. We decide
            on Friday at noon and write to everybody who has a chair.
          </p>
        </div>
        <div>
          <h2>Getting here</h2>
          <p>
            Hazel Row is closed to cars from four. The number 9 bus stops at the corner. Bicycles
            lean on the school wall. The whole street is flat, with no steps.
          </p>
        </div>
        <div>
          <h2>Who runs it</h2>
          <ul>
            {HOSTS.map((h) => (
              <li key={h.name}>
                <b>{h.name}</b>
                <span>
                  {h.does}, {h.at}
                </span>
              </li>
            ))}
          </ul>
          <a href={`mailto:${EVENT.mail}`}>{EVENT.mail}</a>
        </div>
      </section>
      {along && !b.booked ? <Bar b={b} /> : null}
    </main>
  );
}
