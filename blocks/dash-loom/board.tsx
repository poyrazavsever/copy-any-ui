"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-loom.module.css";
import {
  type Cloth,
  days,
  firstCloth,
  hours,
  hoursOf,
  people,
  picksIn,
  projects,
  thisWeek,
  today,
  weeks,
} from "./data";
import { Ledger } from "./ledger";
import { LogTime } from "./log-time";
import { dayRows, type Loom, loom, pad, rows } from "./loom";
import { Still } from "./still";

type Spot = { person: number; day: number; x: number; y: number };

export const yarn = (i: number) => ({ "--yarn": `var(${projects[i].yarn})` }) as CSSProperties;

export function Board() {
  const [cloth, setCloth] = useState<Cloth>(firstCloth);
  const [week, setWeek] = useState(thisWeek);
  const [locked, setLocked] = useState(-1);
  const [near, setNear] = useState(-1);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [focus, setFocus] = useState([0, 0]);
  const [logging, setLogging] = useState(false);
  const [woven, setWoven] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shuttle = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const works = useRef<Loom>(undefined);
  const logButton = useRef<HTMLButtonElement>(null);

  const lifted = near >= 0 ? near : locked;
  const total = hoursOf(cloth, week);
  const byProject = projects.map((_, i) => hoursOf(cloth, week, i));
  const most = byProject.indexOf(Math.max(...byProject));

  useEffect(() => {
    if (!canvas.current || !shuttle.current) return;
    const l = loom(canvas.current, shuttle.current, firstCloth, thisWeek);
    if (!l) return;
    works.current = l;
    setWoven(true);
    // Once, to show that the yarn comes out: the largest project rises and sinks back.
    const show = window.setTimeout(() => l.hint(1), 900);
    return () => {
      clearTimeout(show);
      l.stop();
      works.current = undefined;
    };
  }, []);

  useEffect(() => works.current?.lift(lifted), [lifted]);

  function go(next: number) {
    if (!weeks[next]) return;
    setWeek(next);
    setSpot(null);
    works.current?.turnTo(next);
  }

  /** Person, day and yarn under a point of the cloth. */
  function under(e: PointerEvent) {
    const el = grid.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const person = Math.max(0, Math.min(4, Math.floor((x / r.width) * 5)));
    const row = Math.floor((y / r.height) * rows);
    const day = Math.max(0, Math.min(4, Math.floor(row / dayRows)));
    let left = row - day * dayRows;
    const bit = cloth[week][person][day].find((b) => {
      left -= b.picks;
      return left < 0;
    });
    return { person, day, x, y, project: bit?.project ?? -1 };
  }

  function hover(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    const u = under(e);
    if (!u) return;
    setNear(u.project);
    setSpot({ person: u.person, day: u.day, x: u.x, y: u.y });
  }

  function leave(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    setNear(-1);
    setSpot(null);
  }

  function press(e: PointerEvent) {
    const u = under(e);
    if (!u) return;
    setFocus([u.day, u.person]);
    setLocked(u.project === locked ? -1 : u.project);
    if (e.pointerType !== "mouse") {
      setNear(-1);
      const same = spot?.person === u.person && spot.day === u.day && u.project === locked;
      setSpot(same ? null : { person: u.person, day: u.day, x: u.x, y: u.y });
    }
  }

  function cellSpot(day: number, person: number) {
    const el = grid.current;
    if (!el) return;
    setSpot({
      person,
      day,
      x: ((person + 0.5) / 5) * el.clientWidth,
      y: ((day * dayRows + 8) / rows) * el.clientHeight,
    });
  }

  function keys(e: KeyboardEvent) {
    const step: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const [day, person] = focus;
    if (e.key === "Escape") {
      setSpot(null);
      setLocked(-1);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      // Steps through the yarns of this day, then lets go.
      const list = cloth[week][person][day].map((b) => b.project);
      setLocked(list[list.indexOf(locked) + 1] ?? -1);
      return;
    }
    const by = step[e.key];
    if (!by) return;
    e.preventDefault();
    const next = [Math.max(0, Math.min(4, day + by[0])), Math.max(0, Math.min(4, person + by[1]))];
    setFocus(next);
    grid.current?.querySelector<HTMLElement>(`[data-cell="${next.join("-")}"]`)?.focus();
  }

  function log(entry: { person: number; project: number; day: number; picks: number }) {
    const next = structuredClone(cloth);
    const cell = next[thisWeek][entry.person][entry.day];
    const end = cell[cell.length - 1];
    if (end?.project === entry.project) end.picks += entry.picks;
    else cell.push({ project: entry.project, picks: entry.picks });
    setCloth(next);
    setLocked(-1);
    works.current?.weave(next, { week: thisWeek, ...entry });
  }

  function undo(before: Cloth) {
    setCloth(before);
    works.current?.weave(before);
  }

  function openLog() {
    go(thisWeek);
    setLocked(-1);
    setLogging(true);
  }

  function closeLog() {
    setLogging(false);
    requestAnimationFrame(() => logButton.current?.focus());
  }

  const w = weeks[week];
  const title =
    locked >= 0
      ? `${projects[locked].name} took ${hours(byProject[locked])} hours`
      : `${projects[most].name} took the most time`;
  const cell = spot ? cloth[week][spot.person][spot.day] : [];

  return (
    <div className={s.board}>
      <header className={s.head}>
        <p className={s.brand}>Studio Harrow</p>
        <h1>{title}</h1>
        <fieldset className={s.weeks}>
          <legend className={s.quietly}>Week</legend>
          <button
            type="button"
            onClick={() => go(week - 1)}
            disabled={!week}
            aria-label="Week before"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <span aria-live="polite">{w.span}</span>
          <button
            type="button"
            onClick={() => go(week + 1)}
            disabled={week === weeks.length - 1}
            aria-label="Week after"
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </fieldset>
      </header>

      <div className={s.loom}>
        <ul className={s.people} aria-hidden="true">
          {people.map((p, i) => (
            <li key={p.name}>
              {p.name}
              <span>{hours(cloth[week][i].reduce((n, c) => n + picksIn(c), 0) / 2)}</span>
            </li>
          ))}
        </ul>
        <ul className={s.days} aria-hidden="true">
          {days.map((d, i) => (
            <li key={d} data-today={week === thisWeek && i === today}>
              {d.slice(0, 3)}
              <span>{w.dates[i]}</span>
            </li>
          ))}
        </ul>
        <div className={s.cloth} data-woven={woven}>
          <Still cloth={cloth} week={week} lifted={lifted} />
          <div aria-hidden="true">
            <canvas ref={canvas} />
          </div>
          <div className={s.shuttle} ref={shuttle} aria-hidden="true">
            <svg viewBox="0 0 120 26" aria-hidden="true">
              <path d="M0 13C14 3 30 0 46 0h28c16 0 32 3 46 13-14 10-30 13-46 13H46C30 26 14 23 0 13z" />
              <rect x="36" y="7" width="48" height="12" rx="6" />
              <path d="M42 9v8M47 8v10M52 8v10M57 8v10M62 8v10M67 8v10M72 8v10M77 9v8" />
            </svg>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: the cells lie over a drawing, a table cannot */}
          <div
            ref={grid}
            role="grid"
            tabIndex={-1}
            aria-label={`Hours by person and day, ${w.span}`}
            className={s.cells}
            style={{ top: pad, bottom: pad }}
            onPointerMove={hover}
            onPointerLeave={leave}
            onClick={(e) => press(e as unknown as PointerEvent)}
            onKeyDown={keys}
          >
            {days.map((d, day) => (
              // biome-ignore lint/a11y/useSemanticElements: see above
              // biome-ignore lint/a11y/useFocusableInteractive: its cells take the focus
              <div role="row" key={d}>
                {people.map((p, person) => {
                  const list = cloth[week][person][day];
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: see above
                    <div
                      role="gridcell"
                      key={p.name}
                      data-cell={`${day}-${person}`}
                      tabIndex={focus[0] === day && focus[1] === person ? 0 : -1}
                      aria-label={`${p.name}, ${d} ${w.dates[day]}: ${
                        list
                          .map((b) => `${projects[b.project].name} ${hours(b.picks / 2)} hours`)
                          .join(", ") || "nothing logged"
                      }`}
                      onFocus={(e) => {
                        setFocus([day, person]);
                        if (e.currentTarget.matches(":focus-visible")) cellSpot(day, person);
                      }}
                      onBlur={() => setSpot(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {spot && (
            <div
              className={s.note}
              data-under={spot.day < 2}
              data-side={spot.person < 1 ? "left" : spot.person > 3 ? "right" : "mid"}
              style={{ transform: `translate(${spot.x}px, ${spot.y + pad}px)` }}
              aria-hidden="true"
            >
              <div>
                <p>
                  {people[spot.person].name}, {days[spot.day]}
                </p>
                {cell.length ? (
                  cell.map((b, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: one project can come twice a day
                    <p key={i} style={yarn(b.project)} data-on={lifted === b.project}>
                      <i />
                      {projects[b.project].name}
                      <b>{hours(b.picks / 2)}</b>
                    </p>
                  ))
                ) : (
                  <p>Nothing logged</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <aside className={s.side} aria-label="Projects">
        <ul className={s.list}>
          {projects.map((p, i) => (
            <li key={p.key}>
              <button
                type="button"
                aria-pressed={locked === i}
                data-near={lifted === i}
                style={yarn(i)}
                onClick={() => {
                  setLocked(locked === i ? -1 : i);
                  setLogging(false);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setNear(i)}
                onPointerLeave={() => setNear(-1)}
              >
                <i className={s.skein} aria-hidden="true" />
                <span>
                  {p.name}
                  <small>{p.work}</small>
                </span>
                <b>
                  {hours(byProject[i])}
                  <span className={s.quietly}> hours</span>
                </b>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.total}>
          Hours this week <b>{hours(total)}</b>
        </p>
        {!logging && (
          <button type="button" ref={logButton} className={s.log} onClick={openLog}>
            <Plus aria-hidden="true" />
            Log time
          </button>
        )}

        {logging ? (
          <LogTime cloth={cloth} onLog={log} onUndo={undo} onClose={closeLog} />
        ) : (
          <Ledger cloth={cloth} project={locked} />
        )}
      </aside>
    </div>
  );
}
