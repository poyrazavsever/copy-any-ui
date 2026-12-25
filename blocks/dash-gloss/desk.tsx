"use client";

import { ChevronLeft, ChevronRight, Play, RotateCcw, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-gloss.module.css";
import { calm, useGlide } from "./motion";
import {
  clamp,
  DAYS,
  dateOf,
  endOf,
  type Kind,
  kinds,
  left,
  load,
  projects,
  SAMPLES,
  share,
  type Task,
} from "./plan";
import { Ring } from "./ring";
import { Timeline } from "./timeline";

type State = { today: number; tasks: Task[] };
const fresh = () =>
  Object.fromEntries(projects.map((p) => [p.id, { today: p.today, tasks: p.tasks }])) as Record<
    string,
    State
  >;
const spans = (tasks: { at: number; len: number }[]) =>
  tasks.map((t) => [t.at, t.len] as [number, number]);
const views = [{ id: "all", name: "All" }, ...kinds] as { id: Kind | "all"; name: string }[];
const percent = (v: number) => Math.round(v * 100);

/** A smooth line through the samples; `top` is the value that touches the upper edge. */
function line(values: number[], top: number) {
  return values
    .map((v, i) => {
      const x = (i / (SAMPLES - 1)) * 220;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${(124 - (v / top) * 116).toFixed(1)}`;
    })
    .join("");
}

export function Desk() {
  const [id, setId] = useState(projects[0].id);
  const [all, setAll] = useState(fresh);
  const [kind, setKind] = useState<Kind | "all">("all");
  const [playing, setPlaying] = useState(false);
  const film = useRef(0);

  const project = projects.find((p) => p.id === id) ?? projects[0];
  const { today, tasks } = all[id];
  const shown = kind === "all" ? tasks : tasks.filter((t) => t.kind === kind);
  const first = project.tasks.filter((t) => kind === "all" || t.kind === kind);
  const done = share(shown, today);
  const changed =
    today !== project.today ||
    tasks.some((t, i) => t.at !== project.tasks[i].at || t.len !== project.tasks[i].len);

  const update = (part: Partial<State>) =>
    setAll((old) => ({ ...old, [id]: { ...old[id], ...part } }));
  const stop = () => {
    cancelAnimationFrame(film.current);
    setPlaying(false);
  };
  useEffect(() => () => cancelAnimationFrame(film.current), []);

  /** Runs the project from its first day up to today. */
  const play = () => {
    if (playing) {
      update({ today: Math.round(today) });
      return stop();
    }
    const to = Math.round(today) || project.today;
    if (calm()) return;
    setPlaying(true);
    const begun = performance.now();
    const long = 1400 + to * 110;
    film.current = requestAnimationFrame(function step(now) {
      const t = clamp((now - begun) / long);
      update({ today: to * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) });
      if (t < 1) film.current = requestAnimationFrame(step);
      else setPlaying(false);
    });
  };
  const setToday = (day: number) => {
    stop();
    update({ today: clamp(day, 0, DAYS) });
  };

  const now = load(spans(shown));
  const plan = load(first.map((t) => t.was));
  const curves = useGlide([...now, ...plan], 11);
  const teams = useGlide(
    kinds.map((k) => share(tasks, today, k.id)),
    11,
  );
  const [figure] = useGlide([done], 11);
  const top = kind === "all" ? 3 : 2.2;
  const spot = (today / DAYS) * (SAMPLES - 1);
  const under = curves[Math.floor(spot)];
  const next = curves[Math.min(SAMPLES - 1, Math.floor(spot) + 1)];
  const height = under + (next - under) * (spot % 1);

  const ends = Math.round(endOf(spans(shown)));
  const late = ends - endOf(first.map((t) => t.was));

  return (
    <div className={s.desk}>
      <section className={s.stage} aria-label="Progress">
        <a className={s.brand} href="#studio">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 3a13 13 0 1 0 13 13h-6a7 7 0 1 1-7-7Z" />
            <circle cx="24.5" cy="7.5" r="4" />
          </svg>
          Orlo
        </a>
        <h1>
          {project.lines[0]}
          <br />
          {project.lines[1]}
        </h1>
        <Ring done={done} label={`A chrome coil, ${(done * 10).toFixed(1)} of 10 turns wound`} />
        <div className={s.turns}>
          <p>
            <b>{(figure * 10).toFixed(1)}</b> of 10 turns
          </p>
          <button type="button" onClick={play}>
            {playing ? (
              <Square size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={15} fill="currentColor" aria-hidden="true" />
            )}
            {playing ? "Stop" : "Wind from day one"}
          </button>
        </div>
      </section>

      <div className={s.bar}>
        <nav className={s.projects} aria-label="Projects">
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-current={p.id === id ? "true" : undefined}
              onClick={() => {
                if (playing) update({ today: Math.round(today) });
                stop();
                setId(p.id);
              }}
            >
              {p.name}
            </button>
          ))}
        </nav>
        {changed && (
          <button
            type="button"
            className={s.reset}
            aria-label="Put the plan back"
            onClick={() => {
              stop();
              update({ today: project.today, tasks: project.tasks });
            }}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        )}
        <div className={s.date}>
          <button
            type="button"
            aria-label="One day back"
            disabled={today <= 0}
            onClick={() => setToday(Math.round(today) - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <p>{dateOf(project, Math.min(DAYS - 1, Math.round(today))).long}</p>
          <button
            type="button"
            aria-label="One day on"
            disabled={today >= DAYS}
            onClick={() => setToday(Math.round(today) + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <section className={`${s.card} ${s.time}`} aria-label="Timeline">
        <fieldset className={s.views}>
          <legend>Show</legend>
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              data-kind={v.id}
              aria-pressed={kind === v.id}
              onClick={() => setKind(v.id)}
            >
              {v.name}
            </button>
          ))}
        </fieldset>
        <Timeline
          project={project}
          tasks={tasks}
          today={today}
          kind={kind}
          onToday={setToday}
          onTask={(task, at, len) => {
            stop();
            update({ tasks: tasks.map((t) => (t.id === task ? { ...t, at, len } : t)) });
          }}
        />
      </section>

      <section className={`${s.card} ${s.done}`} aria-labelledby="gloss-done">
        <h2 id="gloss-done">Work done</h2>
        <p className={s.figure}>
          {percent(figure)}
          <span>%</span>
        </p>
        <svg className={s.curve} viewBox="0 0 220 128" role="img">
          <title>How many jobs run at once, now and in the first plan</title>
          <path d={line(curves.slice(SAMPLES), top)} />
          <path d={line(curves.slice(0, SAMPLES), top)} />
          <circle cx={(today / DAYS) * 220} cy={124 - (height / top) * 116} r="4.5" />
        </svg>
        <p className={s.ends}>
          Ends {dateOf(project, clamp(ends - 1, 0, DAYS - 1)).long},{" "}
          {late === 0
            ? "as planned"
            : `${Math.abs(late)} ${Math.abs(late) === 1 ? "day" : "days"} ${late > 0 ? "late" : "early"}`}
        </p>
      </section>

      <section className={`${s.card} ${s.teams}`} aria-label="Teams">
        {kinds.map((k, i) => {
          const days = left(tasks, today, k.id);
          return (
            <div key={k.id} data-off={kind !== "all" && kind !== k.id ? "" : undefined}>
              <h2>{k.name}</h2>
              <p>{k.team.join(", ")}</p>
              <p className={s.amount}>
                <b>{percent(teams[i])}%</b>
                <span>{days === 0 ? "Done" : `${days} ${days === 1 ? "day" : "days"} left`}</span>
              </p>
              <div className={s.meter} aria-hidden="true">
                <span style={{ transform: `scaleX(${teams[i]})` }} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
