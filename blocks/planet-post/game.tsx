"use client";

import { ArrowLeft, ArrowRight, ArrowUp, Pause, Play } from "lucide-react";
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { kinds, paint, paintPlanet, signs, type View } from "./draw";
import s from "./planet-post.module.css";
import { advance, type Kind, kindNames, newWorld, ROUND, throwLetter } from "./world";

type Phase = "ready" | "play" | "paused" | "over";

const letters = (n: number) => `${n} ${n === 1 ? "letter" : "letters"}`;

export function Game({ title }: { title: string }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [kind, setKind] = useState<Kind>(0);
  const [best, setBest] = useState(0);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const world = useRef(newWorld());
  const view = useRef<View | null>(null);
  const planet = useRef<HTMLCanvasElement | null>(null);
  const now = useRef<Phase>("ready");
  now.current = phase;

  const show = useCallback(() => {
    const c = canvas.current?.getContext("2d");
    if (c && view.current && planet.current)
      paint(c, world.current, view.current, planet.current, now.current === "over");
  }, []);

  // The middle of the planet is laid out by the stylesheet; the canvas follows it.
  useEffect(() => {
    const fit = () => {
      const el = canvas.current;
      const box = stage.current?.getBoundingClientRect();
      const mid = disc.current?.getBoundingClientRect();
      if (!el || !box || !mid) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(box.width * dpr);
      el.height = Math.round(box.height * dpr);
      const r = mid.width / 2;
      if (r !== view.current?.r) planet.current = paintPlanet((r * 640) / 300, dpr);
      view.current = {
        width: box.width,
        height: box.height,
        dpr,
        x: mid.left - box.left + r,
        y: mid.top - box.top + r,
        r,
      };
      show();
    };
    const watch = new ResizeObserver(fit);
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, [show]);

  useEffect(() => {
    if (phase !== "play") {
      show();
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (at: number) => {
      const w = world.current;
      const dt = Math.min(0.05, (at - last) / 1000);
      last = at;
      for (let i = 0; i < 3; i++) advance(w, dt / 3, true);
      setCount(w.count);
      setKind(w.kind);
      setLeft(Math.ceil(ROUND - w.time));
      if (w.time >= ROUND) {
        w.speed = w.h = w.vh = 0;
        w.letters = [];
        w.specks = [];
        setBest((b) => Math.max(b, w.count));
        setPhase("over");
        return;
      }
      show();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const stop = () => setPhase("paused");
    const hidden = () => document.hidden && stop();
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && stop());
    if (stage.current) seen.observe(stage.current);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("blur", stop);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("blur", stop);
    };
  }, [phase, show]);

  const jump = useCallback(() => {
    world.current.buffer = 0.13;
    world.current.hold = true;
  }, []);
  const release = useCallback(() => {
    world.current.hold = false;
  }, []);

  useEffect(() => {
    if (phase !== "play") return;
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onButton = e.target instanceof Element && !!e.target.closest("button");
      if (e.key === " " && onButton) return;
      const key = e.key.toLowerCase();
      const go: Record<string, () => void> = {
        " ": jump,
        arrowup: jump,
        w: jump,
        arrowleft: () => throwLetter(world.current, -1),
        a: () => throwLetter(world.current, -1),
        arrowright: () => throwLetter(world.current, 1),
        d: () => throwLetter(world.current, 1),
        arrowdown: () => {},
        escape: () => setPhase("paused"),
        p: () => setPhase("paused"),
      };
      if (!go[key]) return;
      e.preventDefault();
      if (!e.repeat) go[key]();
    };
    const up = (e: KeyboardEvent) =>
      [" ", "arrowup", "w"].includes(e.key.toLowerCase()) && release();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      release();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase, jump, release]);

  const start = () => {
    if (phase !== "paused") {
      world.current = newWorld();
      setCount(0);
      setLeft(ROUND);
    }
    setPhase("play");
    stage.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (phase === "over" || phase === "paused") main.current?.focus({ preventScroll: true });
  }, [phase]);

  // A press works on the way down; a click without a pointer comes from the keyboard.
  const press = (act: () => void) => ({
    onPointerDown: (e: PointerEvent) => {
      if (e.button) return;
      act();
    },
    onClick: (e: { detail: number }) => {
      if (e.detail === 0) act();
    },
  });

  const playing = phase === "play";

  return (
    <div className={s.stage} ref={stage} tabIndex={-1} data-phase={phase}>
      <canvas ref={canvas} className={s.canvas} />
      <div className={s.disc} ref={disc}>
        {phase === "ready" && (
          <div className={s.panel}>
            <h1 className={s.title}>{title}</h1>
            <p className={s.text}>Match every letter to its box before the sun goes down.</p>
          </div>
        )}
        {phase === "paused" && (
          <div className={s.panel}>
            <h1 className={s.title}>Resting</h1>
            <p className={s.text}>
              {letters(count)} home, {left} s left.
            </p>
          </div>
        )}
        {phase === "over" && (
          <div className={s.panel} role="status">
            <h1 className={s.title}>{letters(count)} home</h1>
            <p className={s.text}>
              {count >= best && count > 0 ? "Your best round today." : `Best today: ${best}.`}
            </p>
          </div>
        )}
        {playing ? (
          <div className={s.score}>
            <h1 className={s.quiet}>{title}</h1>
            <svg
              className={s.letter}
              key={`${kind}-${count}`}
              viewBox="-17 -13 34 27"
              role="img"
              aria-label={`This letter goes to a ${kindNames[kind]} box`}
            >
              <rect x="-15" y="-11.500" width="30" height="23" rx="3" fill={kinds[kind]} />
              <path d={signs[kind]} fill="#fffaf0" />
            </svg>
            <p className={s.count} key={count}>
              {count}
              <span className={s.quiet}> delivered</span>
            </p>
            <p className={s.text}>
              <b>{left}</b> s till dark
            </p>
          </div>
        ) : (
          <button type="button" className={s.main} ref={main} onClick={start}>
            <Play aria-hidden="true" />
            {{ ready: "Start the round", paused: "Carry on", over: "Go again", play: "" }[phase]}
          </button>
        )}
      </div>

      {playing && (
        <button
          type="button"
          className={s.pause}
          aria-label="Pause"
          onClick={() => setPhase("paused")}
        >
          <Pause aria-hidden="true" />
        </button>
      )}

      <fieldset className={s.keys} aria-label="Controls">
        <button
          type="button"
          disabled={!playing}
          {...press(() => throwLetter(world.current, -1))}
          aria-keyshortcuts="ArrowLeft"
        >
          <ArrowLeft aria-hidden="true" />
          Throw back
        </button>
        <button
          type="button"
          disabled={!playing}
          {...press(jump)}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onContextMenu={(e) => e.preventDefault()}
          aria-keyshortcuts="Space ArrowUp"
        >
          <ArrowUp aria-hidden="true" />
          Jump
        </button>
        <button
          type="button"
          disabled={!playing}
          {...press(() => throwLetter(world.current, 1))}
          aria-keyshortcuts="ArrowRight"
        >
          <ArrowRight aria-hidden="true" />
          Throw ahead
        </button>
      </fieldset>
    </div>
  );
}
