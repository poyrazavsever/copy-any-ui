"use client";

import { Minus, Play, Plus, Square } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { type Opening, openings } from "./music";
import s from "./music-school.module.css";
import { strike } from "./sound";
import { useSchool } from "./state";

const programme: { id: Opening; at: string; title: string; by: string; pace: number }[] = [
  {
    id: "frere",
    at: "15:00",
    title: "Frère Jacques",
    by: "Everyone under eight, in four groups",
    pace: 2.2,
  },
  {
    id: "star",
    at: "15:10",
    title: "Ah! vous dirai-je, maman",
    by: "Violins, eighth size to half",
    pace: 2.2,
  },
  {
    id: "elise",
    at: "15:25",
    title: "Für Elise",
    by: "Four pianists, one after another",
    pace: 2.9,
  },
  {
    id: "green",
    at: "16:00",
    title: "Greensleeves",
    by: "Guitars, and Ruth on clarinet",
    pace: 3.2,
  },
  { id: "joy", at: "16:15", title: "Ode to Joy", by: "Trumpets, windows closed", pace: 2.4 },
  {
    id: "saints",
    at: "16:30",
    title: "When the Saints Go Marching In",
    by: "The whole school, drums at the back",
    pace: 3.2,
  },
];
const SEATS = 34;

export function Concert() {
  const { sound, setSound } = useSchool();
  const [playing, setPlaying] = useState<Opening | null>(null);
  const [seats, setSeats] = useState(2);
  const [kept, setKept] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const loud = useRef(sound);
  loud.current = sound;

  // One opening at a time. The holes light up as they are played.
  useEffect(() => {
    if (!playing) return;
    const row = list.current?.querySelector(`[data-tune="${playing}"]`);
    const holes = [...(row?.querySelectorAll("[data-n]") ?? [])];
    const notes = openings[playing];
    const beat = 1000 / (programme.find((p) => p.id === playing)?.pace ?? 2);
    const timers = notes.flatMap((n, i) => [
      setTimeout(
        () => {
          holes[i]?.setAttribute("data-on", "");
          if (loud.current) strike(n.key, (n.long * beat) / 1000, 0.55);
        },
        120 + n.at * beat,
      ),
      setTimeout(() => holes[i]?.removeAttribute("data-on"), 120 + (n.at + n.long * 0.86) * beat),
    ]);
    const last = notes[notes.length - 1];
    timers.push(setTimeout(() => setPlaying(null), 400 + (last.at + last.long) * beat));
    return () => {
      timers.forEach(clearTimeout);
      for (const h of holes) h.removeAttribute("data-on");
    };
  }, [playing]);

  return (
    <section className={s.concert} id="concert" aria-labelledby="concert-title">
      <div className={s.concertHead}>
        <h2 id="concert-title">Spring concert, wrong notes included</h2>
        <p>
          Saturday 20 March 2027 in the hall behind the school. Doors at 14:30, cake at 15:40, home
          by five.
        </p>
      </div>
      <ol className={s.programme} ref={list}>
        {programme.map((p) => {
          const notes = openings[p.id];
          const last = notes[notes.length - 1];
          const whole = last.at + last.long;
          const low = Math.min(...notes.map((n) => n.key));
          const span = Math.max(...notes.map((n) => n.key)) - low;
          const on = playing === p.id;
          return (
            <li key={p.id} data-tune={p.id} data-on={on || undefined}>
              <time>{p.at}</time>
              <div>
                <h3>{p.title}</h3>
                <p>{p.by}</p>
              </div>
              <div className={s.miniRoll} aria-hidden="true">
                {notes.map((n, i) => (
                  <i
                    key={n.at}
                    data-n={i}
                    style={
                      {
                        "--l": n.at / whole,
                        "--w": (n.long * 0.86) / whole,
                        "--y": span ? (n.key - low) / span : 0,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label={on ? `Stop ${p.title}` : `Hear how ${p.title} starts`}
                onClick={() => {
                  if (!on) setSound(true);
                  setPlaying(on ? null : p.id);
                }}
              >
                {on ? (
                  <Square aria-hidden="true" fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play aria-hidden="true" fill="currentColor" strokeWidth={0} />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <div className={s.seats} aria-live="polite">
        {kept ? (
          <>
            <p>
              {seats === 1 ? "One seat is" : `${seats} seats are`} kept under your coat. Give your
              name at the door.
            </p>
            <button type="button" className={s.quiet} onClick={() => setKept(false)}>
              Change that
            </button>
          </>
        ) : (
          <>
            <p>Free for everybody. {SEATS} of 90 seats are left.</p>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label="One seat less"
                disabled={seats === 1}
                onClick={() => setSeats(seats - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-label="Seats">{seats}</output>
              <button
                type="button"
                aria-label="One seat more"
                disabled={seats === 8}
                onClick={() => setSeats(seats + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
            <button type="button" className={s.button} onClick={() => setKept(true)}>
              Keep {seats === 1 ? "a seat" : `${seats} seats`}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
