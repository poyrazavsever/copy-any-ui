"use client";

import { Pause, Play } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-tides.module.css";
import { type Layout, paperTop, wheelAt } from "./geometry";
import { layouts, Machine, over, signed } from "./machine";
import { Berths, Sky, Week, Windows } from "./panels";
import { type Berth, berths, clock, days, HOURS, MEAN, needOf, parts, rising, sum } from "./tide";

/** `base` is the hour at the left edge of the paper, `tod` how far the pen stands along it. */
type Place = { base: number; tod: number };
const start: Place = { base: 96, tod: 8.5 };
const morning: Place = { base: 96, tod: 13.75 };
/** Hours of tide in a second of play. */
const PACE = 0.9;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function useTide() {
  const [at, setAt] = useState<Place>(start);
  const [day, setDay] = useState(4);
  const [playing, setPlaying] = useState(false);
  const now = useRef<Place>({ ...start });
  const goal = useRef<Place>({ ...start });
  const rate = useRef(3);
  const run = useRef(false);
  const frame = useRef(0);
  const last = useRef(0);

  const tick = useCallback((ms: number) => {
    const dt = Math.min(0.05, (ms - last.current) / 1000 || 0.016);
    last.current = ms;
    const g = goal.current;
    const n = now.current;
    if (run.current) {
      const t = Math.min(HOURS, g.base + g.tod + dt * PACE);
      if (t >= HOURS) {
        run.current = false;
        setPlaying(false);
      }
      settle(g, t);
      setDay(g.base / 24);
    }
    const k = calm() ? 1 : 1 - Math.exp(-dt * rate.current);
    n.base += (g.base - n.base) * k;
    n.tod += (g.tod - n.tod) * k;
    const there = Math.abs(g.base - n.base) + Math.abs(g.tod - n.tod) < 0.004;
    if (there) Object.assign(n, g);
    setAt({ ...n });
    frame.current = there && !run.current ? 0 : requestAnimationFrame(tick);
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    last.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  }, [tick]);

  /** Moves the pen to an hour of the week; past midnight the paper slides on by a day. */
  const go = useCallback(
    (t: number, speed = 16) => {
      settle(goal.current, Math.min(HOURS, Math.max(0, t)));
      rate.current = speed;
      setDay(goal.current.base / 24);
      wake();
    },
    [wake],
  );

  const play = useCallback(
    (on: boolean) => {
      if (on && goal.current.base + goal.current.tod >= HOURS) go(0, 5);
      run.current = on;
      rate.current = 16;
      setPlaying(on);
      if (on) wake();
    },
    [go, wake],
  );

  /* The day has already begun when the page opens: the machine runs up to now. */
  useEffect(() => {
    const t = setTimeout(() => go(morning.base + morning.tod, 2.2), calm() ? 0 : 350);
    const hide = () => document.hidden && play(false);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      document.removeEventListener("visibilitychange", hide);
    };
  }, [go, play]);

  return { at, day, playing, go, play, goal };
}

/** Writes an hour of the week as day and time; the last midnight stays at the end of Sunday. */
function settle(p: Place, t: number) {
  const inside = t - p.base >= 0 && t - p.base <= 24;
  if (!inside) p.base = Math.min(6, Math.floor(t / 24)) * 24;
  p.tod = t - p.base;
}

function useLayout() {
  const [id, setId] = useState<Layout["id"] | null>(null);
  useEffect(() => {
    const wide = matchMedia("(min-width: 1100px)");
    const phone = matchMedia("(max-width: 699px)");
    const read = () => setId(wide.matches ? "wide" : phone.matches ? "phone" : "middle");
    read();
    wide.addEventListener("change", read);
    phone.addEventListener("change", read);
    return () => {
      wide.removeEventListener("change", read);
      phone.removeEventListener("change", read);
    };
  }, []);
  return id;
}

export function Harbour() {
  const { at, day, playing, go, play, goal } = useTide();
  const shape = useLayout();
  const root = useRef<HTMLDivElement>(null);
  const [alone, setAlone] = useState<number | null>(null);
  const [boat, setBoat] = useState<Berth | null>(berths[2]);
  const [draught, setDraught] = useState(berths[2].draught);
  const hand = useRef<{ angle: number; far: number; t: number } | null>(null);

  const t = at.base + at.tod;
  const need = needOf(draught, boat?.bed);
  const { total, cm } = sum(t);
  const wheels = total - MEAN * 100;
  const going = rising(t) ? "rising" : "falling";
  const time = at.tod > 23.995 ? "24:00" : clock(t);
  const still = Math.abs(at.base - day * 24) < 0.2;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && play(false));
    seen.observe(el);
    return () => seen.disconnect();
  }, [play]);

  const pick = useCallback((d: number) => go(d * 24 + goal.current.tod - 0.0001, 5), [go, goal]);
  const pickBoat = useCallback((b: Berth) => {
    setBoat(b);
    setDraught(b.draught);
  }, []);
  const change = useCallback((v: number) => {
    setBoat(null);
    setDraught(v);
  }, []);
  const jump = useCallback((v: number) => go(v, 5), [go]);

  const scrub = (e: PointerEvent<HTMLElement>, l: Layout) => {
    const box = e.currentTarget.getBoundingClientRect();
    const pad = ((l.chart.x - chartBox(l).x) / chartBox(l).w) * box.width;
    const width = (l.chart.w / chartBox(l).w) * box.width;
    const hours = Math.min(24, Math.max(0, ((e.clientX - box.left - pad) / width) * 24));
    go(goal.current.base + hours, 20);
  };

  const onKey = (e: KeyboardEvent) => {
    const from = goal.current.base + goal.current.tod;
    const steps: Record<string, number> = {
      ArrowRight: 1 / 6,
      ArrowUp: 1 / 6,
      ArrowLeft: -1 / 6,
      ArrowDown: -1 / 6,
      PageUp: 1,
      PageDown: -1,
    };
    if (e.key in steps) go(from + steps[e.key]);
    else if (e.key === "Home") go(goal.current.base, 7);
    else if (e.key === "End") go(goal.current.base + 24, 7);
    else return;
    e.preventDefault();
    play(false);
  };

  const turnOf = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  };

  return (
    <div ref={root}>
      <header className={s.top}>
        <h1 id="tides-title">Merrow Harbour</h1>
        <div className={s.read}>
          <p className={s.level}>
            {(total / 100).toFixed(2)} m <span>{going}</span>
          </p>
          <p className={s.sum}>
            <span>{MEAN.toFixed(2)} mean level</span> <span>{signed(wheels)} from the wheels</span>
          </p>
        </div>
        <p className={s.time}>
          {time}
          <span>
            {days[day]} {15 + day} March
          </span>
        </p>
        <button
          type="button"
          className={s.play}
          aria-label={playing ? "Stop the machine" : "Run the machine"}
          onClick={() => play(!playing)}
        >
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
      </header>

      {layouts
        .filter((l) => !shape || l.id === shape)
        .map((l) => {
          const c = chartBox(l);
          return (
            <div key={l.id} className={s.stage} data-layout={l.id}>
              <Machine
                l={l}
                t={t}
                base={at.base}
                tod={at.tod}
                day={day}
                need={need}
                cm={cm}
                alone={alone}
                still={still}
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Time of day"
                aria-valuemin={0}
                aria-valuemax={24}
                aria-valuenow={Math.round(at.tod * 100) / 100}
                aria-valuetext={`${days[day]} ${time}, ${(total / 100).toFixed(2)} metres, ${going}`}
                className={s.scrub}
                style={over(l, c.x, c.y, c.w, c.h)}
                onKeyDown={onKey}
                onPointerDown={(e) => {
                  if (e.button) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  play(false);
                  scrub(e, l);
                }}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e, l);
                }}
              />
              {parts.map((p, i) => {
                const w = wheelAt(l, i);
                const r = Math.max(w.r, 22);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={s.crank}
                    aria-pressed={alone === i}
                    aria-label={`${p.name}, one turn in ${p.period.toFixed(2)} hours, ${signed(cm[i])} metres now. Show its wave alone`}
                    title={`${p.id}, one turn in ${p.period.toFixed(2)} h`}
                    style={over(l, w.x - r, w.y - r, r * 2, r * 2)}
                    onPointerDown={(e) => {
                      if (e.button) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      play(false);
                      hand.current = {
                        angle: turnOf(e),
                        far: 0,
                        t: goal.current.base + goal.current.tod,
                      };
                    }}
                    onPointerMove={(e) => {
                      const q = hand.current;
                      if (!q || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                      const a = turnOf(e);
                      const step = Math.atan2(Math.sin(a - q.angle), Math.cos(a - q.angle));
                      q.angle = a;
                      q.far += Math.abs(step);
                      q.t = Math.min(HOURS, Math.max(0, q.t + (step / (2 * Math.PI)) * p.period));
                      if (q.far > 0.12) go(q.t, 20);
                    }}
                    onClick={() => {
                      const turned = (hand.current?.far ?? 0) > 0.12;
                      hand.current = null;
                      if (!turned) setAlone(alone === i ? null : i);
                    }}
                  />
                );
              })}
            </div>
          );
        })}

      <div className={s.foam}>
        <Week day={day} pick={pick} />
        <div className={s.panels}>
          <Windows
            day={day}
            need={need}
            draught={draught}
            boat={boat}
            setDraught={change}
            go={jump}
          />
          <Berths t={t} boat={boat} pick={pickBoat} />
          <Sky t={t} />
        </div>
      </div>
    </div>
  );
}

/** The part of the drawing that answers to a finger: the paper and a little air. */
const chartBox = (l: Layout) => ({
  x: Math.max(0, l.chart.x - 12),
  y: paperTop(l) - 24,
  w: l.chart.w + (l.id === "phone" ? 18 : 24),
  h: l.h - paperTop(l) + 24,
});
