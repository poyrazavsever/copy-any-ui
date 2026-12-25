"use client";

import { Pause } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { createGame, type Game, type Phase, type Tally } from "./game";
import s from "./roof-cat.module.css";

const KEY = "roof-cat-best";

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export function RoofCat() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const game = useRef<Game | null>(null);
  const [phase, setPhase] = useState<Phase>("title");
  const [tally, setTally] = useState<Tally>({ stars: 0, chimneys: 0, lives: 3 });
  const [best, setBest] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const g = createGame(el, { tally: setTally, phase: setPhase });
    game.current = g;
    try {
      setBest(Number(localStorage.getItem(KEY)) || 0);
    } catch {}

    let onScreen = true;
    const show = () => g.show(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      show();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => g.resize());
    ro.observe(el);

    let playing = false;
    const down = (e: globalThis.KeyboardEvent) => {
      playing = stage.current?.dataset.phase === "play";
      if (!playing) return;
      if (e.key === " " || e.key === "ArrowUp") {
        // The pause button keeps its own space bar.
        if ((e.target as Element).closest?.("button")) return;
        e.preventDefault();
        if (!e.repeat) g.press();
      } else if (e.key === "Escape" || e.key.toLowerCase() === "p") g.pause();
    };
    const up = (e: globalThis.KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp") g.release();
    };
    const blur = () => g.pause();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", show);
    return () => {
      g.stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", show);
    };
  }, []);

  useEffect(() => {
    if (phase === "play") stage.current?.focus({ preventScroll: true });
    else if (phase !== "title") button.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    if (phase !== "over" || tally.stars <= best) return;
    setBest(tally.stars);
    try {
      localStorage.setItem(KEY, String(tally.stars));
    } catch {}
  }, [phase, tally.stars, best]);

  function press(e: PointerEvent<HTMLElement>) {
    if (phase !== "play" || e.button) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    game.current?.press();
  }

  const night = `${plural(tally.stars, "star")} from ${plural(tally.chimneys, "chimney")}.`;
  const card = {
    title: {
      head: "Soot",
      text: "A small round cat, a town of chimneys, and stars that will not stay up.",
      go: "Start",
    },
    play: { head: "Soot", text: "", go: "" },
    paused: { head: "Paused", text: `${night} The chimneys will wait.`, go: "Carry on" },
    over: {
      head: "Home, then",
      text: `${night} ${best > 0 ? `Your best night: ${plural(best, "star")}.` : "Stars like it when you are in the air."}`,
      go: "Again",
    },
  }[phase];

  return (
    <>
      <div
        ref={stage}
        className={s.stage}
        data-phase={phase}
        role="application"
        aria-label="Soot, a game with one button. Hold the space bar, let go to jump to the next chimney."
        tabIndex={-1}
        onPointerDown={press}
        onPointerUp={() => game.current?.release()}
        onPointerCancel={() => game.current?.release()}
        onPointerMove={() => phase !== "play" && game.current?.wake()}
      >
        <canvas ref={canvas} className={s.canvas} />

        {phase === "play" ? (
          <>
            <h1 className={s.hidden}>Soot</h1>
            <div className={s.hud}>
              <p className={s.count}>
                <Star />
                <span className={s.hidden}>Stars: </span>
                <span key={tally.stars} className={s.number}>
                  {tally.stars}
                </span>
              </p>
              <p className={s.lives}>
                <span className={s.hidden}>Lives left: {tally.lives}</span>
                {[1, 2, 3].map((i) => (
                  <Face key={i} gone={i > tally.lives} />
                ))}
              </p>
              <button
                type="button"
                className={s.pause}
                aria-label="Pause"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => game.current?.pause()}
              >
                <Pause size={20} strokeWidth={0} fill="currentColor" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className={s.card} key={phase}>
            <h1 className={s.title}>{card.head}</h1>
            <p className={s.lead} role="status">
              {card.text}
            </p>
            <button
              ref={button}
              type="button"
              className={s.go}
              onClick={() => (phase === "paused" ? game.current?.resume() : game.current?.start())}
            >
              {card.go}
            </button>
          </div>
        )}
      </div>

      <ul className={s.rules}>
        <li>
          <svg viewBox="0 0 48 32" aria-hidden="true">
            <path
              d="M6 27C12 8 30 4 40 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray="0.1 6"
            />
            <circle cx="6" cy="27" r="4" fill="currentColor" />
            <path d="M34 19h12v11H34z" fill="currentColor" />
          </svg>
          <span>Hold longer to jump further. Space or touch.</span>
        </li>
        <li>
          <svg viewBox="0 0 48 32" aria-hidden="true">
            <path
              d="M2 5Q24 15 46 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M18 9.500q6 4 12 0l8 6-4 5-3-2v12H17V18.500l-3 2-4-5Z" fill="currentColor" />
          </svg>
          <span>Washing lines throw you to the next roof.</span>
        </li>
        <li>
          <Star />
          <span>Every star you catch lifts the moon.</span>
        </li>
      </ul>
    </>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 32 32" className={s.star} aria-hidden="true">
      <path
        d="M16 4.500l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.100L16 22.900l-7.2 3.9 1.4-8.100L4.3 13l8.1-1.100Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Face({ gone }: { gone: boolean }) {
  return (
    <svg viewBox="0 0 32 28" className={s.face} data-gone={gone || undefined} aria-hidden="true">
      <path
        d="M4 14C3 8 4 3 6 2c3 1 6 3 7 5h6c1-2 4-4 7-5 2 1 3 6 2 12 0 7-5 12-12 12S4 21 4 14Zm6.5 0a2 2.4 0 1 0 4 0 2 2.4 0 1 0-4 0Zm7 0a2 2.4 0 1 0 4 0 2 2.4 0 1 0-4 0Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}
