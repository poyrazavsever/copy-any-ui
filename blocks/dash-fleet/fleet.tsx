"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import s from "./dash-fleet.module.css";
import {
  dayOf,
  END,
  LATE,
  lateness,
  vans as morning,
  nextOf,
  type Offer,
  START,
  type Stop,
  say,
  clock as time,
  without,
} from "./data";
import { Day } from "./day";
import { TownMap } from "./map";

/** Minutes of the day that pass in one second. */
const PACES = [
  { name: "Slow", value: 0.1 },
  { name: "Normal", value: 0.3 },
  { name: "Fast", value: 1 },
];

export function Fleet() {
  const [vans, setVans] = useState(morning);
  const [chosen, setChosen] = useState<string | null>(morning[0].id);
  const [stop, setStop] = useState<string | null>(null);
  const [onlyLate, setOnlyLate] = useState(false);
  const [follow, setFollow] = useState(false);
  const [running, setRunning] = useState(true);
  const [pace, setPace] = useState(0.3);
  const [now, setNow] = useState(START);
  const [said, setSaid] = useState("");
  const exact = useRef(START);
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setRunning(false);
  }, []);

  // One clock moves everything. The page only has to know it to a few seconds.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const step = (t: number) => {
      exact.current = Math.min(
        END,
        exact.current + Math.min(0.1, Math.max(0, t - last) / 1000) * pace,
      );
      last = t;
      setNow(Math.floor(exact.current * 6) / 6);
      if (exact.current >= END) setRunning(false);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, pace]);

  const days = useMemo(() => Object.fromEntries(vans.map((v) => [v.id, dayOf(v)])), [vans]);
  const rows = vans.map((v) => {
    const day = days[v.id];
    return { ...v, next: day[nextOf(day, now)], minutes: lateness(day, now) };
  });
  const late = rows.filter((v) => v.minutes >= LATE);
  const shown = onlyLate ? late : rows;
  const van = vans.find((v) => v.id === chosen);

  const choose = (id: string) => {
    setChosen(id === chosen ? null : id);
    setStop(null);
    setSaid("");
    if (id === chosen) setFollow(false);
    else if (innerWidth <= 900)
      map.current?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };
  const hand = (moved: Stop, offer: Offer) => {
    if (!van) return;
    const rest = without(van, moved);
    setVans(vans.map((v) => (v.id === van.id ? rest : v.id === offer.van.id ? offer.van : v)));
    setStop(null);
    const mine = lateness(dayOf(rest), now);
    setSaid(
      `${moved.where} is with ${offer.van.driver} now. ${van.driver}: ${say(mine).toLowerCase()}.`,
    );
  };
  const again = () => {
    exact.current = START;
    setNow(START);
    setVans(morning);
    setStop(null);
    setSaid("");
    setRunning(true);
  };

  return (
    <>
      <div className={s.stage} ref={map}>
        <TownMap
          vans={vans}
          days={days}
          chosen={chosen}
          stop={stop}
          now={now}
          clock={exact}
          follow={follow}
          running={running}
          onChoose={choose}
        />
        <div className={s.clock}>
          <button
            type="button"
            aria-label={now >= END ? "Start the morning again" : running ? "Pause" : "Go on"}
            onClick={() => (now >= END ? again() : setRunning(!running))}
          >
            {now >= END ? (
              <RotateCcw aria-hidden />
            ) : running ? (
              <Pause aria-hidden />
            ) : (
              <Play aria-hidden />
            )}
          </button>
          <b>{time(now)}</b>
          <label>
            <span className={s.hidden}>Speed</span>
            <select value={pace} onChange={(e) => setPace(Number(e.target.value))}>
              {PACES.map((p) => (
                <option key={p.name} value={p.value}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <section className={s.vans}>
        <h1>Nine vans out</h1>
        <fieldset>
          <legend className={s.hidden}>Which vans</legend>
          <button type="button" aria-pressed={!onlyLate} onClick={() => setOnlyLate(false)}>
            All {rows.length}
          </button>
          <button type="button" aria-pressed={onlyLate} onClick={() => setOnlyLate(true)}>
            Late {late.length}
          </button>
        </fieldset>
        <ul>
          {shown.map((v) => (
            <li key={v.id}>
              <button type="button" aria-pressed={v.id === chosen} onClick={() => choose(v.id)}>
                <b>{v.driver}</b>
                <span>{v.next ? v.next.where : "Round finished"}</span>
                <em data-late={v.minutes >= LATE}>{v.next ? say(v.minutes) : "Done"}</em>
              </button>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p>No van is late.</p>}
      </section>

      <Day
        van={van}
        vans={vans}
        now={now}
        stop={stop}
        said={said}
        follow={follow}
        onStop={(id) => {
          setStop(id === stop ? null : id);
          setSaid("");
        }}
        onFollow={() => setFollow(!follow)}
        onHand={hand}
      />
    </>
  );
}
