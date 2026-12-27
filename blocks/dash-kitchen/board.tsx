"use client";

import { Pause, Play, Undo2 } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import s from "./dash-kitchen.module.css";
import {
  dishes,
  hhmm,
  isDone,
  type Kitchen,
  kitchen,
  menu,
  mss,
  nextUp,
  openKitchen,
  stations,
  undoText,
} from "./kitchen";
import { Rail } from "./rail";
import { Spike, throwOnSpike } from "./spike";
import { Times } from "./times";

const speeds = [1, 10, 40];

/** Says once what changed on the rail, for people who do not see it. */
function useNews(k: Kitchen) {
  const [news, setNews] = useState("");
  const known = useRef(new Map(k.rail.map((t) => [t.id, isDone(t, k.now)])));
  useEffect(() => {
    const words: string[] = [];
    for (const t of k.rail) {
      const done = isDone(t, k.now);
      if (!known.current.has(t.id)) words.push(`New ticket, table ${t.table}`);
      else if (done && !known.current.get(t.id)) words.push(`Table ${t.table} is ready`);
      known.current.set(t.id, done);
    }
    if (words.length > 0) setNews(words.join(". "));
  }, [k]);
  return news;
}

export function Board() {
  const [k, send] = useReducer(kitchen, null, openKitchen);
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);
  const [picked, setPicked] = useState(() => k.rail.find((t) => !t.begun && !t.held)?.id ?? 0);
  const [flying, setFlying] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const news = useNews(k);

  /* The clock of the demo. It waits while nobody can see it. */
  useEffect(() => {
    if (!running) return;
    let seen = true;
    const beat = speed === 1 ? 1000 : 100;
    const timer = setInterval(() => {
      if (seen && !document.hidden) send({ do: "run", seconds: (speed * beat) / 1000 });
    }, beat);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    if (root.current) watch.observe(root.current);
    return () => {
      clearInterval(timer);
      watch.disconnect();
    };
  }, [running, speed]);

  const bump = useCallback((id: number, paper: HTMLElement) => {
    setFlying((n) => n + 1);
    throwOnSpike(paper, root.current, () => setFlying((n) => n - 1));
    send({ do: "bump", id });
  }, []);

  const next = nextUp(k);
  const wait = next ? next.start - k.now : 0;
  const undo = undoText(k);
  const chosen = k.rail.find((t) => t.id === picked);

  return (
    <div ref={root} className={s.screen}>
      <header className={s.top}>
        <h1 className={s.next}>
          {next ? (
            <>
              <span className={s.nextDish}>{next.dish}</span>{" "}
              <span>for {next.ticket.table} in</span>{" "}
              <span className={s.nextTime} data-soon={wait <= 60 || undefined}>
                {mss(wait)}
              </span>
            </>
          ) : (
            "Nothing waits to go on"
          )}
        </h1>
        <div className={s.clock}>
          <p className={s.time}>
            <span className={s.hidden}>Kitchen time </span>
            {hhmm(k.now)}
            <span className={s.seconds}>{String(k.now % 60).padStart(2, "0")}</span>
          </p>
          <button
            type="button"
            className={s.pause}
            onClick={() => setRunning((on) => !on)}
            aria-label={running ? "Pause the clock" : "Start the clock"}
          >
            {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
          <fieldset className={s.speeds}>
            <legend className={s.hidden}>Speed of the clock</legend>
            {speeds.map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="dash-kitchen-speed"
                  checked={speed === n}
                  onChange={() => {
                    setSpeed(n);
                    setRunning(true);
                  }}
                />
                <span>{n}×</span>
              </label>
            ))}
          </fieldset>
        </div>
      </header>

      <Rail k={k} send={send} picked={picked} pick={setPicked} bump={bump} />

      <div className={s.spikeSide}>
        <Spike papers={k.done - flying} />
        <p className={s.doneCount}>
          <strong>{k.done}</strong> tickets out
        </p>
        <button
          type="button"
          className={s.undo}
          disabled={!undo}
          onClick={() => send({ do: "undo" })}
        >
          <Undo2 aria-hidden="true" />
          <span>
            Undo<span className={s.undoWhat}>{undo && ` ${undo.toLowerCase()}`}</span>
          </span>
        </button>
      </div>

      <Times k={k} chosen={chosen} pick={setPicked} />

      <section className={s.out} aria-labelledby="dash-kitchen-out">
        <h2 id="dash-kitchen-out">Anything run out?</h2>
        <div className={s.dishes}>
          {stations.flatMap((st) =>
            dishes
              .filter((d) => menu[d].at === st.id)
              .map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={k.soldOut.includes(d)}
                  onClick={() => send({ do: "out", dish: d })}
                >
                  {d}
                </button>
              )),
          )}
        </div>
      </section>
      <p className={s.hidden} aria-live="polite">
        {news}
      </p>
    </div>
  );
}
