"use client";

import { Check, Maximize, Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./dash-island.module.css";
import {
  clock,
  day,
  type Grade,
  LAST_FERRY,
  minutes,
  span,
  top,
  until,
  type Walk,
  walks,
} from "./data";
import { type Box, makeScene, type Scene } from "./scene";

const GRADES = ["All", "Easy", "Moderate", "Hard"] as const;
const PEAKS: Record<string, string> = {
  loop: "/blocks/dash-island/hale.webp",
  west: "/blocks/dash-island/brannock.webp",
  crag: "/blocks/dash-island/tern-crag.webp",
  bays: "/blocks/dash-island/low-fell.webp",
};
const TICKS = Array.from({ length: 16 }, (_, i) => i);
const START = [7 * 60, 14 * 60];

const whole = (n: number) => Math.round(n).toLocaleString("en-GB");
const far = (km: number, miles: boolean) =>
  miles ? `${(km * 0.6214).toFixed(1)} mi` : `${km.toFixed(1)} km`;
const up = (m: number, miles: boolean) => (miles ? `${whole(m * 3.281)} ft` : `${whole(m)} m`);

const profile = (heights: number[]) => {
  const x = (i: number) => ((i / (heights.length - 1)) * 100).toFixed(2);
  const y = (h: number) => (100 - (h / 1010) * 96).toFixed(1);
  return heights.map((h, i) => `${i ? "L" : "M"}${x(i)} ${y(h)}`).join("");
};

export function Planner() {
  const [id, setId] = useState(walks[0].id);
  const [grade, setGrade] = useState<(typeof GRADES)[number]>("All");
  const [miles, setMiles] = useState(false);
  const [start, setStart] = useState(8 * 60 + 30);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [flat, setFlat] = useState(false);
  const [near, setNear] = useState<number | null>(null);
  const [state, setState] = useState<"still" | "live">("still");

  const walk = walks.find((w) => w.id === id) ?? walks[0];
  const plan = useMemo(() => day(walk, start), [walk, start]);
  const home = plan[plan.length - 1].time;
  const late = home > LAST_FERRY;

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const free = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const walker = useRef<HTMLSpanElement>(null);
  const length = useRef<HTMLSpanElement>(null);
  const climb = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  /** How far the walk is drawn, and where a finger on the profile is, if there is one. */
  const at = useRef({ drawn: 1, held: null as number | null });

  // Numbers, gauges, profile and dots follow the line on the ground, frame by frame.
  const paint = useCallback(() => {
    const { drawn, held } = at.current;
    const now = until(walk, drawn);
    if (length.current) length.current.textContent = far(now.km, miles);
    if (climb.current) climb.current.textContent = up(now.climb, miles);
    if (time.current) time.current.textContent = span(minutes(walk, drawn));
    root.current?.style.setProperty("--drawn", drawn.toFixed(4));
    const parts = root.current?.querySelectorAll<HTMLElement>("[data-at]") ?? [];
    for (const el of parts) el.toggleAttribute("data-on", Number(el.dataset.at) <= drawn + 0.001);

    const map = scene.current;
    if (!map) return;
    const put = (el: HTMLElement | null, spot: ReturnType<Scene["along"]>) => {
      if (!el || !spot) return;
      el.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
      el.toggleAttribute("data-behind", spot.hidden);
    };
    for (const el of stage.current?.querySelectorAll<HTMLElement>("[data-stop]") ?? [])
      put(el, map.along(Number(el.dataset.stop)));
    for (const el of stage.current?.querySelectorAll<HTMLElement>("[data-pin]") ?? []) {
      const [x, z] = (el.dataset.pin ?? "0,0").split(",").map(Number);
      put(el, map.on(x, z));
    }
    const head = held ?? drawn;
    put(walker.current, map.along(head));
    walker.current?.toggleAttribute("data-on", held !== null || (drawn > 0 && drawn < 1));
  }, [walk, miles]);

  const painter = useRef(paint);
  useEffect(() => {
    painter.current = paint;
    paint();
  }, [paint]);

  useEffect(() => {
    const box = stage.current;
    const el = canvas.current;
    if (!box || !el) return;
    let gone = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colour = getComputedStyle(el).getPropertyValue("--sec-trail").trim();
    const measure = () => {
      const a = box.getBoundingClientRect();
      const b = free.current?.getBoundingClientRect() ?? a;
      const hole: Box = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      scene.current?.size(a.width, a.height, hole);
    };
    const resize = new ResizeObserver(measure);
    const sight = new IntersectionObserver(([e]) => scene.current?.show(e.isIntersecting));
    makeScene(el, "/blocks/dash-island/land.webp", colour, calm, () => painter.current())
      .then((made) => {
        if (gone) return;
        scene.current = made;
        measure();
        resize.observe(box);
        sight.observe(box);
        setState("live");
      })
      // Without WebGL the picture of the island stays, and everything else still works.
      .catch(() => {});
    return () => {
      gone = true;
      resize.disconnect();
      sight.disconnect();
      scene.current?.end();
      scene.current = null;
    };
  }, []);

  const goTo = useCallback((w: Walk) => {
    const xs = w.path.map((p) => p[0]);
    const zs = w.path.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const radius = Math.hypot(x1 - x0, z1 - z0) / 2;
    scene.current?.look((x0 + x1) / 2, (z0 + z1) / 2, Math.max(0.76, radius * 1.75), w.yaw);
  }, []);

  // On a phone the whole island is small: begin near the first walk.
  useEffect(() => {
    if (state === "live" && matchMedia("(max-width: 700px)").matches) goTo(walks[0]);
  }, [state, goTo]);

  useEffect(() => {
    if (state !== "live") return;
    at.current.drawn = 0;
    scene.current?.walk(walk.path, (drawn) => {
      at.current.drawn = drawn;
    });
  }, [walk, state]);

  const choose = (next: string) => {
    const w = walks.find((v) => v.id === next);
    if (!w) return;
    at.current.held = null;
    setNear(null);
    setId(next);
    goTo(w);
  };

  const filter = (next: (typeof GRADES)[number]) => {
    setGrade(next);
    const first = walks.find((w) => next === "All" || w.grade === next);
    if (first && next !== "All" && walk.grade !== next) choose(first.id);
  };

  const stopAt = (i: number) => {
    const p = walk.path[Math.round(plan[i].at * (walk.path.length - 1))];
    setNear(i);
    scene.current?.look(p[0], p[1], 0.46, walk.yaw);
  };

  // Turning by hand. The speed of the last moments carries on after letting go.
  const grip = useRef({ id: -1, x: 0, y: 0, t: 0, v: 0 });
  const move = (e: React.PointerEvent) => {
    const g = grip.current;
    if (g.id !== e.pointerId) return;
    const dt = Math.max(1, e.timeStamp - g.t);
    const dx = e.clientX - g.x;
    scene.current?.drag(dx, e.pointerType === "touch" ? 0 : e.clientY - g.y);
    g.v = g.v * 0.6 + (dx / dt) * 1000 * 0.4;
    Object.assign(g, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  };
  const release = (e: React.PointerEvent) => {
    const g = grip.current;
    if (g.id !== e.pointerId) return;
    g.id = -1;
    scene.current?.drop(e.timeStamp - g.t > 90 ? 0 : g.v);
  };

  const hold = (value: number | null) => {
    at.current.held = value;
    paint();
    setPlace(value);
  };
  const [place, setPlace] = useState<number | null>(null);
  const here = until(walk, place ?? 0);
  const line = profile(walk.heights);
  const isSaved = saved[id] === start;

  return (
    <div className={s.app} ref={root} style={{ "--drawn": 1 } as CSSProperties}>
      <header className={s.top}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 34 24" aria-hidden="true">
            <path d="M1 22 12 4l6 9 3-4.4L33 22h-9.5L18 13l-2.6 9Z" />
          </svg>
          Fellmark
        </a>
        <div className={s.pills} role="radiogroup" aria-label="Show walks">
          {GRADES.map((g) => (
            <label key={g}>
              <input type="radio" name="grade" checked={grade === g} onChange={() => filter(g)} />
              <span>{g}</span>
            </label>
          ))}
        </div>
        <div className={`${s.pills} ${s.units}`} role="radiogroup" aria-label="Units">
          {["km", "mi"].map((u) => (
            <label key={u}>
              <input
                type="radio"
                name="units"
                checked={miles === (u === "mi")}
                onChange={() => setMiles(u === "mi")}
              />
              <span>{u}</span>
            </label>
          ))}
        </div>
      </header>

      <h1 className={s.title}>
        Four walks
        <br />
        across Orra
      </h1>

      <div
        className={s.stage}
        ref={stage}
        data-live={state === "live" || undefined}
        onPointerDown={(e) => {
          if (e.button || (e.target as HTMLElement).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0 };
          scene.current?.grab();
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <canvas ref={canvas} role="img" aria-label="The island of Orra from above" />
        {walks
          .filter((w) => w.id !== id && (grade === "All" || w.grade === grade))
          .map((w) => {
            const p = w.path[w.heights.indexOf(top(w))];
            return (
              <button
                key={w.id}
                type="button"
                className={s.pin}
                data-pin={p.join(",")}
                onClick={() => choose(w.id)}
              >
                <span>{w.name}</span>
              </button>
            );
          })}
        {plan.map((stop, i) => (
          <span
            key={`${id}-${stop.name}`}
            className={s.stop}
            data-stop={stop.at}
            data-at={stop.at}
            data-near={near === i || undefined}
            aria-hidden="true"
          >
            <b>{stop.name}</b>
          </span>
        ))}
        <span className={s.walker} ref={walker} aria-hidden="true" />
      </div>
      <div
        className={s.free}
        ref={free}
        aria-hidden="true"
        data-live={state === "live" || undefined}
      >
        {/* biome-ignore lint/performance/noImgElement: static block */}
        <img src="/blocks/dash-island/orra.webp" width={1399} height={591} alt="" />
      </div>

      <div className={s.tools} role="toolbar" aria-label="View">
        <button
          type="button"
          aria-pressed={!flat}
          onClick={() => {
            setFlat(!flat);
            scene.current?.flat(!flat);
          }}
        >
          3D
        </button>
        <button type="button" aria-label="Turn left" onClick={() => scene.current?.turn(-0.6)}>
          <RotateCw size={18} />
        </button>
        <button type="button" aria-label="Turn right" onClick={() => scene.current?.turn(0.6)}>
          <RotateCcw size={18} />
        </button>
        <button type="button" aria-label="Closer" onClick={() => scene.current?.zoom(0.75)}>
          <Plus size={18} />
        </button>
        <button type="button" aria-label="Further away" onClick={() => scene.current?.zoom(1.34)}>
          <Minus size={18} />
        </button>
        <button type="button" aria-label="Whole island" onClick={() => scene.current?.whole()}>
          <Maximize size={17} />
        </button>
      </div>

      <section className={s.side} aria-label="Chosen walk">
        <div className={s.glass}>
          <h2>{walk.name}</h2>
          <p className={s.grade} data-grade={walk.grade}>
            {walk.grade}
          </p>
          <p className={s.high}>
            <strong>{up(place === null ? top(walk) : here.height, miles)}</strong>
            <span>{place === null ? "highest point" : `after ${far(here.km, miles)}`}</span>
          </p>
          <div className={s.profile} style={{ "--here": place ?? 0 } as CSSProperties}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`${line}V100H0Z`} />
            </svg>
            <svg
              className={s.lit}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d={line} />
            </svg>
            {place !== null && <i style={{ "--rise": here.height / 1010 } as CSSProperties} />}
            <input
              type="range"
              min={0}
              max={1000}
              step={5}
              value={(place ?? 0) * 1000}
              aria-label="Look along the walk"
              aria-valuetext={`${far(here.km, miles)}, ${up(here.height, miles)} high`}
              onChange={(e) => hold(Number(e.target.value) / 1000)}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const r = e.currentTarget.getBoundingClientRect();
                hold(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
              }}
              onPointerLeave={() => hold(null)}
              onBlur={() => hold(null)}
            />
          </div>
        </div>

        <div className={s.blue}>
          <dl>
            {[
              ["Length", length, far(walk.km, miles), walk.km / 16],
              ["Climb", climb, up(until(walk, 1).climb, miles), until(walk, 1).climb / 1200],
              ["On foot", time, span(minutes(walk)), minutes(walk) / 320],
            ].map(([name, ref, value, share]) => (
              <div key={name as string}>
                <dt>{name as string}</dt>
                <dd>
                  <span className={s.gauge} aria-hidden="true">
                    {TICKS.map((t) => (
                      <i
                        key={t}
                        style={{ "--t": t / TICKS.length / (share as number) } as CSSProperties}
                      />
                    ))}
                  </span>
                  <span ref={ref as typeof length}>{value as string}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className={s.start}>
            <h3 id="island-start">Set off at</h3>
            <div>
              <button
                type="button"
                aria-label="Half an hour earlier"
                disabled={start <= START[0]}
                onClick={() => setStart(start - 30)}
              >
                <Minus size={16} />
              </button>
              <output aria-labelledby="island-start">{clock(start)}</output>
              <button
                type="button"
                aria-label="Half an hour later"
                disabled={start >= START[1]}
                onClick={() => setStart(start + 30)}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <ol className={s.plan}>
            {plan.map((stop, i) => (
              <li key={`${id}-${stop.name}`} data-at={stop.at}>
                <button type="button" aria-pressed={near === i} onClick={() => stopAt(i)}>
                  <time>{clock(stop.time)}</time>
                  <span>{stop.name}</span>
                  {stop.rest > 0 && <em>{stop.rest} min rest</em>}
                </button>
              </li>
            ))}
          </ol>

          <button
            type="button"
            className={s.keep}
            data-saved={isSaved || undefined}
            onClick={() => {
              const next = { ...saved };
              if (isSaved) delete next[id];
              else next[id] = start;
              setSaved(next);
            }}
          >
            {isSaved ? (
              <>
                <Check size={18} /> Day saved
              </>
            ) : (
              "Save this day"
            )}
          </button>
          <p className={s.ferry} data-late={late || undefined} aria-live="polite">
            {late
              ? `Too late for the last ferry at ${clock(LAST_FERRY)}`
              : `${span(LAST_FERRY - home)} left before the last ferry`}
          </p>
        </div>
      </section>

      <div className={s.cards} role="radiogroup" aria-label="Choose a walk">
        {walks.map((w) => (
          <label
            key={w.id}
            className={s.card}
            data-off={(grade !== "All" && (w.grade as Grade) !== grade) || undefined}
          >
            <input
              type="radio"
              name="walk"
              checked={w.id === id}
              onChange={() => {
                if (grade !== "All" && w.grade !== grade) setGrade("All");
                choose(w.id);
              }}
            />
            <span className={s.name}>{w.name}</span>
            <span className={s.meta}>
              {far(w.km, miles)}
              {saved[w.id] !== undefined && <em>Saved, {clock(saved[w.id])}</em>}
            </span>
            {/* biome-ignore lint/performance/noImgElement: static block */}
            <img src={PEAKS[w.id]} width={640} height={330} alt="" draggable={false} />
          </label>
        ))}
      </div>
    </div>
  );
}
