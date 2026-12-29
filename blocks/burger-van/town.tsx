"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./burger-van.module.css";
import { type DayId, MONTH, TODAY, WEEK } from "./data";
import {
  at,
  findWay,
  hatchSide,
  layTrack,
  type Point,
  pointOn,
  STOPS,
  TOWN,
  type Track,
} from "./streets";
import { TownDrawing } from "./town-drawing";

const TOP_SPEED = 640;
const PULL = 900;

type Trip = { track: Track; way: string[]; done: number };

/** Where the van is, kept outside React because it changes on every frame. */
type Van = { spot: Point; angle: number; speed: number; node: string; from: string; trip?: Trip };

const START: Van = { spot: at(TODAY), angle: 90, speed: 0, node: TODAY, from: "i" };

const place = (v: Van) =>
  `translate(${v.spot.x.toFixed(2)} ${v.spot.y.toFixed(2)}) rotate(${v.angle.toFixed(2)})`;

export function Town() {
  const [picked, setPicked] = useState<DayId>(TODAY);
  const [parked, setParked] = useState(true);
  const [side, setSide] = useState<1 | -1>(hatchSide(START.angle, STOPS[TODAY].face));
  const van = useRef<Van>({ ...START });
  const vanEl = useRef<SVGGElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const paint = () => {
    const v = van.current;
    vanEl.current?.setAttribute("transform", place(v));
    mapEl.current?.style.setProperty("--x", String(v.spot.x / TOWN.w));
    mapEl.current?.style.setProperty("--y", String(v.spot.y / TOWN.h));
  };

  const arrive = (id: DayId) => {
    const v = van.current;
    v.node = id;
    v.speed = 0;
    v.trip = undefined;
    setSide(hatchSide(v.angle, STOPS[id].face));
    setParked(true);
  };

  const drive = (id: DayId) => {
    if (id === picked) return;
    setPicked(id);
    setParked(false);
    cancelAnimationFrame(frame.current);
    const v = van.current;

    // On the road already: carry on to the next corner and take the new way from there.
    let way: string[];
    let corners: Point[];
    if (v.trip) {
      const { way: old, track, done } = v.trip;
      const k = Math.max(
        1,
        track.marks.findIndex((m) => m > done),
      );
      const next = old[k] as string;
      const last = old[k - 1] as string;
      way = [last, ...findWay(next, last, id)];
      corners = [v.spot, ...way.slice(1).map(at)];
    } else {
      way = findWay(v.node, v.from, id);
      corners = way.map(at);
    }
    const track = layTrack(corners);
    const trip: Trip = { track, way, done: 0 };
    v.trip = trip;

    const settle = () => {
      const end = pointOn(track, track.length);
      const before = pointOn(track, track.length - 20);
      v.spot = end;
      v.angle = (Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI;
      v.from = way[way.length - 2] ?? v.from;
      paint();
      arrive(id);
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return settle();

    // A stopped van waits a moment for the hatch to fold away.
    let wait = v.speed > 0 ? 0 : 0.24;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      wait -= dt;
      if (wait <= 0) {
        const left = track.length - trip.done;
        v.speed = Math.min(TOP_SPEED, v.speed + PULL * dt, Math.sqrt(2 * PULL * left) + 6);
        trip.done += v.speed * dt;
        if (trip.done >= track.length - 0.4) return settle();
        const nose = pointOn(track, trip.done + 26);
        const tail = pointOn(track, trip.done - 26);
        v.spot = pointOn(track, trip.done);
        const want = (Math.atan2(nose.y - tail.y, nose.x - tail.x) * 180) / Math.PI;
        const turn = ((((want - v.angle) % 360) + 540) % 360) - 180;
        v.angle += turn * (1 - Math.exp(-dt * 22));
        paint();
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const day = WEEK.find((d) => d.id === picked) as (typeof WEEK)[number];
  const when = day.id === TODAY ? "today" : day.long;

  return (
    <section className={s.town} aria-labelledby="where">
      <h1 id="where" className={s.where}>
        {day.line} {when}
      </h1>

      <div
        ref={mapEl}
        className={s.map}
        style={{ "--x": START.spot.x / TOWN.w, "--y": START.spot.y / TOWN.h } as CSSProperties}
      >
        <div className={s.window}>
          <TownDrawing
            vanRef={vanEl}
            vanAt={place(START)}
            side={side}
            parked={parked}
            sign={STOPS[picked].sign}
            words={day.hours || "Day off"}
            onPick={drive}
          />
        </div>
      </div>

      <div className={s.week}>
        <ul>
          {WEEK.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                aria-pressed={d.id === picked}
                aria-label={`${d.long} ${d.date} ${MONTH}${d.id === TODAY ? ", today" : ""}: ${d.place}, ${d.hours || "closed"}`}
                onClick={() => drive(d.id)}
              >
                <span className={s.dayName}>
                  {d.short} <b>{d.date}</b>
                </span>
                <span className={s.dayPlace}>{d.place}</span>
                <span className={s.dayHours}>{d.hours || "Closed"}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.spot} aria-live="polite">
          <span>
            <b>
              {when === "today" ? "Today" : `${day.long} ${day.date} ${MONTH}`}
              {day.hours ? `, ${day.hours}` : ", closed"}
            </b>{" "}
            {day.street}
          </span>
          <a href="#menu">See the menu</a>
        </p>
      </div>
    </section>
  );
}
