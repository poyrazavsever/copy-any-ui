"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Front } from "./art";
import s from "./bento-pastel.module.css";
import { Make, Pick, Post, Remind, Replies, Schedule } from "./scenes";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The order in which the tiles show their job, and how long each one takes. */
const round = [
  ["when", 1900],
  ["make", 1700],
  ["post", 1700],
  ["reply", 1300],
  ["ring", 1700],
  ["pick", 1500],
] as const;
type Name = (typeof round)[number][0];
type Runs = Record<Name, number>;

const onDesk: Record<Front, string> = {
  cake: "The cake is",
  sun: "The sun is",
  cherry: "The cherries are",
  fish: "The fish is",
  moon: "The moon is",
  daisy: "The daisy is",
  snail: "The snail is",
  yay: "The yay is",
};

export function Kit() {
  const root = useRef<HTMLDivElement>(null);
  const [runs, setRuns] = useState<Runs>({ when: 0, make: 0, post: 0, reply: 0, ring: 0, pick: 0 });
  const [front, setFront] = useState<Front>("cherry");
  /** Until when a job is on: tiles never talk over each other. */
  const busy = useRef(0);

  const play = (name: Name) => {
    const now = performance.now();
    if (calm() || now < busy.current) return false;
    busy.current = now + (round.find(([x]) => x === name)?.[1] ?? 1500);
    setRuns((all) => ({ ...all, [name]: all[name] + 1 }));
    return true;
  };
  const playRef = useRef(play);
  playRef.current = play;

  // One round for the tiles on screen, each once. After that they wait to be touched.
  useEffect(() => {
    const el = root.current;
    if (!el || calm()) return;
    const waiting = new Set<Name>(round.map(([x]) => x));
    const seen = new Set<Name>();
    let clock = 0;
    const next = () => {
      const name = round.map(([x]) => x).find((x) => waiting.has(x) && seen.has(x));
      if (name && !document.hidden && playRef.current(name)) waiting.delete(name);
      if (waiting.size) clock = window.setTimeout(next, name ? 260 : 500);
    };
    const eye = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          const name = (e.target as HTMLElement).dataset.tile as Name;
          if (e.isIntersecting) seen.add(name);
          else seen.delete(name);
        }
      },
      { threshold: 0.55 },
    );
    for (const tile of el.querySelectorAll("[data-tile]")) eye.observe(tile);
    clock = window.setTimeout(next, 700);
    return () => {
      clearTimeout(clock);
      eye.disconnect();
    };
  }, []);

  const tile = (name: Name, title: string, text: ReactNode, scene: ReactNode) => (
    <section
      className={s.tile}
      data-tile={name}
      id={name}
      aria-labelledby={`${name}-title`}
      onPointerEnter={(e) => e.pointerType === "mouse" && play(name)}
      onPointerUp={(e) => {
        const on = e.target instanceof Element && e.target.closest("button");
        if (e.pointerType !== "mouse" && !on) play(name);
      }}
    >
      <div className={s.words}>
        <h2 id={`${name}-title`}>{title}</h2>
        <p>{text}</p>
      </div>
      {scene}
    </section>
  );

  const [day, setDay] = useState(14);
  const end = day % 10;
  const nth = Math.floor(day / 10) === 1 ? "th" : (["th", "st", "nd", "rd"][end] ?? "th");

  return (
    <div ref={root} className={s.grid}>
      {tile(
        "when",
        "Schedule",
        <>
          Write it tonight. We post it so it lands on the {day}
          {nth}.
        </>,
        <Schedule run={runs.when} front={front} day={day} onDay={setDay} />,
      )}
      {tile(
        "make",
        "Make",
        "Fold, stick, scribble. Nothing has to line up.",
        <Make run={runs.make} front={front} />,
      )}
      {tile("post", "Postage", "Real stamps, licked by us.", <Post run={runs.post} />)}
      {tile("reply", "Replies", "Thank-yous, kept in one drawer.", <Replies run={runs.reply} />)}
      {tile("ring", "Reminders", "A nudge while there is still time.", <Remind run={runs.ring} />)}
      {tile(
        "pick",
        "Pick a front",
        <>Eight to start with. {onDesk[front]} on your desk now.</>,
        <Pick run={runs.pick} front={front} onPick={setFront} />,
      )}
    </div>
  );
}
