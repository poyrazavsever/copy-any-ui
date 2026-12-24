"use client";

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import { Card, Cut, type Front, fronts, type Sticker, stickers } from "./art";
import s from "./bento-pastel.module.css";

/** Paper that lands and rocks to rest. */
const land =
  "linear(0, 0.06 6%, 0.24 13%, 0.72 26%, 1.04 35%, 1.12 43%, 1.08 53%, 0.98 66%, 0.985 78%, 1.004 89%, 1)";
const out = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Calls the job each time `run` goes up, never on the first render. */
function useJob(run: number, job: () => (() => void) | undefined) {
  const latest = useRef(job);
  latest.current = job;
  useEffect(() => {
    if (run) return latest.current();
  }, [run]);
}
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const move = (
  ref: RefObject<Element | null> | Element | null | undefined,
  frames: Keyframe[],
  options: KeyframeAnimationOptions,
) => {
  const el = ref && "current" in ref ? ref.current : ref;
  if (el && !calm()) el.animate(frames, options);
};

/* ---------- schedule ---------- */

const days = Array.from({ length: 30 }, (_, i) => i + 1);

export function Schedule({
  run,
  front,
  day,
  onDay,
}: {
  run: number;
  front: Front;
  day: number;
  onDay: (day: number) => void;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const was = useRef(day);

  useJob(run, () => {
    // Lifted off its nail, dropped back, still swinging.
    move(
      sheet,
      [
        { transform: "none", easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
        { transform: "translateY(-2.2em) rotate(-9deg)", offset: 0.24, easing: land },
        { transform: "none" },
      ],
      { duration: 1250 },
    );
    move(
      card,
      [
        { transform: "none" },
        { transform: "none", offset: 0.38, easing: out },
        { transform: "translate(-0.6em, 0.2em) rotate(-5deg)", offset: 0.55, easing: land },
        { transform: "none" },
      ],
      { duration: 1400 },
    );
    const hop = setTimeout(() => onDay(((day + 8) % 30) + 1), 1000);
    return () => clearTimeout(hop);
  });

  // The ring jumps from day to day.
  useEffect(() => {
    const cell = (d: number) => [(d - 1) % 7, Math.floor((d - 1) / 7)];
    const [x0, y0] = cell(was.current);
    const [x1, y1] = cell(day);
    was.current = day;
    const x = (x0 - x1) * 100;
    const y = (y0 - y1) * 100;
    if (!x && !y) return;
    move(
      mark,
      [
        { transform: `translate(${x}%, ${y}%)`, easing: "ease-out" },
        {
          transform: `translate(${x / 2}%, ${y / 2 - 70}%) scale(1.15)`,
          offset: 0.45,
          easing: "ease-in",
        },
        { transform: "scale(1.12, 0.84)", offset: 0.82, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: 480 },
    );
  }, [day]);

  return (
    <div className={s.when}>
      <div className={s.lean}>
        <div ref={card} className={s.paper}>
          <Card front={front} />
        </div>
      </div>
      <div className={s.hung}>
        <div ref={sheet} className={s.month}>
          <p className={s.june}>
            June <span>Which day?</span>
          </p>
          <div className={s.days}>
            <span
              ref={mark}
              className={s.mark}
              style={{ gridColumn: ((day - 1) % 7) + 1, gridRow: Math.ceil(day / 7) }}
            />
            {days.map((d) => (
              <button
                key={d}
                type="button"
                aria-label={`${d} June`}
                aria-pressed={d === day}
                style={{ gridColumn: ((d - 1) % 7) + 1, gridRow: Math.ceil(d / 7) }}
                onClick={() => onDay(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- make ---------- */

/** Where stickers go on the card: left, top in per cent, and a turn. */
const spots = [
  [66, 60, 12],
  [8, 56, -14],
  [38, 74, 6],
  [70, 6, -8],
  [6, 78, 10],
  [66, 80, -12],
];

export function Make({ run, front }: { run: number; front: Front }) {
  const fan = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState<{ id: number; kind: Sticker }[]>([
    { id: 0, kind: "heart" },
    { id: 1, kind: "star" },
    { id: 2, kind: "bloom" },
  ]);
  const count = useRef(3);
  const fresh = useRef(-1);

  const stick = (kind: Sticker) => {
    const id = count.current++;
    fresh.current = id;
    setStuck((all) => [...all, { id, kind }].slice(-spots.length));
  };

  useJob(run, () => {
    for (const [i, el] of [...(fan.current?.children ?? [])].entries())
      move(
        el,
        [
          { transform: getComputedStyle(el).transform, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
          { transform: "translate(-50%, 0.6em)", offset: 0.26, easing: land },
          { transform: getComputedStyle(el).transform },
        ],
        { duration: 1150 + i * 70 },
      );
    const later = setTimeout(() => stick(stickers[(count.current * 5 + 3) % stickers.length]), 960);
    return () => clearTimeout(later);
  });

  // A new sticker is slapped on, and the card feels it.
  useEffect(() => {
    if (!stuck.some((x) => x.id === fresh.current)) return;
    const el = top.current?.querySelector(`[data-id="${fresh.current}"] svg`);
    fresh.current = -1;
    move(
      el,
      [
        { transform: "translateY(-2.4em) scale(2.1) rotate(-24deg)", opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: "scale(0.9)", offset: 0.62, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
    );
    move(
      top,
      [
        { transform: "none" },
        { transform: "scale(0.965) rotate(1.2deg)", offset: 0.25, easing: land },
        { transform: "none" },
      ],
      { duration: 620, delay: 230 },
    );
  }, [stuck]);

  return (
    <div className={s.make}>
      <div ref={fan} className={s.fan}>
        <div className={s.paper}>
          <Card front={front === "moon" ? "sun" : "moon"} />
        </div>
        <div className={s.paper}>
          <Card front={front} />
        </div>
        <div>
          <div ref={top} className={`${s.paper} ${s.blank}`}>
            <p>
              Oh
              <br />
              hello
              <br />
              you
            </p>
            {stuck.map(({ id, kind }) => {
              const [left, down, turn] = spots[id % spots.length];
              return (
                <span
                  key={id}
                  data-id={id}
                  className={s.sticker}
                  style={{ left: `${left}%`, top: `${down}%`, rotate: `${turn}deg` }}
                >
                  <Cut kind={kind} />
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <fieldset className={s.tray}>
        <legend>Stickers</legend>
        {stickers.map((kind) => (
          <button
            key={kind}
            type="button"
            aria-label={`Stick on a ${kind}`}
            onClick={() => stick(kind)}
          >
            <Cut kind={kind} />
          </button>
        ))}
      </fieldset>
    </div>
  );
}

/* ---------- postage ---------- */

const issue: Front[] = ["sun", "fish", "daisy", "cake"];

export function Post({ run }: { run: number }) {
  const letter = useRef<HTMLDivElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const ink = useRef<SVGSVGElement>(null);
  const [which, setWhich] = useState(0);
  const first = useRef(true);

  useJob(run, () => {
    // Off with the old one.
    move(ink, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    move(
      stamp,
      [
        { transform: "none", opacity: 1 },
        { transform: "translate(2em, -2.6em) rotate(38deg)", opacity: 0 },
      ],
      { duration: 340, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)", fill: "forwards" },
    );
    const later = setTimeout(() => setWhich((x) => x + 1), 400);
    return () => clearTimeout(later);
  });

  useEffect(() => {
    if (first.current || !which) {
      first.current = false;
      return;
    }
    for (const el of [stamp.current, ink.current])
      for (const a of el?.getAnimations() ?? []) a.cancel();
    move(
      stamp,
      [
        { transform: "translate(-0.4em, -3em) scale(2) rotate(-16deg)", opacity: 0 },
        { opacity: 1, offset: 0.4 },
        { transform: "scale(0.94)", offset: 0.75, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
    );
    const thump = (delay: number, much: number) =>
      move(
        letter,
        [
          { transform: "none" },
          {
            transform: `translateY(${0.3 * much}em) rotate(${1.6 * much}deg)`,
            offset: 0.2,
            easing: land,
          },
          { transform: "none" },
        ],
        { duration: 560, delay },
      );
    thump(310, 1);
    move(
      ink,
      [
        { opacity: 0, transform: "scale(1.5)" },
        { opacity: 0, transform: "scale(1.5)", offset: 0.6, easing: "ease-in" },
        { opacity: 1, transform: "scale(0.97)", offset: 0.86 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 1050 },
    );
    const second = setTimeout(() => thump(0, -0.8), 880);
    return () => clearTimeout(second);
  }, [which]);

  return (
    <div className={s.post} aria-hidden="true">
      <div ref={letter} className={s.letter}>
        <svg viewBox="0 0 150 60" className={s.scrawl} aria-hidden="true">
          <path d="M4 14c4-10 8-10 7 0 4-9 9-8 7 0 4-6 9-7 8 0 5 0 6-12 9-12s-3 12 2 12 6-7 9-7-1 8 4 7 5-7 9-7 0 8 5 7M6 34c5-9 9-7 7 0 5-7 8-7 7 0 4 1 7-14 10-14s-5 14 1 14 5-7 9-7-1 8 5 7 6-8 9-7-2 7 4 7 5-6 9-6 0 6 6 5 5-6 8-5M5 53c6-8 9-6 7 0 6-7 8-7 8 0 5 0 5-8 9-7s-2 8 5 7 4-13 8-13-3 13 4 13" />
        </svg>
        <div ref={stamp} className={s.stamp}>
          <svg viewBox="0 0 100 120" aria-hidden="true">
            <g mask="url(#bp-teeth)">
              <path fill="#fff" d="M0 0h100v120H0z" />
              <svg x="10" y="10" width="80" height="100" viewBox="0 8 100 125" aria-hidden="true">
                <use href={`#bp-${issue[which % issue.length]}`} width="100" height="140" />
              </svg>
            </g>
          </svg>
        </div>
        <svg ref={ink} viewBox="0 0 220 120" className={s.ink} aria-hidden="true">
          <circle cx="60" cy="60" r="50" />
          <circle cx="60" cy="60" r="29" />
          <text>
            <textPath href="#bp-ring" startOffset="2%">
              TUPPENCE POST ROOM
            </textPath>
          </text>
          <text x="60" y="66" textAnchor="middle" className={s.date}>
            28 MAY
          </text>
          <path d="M112 34q13-10 26 0t26 0 26 0 26 0M116 52q13-10 26 0t26 0 26 0 22 0M116 70q13-10 26 0t26 0 26 0 22 0M112 88q13-10 26 0t26 0 26 0 26 0" />
        </svg>
      </div>
    </div>
  );
}

/* ---------- replies ---------- */

const notes: { who: string; mono: string; says: string; tone: string; front: Front }[] = [
  { who: "Bea Lindqvist", mono: "BL", says: "Cried on the bus.", tone: "#f7b6cf", front: "cherry" },
  {
    who: "Otto and Mina",
    mono: "OM",
    says: "It is on the fridge.",
    tone: "#bfe0b0",
    front: "fish",
  },
  { who: "Gran", mono: "G", says: "Lovely. Who is it from?", tone: "#cdbdf2", front: "daisy" },
  { who: "Idris Vale", mono: "IV", says: "You remembered!", tone: "#ffc59b", front: "cake" },
];

export function Replies({ run }: { run: number }) {
  const list = useRef<HTMLUListElement>(null);
  const [turn, setTurn] = useState(0);
  useJob(run, () => {
    setTurn((x) => x + 1);
    return undefined;
  });
  // A note comes in on top and the pile moves down.
  useEffect(() => {
    if (!turn) return;
    for (const [i, el] of [...(list.current?.children ?? [])].entries())
      move(
        el,
        i
          ? [{ transform: "translateY(-100%)" }, { transform: "none" }]
          : [
              { transform: "translateY(-60%) scale(0.86)", opacity: 0 },
              { transform: "translateY(-60%) scale(0.86)", opacity: 0, offset: 0.22, easing: land },
              { opacity: 1, offset: 0.45 },
              { transform: "none", opacity: 1 },
            ],
        { duration: i ? 620 : 1000, delay: i * 30, easing: out, fill: "backwards" },
      );
  }, [turn]);
  return (
    <ul ref={list} className={s.pile}>
      {notes.map((_, i) => {
        const n = notes[(((i - turn) % notes.length) + notes.length) % notes.length];
        return (
          <li key={n.who}>
            <span className={s.mono} style={{ background: n.tone }} aria-hidden="true">
              {n.mono}
            </span>
            <span>
              <strong>{n.who}</strong>
              {n.says}
            </span>
            <Card front={n.front} />
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- reminders ---------- */

const nudges = [
  { what: "Nadia turns 40", when: "Friday. She likes fish." },
  { what: "Mum and Dad, 31 years", when: "Sunday. One card will do." },
  { what: "New neighbours moved in", when: "Third floor, no curtains yet." },
];

export function Remind({ run }: { run: number }) {
  const phone = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const [which, setWhich] = useState(0);
  useJob(run, () => {
    move(
      note,
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(-1.6em) scale(0.8)", opacity: 0 },
      ],
      { duration: 220, easing: "ease-in", fill: "forwards" },
    );
    const buzz = (delay: number) =>
      move(
        phone,
        [0, -1.6, 1.6, -1.6, 1.6, -1.2, 1, -0.5, 0].map((r) => ({
          transform: `rotate(${r}deg) translateX(${r * 0.08}em)`,
        })),
        { duration: 340, delay },
      );
    buzz(420);
    buzz(900);
    const later = setTimeout(() => {
      setWhich((x) => (x + 1) % nudges.length);
      for (const a of note.current?.getAnimations() ?? []) a.cancel();
      move(
        note,
        [
          { transform: "translateY(-2.2em) scale(0.4, 0.5)", opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 700, easing: land },
      );
    }, 430);
    return () => clearTimeout(later);
  });
  return (
    <div className={s.ring}>
      <div ref={phone} className={s.phone}>
        <p className={s.bar} aria-hidden="true">
          <span>8:02</span>
          <i />
          <svg viewBox="0 0 40 14" aria-hidden="true">
            <path d="M1 9h3v4H1zM6 6h3v7H6zM11 3h3v10h-3z" />
            <path
              d="M20 3.500h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM37.500 6.500v3"
              className={s.cell}
            />
            <path d="M20 5.500h9v5h-9z" />
          </svg>
        </p>
        <div ref={note} className={s.note}>
          <span className={s.mono} aria-hidden="true">
            T
          </span>
          <span>
            <strong>{nudges[which].what}</strong>
            {nudges[which].when}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- pick ---------- */

/** Five strips of cards. Every strip holds four, the first one mostly out of sight. */
const strips: Front[][] = [
  ["snail", "yay", "fish", "moon"],
  ["daisy", "cake", "cherry", "sun"],
  ["moon", "snail", "sun", "yay"],
  ["cherry", "fish", "daisy", "cake"],
  ["sun", "moon", "yay", "snail"],
];

export function Pick({
  run,
  front,
  onPick,
}: {
  run: number;
  front: Front;
  onPick: (front: Front) => void;
}) {
  const board = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0);
  useJob(run, () => {
    setTurn((x) => x + 1);
    return undefined;
  });
  // Strip after strip rolls on by one card.
  useEffect(() => {
    if (!turn) return;
    for (const [i, el] of [...(board.current?.children ?? [])].entries()) {
      const step = `calc(${i % 2 ? "" : "-1 * "}(var(--tall) + var(--gap)))`;
      move(el, [{ transform: `translateY(${step})` }, { transform: "none" }], {
        duration: 900,
        delay: i * 90,
        easing: "linear(0, 0.02 5%, 0.3 22%, 0.78 40%, 1.02 54%, 1.035 63%, 1.005 80%, 1)",
        fill: "backwards",
      });
    }
  }, [turn]);
  const seen = new Set<Front>();
  return (
    <div className={s.pick}>
      <div ref={board} className={s.board}>
        {strips.map((strip, i) => {
          const by = i % 2 ? turn : -turn;
          return (
            <div key={strip.join()} style={{ "--drop": i % 2 } as CSSProperties}>
              {strip.map((_, k) => {
                const at = (((k + by) % strip.length) + strip.length) % strip.length;
                const x = strip[at];
                // Each front is offered once to the keyboard; its twins are for the pointer.
                const twin = seen.has(x) || k === 0;
                if (!twin) seen.add(x);
                return (
                  <button
                    key={x}
                    type="button"
                    className={s.paper}
                    tabIndex={twin ? -1 : undefined}
                    aria-hidden={twin || undefined}
                    aria-label={fronts[x]}
                    aria-pressed={x === front}
                    onClick={() => onPick(x)}
                  >
                    <Card front={x} />
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
