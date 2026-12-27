"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./stats-threads.module.css";
import { type Figure, figure, nailPath, threadPath } from "./thread";
import { ROOM, Winder } from "./winder";
import { type Row, rowsOf, years } from "./years";

/* The big figures carry more nails than the small ones. */
const pitch: Record<Row["id"], number> = { repaired: 3.8, volunteers: 3.8, kilos: 5, cost: 5 };

/** What the server sends: the finished figure as a drawing. The canvas takes over from it. */
function Still({ f }: { f: Figure }) {
  const thread = threadPath(f);
  return (
    <svg
      className={s.still}
      viewBox="0 0 300 100"
      preserveAspectRatio="xMinYMin meet"
      aria-hidden="true"
    >
      <path className={s.shade} d={thread} />
      <path className={s.thread} d={thread} />
      <path className={s.nails} d={nailPath(f)} />
    </svg>
  );
}

export function Board() {
  const [pick, setPick] = useState(years.length - 1);
  const rows = useMemo(() => rowsOf(pick), [pick]);
  const [first] = useState(() => rowsOf(years.length - 1).map((r) => figure(r.value, pitch[r.id])));
  const list = useRef<HTMLUListElement>(null);
  const winders = useRef<Winder[]>([]);
  const awake = useRef(new Set<Winder>());
  const frame = useRef(0);
  const [ready, setReady] = useState(false);

  /* One clock for all four. It stops as soon as every thread hangs still. */
  const run = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (time - last) / 1000));
      last = time;
      for (const w of awake.current) if (!w.tick(dt)) awake.current.delete(w);
      frame.current = awake.current.size > 0 && !document.hidden ? requestAnimationFrame(step) : 0;
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const boxes = [...root.querySelectorAll<HTMLElement>(`.${s.figure}`)];
    const made = boxes.map((box, i) => {
      const css = getComputedStyle(box);
      const colour = (name: string) => css.getPropertyValue(name).trim();
      const canvas = box.querySelector("canvas") as HTMLCanvasElement;
      return new Winder(canvas, first[i], {
        thread: colour("--thread"),
        shade: colour("--sec-shade"),
        brass: colour("--sec-brass"),
        glint: colour("--sec-glint"),
      });
    });
    winders.current = made;
    const fit = () =>
      boxes.forEach((box, i) => {
        made[i].resize(box.clientWidth, box.clientHeight, Math.min(3, devicePixelRatio || 1));
      });
    const watch = new ResizeObserver(fit);
    for (const box of boxes) watch.observe(box);
    fit();
    setReady(true);
    const wake = () => !document.hidden && awake.current.size > 0 && run();
    document.addEventListener("visibilitychange", wake);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      awake.current.clear();
    };
  }, [first, run]);

  const choose = (index: number) => {
    setPick(index);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    rowsOf(index).forEach((row, i) => {
      const w = winders.current[i];
      if (!w) return;
      w.set(figure(row.value, pitch[row.id]), i * 0.09, still);
      if (!still) awake.current.add(w);
    });
    if (!still) run();
  };

  const at = useRef<{ x: number; y: number; i: number } | null>(null);
  const brush = (i: number, event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const to = { x: event.clientX - box.left, y: event.clientY - box.top, i };
    const old = at.current;
    at.current = to;
    const w = winders.current[i];
    if (!w || old?.i !== i || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!w.pluck(old.x, old.y, to.x, to.y)) return;
    awake.current.add(w);
    run();
  };

  const now = years[pick];
  return (
    <>
      <header className={s.head}>
        <h2 className={s.title}>Five years at the Second Bench repair co-op</h2>
        <fieldset className={s.years}>
          <legend className={s.hidden}>Year</legend>
          <YearThread pick={pick} />
          {years.map((y, i) => (
            <label key={y.year} className={s.year}>
              <input
                type="radio"
                name="stats-threads-year"
                checked={i === pick}
                onChange={() => choose(i)}
              />
              <span>{y.year}</span>
            </label>
          ))}
        </fieldset>
      </header>
      <ul ref={list} className={s.board} data-ready={ready || undefined}>
        {rows.map((row, i) => (
          <li key={row.id} className={s.cell} data-id={row.id}>
            <div
              className={s.figure}
              onPointerMove={(e) => brush(i, e)}
              onPointerLeave={() => {
                at.current = null;
              }}
            >
              <Still f={first[i]} />
              <canvas
                className={s.canvas}
                style={{ inset: `${-ROOM.top}px ${-ROOM.side}px ${-ROOM.bottom}px` }}
              />
            </div>
            <p className={s.label}>
              <span className={s.hidden}>{row.value} </span>
              {row.label}
              <span className={s.change}>{row.change}</span>
            </p>
          </li>
        ))}
      </ul>
      <p className={s.hidden} aria-live="polite">
        {now.year}: {rows.map((r) => `${r.value} ${r.label}`).join(", ")}
      </p>
    </>
  );
}

const X = (i: number) => 10 + i * 20;
/** The thread of the year picker: held at both ends and pulled down round the chosen nail. */
function YearThread({ pick }: { pick: number }) {
  const line = useRef<SVGPolylineElement>(null);
  const now = useRef({ x: X(pick), v: 0 });
  useEffect(() => {
    const to = X(pick);
    const put = () =>
      line.current?.setAttribute("points", `0,14 ${now.current.x.toFixed(2)},34 100,14`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = { x: to, v: 0 };
      return put();
    }
    let frame = 0;
    let last = performance.now();
    const step = (time: number) => {
      const dt = Math.min(0.03, (time - last) / 1000);
      last = time;
      const n = now.current;
      n.v += ((to - n.x) * 260 - n.v * 21) * dt;
      n.x += n.v * dt;
      const done = Math.abs(to - n.x) < 0.02 && Math.abs(n.v) < 0.05;
      if (done) now.current = { x: to, v: 0 };
      put();
      if (!done) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [pick]);
  return (
    <svg className={s.picker} viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true">
      <polyline ref={line} points={`0,14 ${X(years.length - 1)},34 100,14`} />
    </svg>
  );
}
