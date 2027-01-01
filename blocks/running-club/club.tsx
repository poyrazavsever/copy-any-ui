"use client";

import { Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./running-club.module.css";
import { clock, MAP, PACES, PEOPLE, perKm, ROUTES, START } from "./town";
import { TownMap } from "./town-map";

const RUN_SPEED = 4.5; /* minutes of running in one second of the demo */
const PROFILE_TOP = 100;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const list = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];

export function Club() {
  const [routeAt, setRouteAt] = useState(1);
  const [paceAt, setPaceAt] = useState(1);
  const [drawn, setDrawn] = useState(1);
  const [pos, setPos] = useState(0);
  const [running, setRunning] = useState(false);
  const [name, setName] = useState("");
  const [signed, setSigned] = useState<{ name: string; route: number; pace: number } | null>(null);
  const hero = useRef<HTMLElement>(null);
  const said = useRef<HTMLHeadingElement>(null);
  const frame = useRef(0);

  const route = ROUTES[routeAt];
  const pace = PACES[paceAt];
  const minutes = (route.km * pace.sec) / 60;
  const back = clock(minutes);
  const here = route.at(pos);
  const people = PEOPLE[route.id][paceAt];
  const mine = signed?.route === routeAt && signed.pace === paceAt;

  const draw = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (still()) {
      setDrawn(1);
      return;
    }
    let from = 0;
    const step = (now: number) => {
      from ||= now;
      const t = Math.min(1, (now - from) / 1500);
      setDrawn(ease(t));
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    setDrawn(0);
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    draw();
    return () => cancelAnimationFrame(frame.current);
  }, [draw]);

  useEffect(() => {
    if (!running) return;
    let id = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min(60, now - last) / 1000 : 0;
      last = now;
      setPos((p) => Math.min(1, p + (dt * RUN_SPEED) / minutes));
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    const halt = () => document.hidden && setRunning(false);
    document.addEventListener("visibilitychange", halt);
    const eye = new IntersectionObserver(([e]) => !e.isIntersecting && setRunning(false));
    if (hero.current) eye.observe(hero.current);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", halt);
      eye.disconnect();
    };
  }, [running, minutes]);

  useEffect(() => {
    if (pos >= 1) setRunning(false);
  }, [pos]);

  useEffect(() => {
    if (signed) said.current?.focus({ preventScroll: true });
  }, [signed]);

  const pickRoute = (i: number) => {
    setRouteAt(i);
    setRunning(false);
    setPos(0);
    draw();
  };

  const run = () => {
    if (!running && pos >= 1) setPos(0);
    setRunning(!running);
  };

  const signUp = (e: FormEvent) => {
    e.preventDefault();
    setSigned({ name: name.trim() || "You", route: routeAt, pace: paceAt });
  };

  const shape = route.heights
    .map((h, i) => `${((i / 120) * 1000).toFixed(1)} ${(PROFILE_TOP - h).toFixed(1)}`)
    .join("L");
  const hereHeight = route.heights[Math.round(pos * 120)];

  return (
    <>
      <section className={s.hero} id="top" ref={hero}>
        <svg
          className={s.map}
          viewBox={`0 0 ${MAP.w} ${MAP.h}`}
          preserveAspectRatio="xMaxYMid slice"
          role="img"
          aria-label={`Map of the town with the route ${route.name}, ${route.km} km, starting at the boathouse`}
        >
          <TownMap />
          <path
            d={route.d}
            className={s.route}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={(1 - drawn).toFixed(4)}
            style={{ opacity: drawn > 0.004 ? 1 : 0 }}
          />
          {route.marks.map((m) => (
            <g key={m.km} className={s.mark} data-on={drawn * route.km >= m.km || undefined}>
              <circle cx={m.at[0]} cy={m.at[1]} r={12} />
              <text x={m.at[0]} y={m.at[1] + 5}>
                {m.km}
              </text>
            </g>
          ))}
          <g className={s.start}>
            <circle cx={START[0]} cy={START[1]} r={11} />
            <text x={START[0] - 24} y={START[1] + 32}>
              Boathouse
            </text>
          </g>
          <circle className={s.runner} cx={here[0]} cy={here[1]} r={15} />
        </svg>

        <div className={s.heroText}>
          <h1>
            Tuesdays at <br />
            half past six
          </h1>
          <p>Three routes, three paces, one cup of tea after. Pick yours and see who is going.</p>

          <fieldset className={s.routes}>
            <legend>Route</legend>
            {ROUTES.map((r, i) => (
              <label key={r.id}>
                <input
                  type="radio"
                  name="route"
                  checked={i === routeAt}
                  onChange={() => pickRoute(i)}
                />
                <span>
                  <b>{r.name}</b>
                  <em>{r.km} km</em>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className={s.paces}>
            <legend>Pace for one kilometre</legend>
            {PACES.map((p, i) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="pace"
                  checked={i === paceAt}
                  onChange={() => setPaceAt(i)}
                />
                <span>
                  {p.name} <em>{perKm(p.sec)}</em>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className={s.profile}>
          <div className={s.readout}>
            <button type="button" onClick={run}>
              {running ? (
                <Pause size={20} aria-hidden="true" />
              ) : (
                <Play size={20} aria-hidden="true" />
              )}
              {running ? "Pause" : "Run it"}
            </button>
            <p>
              <b>{clock(minutes * pos)}</b> {(route.km * pos).toFixed(1)} km
            </p>
            <p className={s.climb}>
              {route.say}. {route.climb} m of climbing.
            </p>
            <p className={s.back}>
              Back at <b>{back}</b>
            </p>
          </div>
          <div className={s.slope} style={{ "--pos": pos } as CSSProperties}>
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <g style={{ clipPath: `inset(0 ${((1 - drawn) * 100).toFixed(2)}% 0 0)` }}>
                <g style={{ transform: `scaleY(${(0.15 + 0.85 * drawn).toFixed(3)})` }}>
                  <path d={`M0 100L${shape}L1000 100Z`} />
                </g>
              </g>
            </svg>
            <span className={s.needle} aria-hidden="true">
              <i style={{ bottom: `${hereHeight}%` }} />
            </span>
            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(pos * 1000)}
              aria-label="Place on the route"
              aria-valuetext={`${(route.km * pos).toFixed(1)} km, ${clock(minutes * pos)}, ${Math.round(hereHeight)} m high`}
              onChange={(e) => {
                setRunning(false);
                setPos(+e.target.value / 1000);
              }}
            />
          </div>
          <div className={s.ticks} aria-hidden="true">
            {route.marks.map((m) => (
              <span key={m.km} style={{ left: `${(m.km / route.km) * 100}%` }}>
                {m.km}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={s.join} id="join" aria-labelledby="join-title">
        <h2 id="join-title">
          {route.name}, {pace.name.toLowerCase()}, with{" "}
          {list(mine ? [...people, signed.name] : people)}.
        </h2>
        <div>
          {signed ? (
            <div className={s.signed}>
              <h3 ref={said} tabIndex={-1}>
                {signed.name === "You" ? "You are" : `${signed.name}, you are`} down for Tuesday.
              </h3>
              <p>
                {ROUTES[signed.route].name}, {PACES[signed.pace].name.toLowerCase()} group, 9 March.{" "}
                {PEOPLE[ROUTES[signed.route].id][signed.pace][0]} leads and will look for you at the
                boathouse from 6:20.
              </p>
              <button type="button" onClick={() => setSigned(null)}>
                Take my name off
              </button>
            </div>
          ) : (
            <form onSubmit={signUp}>
              <p>
                {people[0]} leads on Tuesday 9 March. You will be back at the boathouse at {back}.
              </p>
              <label htmlFor="club-name">Your first name</label>
              <div>
                <input
                  id="club-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={20}
                  required
                  autoComplete="given-name"
                />
                <button type="submit">Put me down</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
