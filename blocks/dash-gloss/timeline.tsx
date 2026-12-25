"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import s from "./dash-gloss.module.css";
import { clamp, DAYS, dateOf, type Kind, type Project, type Task, worked } from "./plan";

const SHORTEST = 3;
type Held = { id: string; part: "move" | "end"; x: number; at: number; len: number };

export function Timeline({
  project,
  tasks,
  today,
  kind,
  onTask,
  onToday,
}: {
  project: Project;
  tasks: Task[];
  today: number;
  kind: Kind | "all";
  onTask: (id: string, at: number, len: number) => void;
  onToday: (day: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [scrub, setScrub] = useState(false);
  const day = () => (track.current?.clientWidth ?? 600) / DAYS;

  const grab = (e: PointerEvent<HTMLElement>, t: Task) => {
    if (e.button) return;
    const end = (e.target as HTMLElement).closest("[data-end]");
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld({ id: t.id, part: end ? "end" : "move", x: e.clientX, at: t.at, len: t.len });
  };
  const drag = (e: PointerEvent) => {
    if (!held) return;
    const by = (e.clientX - held.x) / day();
    if (held.part === "end")
      onTask(held.id, held.at, clamp(held.len + by, SHORTEST, DAYS - held.at));
    else onTask(held.id, clamp(held.at + by, 0, DAYS - held.len), held.len);
  };
  const drop = (t: Task) => {
    if (!held) return;
    setHeld(null);
    onTask(t.id, Math.round(t.at), Math.round(t.len));
  };
  const nudge = (e: KeyboardEvent, t: Task) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    if (e.shiftKey) onTask(t.id, t.at, clamp(t.len + by, SHORTEST, DAYS - t.at));
    else onTask(t.id, clamp(t.at + by, 0, DAYS - t.len), t.len);
  };

  const scrubTo = (e: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (box) onToday(clamp(((e.clientX - box.left) / box.width) * DAYS, 0, DAYS));
  };

  return (
    <div className={s.plan}>
      <div className={s.weeks} aria-hidden="true">
        {[0, 5, 10, 15, 20, 25].map((d) => (
          <span key={d}>{dateOf(project, d).short}</span>
        ))}
      </div>
      <div className={s.track} ref={track} data-held={held || scrub ? "" : undefined}>
        <ul className={s.rows} aria-label="Jobs on the timeline">
          {tasks.map((t) => {
            const done = worked(t, today) / t.len;
            const last = Math.min(DAYS - 1, Math.max(0, Math.ceil(t.at + t.len) - 1));
            return (
              <li key={t.id} data-off={kind !== "all" && kind !== t.kind ? "" : undefined}>
                <span className={s.outside} aria-hidden="true">
                  {t.name}
                </span>
                <div
                  id={`job-${t.id}`}
                  className={s.pill}
                  data-kind={t.kind}
                  data-held={held?.id === t.id ? "" : undefined}
                  style={
                    {
                      left: `${(t.at / DAYS) * 100}%`,
                      width: `${(t.len / DAYS) * 100}%`,
                      "--done": `${done * 100}%`,
                    } as CSSProperties
                  }
                  role="slider"
                  tabIndex={0}
                  aria-label={`${t.name}, ${t.who.join(" and ")}. Arrow keys move it, Shift and arrow keys change its length`}
                  aria-valuemin={0}
                  aria-valuemax={DAYS - Math.round(t.len)}
                  aria-valuenow={Math.round(t.at)}
                  aria-valuetext={`${dateOf(project, Math.min(DAYS - 1, t.at)).long} to ${dateOf(project, last).long}, ${Math.round(done * 100)} percent done`}
                  onPointerDown={(e) => grab(e, t)}
                  onPointerMove={drag}
                  onPointerUp={() => drop(t)}
                  onPointerCancel={() => drop(t)}
                  onKeyDown={(e) => nudge(e, t)}
                >
                  <span className={s.name}>{t.name}</span>
                  <span className={s.grip} data-end="" />
                </div>
              </li>
            );
          })}
        </ul>
        <div className={s.today} style={{ "--at": today / DAYS } as CSSProperties}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Today"
            aria-valuemin={0}
            aria-valuemax={DAYS}
            aria-valuenow={Math.round(today)}
            aria-valuetext={dateOf(project, Math.min(DAYS - 1, Math.round(today))).long}
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setScrub(true);
            }}
            onPointerMove={(e) => scrub && scrubTo(e)}
            onPointerUp={() => {
              setScrub(false);
              onToday(Math.round(today));
            }}
            onPointerCancel={() => {
              setScrub(false);
              onToday(Math.round(today));
            }}
            onKeyDown={(e) => {
              const to = {
                ArrowLeft: today - 1,
                ArrowRight: today + 1,
                Home: 0,
                End: DAYS,
              }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              onToday(clamp(Math.round(to), 0, DAYS));
            }}
          >
            {dateOf(project, Math.min(DAYS - 1, Math.round(today))).short}
          </div>
        </div>
      </div>
    </div>
  );
}
