"use client";

import { BookOpen, Check, Lock, Map as MapIcon, Trophy } from "lucide-react";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Figure } from "./figure";
import s from "./game-path.module.css";
import { Lesson, REWARD } from "./lesson";
import { LESSONS, PATH } from "./lessons";
import { Pim } from "./pim";
import type { FigureId } from "./stars";

const STEP = 130;
const GOAL = 40;
const NIGHTS = ["M", "T", "W", "T", "F", "S", "S"];
const TODAY = 4;
const RIVALS = [
  { name: "Ines", sparks: 238, tone: "a" },
  { name: "Tobias", sparks: 204, tone: "b" },
  { name: "Wren", sparks: 171, tone: "c" },
  { name: "Okan", sparks: 149, tone: "d" },
  { name: "Maud", sparks: 126, tone: "b" },
  { name: "Leif", sparks: 98, tone: "a" },
];
const VIEWS = [
  { id: "path", name: "Path", Icon: MapIcon },
  { id: "book", name: "Star book", Icon: BookOpen },
  { id: "league", name: "League", Icon: Trophy },
] as const;
type View = (typeof VIEWS)[number]["id"];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const lessonsBefore = (at: number) => PATH.slice(0, at).filter((p) => p.kind === "lesson").length;

function Brand() {
  return (
    <p className={s.brand}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M27 19.500A12.5 12.5 0 1 1 13 4.800a10 10 0 0 0 14 14.700Z"
          fill="var(--sec-accent)"
        />
        <path
          d="m23 4 1.7 4.300L29 10l-4.3 1.700L23 16l-1.7-4.300L17 10l4.3-1.700Z"
          fill="var(--sec-gold-deep)"
        />
      </svg>
      Duskling
    </p>
  );
}

/** Sinks and springs back like a real key: an elliptical plate that goes down into its own footprint. */
function Coin({
  state,
  label,
  onPress,
  children,
}: {
  state: "done" | "now" | "locked";
  label: string;
  onPress: (el: HTMLButtonElement) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={s.coin}
      data-state={state}
      aria-label={label}
      aria-disabled={state === "locked" || undefined}
      onClick={(e) => onPress(e.currentTarget)}
    >
      <span className={s.coinWell}>
        <span className={s.coinPlate}>
          <span className={s.coinFace}>{children}</span>
        </span>
      </span>
    </button>
  );
}

function Jar({ state }: { state: "done" | "now" | "locked" }) {
  return (
    <svg viewBox="0 0 120 124" className={s.jar} data-state={state} aria-hidden="true">
      <path
        d="M26 40c-10 6-14 14-14 24v34c0 12 8 20 20 20h56c12 0 20-8 20-20V64c0-10-4-18-14-24Z"
        className={s.jarGlass}
      />
      <g className={s.jarFlies}>
        {[
          [42, 74, 6],
          [70, 62, 5],
          [82, 88, 7],
          [54, 98, 5],
          [33, 92, 4],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path d="M24 60c-3 8-2 20-2 32" className={s.jarShine} />
      <g className={s.jarLid}>
        <rect x="22" y="14" width="76" height="26" rx="8" />
        <path d="M22 28h76v4a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8Z" className={s.jarLidEdge} />
      </g>
    </svg>
  );
}

export function Game() {
  const [view, setView] = useState<View>("path");
  const [at, setAt] = useState(3);
  const [today, setToday] = useState(20);
  const [week, setWeek] = useState(155);
  const [part, setPart] = useState(0);
  const [open, setOpen] = useState<{ step: number; id: FigureId; x: number; y: number }>();
  const [nudge, setNudge] = useState<number>();
  const [news, setNews] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  const lit = lessonsBefore(at);
  const goalMet = today >= GOAL;
  const streak = goalMet ? 13 : 12;
  const current = PATH[at];
  const table = [...RIVALS, { name: "You", sparks: week, tone: "me" }].sort(
    (a, b) => b.sparks - a.sparks,
  );
  const rank = table.findIndex((r) => r.name === "You");

  // Pim follows the pointer with his eyes.
  useEffect(() => {
    let raf = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = flyer.current;
        if (!el || calm()) return;
        const b = el.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2);
        const dy = e.clientY - (b.top + b.height * 0.35);
        const k = 4 / Math.max(90, Math.hypot(dx, dy));
        el.style.setProperty("--look-x", `${dx * k}px`);
        el.style.setProperty("--look-y", `${dy * k}px`);
      });
    };
    addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", look);
    };
  }, []);

  useEffect(() => {
    if (nudge === undefined) return;
    const t = setTimeout(() => setNudge(undefined), 2600);
    return () => clearTimeout(t);
  }, [nudge]);

  // When the path moves on, Pim picks up his lamp and flies to the next step.
  const before = useRef(at);
  useEffect(() => {
    if (before.current === at) return;
    before.current = at;
    if (!calm())
      flyer.current?.animate(
        [
          { transform: "translateY(0) rotate(0)" },
          { transform: "translateY(-64px) rotate(-7deg)", offset: 0.45, easing: "ease-in-out" },
          { transform: "translateY(-14px) rotate(5deg)", offset: 0.82 },
          { transform: "translateY(0) rotate(0)" },
        ],
        { duration: 1500, delay: 350, easing: "ease-in-out" },
      );
    const box = ring.current?.getBoundingClientRect();
    if (box)
      scrollTo({
        top: scrollY + box.top + box.height / 2 - innerHeight * 0.58,
        behavior: calm() ? "auto" : "smooth",
      });
  }, [at]);

  const press = (i: number, el: HTMLButtonElement) => {
    const step = PATH[i];
    if (!step || open) return;
    if (i > at) {
      setNudge(i);
      setNews("");
      return;
    }
    setNudge(undefined);
    if (step.kind === "jar") {
      if (i < at) return;
      setToday(today + 10);
      setWeek(week + 10);
      setAt(at + 1);
      setNews("Jar opened, ten sparks. The next lesson is ready.");
      return;
    }
    const b = el.getBoundingClientRect();
    // Let the key reach the bottom first.
    setTimeout(
      () => setOpen({ step: i, id: step.id, x: b.left + b.width / 2, y: b.top + b.height / 2 }),
      calm() ? 0 : 130,
    );
  };

  const close = (r: { finished: boolean; clean: boolean; solved: number }) => {
    const step = open?.step;
    setOpen(undefined);
    if (!r.finished) {
      if (step === at) setPart(r.solved);
      return;
    }
    const won = REWARD.finish + (r.clean ? REWARD.clean : 0);
    setToday(today + won);
    setWeek(week + won);
    if (step === at) {
      setPart(0);
      setAt(at + 1);
      setNews(`Lesson finished, ${won} sparks. The path moves on.`);
    } else setNews(`Practised again, ${won} sparks.`);
  };

  const side = (current?.x ?? -66) > 0 ? -1 : 1;
  const pimY = Math.min(at, PATH.length - 1) * STEP;

  return (
    <div className={s.app} ref={root}>
      <nav className={s.nav} aria-label="Main">
        <Brand />
        <ul>
          {VIEWS.map(({ id, name, Icon }) => (
            <li key={id}>
              <button
                type="button"
                aria-current={view === id ? "page" : undefined}
                onClick={() => {
                  setView(id);
                  scrollTo({ top: 0 });
                }}
              >
                <Icon aria-hidden="true" />
                {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className={s.main}>
        <div className={s.band} data-view={view}>
          <ul className={s.quick} aria-label="Today">
            <li>
              <MoonMark /> {streak} <span>nights</span>
            </li>
            <li>
              <SparkMark /> {today} <span>sparks today</span>
            </li>
          </ul>
          <h1>
            {view === "path"
              ? "Your first seven constellations"
              : view === "book"
                ? "Star book"
                : "Lantern league"}
          </h1>
          <p>{view === "league" ? `Place ${rank + 1} of ${table.length}` : `${lit} of 7 lit`}</p>
        </div>

        {view === "path" && (
          <div className={s.trail} style={{ "--count": PATH.length } as CSSProperties}>
            <div className={s.trailIn}>
              <svg
                className={s.thread}
                viewBox={`-195 0 390 ${STEP * PATH.length}`}
                width="390"
                height={STEP * PATH.length}
                aria-hidden="true"
              >
                {PATH.slice(1).map((p, i) => {
                  const from = PATH[i] ?? p;
                  const line = { x1: from.x, y1: i * STEP + 65, x2: p.x, y2: (i + 1) * STEP + 65 };
                  return (
                    <g key={`${p.x}-${line.y1}`}>
                      <line {...line} className={s.threadDim} />
                      <line
                        {...line}
                        pathLength={1}
                        className={s.threadLit}
                        data-on={i < at || undefined}
                      />
                    </g>
                  );
                })}
              </svg>

              {current && (
                <div
                  ref={ring}
                  className={s.ring}
                  style={{ transform: `translate(${current.x}px, ${at * STEP}px)` }}
                  data-jar={current.kind === "jar" || undefined}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 160 144" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <ellipse
                        key={i}
                        cx="80"
                        cy="72"
                        rx="73"
                        ry="65"
                        pathLength={400}
                        strokeDasharray="82 318"
                        strokeDashoffset={-i * 100 - 9}
                        data-on={i < part || undefined}
                      />
                    ))}
                  </svg>
                </div>
              )}

              <ol className={s.steps}>
                {PATH.map((p, i) => {
                  const state = i < at ? "done" : i === at ? "now" : "locked";
                  const name = p.kind === "jar" ? "Jar of fireflies" : LESSONS[p.id].name;
                  const label =
                    state === "locked"
                      ? `${name}, locked`
                      : p.kind === "jar"
                        ? state === "now"
                          ? "Open the jar of fireflies"
                          : "Jar of fireflies, opened"
                        : state === "now"
                          ? `Start lesson: ${name}`
                          : `${name}, lit. Practise again`;
                  return (
                    <li
                      key={name}
                      style={{ transform: `translate(${p.x}px, ${i * STEP}px)` }}
                      data-nudge={nudge === i || undefined}
                    >
                      {p.kind === "jar" ? (
                        <button
                          type="button"
                          className={s.jarButton}
                          aria-label={label}
                          aria-disabled={state !== "now" || undefined}
                          onClick={(e) => press(i, e.currentTarget)}
                        >
                          <Jar state={state} />
                        </button>
                      ) : (
                        <Coin state={state} label={label} onPress={(el) => press(i, el)}>
                          <Figure id={p.id} line={4} dot={2} pad={12} />
                        </Coin>
                      )}
                      {nudge === i && (
                        <span className={s.nudge} role="status">
                          <Lock aria-hidden="true" />
                          {current?.kind === "jar"
                            ? "Open the jar first"
                            : `First: ${current ? LESSONS[current.id].name : ""}`}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>

              {current && (
                <div
                  className={s.call}
                  style={{ transform: `translate(${current.x}px, ${at * STEP}px)` }}
                  aria-hidden="true"
                >
                  <span className={s.bubble}>
                    {current.kind === "jar" ? "Open" : part ? "Go on" : "Start"}
                  </span>
                </div>
              )}

              <div
                className={s.perch}
                style={{ "--side": side, "--y": `${pimY}px` } as CSSProperties}
              >
                <div className={s.perchShadow} />
                <div ref={flyer}>
                  <Pim lamp mood={current ? "calm" : "happy"} />
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "book" && (
          <ul className={s.book}>
            {PATH.map((p, i) =>
              p.kind === "lesson" ? (
                <li key={p.id} data-lit={i < at || undefined}>
                  <Figure id={p.id} line={1.3} />
                  <h2>{LESSONS[p.id].name}</h2>
                  <p>{i < at ? LESSONS[p.id].learned : "Still dark. Reach it on the path."}</p>
                </li>
              ) : null,
            )}
          </ul>
        )}

        {view === "league" && (
          <div className={s.leaguePage}>
            <League table={table} />
            <p>The week closes on Sunday night. The first three move up to the Beacon league.</p>
          </div>
        )}
      </main>

      <aside className={s.aside} data-view={view} aria-label="Your week">
        <section className={s.card}>
          <h2 className={s.streak}>
            <MoonMark />
            <span>
              <strong key={streak}>{streak}</strong> nights in a row
            </span>
          </h2>
          <ol className={s.nights}>
            {NIGHTS.map((d, i) => {
              const on = i < TODAY || (i === TODAY && goalMet);
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: the week never changes order
                <li key={i} data-on={on || undefined} data-today={i === TODAY || undefined}>
                  <span>{on && <Check aria-hidden="true" />}</span>
                  <span aria-hidden="true">{d}</span>
                  <span className={s.srOnly}>
                    {on ? "done" : i === TODAY ? "today, not yet" : "to come"}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Today's goal</h2>
            <p>
              {today} of {GOAL} sparks
            </p>
          </div>
          <div
            className={s.goal}
            role="progressbar"
            aria-label="Today's goal"
            aria-valuemin={0}
            aria-valuemax={GOAL}
            aria-valuenow={Math.min(today, GOAL)}
          >
            <span style={{ transform: `translateX(${Math.min(1, today / GOAL) * 100 - 100}%)` }} />
          </div>
          <p className={s.cardNote}>
            {goalMet ? "Done. Night thirteen counts." : "One lesson gets you there."}
          </p>
        </section>

        {view !== "league" && (
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Lantern league</h2>
              <p>Ends Sunday</p>
            </div>
            <League table={table.slice(0, 5)} />
          </section>
        )}
      </aside>

      <p className={s.srOnly} role="status">
        {news}
      </p>
      {open && <Lesson key={open.id} lesson={LESSONS[open.id]} origin={open} onClose={close} />}
    </div>
  );
}

function League({ table }: { table: { name: string; sparks: number; tone: string }[] }) {
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const order = table.map((r) => r.name).join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: measure again whenever the order changes
  useLayoutEffect(() => {
    for (const li of list.current?.children ?? []) {
      const el = li as HTMLElement;
      const name = el.dataset.name ?? "";
      const old = tops.current.get(name);
      const top = el.offsetTop;
      if (old !== undefined && old !== top && !calm())
        el.animate([{ transform: `translateY(${old - top}px)` }, { transform: "none" }], {
          duration: 700,
          delay: 500,
          fill: "backwards",
          easing: "cubic-bezier(0.3, 1.3, 0.5, 1)",
        });
      tops.current.set(name, top);
    }
  }, [order]);

  return (
    <ol className={s.league} ref={list}>
      {table.map((r, i) => (
        <li key={r.name} data-name={r.name} data-me={r.tone === "me" || undefined}>
          <span className={s.place}>{i + 1}</span>
          <span className={s.avatar} data-tone={r.tone} aria-hidden="true">
            {r.name[0]}
          </span>
          <span className={s.who}>{r.name}</span>
          <span className={s.points}>{r.sparks}</span>
        </li>
      ))}
    </ol>
  );
}

function MoonMark() {
  return (
    <svg viewBox="0 0 32 32" className={s.moon} aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="var(--sec-gold)" />
      <path
        d="M16 2a14 14 0 1 0 0 28c4-3.5 6-8 6-14S20 5.5 16 2Z"
        fill="var(--sec-gold-deep)"
        opacity="0.45"
      />
      <circle cx="21" cy="12" r="2.6" fill="var(--sec-gold-deep)" opacity="0.6" />
      <circle cx="24" cy="19" r="1.7" fill="var(--sec-gold-deep)" opacity="0.6" />
    </svg>
  );
}

function SparkMark() {
  return (
    <svg viewBox="0 0 32 32" className={s.moon} aria-hidden="true">
      <path
        d="M16 2.500c1.6 7.5 4.5 10.4 12 12.5-7.5 2.2-10.4 5-12 12.500C14.4 20 11.5 17.2 4 15c7.5-2.1 10.4-5 12-12.500Z"
        fill="var(--pim-pink)"
      />
    </svg>
  );
}
