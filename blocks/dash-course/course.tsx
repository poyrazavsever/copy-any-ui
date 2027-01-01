"use client";

import { Check, Lock } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { CheckUp } from "./check-up";
import s from "./dash-course.module.css";
import { AIM, DONE, firstNotes, lessons, TODAY, week } from "./data";
import { Notes } from "./notes";
import { Player } from "./player";

export function Course() {
  /** How many lessons are done. The one after them is open, the rest is locked. */
  const [done, setDone] = useState(DONE);
  const [now, setNow] = useState(DONE);
  /** Where each lesson stands, and how much of it was really played, in seconds. */
  const [times, setTimes] = useState<Record<number, number>>({ [DONE]: 372 });
  const [heard, setHeard] = useState<Record<number, number>>({ [DONE]: 372 });
  const [playing, setPlaying] = useState(false);
  const [notes, setNotes] = useState(firstNotes);
  const [place, setPlace] = useState(false);
  const [moving, setMoving] = useState(false);
  const change = useRef(0);

  const lesson = lessons[now];
  const length = lesson.minutes * 60;
  const time = times[now] ?? 0;
  const seek = (to: number) =>
    setTimes((all) => ({ ...all, [now]: Math.min(length, Math.max(0, to)) }));

  const open = (i: number) => {
    clearTimeout(change.current);
    setMoving(false);
    setPlaying(false);
    setNow(i);
  };
  const finish = () => {
    setPlaying(false);
    if (now < done) {
      // Only the last one can be taken back, so the path stays in order.
      if (now === done - 1) setDone(now);
      return;
    }
    setDone(now + 1);
    if (now + 1 === lessons.length) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMoving(true);
    change.current = window.setTimeout(() => open(now + 1), still ? 400 : 1500);
  };
  useEffect(() => () => clearTimeout(change.current), []);

  const play = (seconds: number) => {
    const to = Math.min(length, time + seconds);
    seek(to);
    setHeard((all) => ({ ...all, [now]: Math.min(length, (all[now] ?? 0) + to - time) }));
    if (to === length) {
      setPlaying(false);
      if (now === done) finish();
    }
  };

  // A lesson that is done counts in full, an open one as far as it was played.
  const evenings = week.map((w, i) => ({
    day: w.day,
    minutes:
      w.lessons.reduce((a, l) => a + lessons[l].minutes, 0) +
      (i === TODAY
        ? lessons.reduce(
            (a, l, n) =>
              n < DONE ? a : a + (n < done ? l.minutes : Math.floor((heard[n] ?? 0) / 60)),
            0,
          )
        : 0),
  }));
  const total = evenings.reduce((a, e) => a + e.minutes, 0);

  return (
    <>
      <header className={s.head}>
        <h1>Bind a book by hand</h1>
        <p>An evening course with Halina Brzezicka</p>
      </header>

      <Player
        key={now}
        number={now + 1}
        lesson={lesson}
        time={time}
        playing={playing}
        state={now < done ? "done" : "open"}
        last={now === done - 1}
        moving={moving}
        onPlaying={setPlaying}
        onTime={play}
        onSeek={seek}
        onFinish={finish}
      />

      <nav className={s.path} aria-label="Lessons">
        <p>
          {done} of {lessons.length} lessons done
        </p>
        <ol style={{ "--reach": Math.min(done, lessons.length - 1) } as CSSProperties}>
          {lessons.map((l, i) => {
            const state = i < done ? "done" : i === done ? "open" : "locked";
            return (
              <li key={l.title} data-state={state}>
                <button
                  type="button"
                  disabled={state === "locked"}
                  aria-current={i === now ? "step" : undefined}
                  onClick={() => open(i)}
                >
                  <span className={s.stop}>
                    {state === "done" && <Check aria-hidden />}
                    {state === "locked" && <Lock aria-hidden />}
                  </span>
                  <span className={s.title}>{l.title}</span>
                  <span className={s.long}>{l.minutes} min</span>
                  <span className={s.hidden}>
                    {state === "done" ? "done" : state === "open" ? "next" : "locked"}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <aside className={s.side}>
        <section className={s.week}>
          <h2>This week</h2>
          <p role="status">
            <strong>{total}</strong>
            {total < AIM ? `of ${AIM} minutes` : `min, aim of ${AIM} reached`}
          </p>
          <ol>
            {evenings.map((e, i) => (
              <li key={e.day} data-today={i === TODAY}>
                <b>{e.day}</b>
                <span className={s.evening} aria-hidden="true">
                  <i style={{ "--part": Math.min(1, e.minutes / 40) } as CSSProperties} />
                </span>
                <span>{e.minutes ? `${e.minutes} min` : i < TODAY ? "none" : ""}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className={s.live}>
          <h2>Live class tomorrow</h2>
          <p>
            Friday 7 May, 19:30
            <br />
            Bring the sections you have sewn.
          </p>
          <button type="button" aria-pressed={place} onClick={() => setPlace(!place)}>
            {place && <Check aria-hidden />}
            {place ? "Your place is kept" : "Keep me a place"}
          </button>
        </section>
      </aside>

      <div className={s.work}>
        <Notes
          notes={notes.filter((n) => n.lesson === now)}
          time={time}
          onAdd={(text) =>
            setNotes([
              ...notes,
              { id: Math.max(0, ...notes.map((n) => n.id)) + 1, lesson: now, at: time, text },
            ])
          }
          onRemove={(id) => setNotes(notes.filter((n) => n.id !== id))}
          onJump={seek}
        />
        <CheckUp key={lesson.title} questions={lesson.check} />
      </div>
    </>
  );
}
