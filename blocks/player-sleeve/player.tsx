"use client";

import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { crate, Sleeves } from "./crate";
import { makeInk } from "./ink";
import s from "./player-sleeve.module.css";
import { makeSound, type Sound } from "./sound";
import { GROOVE, LABEL, paintVinyl } from "./vinyl";

/** The drawing counts in hundredths of the record's radius. */
const RING = 106.6;
const FIRST = { record: 1, second: 143 };
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

const clock = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
const spoken = (v: number) => `${Math.floor(v / 60)} minutes ${Math.floor(v % 60)} seconds`;
/** Where the needle points: a song runs down the left half of the circle, from the top to the foot. */
const pointing = (part: number) => -90 - part * 180;
/** The line from outside the page up to the needle. */
const arc = (part: number) => {
  const a = (pointing(part) * Math.PI) / 180;
  return `M${RING} 0A${RING} ${RING} 0 ${part > 0.5 ? 1 : 0} 0 ${(Math.cos(a) * RING).toFixed(2)} ${(Math.sin(a) * RING).toFixed(2)}`;
};
const groove = (part: number) => (GROOVE[0] + (GROOVE[1] - GROOVE[0]) * part) * 100;

export function Player() {
  const [picked, setPicked] = useState(FIRST.record);
  const [onDeck, setOnDeck] = useState(FIRST.record);
  const [playing, setPlaying] = useState(false);

  const deck = useRef<HTMLDivElement>(null);
  const slide = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const vinyl = useRef<HTMLCanvasElement>(null);
  const done = useRef<SVGPathElement>(null);
  const arm = useRef<SVGGElement>(null);
  const rod = useRef<SVGLineElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const wet = useRef<HTMLCanvasElement>(null);

  /** Everything that moves lives here, outside React. */
  const live = useRef({
    picked: FIRST.record,
    onDeck: FIRST.record,
    playing: false,
    second: FIRST.second,
    held: false,
    out: 0,
    pace: 0,
    down: 1,
    part: FIRST.second / crate[FIRST.record].seconds,
    turn: 0,
    speed: 0,
  });
  const wake = useRef(() => {});
  const sound = useRef<Sound | null>(null);
  const ink = useRef<ReturnType<typeof makeInk>>(null);
  const before = useRef<ReturnType<NonNullable<ReturnType<typeof makeInk>>["read"]>>(null);

  const lines = useCallback(() => [...(name.current?.children ?? [])] as HTMLElement[], []);

  const choose = useCallback(
    (next: number, play = true) => {
      const l = live.current;
      if (play && !l.playing) {
        l.playing = true;
        setPlaying(true);
      }
      if (play) {
        try {
          sound.current ??= makeSound();
          sound.current.level(true);
        } catch {
          // No sound here: the record still turns.
        }
      }
      if (next !== l.picked) {
        if (ink.current) before.current = ink.current.read(lines());
        l.picked = next;
        l.second = 0;
        setPicked(next);
      }
      wake.current();
    },
    [lines],
  );

  const toggle = () => {
    const l = live.current;
    if (!l.playing) return choose(l.picked);
    l.playing = false;
    setPlaying(false);
    sound.current?.level(false);
  };

  const seek = (second: number) => {
    const l = live.current;
    l.second = Math.min(crate[l.picked].seconds - 1, Math.max(0, second));
    wake.current();
  };

  // The new name is in the page; let the old one run into it.
  useBefore(() => {
    const [was, tool, el] = [before.current, ink.current, name.current];
    before.current = null;
    if (!was || !tool || !el) return;
    tool.morph(was, tool.read(lines()));
    el.dataset.wet = "";
    tool.step(0, getComputedStyle(el).color);
    wake.current();
  }, [picked]);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const l = live.current;
    let frame = 0;
    let last = 0;
    let shown = "";
    let seen = true;
    if (wet.current && !calm.matches) ink.current = makeInk(wet.current);
    const rest =
      lines()[0] && ink.current?.prepare(crate.flatMap((r) => r.artist).join(""), lines()[0]);

    const draw = () => {
      const length = crate[l.picked].seconds;
      // The record rolls off the page, it does not just slide.
      const width = deck.current?.offsetWidth ?? 0;
      const away = l.out * width * 1.12;
      if (slide.current) slide.current.style.transform = `translate3d(${away}px,0,0)`;
      if (label.current) label.current.style.opacity = String(1 - Math.min(1, l.out * 3));
      const roll = (l.out * 1.12 * 2 * 180) / Math.PI;
      if (spin.current) spin.current.style.transform = `rotate(${(l.turn + roll).toFixed(2)}deg)`;
      const angle = pointing(l.part);
      done.current?.setAttribute("d", arc(l.part));
      arm.current?.setAttribute("transform", `rotate(${angle.toFixed(3)})`);
      if (knob.current) knob.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      const reach = RING - (RING - groove(l.part)) * l.down;
      rod.current?.setAttribute("x2", reach.toFixed(2));
      tip.current?.setAttribute("cx", reach.toFixed(2));
      const text = clock(l.second);
      if (text !== shown && time.current) {
        shown = text;
        time.current.textContent = text;
        knob.current?.firstElementChild?.setAttribute(
          "aria-valuenow",
          String(Math.floor(l.second)),
        );
        knob.current?.firstElementChild?.setAttribute(
          "aria-valuetext",
          `${spoken(l.second)} of ${spoken(length)}`,
        );
      }
    };

    const step = (now: number) => {
      const ms = Math.min(40, now - (last || now));
      last = now;
      const dt = ms / 1000;
      let busy = false;
      const length = crate[l.picked].seconds;

      // 1. The record: leaves when another one is wanted, and only after the needle is up.
      const change = l.onDeck !== l.picked;
      const goal = change ? 1 : 0;
      if (calm.matches) {
        l.out = 0;
        l.pace = 0;
        if (change) {
          l.onDeck = l.picked;
          setOnDeck(l.picked);
        }
      } else if (goal !== l.out || l.pace) {
        if (!change || l.down < 0.2) {
          const [k, c] = change ? [28, 6] : [62, 15.5];
          l.pace += ((goal * 1.25 - l.out) * k - l.pace * c) * dt;
          l.out += l.pace * dt;
        }
        if (change && l.out >= 1) {
          l.out = 1;
          l.pace = 0;
          l.onDeck = l.picked;
          setOnDeck(l.picked);
        } else if (!change && Math.abs(l.out) < 0.06 && Math.abs(l.pace) < 0.004) {
          l.out = 0;
          l.pace = 0;
        }
        busy = true;
      } else if (change) {
        l.pace = 0.01;
        busy = true;
      }

      // 2. The needle: up, along the circle, then down into the groove.
      const part = l.second / length;
      const gap = part - l.part;
      if (Math.abs(gap) > 0.04) {
        const quick = l.held ? 30 : l.playing && Math.abs(gap) < 0.01 ? 20 : 7;
        l.part += gap * (1 - Math.exp(-dt * quick));
        busy = true;
      } else l.part = part;
      const over = !change && Math.abs(l.out) < 0.05 && Math.abs(gap) < 0.012;
      const lower = over && !l.held ? 1 : 0;
      const was = l.down;
      l.down += (lower - l.down) * (1 - Math.exp(-dt * (lower ? 9 : 20)));
      if (Math.abs(lower - l.down) < 0.004) l.down = lower;
      else busy = true;
      if (was < 0.9 && l.down >= 0.9 && l.playing) sound.current?.drop();
      if (calm.matches) {
        l.part = part;
        l.down = 1;
      }

      // 3. The motor, and the music once the needle is down.
      const reads = l.playing && l.down > 0.9;
      l.speed += ((l.playing ? 200 : 0) - l.speed) * (1 - Math.exp(-dt * (l.playing ? 3.5 : 2.4)));
      if (!l.playing && l.speed < 0.4) l.speed = 0;
      if (l.speed) {
        if (!calm.matches) l.turn = (l.turn + l.speed * dt) % 360;
        busy = true;
      }
      if (reads) {
        l.second += dt;
        if (l.second >= length) choose((l.picked + 1) % crate.length);
        else sound.current?.at(l.picked, l.second);
        busy = true;
      }

      // 4. The name.
      if (name.current && "wet" in name.current.dataset) {
        if (ink.current?.step(ms, getComputedStyle(name.current).color)) busy = true;
        else delete name.current.dataset.wet;
      }

      draw();
      frame = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    wake.current = () => {
      if (!frame && seen && !document.hidden) frame = requestAnimationFrame(step);
    };
    const attend = () => {
      const here = seen && !document.hidden;
      if (l.playing) sound.current?.level(here);
      if (here) wake.current();
    };
    const size = new ResizeObserver(() => {
      if (vinyl.current) paintVinyl(vinyl.current, vinyl.current.offsetWidth);
      if (name.current) delete name.current.dataset.wet;
      draw();
    });
    if (deck.current) size.observe(deck.current);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      attend();
    });
    if (deck.current?.parentElement) eye.observe(deck.current.parentElement);
    document.addEventListener("visibilitychange", attend);
    return () => {
      cancelAnimationFrame(frame);
      rest?.();
      size.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", attend);
      sound.current?.close();
      sound.current = null;
    };
  }, [choose, lines]);

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const l = live.current;
    const m = deck.current?.getBoundingClientRect();
    if (!l.held || !m) return;
    const [x, y] = [e.clientX - (m.left + m.right) / 2, e.clientY - (m.top + m.bottom) / 2];
    const a = Math.atan2(Math.max(0, -x), -y);
    seek((a / Math.PI) * crate[l.picked].seconds);
  };

  const wanted = crate[picked];
  const disc = crate[onDeck];
  const start = FIRST.second / crate[FIRST.record].seconds;

  return (
    <div className={s.stage}>
      <Sleeves />
      <header className={s.top}>
        <a href="#home" className={s.logo} aria-label="Low Shelf, home">
          L/S
        </a>
        <nav aria-label="Main">
          <a href="#artists">Artists</a>
          <a href="#mixtapes">Mixtapes</a>
          <a href="#shop">Shop</a>
        </nav>
      </header>

      <section className={s.deck} ref={deck} aria-label="Record player">
        <div className={s.slide} ref={slide} style={{ backgroundColor: disc.vinyl }}>
          <div className={s.spin} ref={spin}>
            <canvas ref={vinyl} />
            <svg className={s.label} style={{ inset: `${50 - LABEL * 50}%` }} aria-hidden="true">
              <use href={`#${disc.cover}`} />
            </svg>
          </div>
          <div className={s.sheen} />
          <p className={s.song} ref={label} aria-hidden="true">
            <span>{String(onDeck + 1).padStart(2, "0")}.</span>
            {disc.song}
          </p>
        </div>
        <svg className={s.ring} viewBox="-110 -110 220 220" aria-hidden="true">
          <circle r={RING} className={s.track} />
          <path ref={done} d={arc(start)} className={s.done} />
          <g ref={arm} transform={`rotate(${pointing(start)})`}>
            <line ref={rod} x1={RING} x2={groove(start)} className={s.arm} />
            <circle ref={tip} cx={groove(start)} r="0.9" className={s.tip} />
          </g>
        </svg>
        <button
          type="button"
          className={s.play}
          onClick={toggle}
          aria-label={playing ? "Pause" : `Play ${wanted.song} by ${wanted.artist.join(" ")}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" data-on={playing || undefined}>
            <path d="M8 5v14l11.5-7z" className={s.go} />
            <path d="M7.5 6v12M12 6v12M16.5 6v12" className={s.bars} />
          </svg>
        </button>
        <div
          className={s.knob}
          ref={knob}
          style={{ transform: `rotate(${pointing(start)}deg)` }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            live.current.held = true;
            drag(e);
          }}
          onPointerMove={drag}
          onPointerUp={() => {
            live.current.held = false;
            wake.current();
          }}
          onPointerCancel={() => {
            live.current.held = false;
            wake.current();
          }}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Position in the song"
            aria-valuemin={0}
            aria-valuemax={wanted.seconds}
            aria-valuenow={FIRST.second}
            aria-valuetext={`${spoken(FIRST.second)} of ${spoken(crate[FIRST.record].seconds)}`}
            onKeyDown={(e) => {
              const l = live.current;
              const by = {
                ArrowRight: 5,
                ArrowUp: 5,
                ArrowLeft: -5,
                ArrowDown: -5,
                PageUp: 30,
                PageDown: -30,
              }[e.key];
              if (by) seek(l.second + by);
              else if (e.key === "Home") seek(0);
              else if (e.key === "End") seek(crate[l.picked].seconds - 5);
              else return;
              e.preventDefault();
            }}
          />
        </div>
      </section>
      <p className={s.time}>
        <span ref={time}>{clock(FIRST.second)}</span> / {clock(wanted.seconds)}
      </p>

      <div className={s.side}>
        <div className={s.title}>
          <h1 ref={name} aria-label={wanted.artist.join(" ")}>
            <span aria-hidden="true">{wanted.artist[0]}</span>
            <span aria-hidden="true">{wanted.artist[1]}</span>
          </h1>
          <canvas ref={wet} />
        </div>
        <p className={s.style}>{wanted.style}</p>
        <div className={s.head}>
          <h2>New this week</h2>
          <a href="#all">All records</a>
        </div>
        <ol className={s.list}>
          {crate.map((r, i) => (
            <li key={r.song}>
              <button
                type="button"
                aria-current={i === picked || undefined}
                onClick={() => choose(i)}
              >
                <span className={s.no}>{String(i + 1).padStart(2, "0")}</span>
                <svg aria-hidden="true">
                  <use href={`#${r.cover}`} />
                </svg>
                <span className={s.what}>
                  <b>{r.song}</b>
                  <span>{r.artist.join(" ")}</span>
                </span>
                <span className={s.long}>{clock(r.seconds)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
