"use client";

import { Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { drawLand, drawLight } from "./scene";
import s from "./seat-sun.module.css";
import {
  book,
  COACH,
  clearness,
  clock,
  LENGTH,
  route,
  rows,
  type Seat,
  seats,
  span,
  stations,
  stretchAt,
  sunAt,
  tables,
  windows,
} from "./sun";

type Filter = "all" | "sun" | "shade" | "table";

const filters: { id: Filter; label: string; fits: (seat: Seat) => boolean }[] = [
  { id: "all", label: "All seats", fits: () => true },
  { id: "sun", label: "Sun", fits: (seat) => total(seat.id) >= 80 },
  { id: "shade", label: "Shade", fits: (seat) => total(seat.id) <= 66 },
  { id: "table", label: "Table", fits: (seat) => seat.table },
];

const total = (id: string) => book.get(id)?.total ?? 0;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const at = (x: number, y: number) => ({ "--x": x, "--y": y }) as CSSProperties;

export function Coach() {
  const [time, setTime] = useState(31);
  const [picked, setPicked] = useState("7A");
  const [filter, setFilter] = useState<Filter>("all");
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const land = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  const coach = useRef<HTMLDivElement>(null);
  const now = useRef(31);
  const aim = useRef(31);
  const frame = useRef(0);

  const paint = useCallback(() => {
    if (!land.current || !light.current || !coach.current) return;
    const { clientWidth: w, clientHeight: h } = coach.current;
    const upright = h > w;
    drawLand(land.current, now.current, Math.max(w, h) / (COACH.long + COACH.wall * 2), upright);
    drawLight(light.current, now.current, upright);
  }, []);

  /** Lets the shown minute glide after the wanted one, so the light has some weight. */
  const go = useCallback((to: number, jump = false) => {
    aim.current = clamp(to, 0, LENGTH);
    if (jump || calm()) {
      now.current = aim.current;
      setTime(now.current);
      return;
    }
    if (frame.current) return;
    let last = performance.now();
    const step = (stamp: number) => {
      const dt = clamp(stamp - last, 0, 50);
      last = stamp;
      const rest = aim.current - now.current;
      const done = Math.abs(rest) < 0.03;
      now.current = done ? aim.current : now.current + rest * (1 - Math.exp(-dt / 90));
      setTime(now.current);
      frame.current = done ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the drawing follows the shown minute
  useEffect(paint, [paint, time]);

  useEffect(() => {
    const watch = new ResizeObserver(paint);
    if (coach.current) watch.observe(coach.current);
    if (land.current) watch.observe(land.current);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [paint]);

  // Riding along: the whole afternoon in half a minute.
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let last = performance.now();
    const step = (stamp: number) => {
      const dt = clamp(stamp - last, 0, 60);
      last = stamp;
      now.current = Math.min(LENGTH, now.current + dt * 0.006);
      aim.current = now.current;
      setTime(now.current);
      if (now.current >= LENGTH) setPlaying(false);
      else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    const stop = () => document.hidden && setPlaying(false);
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && setPlaying(false));
    if (coach.current) seen.observe(coach.current);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(id);
      seen.disconnect();
      document.removeEventListener("visibilitychange", stop);
    };
  }, [playing]);

  const minute = Math.floor(time);
  const seat = seats.find((v) => v.id === picked) as Seat;
  const page = book.get(picked);
  const test = filters.find((f) => f.id === filter) ?? filters[0];
  const free = seats.filter((v) => !v.taken && test.fits(v)).length;

  const pick = useCallback((id: string) => {
    setPicked(id);
    setHeld(null);
  }, []);

  const onSeatKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const box = coach.current;
    const upright = box ? box.clientHeight > box.clientWidth : false;
    // On a phone the coach stands up: forward is up, left stays left.
    const [dr, dc] = upright ? [-step[1], step[0]] : step;
    let { row, col } = seat;
    for (;;) {
      row += dr;
      col += dc;
      const next = seats.find((v) => v.row === row && v.col === col);
      if (!next) return;
      if (next.taken) continue;
      pick(next.id);
      coach.current?.querySelector<HTMLElement>(`[data-seat="${next.id}"]`)?.focus();
      return;
    }
  };

  const inSun = page?.minutes[Math.min(LENGTH - 1, minute)];
  const near = stations.reduce((a, b) => (Math.abs(b.at - time) < Math.abs(a.at - time) ? b : a));

  return (
    <>
      <header className={s.head}>
        <div>
          <h1 className={s.title}>Sit where the sun goes</h1>
          <p className={s.lead}>
            Coach 4, Marrow Quay to Castle Aldery. Every seat counts its minutes of sun.
          </p>
        </div>
        <div className={s.tools}>
          <fieldset className={s.filters}>
            <legend className={s.hidden}>Show seats with</legend>
            {filters.map((f) => (
              <label key={f.id} className={s.filter}>
                <input
                  type="radio"
                  name="seat-sun-filter"
                  checked={filter === f.id}
                  onChange={() => setFilter(f.id)}
                />
                <span>{f.label}</span>
              </label>
            ))}
          </fieldset>
          <p className={s.count} aria-live="polite">
            {free} free
          </p>
        </div>
      </header>

      <div className={s.stage}>
        <canvas ref={land} className={s.land} />
        <i className={s.next} data-end="front" aria-hidden="true" />
        <i className={s.next} data-end="rear" aria-hidden="true" />
        <div className={s.coach} ref={coach}>
          <Interior />
          <canvas ref={light} className={s.light} />
          <div
            className={s.seats}
            role="radiogroup"
            aria-label="Seats in coach 4"
            onKeyDown={onSeatKey}
          >
            {seats.map((v) => {
              const p = book.get(v.id);
              return (
                <SeatButton
                  key={v.id}
                  seat={v}
                  picked={v.id === picked}
                  fits={test.fits(v)}
                  soFar={p?.upTo[minute] ?? 0}
                  lit={p?.minutes[Math.min(LENGTH - 1, minute)] ?? false}
                  onPick={pick}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className={s.time}>
        <button
          type="button"
          className={s.play}
          aria-label={playing ? "Pause the ride" : "Ride along"}
          onClick={() => {
            if (!playing && time >= LENGTH) go(0, true);
            aim.current = now.current;
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <Timeline
          time={time}
          minutes={page?.minutes ?? []}
          lit={Boolean(inSun)}
          text={`${clock(minute)}, near ${near.name}. Seat ${picked} is in ${inSun ? "the sun" : "shade"}`}
          onGrab={() => setPlaying(false)}
          onMove={go}
        />
      </div>

      <section className={s.foot} aria-label="Your seat">
        <div className={s.yours}>
          <h2 className={s.seatName}>
            {picked}
            <span>
              {seat.window ? "Window" : "Aisle"}
              {seat.table ? ", at a table" : ""}
              {seat.back ? ", facing back" : ""}
            </span>
          </h2>
          <button type="button" className={s.hold} onClick={() => setHeld(picked)}>
            {held === picked ? `${picked} is held until 15:00` : `Hold seat ${picked}`}
          </button>
          <p className={s.hidden} role="status">
            {held ? `Seat ${held} is held for you until 15:00` : ""}
          </p>
        </div>
        <RouteMap time={time} />
        <div className={s.diary}>
          <h3 className={s.sum}>
            <b>{span(page?.total ?? 0)}</b> of sun on this seat
          </h3>
          <ol>
            {page?.spells.map((v) => (
              <li key={v.from} data-now={time >= v.from && time < v.to ? "" : undefined}>
                <span className={s.when}>
                  {clock(v.from)} to {clock(v.to)}
                </span>
                <span>{v.text}</span>
                <span className={s.long}>{v.to - v.from} min</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

const SeatButton = memo(function SeatButton(p: {
  seat: Seat;
  picked: boolean;
  fits: boolean;
  soFar: number;
  lit: boolean;
  onPick: (id: string) => void;
}) {
  const { seat } = p;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a seat grid moves in two directions, native radios only in one
    <button
      type="button"
      role="radio"
      aria-checked={p.picked}
      disabled={seat.taken}
      tabIndex={p.picked ? 0 : -1}
      data-seat={seat.id}
      data-off={p.fits ? undefined : ""}
      data-lit={p.lit ? "" : undefined}
      data-back={seat.back ? "" : undefined}
      className={s.seat}
      style={at(seat.x, seat.y)}
      aria-label={`${seat.id}, ${seat.window ? "window" : "aisle"}${seat.table ? ", table" : ""}, ${
        seat.taken ? "taken" : `${span(total(seat.id))} of sun`
      }`}
      onClick={() => p.onPick(seat.id)}
    >
      {!seat.taken && (
        <>
          <b>{seat.id}</b>
          <span className={s.soFar}>{p.soFar}</span>
        </>
      )}
    </button>
  );
});

/** Floor, walls, tables and the seats themselves. Never redraws. */
const Interior = memo(function Interior() {
  return (
    <div className={s.inside} aria-hidden="true">
      <svg width="0" height="0" className={s.defs}>
        <title>Seat</title>
        <defs>
          <linearGradient id="seat-sun-cushion" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#8e2f3d" />
            <stop offset=".12" stopColor="#ad4250" />
            <stop offset=".5" stopColor="#b64a57" />
            <stop offset=".88" stopColor="#a63c4a" />
            <stop offset="1" stopColor="#822936" />
          </linearGradient>
          <linearGradient id="seat-sun-back" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#6d202d" />
            <stop offset=".45" stopColor="#a13b49" />
            <stop offset="1" stopColor="#8a2e3b" />
          </linearGradient>
          <symbol id="seat-sun-seat" viewBox="0 0 84 62">
            <rect x="3" y="4" width="80" height="57" rx="11" fill="#2b2530" opacity=".28" />
            <rect x="14" y="3.5" width="69" height="55" rx="10" fill="url(#seat-sun-cushion)" />
            <path
              d="M27 10.5H74q3.5 0 3.5 3.5V48q0 3.5-3.5 3.5H27"
              fill="none"
              stroke="#7f2734"
              strokeWidth="1.2"
              opacity=".7"
            />
            <path
              d="M27 11.7H73.5q2.8 0 2.8 2.8"
              fill="none"
              stroke="#e08c90"
              strokeWidth=".8"
              opacity=".55"
            />
            <rect x="24" y="0" width="40" height="6.5" rx="3.2" fill="#3b2a2a" />
            <rect x="24" y="55.5" width="40" height="6.5" rx="3.2" fill="#3b2a2a" />
            <rect x="26" y="1" width="36" height="2" rx="1" fill="#b98a63" />
            <rect x="26" y="56.5" width="36" height="2" rx="1" fill="#b98a63" />
            <rect x="1" y="2.5" width="21" height="57" rx="8.5" fill="url(#seat-sun-back)" />
            <path d="M5 15q-1.5 16 0 32h13.5q1.5-16 0-32z" fill="#f1e6d2" />
            <path
              d="M7.5 17q-1 14 0 28M16 17q1 14 0 28"
              fill="none"
              stroke="#cdbd9f"
              strokeWidth=".9"
              strokeDasharray="2 1.8"
            />
          </symbol>
          <symbol id="seat-sun-taken" viewBox="0 0 84 62">
            <rect x="14" y="3.5" width="69" height="55" rx="10" fill="#b9b2ad" />
            <rect x="1" y="2.5" width="21" height="57" rx="8.5" fill="#a79f9b" />
            <path d="M43 25l12 12M55 25L43 37" stroke="#8b837f" strokeWidth="2.2" />
          </symbol>
        </defs>
      </svg>
      <i className={s.runner} />
      {tables.flatMap((x) =>
        [75, 261].map((y) => <i key={`${x}-${y}`} className={s.table} style={at(x, y)} />),
      )}
      {seats.map((v) => (
        <svg
          key={v.id}
          viewBox="0 0 84 62"
          className={s.chair}
          data-back={v.back ? "" : undefined}
          style={at(v.x, v.y)}
          aria-hidden="true"
        >
          <use href={v.taken ? "#seat-sun-taken" : "#seat-sun-seat"} />
        </svg>
      ))}
      {rows.map((x, i) => (
        <span key={x} className={s.row} style={at(x, 168)}>
          {i + 1}
        </span>
      ))}
      {windows.flatMap((w) =>
        [-5.5, COACH.wide + 5.5].map((y) => (
          <i key={`${w.a}-${y}`} className={s.pane} style={at((w.a + w.b) / 2, y)} />
        )),
      )}
    </div>
  );
});

function Timeline(p: {
  time: number;
  minutes: boolean[];
  lit: boolean;
  text: string;
  onGrab: () => void;
  onMove: (t: number) => void;
}) {
  const line = useRef<HTMLDivElement>(null);
  const wanted = useRef(p.time);
  const read = (e: PointerEvent) => {
    const box = line.current?.getBoundingClientRect();
    if (box) p.onMove(((e.clientX - box.left) / box.width) * LENGTH);
  };
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 15,
      PageDown: -15,
      Home: -999,
      End: 999,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    p.onGrab();
    // Holding a key must add up even while the light is still catching up.
    if (Math.abs(wanted.current - p.time) > 20) wanted.current = Math.round(p.time);
    wanted.current = clamp(Math.round(wanted.current) + step[e.key], 0, LENGTH);
    p.onMove(wanted.current);
  };
  const minute = Math.floor(p.time);
  const ticks = useMemo(
    () =>
      Array.from({ length: LENGTH + 1 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: one tick per minute, never reordered
        <i key={i} data-lit={p.minutes[Math.min(i, LENGTH - 1)] ? "" : undefined} />
      )),
    [p.minutes],
  );
  return (
    <div className={s.line} style={{ "--at": p.time / LENGTH } as CSSProperties}>
      <div
        ref={line}
        className={s.track}
        role="slider"
        tabIndex={0}
        aria-label="Time on the journey"
        aria-valuemin={0}
        aria-valuemax={LENGTH}
        aria-valuenow={minute}
        aria-valuetext={p.text}
        onKeyDown={onKey}
        onFocus={() => {
          wanted.current = p.time;
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          p.onGrab();
          read(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) read(e);
          wanted.current = p.time;
        }}
      >
        <div className={s.ticks} aria-hidden="true">
          {ticks}
        </div>
        <div className={s.puck} data-lit={p.lit ? "" : undefined} aria-hidden="true">
          <span>{clock(minute)}</span>
        </div>
      </div>
      <ol className={s.stations}>
        {stations.map((v) => (
          <li
            key={v.name}
            style={{ "--s": v.at / LENGTH } as CSSProperties}
            data-past={p.time >= v.at ? "" : undefined}
          >
            <b>{clock(v.at)}</b>
            <span>{v.name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const path = `M${route.map((v) => v.map((n) => n.toFixed(1)).join(" ")).join("L")}`;

/** Why the light moves: the line on the map, the train on it and the direction of the sun. */
function RouteMap({ time }: { time: number }) {
  const i = Math.min(LENGTH - 1, Math.floor(time));
  const f = time - i;
  const x = route[i][0] + (route[i + 1][0] - route[i][0]) * f;
  const y = route[i][1] + (route[i + 1][1] - route[i][1]) * f;
  const sun = sunAt(time);
  const dx = Math.sin(sun.az);
  const dy = -Math.cos(sun.az);
  const open = clearness(time);
  return (
    <svg
      viewBox="-32 -65 88 84"
      className={s.map}
      role="img"
      aria-label={`Map of the line at ${clock(time)}. ${
        stretchAt(time).left === "tunnel"
          ? "The train is in the tunnel."
          : `The sun is on the ${sun.y < 0 ? "left" : "right"} of the train.`
      }`}
    >
      <path d={path} className={s.rail} />
      <path d={path} className={s.ridden} pathLength={LENGTH} strokeDasharray={`${time} 999`} />
      {stations.map((v) => (
        <circle key={v.at} cx={route[v.at][0]} cy={route[v.at][1]} r="1.5" className={s.stop} />
      ))}
      <g opacity={0.25 + open * 0.75}>
        <path d={`M${x + dx * 5} ${y + dy * 5}L${x + dx * 13} ${y + dy * 13}`} className={s.ray} />
        <circle cx={x + dx * 18} cy={y + dy * 18} r="3.6" className={s.sun} />
      </g>
      <circle cx={x} cy={y} r="2.8" className={s.train} />
    </svg>
  );
}
