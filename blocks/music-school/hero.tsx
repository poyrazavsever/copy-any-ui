"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  beatsPlayed,
  type Hole,
  keyName,
  keys,
  LOOP,
  middle,
  PAPER_FROM,
  PAPER_KEYS,
  round,
  scale,
  sounding,
} from "./music";
import s from "./music-school.module.css";
import { strike } from "./sound";
import { useSchool } from "./state";

/** Where the paper lies when the page opens: in the middle of a chord. */
const START = 12.3;
const first = sounding(round, START);
/** Beats a second when the roll plays by itself. */
const PACE = 2.1;
const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP;
const across = (midi: number) => `${((middle(midi) - PAPER_FROM) / PAPER_KEYS) * 100}%`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Holes({ holes, copy }: { holes: Hole[]; copy: number }) {
  return holes.map((h) => (
    <i
      key={h.id}
      data-hole={h.id}
      data-mine={h.mine}
      data-on={first.includes(h) ? "" : undefined}
      style={
        {
          left: across(h.key),
          "--at": h.at + copy * LOOP,
          "--long": beatsPlayed(h),
        } as CSSProperties
      }
    />
  ));
}

export function Hero() {
  const { sound, setSound } = useSchool();
  const [holes, setHoles] = useState<Hole[]>(round);
  const [playing, setPlaying] = useState(false);
  const [said, setSaid] = useState("");
  const [cursor, setCursor] = useState<{ key: number; t: number } | null>(null);

  const section = useRef<HTMLElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);

  // Everything the loop needs, outside React so that a frame never waits for a render.
  const roll = useRef({
    pos: START,
    speed: 0,
    goal: null as number | null,
    held: false,
    seen: true,
    frame: 0,
    last: 0,
    beat: 0,
    on: new Set<string>(),
  });
  const live = useRef({ holes, playing, sound });
  live.current = { holes, playing, sound };

  const paint = useCallback(() => {
    const r = roll.current;
    const el = strip.current;
    if (!el || !paper.current || !board.current) return;
    const shown = calm() ? Math.floor(r.pos * 2) / 2 + 0.05 : r.pos;
    el.style.transform = `translate3d(0, ${wrap(shown) * r.beat}px, 0)`;
    const now = sounding(live.current.holes, shown);
    const ids = new Set(now.map((h) => h.id));
    for (const h of now)
      if (!r.on.has(h.id) && live.current.sound)
        strike(h.key, beatsPlayed(h) / PACE, h.key < 60 ? 0.42 : 0.55);
    if (ids.size !== r.on.size || [...ids].some((id) => !r.on.has(id))) {
      for (const e of paper.current.querySelectorAll<HTMLElement>("[data-hole]"))
        e.toggleAttribute("data-on", ids.has(e.dataset.hole ?? ""));
      const down = new Set(now.map((h) => String(h.key)));
      for (const e of board.current.querySelectorAll<HTMLElement>("[data-key]"))
        e.toggleAttribute("data-on", down.has(e.dataset.key ?? ""));
      r.on = ids;
    }
  }, []);

  const run = useCallback(() => {
    const r = roll.current;
    if (r.frame || !r.seen || document.hidden) return;
    r.last = 0;
    const step = (t: number) => {
      const dt = r.last ? Math.min(0.05, (t - r.last) / 1000) : 1 / 60;
      r.last = t;
      const cruise = live.current.playing && !r.held ? PACE : 0;
      if (r.goal !== null) {
        const d = r.goal - r.pos;
        r.pos += d * (1 - Math.exp(-dt * 2.6));
        if (Math.abs(d) < 0.01) r.goal = null;
      } else if (!r.held) {
        r.speed += (cruise - r.speed) * (1 - Math.exp(-dt * (cruise ? 6 : 3.4)));
        r.pos += r.speed * dt;
      }
      paint();
      if (r.goal !== null || r.held || cruise || Math.abs(r.speed) > 0.02)
        r.frame = requestAnimationFrame(step);
      else {
        r.speed = 0;
        r.frame = 0;
      }
    };
    r.frame = requestAnimationFrame(step);
  }, [paint]);

  const halt = useCallback(() => {
    cancelAnimationFrame(roll.current.frame);
    roll.current.frame = 0;
  }, []);

  useEffect(() => {
    const r = roll.current;
    const measure = () => {
      r.beat = (strip.current?.offsetHeight ?? 0) / (LOOP * 2);
      paint();
    };
    const size = new ResizeObserver(measure);
    if (strip.current) size.observe(strip.current);
    measure();
    if (!calm() && scrollY < 40) {
      r.goal = r.pos + 4;
      run();
    }
    const look = new IntersectionObserver(([e]) => {
      r.seen = e.isIntersecting;
      if (r.seen && live.current.playing) run();
      if (!r.seen) halt();
    });
    if (section.current) look.observe(section.current);
    let y = scrollY;
    const scrolled = () => {
      const d = scrollY - y;
      y = scrollY;
      if (!r.seen || r.held || calm() || Math.abs(d) > 400) return;
      r.goal = null;
      r.speed = Math.max(-9, Math.min(9, r.speed + (d / Math.max(20, r.beat)) * 1.5));
      run();
    };
    const tab = () => {
      if (document.hidden) halt();
      else if (live.current.playing) run();
    };
    addEventListener("scroll", scrolled, { passive: true });
    document.addEventListener("visibilitychange", tab);
    return () => {
      size.disconnect();
      look.disconnect();
      halt();
      removeEventListener("scroll", scrolled);
      document.removeEventListener("visibilitychange", tab);
    };
  }, [halt, paint, run]);

  // New holes: let the frame look again at what is sounding.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the holes change
  useEffect(() => paint(), [holes, paint]);

  const toggle = () => {
    if (!playing) {
      setSound(true);
      roll.current.goal = null;
    }
    live.current.playing = !playing;
    setPlaying(!playing);
    run();
  };

  /** Which key and which half beat of the loop lie under a point of the paper. */
  const spot = (x: number, y: number) => {
    const box = paper.current?.getBoundingClientRect();
    if (!box) return null;
    const white = PAPER_FROM + ((x - box.left) / box.width) * PAPER_KEYS;
    const key = scale.reduce((a, b) =>
      Math.abs(middle(b) - white) < Math.abs(middle(a) - white) ? b : a,
    );
    const t = roll.current.pos + (box.bottom - y) / roll.current.beat;
    return { key, raw: t, at: wrap(Math.floor(t * 2) / 2) };
  };

  const punch = (key: number, at: number, raw = at) => {
    const t = wrap(raw);
    const there = holes.find((h) => h.key === key && t >= h.at && t < h.at + h.long);
    if (there) {
      setHoles(holes.filter((h) => h !== there));
      setSaid(`${keyName(key)} patched`);
      return;
    }
    const next = Math.min(
      LOOP,
      ...holes.filter((h) => h.key === key && h.at > at).map((h) => h.at),
    );
    setHoles([
      ...holes,
      { id: `m${key}-${at}`, key, at, long: Math.min(1, next - at), mine: true },
    ]);
    setSaid(`${keyName(key)} punched on beat ${(at % 4) + 1} of bar ${Math.floor(at / 4) + 1}`);
    if (sound) strike(key, 0.4, 0.5);
  };

  /** The little disc of paper that falls out. */
  const chad = (x: number, y: number) => {
    const box = section.current?.getBoundingClientRect();
    if (!box || calm()) return;
    const bit = document.createElement("i");
    bit.className = s.chad;
    bit.style.left = `${x - box.left}px`;
    bit.style.top = `${y - box.top}px`;
    section.current?.append(bit);
    const side = ((x * 7) % 90) - 45;
    const fall = box.bottom - y + 40;
    bit
      .animate(
        [
          { transform: "translate(-50%, -50%) scale(1.25)", easing: "ease-out" },
          {
            transform: `translate(${side * 0.4}px, -46px) rotate(120deg)`,
            offset: 0.22,
            easing: "ease-in",
          },
          { transform: `translate(${side * 1.6}px, ${fall}px) rotate(620deg) rotateX(400deg)` },
        ],
        { duration: 700 + fall * 0.9 },
      )
      .finished.finally(() => bit.remove());
  };

  const showGhost = (at: { key: number; raw: number } | null) => {
    const g = ghost.current;
    if (!g) return;
    g.toggleAttribute("data-shown", !!at);
    if (!at) return;
    const t = Math.floor(at.raw * 2) / 2 - roll.current.pos + wrap(roll.current.pos);
    g.style.left = across(at.key);
    g.style.setProperty("--at", String(t));
  };

  const drag = useRef({ y: 0, x: 0, moved: 0, pos: 0, t: 0, v: 0, lastY: 0 });
  const down = (e: PointerEvent) => {
    if (e.button) return;
    drag.current = {
      y: e.clientY,
      x: e.clientX,
      moved: 0,
      pos: roll.current.pos,
      t: e.timeStamp,
      v: 0,
      lastY: e.clientY,
    };
    if (e.pointerType === "mouse") {
      e.currentTarget.setPointerCapture(e.pointerId);
      roll.current.held = true;
      roll.current.goal = null;
      run();
    }
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    const r = roll.current;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y));
    if (!r.held) {
      if (e.pointerType === "mouse") showGhost(spot(e.clientX, e.clientY));
      return;
    }
    if (d.moved < 5) return;
    showGhost(null);
    r.pos = d.pos + (e.clientY - d.y) / r.beat;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = d.v * 0.6 + ((e.clientY - d.lastY) / r.beat / (dt / 1000)) * 0.4;
    d.lastY = e.clientY;
    d.t = e.timeStamp;
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    const r = roll.current;
    const was = r.held;
    r.held = false;
    if (d.moved < 5 && e.type === "pointerup") {
      const p = spot(e.clientX, e.clientY);
      if (p) {
        const full = holes.some(
          (h) => h.key === p.key && wrap(p.raw) >= h.at && wrap(p.raw) < h.at + h.long,
        );
        punch(p.key, p.at, p.raw);
        if (!full) chad(e.clientX, e.clientY);
      }
    } else if (was) r.speed = e.timeStamp - d.t > 90 ? 0 : Math.max(-14, Math.min(14, d.v));
    run();
  };

  // The keyboard cursor stays on its beat of the paper, inside the part you can see.
  const place = (key: number, t: number) => {
    const low = Math.ceil(roll.current.pos * 2) / 2;
    const beat = Math.max(low, Math.min(low + 8, Math.round(t * 2) / 2));
    setCursor({ key, t: beat });
    showGhost({ key, raw: beat + 0.01 });
    return beat;
  };
  const type = (e: KeyboardEvent) => {
    const r = roll.current;
    const c = cursor ?? { key: 62, t: r.pos + 3 };
    const i = scale.indexOf(c.key);
    const step = (by: number) => {
      const key = scale[Math.max(0, Math.min(scale.length - 1, i + by))];
      place(key, c.t);
      setSaid(keyName(key));
    };
    const wind = (by: number) => {
      r.goal = (r.goal ?? r.pos) + by;
      run();
    };
    const go: Record<string, () => void> = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      ArrowUp: () => place(c.key, c.t + 0.5),
      ArrowDown: () => place(c.key, c.t - 0.5),
      Enter: () => punch(c.key, wrap(place(c.key, c.t))),
      " ": () => punch(c.key, wrap(place(c.key, c.t))),
      PageUp: () => wind(4),
      PageDown: () => wind(-4),
    };
    const act = go[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };

  const press = (midi: number) => {
    const key = board.current?.querySelector(`[data-key="${midi}"]`);
    key?.setAttribute("data-on", "");
    setTimeout(() => {
      if (!sounding(live.current.holes, roll.current.pos).some((h) => h.key === midi))
        key?.removeAttribute("data-on");
    }, 180);
    if (sound) strike(midi, 0.7, 0.6);
  };

  const touched = holes !== round;

  return (
    <section className={s.hero} ref={section} aria-labelledby="hero-title">
      <div className={s.words}>
        <h1 id="hero-title">
          Play it
          <br />
          badly
          <br />
          first
        </h1>
        <p>A small music school on Lefthand Lane, for anyone from five to ninety.</p>
        <a className={s.button} href="#trial">
          Book a trial lesson
        </a>
      </div>

      <div className={s.machine}>
        <div
          className={s.paper}
          ref={paper}
          role="application"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the paper is a small editor with its own keys
          tabIndex={0}
          aria-label="Piano roll"
          aria-describedby="roll-help"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={() => showGhost(null)}
          onKeyDown={type}
          onBlur={() => showGhost(null)}
        >
          <div
            className={s.strip}
            ref={strip}
            style={{ transform: `translateY(calc(var(--beat) * ${START}))` }}
          >
            <Holes holes={holes} copy={0} />
            <Holes holes={holes} copy={1} />
            <b className={s.ghost} ref={ghost} />
          </div>
        </div>
        <div className={s.spool} aria-hidden="true" />
      </div>

      <div className={s.rollNote}>
        <button type="button" className={s.playIt} onClick={toggle}>
          {playing ? (
            <Pause aria-hidden="true" fill="currentColor" strokeWidth={0} />
          ) : (
            <Play aria-hidden="true" fill="currentColor" strokeWidth={0} />
          )}
          {playing ? "Stop the roll" : "Play the roll"}
        </button>
        <div>
          <button
            type="button"
            className={s.quiet}
            aria-pressed={sound}
            onClick={() => setSound(!sound)}
          >
            {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            {sound ? "Sound on" : "Sound off"}
          </button>
          <button
            type="button"
            className={s.quiet}
            onClick={() => {
              setHoles(touched ? round : []);
              setSaid(touched ? "The tune is back" : "Blank paper");
            }}
          >
            {touched ? "Bring the tune back" : "Blank paper"}
          </button>
        </div>
        <p id="roll-help">
          Punch your own notes into the paper.
          <span className={s.srOnly}>
            {" "}
            With the keyboard: arrows choose a key and a beat, Enter punches or patches the hole,
            Page Up and Page Down wind the paper.
          </span>
        </p>
      </div>

      <div className={s.piano}>
        <div className={s.fall} aria-hidden="true">
          <span>Lefthand Lane</span>
        </div>
        {/* Extra to the paper, which has the full keyboard control. */}
        <div className={s.keys} ref={board} aria-hidden="true">
          {keys.map((k) => (
            <span
              key={k.midi}
              className={k.black ? s.black : s.white}
              data-key={k.midi}
              data-on={first.some((h) => h.key === k.midi) ? "" : undefined}
              style={{ "--x": k.x } as CSSProperties}
              onPointerDown={() => press(k.midi)}
            />
          ))}
        </div>
      </div>
      <p className={s.srOnly} aria-live="polite">
        {said}
      </p>
    </section>
  );
}
