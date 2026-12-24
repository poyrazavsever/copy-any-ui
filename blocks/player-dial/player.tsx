"use client";

import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { album, clock, find, songs, starts, total } from "./album";
import { dialPainter, dialSize } from "./dial";
import s from "./player-dial.module.css";
import { makeSound, type Sound } from "./sound";

const TAU = Math.PI * 2;
/** One full turn is a minute of music, one notch is two seconds. */
const perTurn = 60;
const notch = TAU / 30;
const begin = starts[1] + 76;
/** The lit row is the third one of the drum. */
const slot = 2;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const unhex = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.trim().slice(i, i + 2), 16) / 255);
/** Leaves gently, lands heavily. */
const heavy = (x: number) => 1 - (1 - x) ** 3 * (1 + 3 * x);
const smooth = (x: number) => x * x * (3 - 2 * x);
/** Rows from the lit one; the list is a drum, so the last song sits above the first. */
const around = (row: number) => {
  const n = songs.length;
  const low = -slot - 0.5;
  return ((((row - low) % n) + n) % n) + low;
};
/** Where the drum stands: in the last seconds of a song the next one rolls into the slot. */
const drumAt = (t: number) => {
  const { song, into } = find(t);
  return song + smooth(Math.max(0, 1 - (songs[song].long - into) / 5));
};

type Wind = { from: number; to: number; a0: number; a1: number; age: number; long: number };

export function Player() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const bars = useRef<HTMLSpanElement>(null);
  const sound = useRef<Sound | null>(null);
  const wake = useRef(() => {});
  const [song, setSong] = useState(find(begin).song);
  const [playing, setPlaying] = useState(false);
  const [mute, setMute] = useState(false);

  const m = useRef({
    t: begin,
    a: (begin / perTurn) * TAU,
    v: 0,
    held: false,
    goal: 0,
    hand: 0,
    wind: null as Wind | null,
    drum: drumAt(begin),
    roll: 0,
    glow: 0.82,
    playing: false,
    mute: false,
    step: 0,
  });

  useEffect(() => {
    const el = box.current;
    const board = canvas.current;
    if (!el || !board) return;
    const k = m.current;
    const ink = getComputedStyle(el);
    const tint = (name: string) => unhex(ink.getPropertyValue(name));
    const painter = dialPainter(board, {
      metal: tint("--sec-metal"),
      hot: tint("--sec-accent"),
      warm: tint("--sec-warm"),
      well: tint("--sec-well"),
    });
    if (painter) el.dataset.ready = "";
    let frame = 0;
    let last = 0;
    let seen = true;
    let told = -1;
    let which = find(k.t).song;
    k.step = Math.round(k.a / notch);

    const move = (dt: number) => {
      const before = k.a;
      if (k.wind) {
        const w = k.wind;
        w.age += dt;
        const x = calm() ? 1 : Math.min(1, w.age / w.long);
        const f = heavy(x);
        k.t = w.from + (w.to - w.from) * f;
        k.a = w.a0 + (w.a1 - w.a0) * f;
        k.v = (k.a - before) / dt;
        if (x === 1) {
          k.wind = null;
          k.v = 0;
        }
        return;
      }
      if (k.held) {
        // The hand pulls through the notches: the dial hangs back, then drops into the next one.
        const goal = calm()
          ? Math.round(k.goal / notch) * notch
          : k.goal - (notch / TAU) * 0.72 * Math.sin((k.goal / notch) * TAU);
        if (calm()) {
          k.a = goal;
          k.v = 0;
        } else {
          k.v += ((goal - k.a) * 1100 - k.v * 58) * dt;
          k.a += k.v * dt;
        }
      } else if (calm()) {
        k.v = 0;
        if (k.playing) k.a += (dt / perTurn) * TAU;
      } else {
        const motor = k.playing ? TAU / perTurn : 0;
        k.v = motor + (k.v - motor) * Math.exp(-1.45 * dt);
        if (!k.playing && Math.abs(k.v) < 5) {
          k.v -= 42 * Math.sin((k.a / notch) * TAU) * dt;
          if (Math.abs(k.v) < 2.6) k.v *= Math.exp(-13 * dt);
        }
        k.a += k.v * dt;
      }
      k.t += ((k.a - before) / TAU) * perTurn;
    };

    const show = () => {
      const { song: now, into } = find(k.t);
      if (now !== which) {
        which = now;
        setSong(now);
      }
      const shown = calm() ? Math.round(k.a / notch) * notch : k.a;
      painter?.draw(shown, k.v, into / songs[now].long, k.glow);
      const second = Math.floor(into + 0.02);
      if (second !== told) {
        told = second;
        if (time.current) time.current.textContent = clock(second);
        el.setAttribute("aria-valuenow", String(second));
      }
      for (const [i, row] of rows.current.entries())
        row?.style.setProperty("--at", around(i - k.drum).toFixed(4));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const parts = Math.ceil(dt / 0.004);
      for (let i = 0; i < parts; i++) move(dt / parts);

      const n = Math.round(k.a / notch);
      if (n !== k.step) {
        k.step = n;
        if (k.held || (!k.wind && Math.abs(k.v) > 0.4)) {
          if (!k.mute) sound.current?.tick(k.held ? 1 : Math.min(1, Math.abs(k.v) / 8));
          if (k.held) navigator.vibrate?.(4);
        }
      }

      // The drum follows on a spring, always the short way round.
      const count = songs.length;
      let gap = drumAt(k.t) - k.drum;
      gap -= Math.round(gap / count) * count;
      if (calm()) {
        k.drum += gap;
        k.roll = 0;
      } else {
        const small = dt / 4;
        for (let i = 0; i < 4; i++) {
          k.roll += (gap * 240 - k.roll * 27) * small;
          k.drum += k.roll * small;
          gap -= k.roll * small;
        }
      }
      const power = k.playing || k.held ? 1 : 0.82;
      k.glow += (power - k.glow) * (1 - Math.exp(-dt * 7));

      const here = find(k.t);
      if (k.playing && !k.held && !k.wind && !k.mute) sound.current?.at(here.song, here.into);
      if (bars.current && k.playing && !calm())
        for (const [i, bar] of [...bars.current.children].entries()) {
          const wave = Math.sin(now * (0.0061 + i * 0.0017) + i * 2.1) * Math.sin(now * 0.0023 + i);
          (bar as HTMLElement).style.transform = `scaleY(${(0.62 + 0.38 * wave).toFixed(3)})`;
        }
      show();
      const busy =
        k.playing ||
        k.held ||
        k.wind ||
        Math.abs(k.v) > 0.004 ||
        Math.abs(gap) + Math.abs(k.roll) > 0.002 ||
        Math.abs(power - k.glow) > 0.004;
      frame = busy && seen ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (frame || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      painter?.resize(board.clientWidth);
      show();
    });
    size.observe(board);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting || k.playing;
      if (seen) wake.current();
    });
    eye.observe(el);
    const away = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", away);

    // The wheel turns the dial too, but only where it cannot be meant for the page.
    let rest = 0;
    const wheel = (e: WheelEvent) => {
      if (document.documentElement.scrollHeight > innerHeight + 4) return;
      e.preventDefault();
      if (!k.held) k.goal = k.a;
      k.wind = null;
      k.held = true;
      k.goal += e.deltaY * 0.0045;
      clearTimeout(rest);
      rest = window.setTimeout(() => {
        k.held = false;
      }, 140);
      wake.current();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      size.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", away);
      el.removeEventListener("wheel", wheel);
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  useEffect(() => {
    const k = m.current;
    k.playing = playing;
    k.mute = mute;
    sound.current?.level(playing && !mute);
    if (!playing)
      for (const bar of bars.current?.children ?? []) (bar as HTMLElement).style.transform = "";
    wake.current();
  }, [playing, mute]);

  /** Spins to a second of the album. Long ways are shown as a few quick turns. */
  const windTo = (to: number) => {
    const k = m.current;
    let gap = to - k.t;
    gap -= Math.round(gap / total) * total;
    const turns = gap / perTurn;
    const shown = turns - Math.trunc(turns) + Math.max(-2, Math.min(2, Math.trunc(turns)));
    k.wind = {
      from: k.t,
      to: k.t + gap,
      a0: k.a,
      a1: k.a + shown * TAU,
      age: 0,
      long: 0.42 + Math.min(3, Math.abs(shown)) * 0.24,
    };
    wake.current();
  };
  /** Where the dial is going: the end of a spin, or here. */
  const aim = () => m.current.wind?.to ?? m.current.t;
  const skip = (by: number) => {
    const { song: at, into } = find(aim());
    const to = by < 0 && into > 4 ? at : at + by;
    windTo(starts[(to + songs.length) % songs.length]);
  };
  const press = (on: boolean) => {
    sound.current ??= makeSound();
    setPlaying(on);
  };

  const angleOf = (e: ReactPointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  };
  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    sound.current ??= makeSound();
    const k = m.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    k.wind = null;
    k.held = true;
    k.goal = k.a;
    k.hand = angleOf(e);
    wake.current();
  };
  const turn = (e: ReactPointerEvent) => {
    const k = m.current;
    if (!k.held) return;
    const now = angleOf(e);
    let by = now - k.hand;
    by -= Math.round(by / TAU) * TAU;
    k.hand = now;
    k.goal += by;
  };
  const letGo = () => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    k.v = Math.max(-34, Math.min(34, k.v));
  };
  const keys = (e: KeyboardEvent) => {
    const by = {
      ArrowRight: 2,
      ArrowUp: 2,
      ArrowLeft: -2,
      ArrowDown: -2,
      PageUp: 20,
      PageDown: -20,
    }[e.key];
    if (by) windTo(aim() + by);
    else if (e.key === "Home") windTo(starts[find(aim()).song]);
    else if (e.key === "End") {
      const at = find(aim()).song;
      windTo(starts[at] + songs[at].long - 6);
    } else if (e.key === " " || e.key === "Enter") press(!playing);
    else return;
    e.preventDefault();
  };

  const now = songs[song];
  const first = find(begin);
  return (
    <div className={s.device}>
      <section className={s.player} aria-label="Player">
        <p className={s.brand}>Tarnby</p>
        <button
          type="button"
          className={s.knob}
          data-spot="mute"
          aria-label="Sound"
          aria-pressed={!mute}
          onClick={() => setMute(!mute)}
        >
          {mute ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>

        <div
          ref={box}
          className={s.dial}
          style={{ "--grip": dialSize } as CSSProperties}
          role="slider"
          tabIndex={0}
          aria-label="Position in the song"
          aria-valuemin={0}
          aria-valuemax={now.long}
          aria-valuenow={first.into}
          onPointerDown={grab}
          onPointerMove={turn}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onKeyDown={keys}
        >
          <canvas ref={canvas} />
          <span className={s.window}>
            <span ref={time} className={s.time}>
              {clock(first.into)}
            </span>
            <span className={s.length}>of {clock(now.long)}</span>
          </span>
        </div>

        <div className={s.now} aria-live="polite">
          <h1>{now.name}</h1>
          <p>{now.by}</p>
        </div>
        <div className={s.keys}>
          <button
            type="button"
            className={s.knob}
            aria-label="Previous song"
            onClick={() => skip(-1)}
          >
            <SkipBack aria-hidden="true" fill="currentColor" />
          </button>
          <button
            type="button"
            className={s.play}
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => press(!playing)}
          >
            {playing ? (
              <Pause aria-hidden="true" fill="currentColor" strokeWidth={0} />
            ) : (
              <Play aria-hidden="true" fill="currentColor" strokeWidth={0} data-play="" />
            )}
          </button>
          <button type="button" className={s.knob} aria-label="Next song" onClick={() => skip(1)}>
            <SkipForward aria-hidden="true" fill="currentColor" />
          </button>
        </div>
      </section>

      <section className={s.queue} aria-label="Queue">
        <header>
          <h2>{album.name}</h2>
          <p>
            {songs.length} songs, {Math.floor(total / 60)} min
          </p>
        </header>
        <div className={s.drum}>
          <div className={s.slot} data-on={playing || undefined}>
            <span ref={bars} className={s.bars} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <ol className={s.list}>
            {songs.map((x, i) => (
              <li
                key={x.name}
                ref={(node) => {
                  rows.current[i] = node;
                }}
                style={{ "--at": around(i - drumAt(begin)) } as CSSProperties}
              >
                <button
                  type="button"
                  aria-current={i === song || undefined}
                  onClick={() => {
                    if (i !== song) windTo(starts[i]);
                    press(i === song ? !playing : true);
                  }}
                >
                  <span className={s.name}>{x.name}</span>
                  <span className={s.by}>{x.by}</span>
                  <span className={s.long}>{clock(x.long)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
