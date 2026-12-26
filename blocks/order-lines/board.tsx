"use client";

import { Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { CLOSE, clock, LENGTH, OPEN, parcels, stations } from "./data";
import { Thing } from "./icons";
import { look, tell } from "./journey";
import s from "./order-lines.module.css";

const HOURS = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60);
const START = 10 * 60 + 5;
/** Minutes of the day that pass in one second when the day plays by itself. */
const PACE = 46;

const X = (t: number) => Math.round(((t - OPEN) / (CLOSE - OPEN)) * 100000) / 1000;
const Y = (km: number) => Math.round((km / LENGTH) * 100000) / 1000;
const spot = (t: number, km: number) => ({ left: `${X(t)}%`, top: `${Y(km)}%` }) as CSSProperties;
const line = (p: { t: number; km: number }[]) => p.map((q) => `${X(q.t)} ${Y(q.km)}`).join("L");
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (t: number) => Math.max(OPEN, Math.min(CLOSE, t));

export function Board() {
  const [chosen, setChosen] = useState(0);
  const [t, setT] = useState(START);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const plot = useRef<HTMLDivElement>(null);
  const clockwork = useRef({ t: START, to: START, raf: 0, last: 0, playing: false });
  const hand = useRef<{ id: number; x: number; line: number; moved: boolean } | null>(null);

  const run = useCallback(() => {
    const c = clockwork.current;
    if (c.raf) return;
    c.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - c.last) / 1000);
      c.last = now;
      if (c.playing) {
        c.to = Math.min(CLOSE, c.to + dt * PACE);
        if (c.to >= CLOSE) {
          c.playing = false;
          setPlaying(false);
        }
      }
      c.t += (c.to - c.t) * (1 - Math.exp(-dt * 15));
      if (Math.abs(c.to - c.t) < 0.05) c.t = c.to;
      setT(c.t);
      c.raf = c.playing || c.t !== c.to ? requestAnimationFrame(step) : 0;
    };
    c.raf = requestAnimationFrame(step);
  }, []);

  const goTo = useCallback(
    (to: number) => {
      const c = clockwork.current;
      c.to = clamp(to);
      if (calm()) {
        c.t = c.to;
        setT(c.t);
      } else run();
    },
    [run],
  );

  const halt = useCallback(() => {
    clockwork.current.playing = false;
    setPlaying(false);
  }, []);

  useEffect(() => {
    const c = clockwork.current;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && c.playing) halt();
    });
    if (plot.current) seen.observe(plot.current);
    const hide = () => document.hidden && halt();
    document.addEventListener("visibilitychange", hide);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", hide);
      cancelAnimationFrame(c.raf);
      c.raf = 0;
    };
  }, [halt]);

  const parcel = parcels[chosen];
  const now = look(parcel, t);
  const [first, second] = tell(parcel, now, t);

  const play = () => {
    const c = clockwork.current;
    if (playing) return halt();
    if (c.to >= CLOSE - 1) {
      c.to = OPEN + 30;
      c.t = c.to;
    }
    if (calm()) {
      // without motion the button walks from stop to stop
      const next = parcel.points.find((p) => p.real > c.t + 0.5);
      return goTo(next ? next.real : OPEN + 30);
    }
    c.playing = true;
    setPlaying(true);
    run();
  };

  const at = (x: number) => {
    const b = (plot.current as HTMLDivElement).getBoundingClientRect();
    return OPEN + ((x - b.left) / b.width) * (CLOSE - OPEN);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const other = (e.target as Element).getAttribute("data-line");
    hand.current = {
      id: e.pointerId,
      x: e.clientX,
      line: other === null ? -1 : Number(other),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    halt();
    setHeld(true);
    if (other === null && e.pointerType === "mouse") goTo(at(e.clientX));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    if (Math.abs(e.clientX - h.x) > 4) h.moved = true;
    if (h.moved) goTo(at(e.clientX));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    hand.current = null;
    setHeld(false);
    if (e.type === "pointercancel" || h.moved) return;
    if (h.line >= 0) setChosen(h.line);
    else goTo(at(e.clientX));
  };
  const keys = (e: KeyboardEvent) => {
    const by: Record<string, number> = {
      ArrowRight: 5,
      ArrowUp: 5,
      ArrowLeft: -5,
      ArrowDown: -5,
      PageUp: 60,
      PageDown: -60,
    };
    const to = clockwork.current.to;
    const next =
      e.key === "Home"
        ? OPEN
        : e.key === "End"
          ? CLOSE
          : e.key in by
            ? Math.round((to + by[e.key]) / 5) * 5
            : null;
    if (next === null) return;
    e.preventDefault();
    halt();
    goTo(next);
  };

  const p = parcel.points;
  const real = p.map((x, i) => ({ t: now.times[i], km: x.km }));
  const plan = p.map((x) => ({ t: x.plan, km: x.km }));
  const here = { t, km: now.km };
  const done = now.passed < 0 ? [] : real.slice(0, now.passed + 1);
  const ahead = real.slice(now.passed + 1);
  if (now.mood !== "before" && now.mood !== "done") {
    done.push(here);
    ahead.unshift(here);
  }

  return (
    <div className={s.board}>
      <div className={s.head}>
        <h2 id="order-lines-title">
          <span key={`${parcel.id}${now.mood}${now.passed}`} className={s.first}>
            {first}
          </span>{" "}
          <span className={s.second} data-late={now.late > 4 || undefined}>
            {second}
          </span>
        </h2>
        <dl className={s.facts} key={parcel.id}>
          <div>
            <dt>Goes to</dt>
            <dd>
              {parcel.where.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </dd>
          </div>
          <div>
            <dt>In the box</dt>
            <dd>
              {parcel.items.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>

      <div className={s.graph}>
        <button
          type="button"
          className={s.play}
          onClick={play}
          aria-label={playing ? "Stop the day" : "Play the day"}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          <span>{playing ? "Stop" : "Play the day"}</span>
        </button>
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h, i) => (
            <span
              key={h}
              style={{ left: `${X(h)}%` }}
              data-odd={i % 2 || undefined}
              data-third={i % 4 || undefined}
            >
              {h / 60}
            </span>
          ))}
        </div>
        <div className={s.columns} aria-hidden="true">
          <span>Plan</span>
          <span>Now</span>
        </div>

        <ol className={s.stations} aria-label="Stops">
          {stations.map((x, i) => {
            const k = p.findIndex((q) => q.at === i);
            const on = k >= 0;
            const late = on ? Math.round(now.times[k] - p[k].plan) : 0;
            return (
              <li
                key={x.name}
                style={{ top: `${Y(x.km)}%` }}
                data-off={!on || undefined}
                data-past={(on && k <= now.passed) || undefined}
              >
                <b>{x.name}</b>
                {on && (
                  <span className={s.times}>
                    <span>
                      <span className={s.hidden}>planned </span>
                      {clock(p[k].plan)}
                    </span>
                    <span data-late={late > 4 || undefined}>
                      <span className={s.hidden}>
                        {k <= now.passed ? "was there " : "expected "}
                      </span>
                      {clock(now.times[k])}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <div
          className={s.plot}
          ref={plot}
          data-held={held || undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {HOURS.map((h) => (
            <i key={h} className={s.hour} style={{ left: `${X(h)}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {parcels.map((other, i) => {
              if (i === chosen) return null;
              const o = look(other, t);
              const d = `M${line(other.points.map((x, k) => ({ t: o.times[k], km: x.km })))}`;
              return (
                <g key={other.id} className={s.other}>
                  <path d={d} />
                  <path d={d} className={s.reach} data-line={i} />
                </g>
              );
            })}
            <path className={s.gap} d={`M${line(plan)}L${line([...real].reverse())}Z`} />
            <path className={s.plan} d={`M${line(plan)}`} />
            {ahead.length > 1 && <path className={s.ahead} d={`M${line(ahead)}`} />}
            {done.length > 1 && <path className={s.done} d={`M${line(done)}`} />}
          </svg>
          {parcels.map((other, i) => {
            if (i === chosen) return null;
            const o = look(other, t);
            return <i key={other.id} className={s.far} style={spot(t, o.km)} />;
          })}
          {p.map((x, i) => (
            <i
              key={`${x.at}${x.leaves}`}
              className={s.dot}
              data-past={i <= now.passed || undefined}
              style={spot(now.times[i], x.km)}
            />
          ))}
          <span
            className={s.flag}
            data-there={now.mood === "done" || undefined}
            style={spot(now.arrival, p[p.length - 1].km)}
            aria-hidden="true"
          >
            {clock(now.arrival)}
          </span>
          <div className={s.now} style={{ left: `${X(t)}%`, "--day": X(t) / 100 } as CSSProperties}>
            <div
              className={s.handle}
              role="slider"
              tabIndex={0}
              aria-label="Time of day"
              aria-valuemin={OPEN}
              aria-valuemax={CLOSE}
              aria-valuenow={Math.round(t)}
              aria-valuetext={`${clock(t)}. ${first} ${second}`}
              onKeyDown={keys}
            >
              {clock(t)}
            </div>
          </div>
          <span
            className={s.parcel}
            style={spot(t, now.km)}
            data-mood={now.mood}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8.2 12 4l8 4.2v8L12 20.4 4 16.2Z" />
              <path d="M4 8.2 12 12.4l8-4.2M12 12.4v8M8 6.1l8 4.2" />
            </svg>
          </span>
        </div>
      </div>

      <fieldset className={s.picker}>
        <legend className={s.hidden}>Which parcel</legend>
        {parcels.map((x, i) => {
          const o = look(x, t);
          return (
            <label key={x.id}>
              <input
                type="radio"
                name="order-lines-parcel"
                checked={i === chosen}
                onChange={() => setChosen(i)}
              />
              <Thing id={x.id} className={s.thing} />
              <span>
                <b>{x.name}</b>
                <small>
                  {o.mood === "done" ? "There since" : "Due"} {clock(o.arrival)}
                  {o.late > 4 && <em>, {o.late} min late</em>}
                </small>
              </span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
