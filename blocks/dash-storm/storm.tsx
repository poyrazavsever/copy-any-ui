"use client";

import { Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-storm.module.css";
import {
  at,
  clock,
  closedBy,
  FIRST,
  LAST,
  LIMIT,
  type Place,
  places,
  START,
  spellAt,
} from "./places";
import { type Weather, weather } from "./scene";

const HOURS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
const EVEN = HOURS.filter((h) => h % 2 === 0);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The curve lives in a box of 1600 by 100, one hour every 100, stretched to fit.
const TOP = 58;
const level = (wind: number) => 100 - (wind / TOP) * 100;
const heightAt = (p: Place, hour: number) => {
  // The same smooth line the path draws: a cubic through the hours.
  const i = clamp(Math.floor(hour), FIRST, LAST - 1) - FIRST;
  const u = hour - FIRST - i;
  const v = (k: number) => p.wind[clamp(k, 0, p.wind.length - 1)];
  const [a, b, c, d] = [v(i - 1), v(i), v(i + 1), v(i + 2)];
  const t = b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  return level(t);
};
const points = (p: Place) =>
  Array.from({ length: (LAST - FIRST) * 5 + 1 }, (_, i) => heightAt(p, FIRST + i / 5));
const line = (ys: number[]) =>
  // Runs on past both ends, to the edges of the window.
  `M-400 ${ys[0].toFixed(1)}L${ys.map((y, i) => `${i * 20} ${y.toFixed(1)}`).join("L")}L2000 ${ys[ys.length - 1].toFixed(1)}`;

export function Storm() {
  const [city, setCity] = useState(0);
  const [hour, setHour] = useState(START);
  const [metres, setMetres] = useState(false);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const curve = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const over = useRef<SVGPathElement>(null);
  const place = places[city];
  const spell = spellAt(place, hour);
  const unit = metres ? "m/s" : "km/h";
  const speed = (v: number) => (metres ? (v / 3.6).toFixed(1) : String(Math.round(v)));
  const shut = closedBy(place, hour);

  const m = useRef({
    city: 0,
    /** Where the mark is, where it wants to be, and how fast it goes, in hours. */
    at: START as number,
    goal: START as number,
    speed: 0,
    held: false,
    ys: points(places[0]),
    play: false,
    frame: 0,
    last: 0,
    sky: null as Weather | null,
  });
  const wake = useRef(() => {});

  useEffect(() => {
    const el = root.current;
    const board = canvas.current;
    if (!el || !board) return;
    const k = m.current;
    let sky: Weather | null = null;
    try {
      sky = weather(board, calm(), () => {
        el.dataset.live = "";
      });
    } catch {
      // The still picture below the canvas stays.
    }
    k.sky = sky;
    sky?.set(places[k.city], k.at, true);

    const measure = () => {
      const box = el.getBoundingClientRect();
      const p = plot.current?.getBoundingClientRect();
      const hours = plot.current?.nextElementSibling;
      if (!p || !hours) return;
      const feet = hours.getBoundingClientRect().bottom - 28 - p.bottom;
      sky?.resize(Math.round(box.width), Math.round(box.height), p.bottom - box.top, feet);
    };
    let wait = 0;
    let first = true;
    const ro = new ResizeObserver(() => {
      clearTimeout(wait);
      wait = window.setTimeout(measure, first ? 0 : 140);
      first = false;
    });
    ro.observe(el);

    const show = () => {
      const x = ((k.at - FIRST) / (LAST - FIRST)) * 100;
      const i = (k.at - FIRST) * 5;
      const a = Math.floor(i);
      const y = k.ys[a] + ((k.ys[a + 1] ?? k.ys[a]) - k.ys[a]) * (i - a);
      if (mark.current) {
        mark.current.style.left = `${x}%`;
        mark.current.style.setProperty("--y", `${y}%`);
      }
      const d = line(k.ys);
      curve.current?.setAttribute("d", d);
      over.current?.setAttribute("d", d);
      area.current?.setAttribute("d", `${d}V100H-400Z`);
    };

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - k.last) / 1000 || 0.016);
      k.last = now;
      if (k.play) {
        k.goal = Math.min(LAST, k.goal + dt * 1.05);
        k.at += (k.goal - k.at) * (1 - Math.exp(-dt * 8));
        if (k.goal >= LAST) {
          k.play = false;
          setPlaying(false);
        }
      } else {
        const pull = k.held ? 620 : 150;
        const drag = k.held ? 46 : 22;
        k.speed += ((k.goal - k.at) * pull - k.speed * drag) * dt;
        k.at = clamp(k.at + k.speed * dt, FIRST, LAST);
      }
      const ys = points(places[k.city]);
      let gap = 0;
      k.ys = k.ys.map((y, i) => {
        gap = Math.max(gap, Math.abs(ys[i] - y));
        return y + (ys[i] - y) * (1 - Math.exp(-dt * 7));
      });
      const still =
        !k.play &&
        !k.held &&
        gap < 0.05 &&
        Math.abs(k.goal - k.at) < 0.002 &&
        Math.abs(k.speed) < 0.01;
      if (still) {
        k.at = k.goal;
        k.ys = ys;
      }
      show();
      setHour(clamp(Math.round(k.at), FIRST, LAST));
      k.sky?.set(places[k.city], k.at);
      k.frame = still ? 0 : requestAnimationFrame(step);
    };
    wake.current = () => {
      if (calm()) {
        k.at = k.held ? k.goal : Math.round(k.goal);
        k.ys = points(places[k.city]);
        show();
        setHour(clamp(Math.round(k.at), FIRST, LAST));
        k.sky?.set(places[k.city], k.at, true);
      } else if (!k.frame) {
        k.last = performance.now();
        k.frame = requestAnimationFrame(step);
      }
    };

    // Left alone for a while, the weather holds still until somebody is back.
    let seen = true;
    let away = false;
    let idle = 0;
    const power = () => sky?.play(seen && !away && !document.hidden);
    const here = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        away = true;
        power();
      }, 45000);
      if (away) {
        away = false;
        power();
      }
    };
    const signs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    for (const s of signs) addEventListener(s, here, { passive: true });
    here();
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      power();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", power);
    power();
    const lost = (e: Event) => {
      e.preventDefault();
      sky?.play(false);
      delete el.dataset.live;
    };
    board.addEventListener("webglcontextlost", lost);
    return () => {
      ro.disconnect();
      io.disconnect();
      clearTimeout(wait);
      clearTimeout(idle);
      for (const s of signs) removeEventListener(s, here);
      document.removeEventListener("visibilitychange", power);
      board.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(k.frame);
      k.frame = 0;
      sky?.stop();
      k.sky = null;
    };
  }, []);

  const halt = () => {
    m.current.play = false;
    setPlaying(false);
  };
  const goTo = (h: number) => {
    halt();
    m.current.goal = clamp(h, FIRST, LAST);
    wake.current();
  };
  const run = () => {
    const k = m.current;
    if (k.play) {
      goTo(Math.round(k.at));
      return;
    }
    if (k.goal >= LAST - 0.5) k.goal = FIRST;
    k.speed = 0;
    if (calm()) {
      goTo(k.goal === FIRST ? FIRST : Math.round(k.goal) + 1);
      return;
    }
    k.play = true;
    setPlaying(true);
    wake.current();
  };
  const choose = (i: number) => {
    m.current.city = i;
    setCity(i);
    wake.current();
  };

  const hourOf = (e: PointerEvent) => {
    const b = plot.current?.getBoundingClientRect();
    if (!b) return START;
    return clamp(FIRST + ((e.clientX - b.left) / b.width) * (LAST - FIRST), FIRST, LAST);
  };
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    halt();
    m.current.held = true;
    m.current.goal = hourOf(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "";
    wake.current();
  };
  const pull = (e: PointerEvent) => {
    if (!m.current.held) return;
    m.current.goal = hourOf(e);
    wake.current();
  };
  const letGo = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    delete e.currentTarget.dataset.held;
    k.goal = Math.round(k.goal);
    wake.current();
  };
  const keys = (e: KeyboardEvent) => {
    const now = Math.round(m.current.goal);
    const to = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      PageUp: now + 4,
      PageDown: now - 4,
      Home: FIRST,
      End: LAST,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  };

  const wind = at(place.wind, hour);
  const rain = at(place.rain, hour);
  const said = `${clock(hour)}, wind ${speed(wind)} ${unit}, ${shut ? `closed because of ${shut.toLowerCase()}` : "open for climbing"}`;

  return (
    <div ref={root} className={s.room}>
      <canvas ref={canvas} className={s.sky} />

      <header className={s.top}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 14V26M14 14 13 2M14 14l10 7M14 14 4 20" />
          </svg>
          Leeside
        </a>
        <div className={s.tools}>
          <button type="button" onClick={run} className={s.run}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Stop here" : "Run the day"}
          </button>
          <fieldset className={s.unit}>
            <legend className={s.quiet}>Wind speed in</legend>
            <button type="button" aria-pressed={!metres} onClick={() => setMetres(false)}>
              km/h
            </button>
            <button type="button" aria-pressed={metres} onClick={() => setMetres(true)}>
              m/s
            </button>
          </fieldset>
        </div>
      </header>

      <div className={s.words} aria-live={playing ? "off" : "polite"}>
        <div key={`${city}-${spell.from}`} className={s.say}>
          <h1>
            {spell.title[0]}
            <br />
            {spell.title[1]}
          </h1>
          <p>{spell.text.replace(/\{(\d+)\}/, (_, v) => `${speed(Number(v))} ${unit}`)}</p>
        </div>
      </div>

      <dl className={s.read}>
        <div className={s.wind}>
          <dt>Wind at {clock(hour)}</dt>
          <dd>
            {speed(wind)}
            <span>{unit}</span>
          </dd>
        </div>
        <div>
          <dt>Rain</dt>
          <dd>{Math.round(rain)} mm</dd>
        </div>
        <div>
          <dt>Air</dt>
          <dd>{Math.round(at(place.temp, hour))}°</dd>
        </div>
      </dl>

      <div
        className={s.slide}
        role="slider"
        tabIndex={0}
        aria-label={`Hour at ${place.name}`}
        aria-valuemin={FIRST}
        aria-valuemax={LAST}
        aria-valuenow={hour}
        aria-valuetext={said}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={keys}
      >
        <div ref={plot} className={s.plot}>
          <svg viewBox="0 0 1600 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="storm-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className={s.thick} />
                <stop offset="1" className={s.thin} />
              </linearGradient>
              <clipPath id="storm-over">
                <path d={`M-400-60H2000V${level(LIMIT)}H-400Z`} />
              </clipPath>
            </defs>
            <path ref={area} d={`${line(points(places[0]))}V100H-400Z`} className={s.area} />
            <path d={`M-400 ${level(LIMIT)}H2000`} className={s.limit} />
            <path ref={curve} d={line(points(places[0]))} className={s.curve} />
            <path
              ref={over}
              d={line(points(places[0]))}
              className={s.over}
              clipPath="url(#storm-over)"
            />
          </svg>
          <p className={s.stop} style={{ top: `${level(LIMIT)}%` }}>
            No climbing above {speed(LIMIT)}
          </p>
          <div
            ref={mark}
            className={s.mark}
            data-shut={shut ? "" : undefined}
            style={
              {
                left: `${((START - FIRST) / (LAST - FIRST)) * 100}%`,
                "--y": `${heightAt(places[0], START)}%`,
              } as CSSProperties
            }
          >
            <i />
          </div>
        </div>
        <div className={s.hours} aria-hidden="true">
          {EVEN.map((h) => (
            <span key={h} data-near={Math.abs(h - hour) < 1 || undefined}>
              {String(h).padStart(2, "0")}
              <small>:00</small>
            </span>
          ))}
        </div>
      </div>

      <ul className={s.places} aria-label="Wind farms">
        {places.map((p, i) => {
          const why = closedBy(p, hour);
          return (
            <li key={p.name}>
              <button type="button" aria-pressed={i === city} onClick={() => choose(i)}>
                <b>{p.name}</b>
                <span data-shut={why ? "" : undefined}>
                  <i aria-hidden="true" />
                  {why ? `Closed, ${why.toLowerCase()}` : "Open"}
                </span>
                <em>{speed(at(p.wind, hour))}</em>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
