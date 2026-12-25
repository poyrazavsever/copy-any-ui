"use client";

import { Pause, Play } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoom, type View } from "./gl";
import s from "./sunlit-speaker.module.css";
import { BEAT, createTone } from "./tone";

type Room = NonNullable<ReturnType<typeof createRoom>>;

const REST = 0.765; // late afternoon
const FIRST = 0.64;
const MIN = 0.04;
const MAX = 0.96;

/** 6:00 on the left end of the line, 20:30 on the right end. */
const minutesAt = (u: number) => Math.round((360 + u * 870) / 5) * 5;
const clockAt = (u: number) => {
  const m = minutesAt(u);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
const lineTop = (u: number) => `${(1 - 4 * u * (1 - u)) * 100}%`;
const clamp = (u: number) => Math.min(MAX, Math.max(MIN, u));

/** A speaker in a sunlit room. The sun can be dragged along its line, and the speaker can play. */
export function Room({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const [sun, setSun] = useState(REST);
  const [playing, setPlaying] = useState(false);
  const engine = useRef({
    goal: REST,
    held: false,
    playing: false,
    clock: (): number => 0,
    wake: () => {},
  });
  const tone = useRef<ReturnType<typeof createTone> | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const state = engine.current;
    if (!el) return;
    const made = createRoom(el);
    if (!made) return;
    let room: Room | null = null; // null until the graphics card has read the shaders
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const view: View = {
      sun: still.matches ? REST : FIRST,
      cone: 0,
      time: 0,
      waves: new Float32Array(5),
    };
    let raf = 0;
    let last = 0;
    let visible = true;
    let quality = 1;
    let sharp = false; // the room on screen is painted at full quality
    let slow = 0;
    let alive = 0; // seconds since anything happened
    let intro = still.matches ? 1 : 0;
    let swing = 0;

    const tick = (t: number) => {
      raf = 0;
      if (!room) return;
      const real = t / 1000 - last;
      const dt = Math.min(0.05, Math.max(0.001, real));
      last = t / 1000;
      alive += dt;
      let sunMoves = false;

      if (intro < 1) {
        // The day runs in from late morning, once.
        intro = state.held ? 1 : Math.min(1, intro + Math.min(real, 0.2) / 1.7);
        const k = 1 - (1 - intro) ** 3;
        view.sun =
          intro < 1 ? FIRST + (state.goal - FIRST) * k : state.held ? view.sun : state.goal;
        sunMoves = true;
      } else if (view.sun !== state.goal) {
        const gap = state.goal - view.sun;
        view.sun =
          still.matches || Math.abs(gap) < 0.0005
            ? state.goal
            : view.sun + gap * (1 - Math.exp(-dt * 16));
        sunMoves = true;
      }

      view.waves.fill(0);
      swing += ((state.playing ? 1 : 0) - swing) * (1 - Math.exp(-dt * 9));
      if (swing < 0.004 && !state.playing) swing = 0;
      const sound = swing > 0 && !still.matches;
      if (sound) {
        const now = Math.max(0, state.clock());
        const since = now % BEAT;
        // A push on the beat, then a slow breath back.
        view.cone =
          swing *
          (0.034 * Math.exp(-since * 3.2) * Math.cos(since * 15) + 0.007 * Math.sin(now * 2.1));
        for (let i = 0; i < 5; i++) {
          const age = since + i * BEAT * 0.5;
          if (state.playing && age <= now) view.waves[i] = age * 0.72;
        }
        alive = 0;
      } else view.cone = 0;

      if (sunMoves) {
        alive = 0;
        // Slow machine: paint the moving room with fewer pixels, then sharpen it when it rests.
        slow = slow * 0.8 + (real > 0.026 ? 0.2 : real < 0.018 ? -0.02 : 0);
        if (slow > 0.6 && quality > 0.3) {
          quality *= 0.75;
          slow = 0;
        }
        room.paint(view, quality, 1, false);
        sharp = false;
      } else if (!sharp) {
        room.paint(view, 1, 4, false);
        sharp = true;
      } else if (sound) room.paint(view, 1, 4, true);

      if (!still.matches) view.time += dt;
      room.show(view);
      el.dataset.ready = "";
      const more = sunMoves || !sharp || sound || swing > 0 || (!still.matches && alive < 24);
      if (more && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      alive = 0;
      if (raf || !room || !visible || document.hidden) return;
      last = performance.now() / 1000;
      raf = requestAnimationFrame(tick);
    };
    state.wake = wake;

    const resize = new ResizeObserver(() => {
      const b = el.getBoundingClientRect();
      if (!b.width) return;
      room?.resize(b.width, b.height);
      sharp = false;
      wake();
    });
    let poll = window.setInterval(() => {
      const done = made.ready();
      if (done === null) return;
      window.clearInterval(poll);
      poll = 0;
      if (!done) return;
      room = made;
      resize.observe(el);
    }, 40);
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    watch.observe(el);
    const stir = () => {
      if (!raf) wake();
      alive = 0;
    };
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      visible = false;
    };
    window.addEventListener("pointermove", stir, { passive: true });
    document.addEventListener("visibilitychange", wake);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(poll);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", stir);
      document.removeEventListener("visibilitychange", wake);
      el.removeEventListener("webglcontextlost", lost);
      state.wake = () => {};
    };
  }, []);

  useEffect(() => {
    const hush = () => {
      if (!document.hidden || !engine.current.playing) return;
      engine.current.playing = false;
      tone.current?.stop();
      setPlaying(false);
    };
    document.addEventListener("visibilitychange", hush);
    return () => {
      document.removeEventListener("visibilitychange", hush);
      tone.current?.close();
      tone.current = null;
    };
  }, []);

  const move = (u: number) => {
    const next = clamp(u);
    engine.current.goal = next;
    setSun(next);
    engine.current.wake();
  };
  const toggle = () => {
    const on = !playing;
    if (on) {
      tone.current ??= createTone();
      tone.current.play();
      engine.current.clock = tone.current.clock;
    } else tone.current?.stop();
    engine.current.playing = on;
    engine.current.wake();
    setPlaying(on);
  };

  const follow = (e: PointerEvent) => {
    const b = arc.current?.getBoundingClientRect();
    if (b) move((e.clientX - b.left) / b.width);
  };
  const press = (e: PointerEvent) => {
    if (e.button) return;
    engine.current.held = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    follow(e);
  };
  const drag = (e: PointerEvent) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e);
  };
  const drop = () => {
    engine.current.held = false;
  };
  const keys = (e: KeyboardEvent) => {
    const step = 0.0345; // half an hour
    const to = {
      ArrowRight: sun + step,
      ArrowUp: sun + step,
      ArrowLeft: sun - step,
      ArrowDown: sun - step,
      PageUp: sun + step * 4,
      PageDown: sun - step * 4,
      Home: MIN,
      End: MAX,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  return (
    <div className={s.room}>
      <div aria-hidden="true">
        <canvas ref={canvas} className={s.canvas} />
      </div>
      {Array.isArray(children) ? children[0] : null}
      <div ref={arc} className={s.arc}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.line} aria-hidden="true">
          <path d="M0 100Q50 -100 100 100" className={s.thin} />
          <path d="M0 100Q50 -100 100 100" className={s.grab} onPointerDown={follow} />
        </svg>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Time of day"
          aria-valuemin={minutesAt(MIN)}
          aria-valuemax={minutesAt(MAX)}
          aria-valuenow={minutesAt(sun)}
          aria-valuetext={clockAt(sun)}
          className={s.sun}
          style={{ left: `${sun * 100}%`, top: lineTop(sun) }}
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={drop}
          onPointerCancel={drop}
          onKeyDown={keys}
        >
          <span className={s.time}>{clockAt(sun)}</span>
        </div>
      </div>
      <div className={s.words}>
        {Array.isArray(children) ? children[1] : children}
        <button type="button" className={s.play} onClick={toggle}>
          {playing ? (
            <Pause className={s.icon} aria-hidden="true" />
          ) : (
            <Play className={s.icon} aria-hidden="true" />
          )}
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
