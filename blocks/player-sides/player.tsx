"use client";

import { Heart, Pause, Play, RefreshCw, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { armTo, loudness, paintBars, paintRecord } from "./deck";
import s from "./player-sides.module.css";
import { clock, records, type Side, starts, trackAt } from "./records";
import { createSound } from "./sound";
import { ToneArm } from "./tone-arm";

/** 33 1/3 turns a minute, in degrees a second. By hand, one turn runs through eleven seconds. */
const SPIN = 200;
const BY_HAND = 11 / 360;
const OPENING = 298;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const lengthOf = (album: number, side: Side) =>
  records[album].sides[side].tracks.reduce((sum, t) => sum + t.length, 0);

export function Player() {
  const [album, setAlbum] = useState(0);
  const [side, setSide] = useState<Side>("a");
  const [goal, setGoal] = useState<Side>("a");
  const [playing, setPlaying] = useState(false);
  const [sec, setSec] = useState(OPENING);
  const [muted, setMuted] = useState(false);
  const [kept, setKept] = useState<string[]>([]);
  const [ended, setEnded] = useState(false);

  const top = useRef<HTMLDivElement>(null);
  const platter = useRef<HTMLDivElement>(null);
  const vinyl = useRef<HTMLCanvasElement>(null);
  const bars = useRef<HTMLCanvasElement>(null);
  const sound = useRef<ReturnType<typeof createSound>>(null);
  const wake = useRef(() => {});
  const m = useRef({
    album: 0,
    side: "a" as Side,
    at: { a: OPENING, b: 0 },
    playing: false,
    held: false,
    free: false,
    swap: false,
    pull: 0,
    last: 0,
    rate: 0,
    angle: 24,
    turn: 0,
    turnTo: 0,
    turnV: 0,
    arm: armTo(OPENING / lengthOf(0, "a")),
    armV: 0,
    beat: 0,
    heights: [] as number[],
    inks: ["", ""] as [string, string],
    frame: 0,
    time: 0,
  });

  const { title, artist, year, paper, ink, sides } = records[album];
  const { tracks, note } = sides[side];
  const total = lengthOf(album, side);
  const song = trackAt(tracks, sec);
  const from = starts(tracks);

  useEffect(() => {
    const root = top.current?.parentElement;
    if (!root) return;
    const k = m.current;
    sound.current = createSound();

    const show = () => {
      const turned = k.turn / 180;
      const open = Math.abs(Math.cos(k.turn * (Math.PI / 180)));
      const css = root.style;
      css.setProperty("--turn", `${k.turn.toFixed(2)}deg`);
      css.setProperty("--face", `${(k.side === "a" ? k.turn : k.turn - 180).toFixed(2)}deg`);
      css.setProperty("--lift", Math.sin(turned * Math.PI).toFixed(3));
      css.setProperty("--show", Math.max(0, open * 1.7 - 0.7).toFixed(3));
      css.setProperty("--spin", `${(k.angle % 360).toFixed(2)}deg`);
      css.setProperty("--arm", `${k.arm.toFixed(3)}deg`);
      if (bars.current)
        paintBars(
          bars.current,
          {
            heights: k.heights,
            part: k.at[k.side] / lengthOf(k.album, k.side),
            beat: k.beat,
            stir: calm() ? 0 : Math.min(1.4, Math.abs(k.rate)),
          },
          k.inks,
        );
    };

    const step = (now: number) => {
      const past = Math.max(0, (now - k.time) / 1000);
      const dt = Math.min(0.034, past || 0.016);
      k.time = now;
      const still = calm();

      // The room and the record turn together.
      if (still) k.turn = k.turnTo;
      else {
        k.turnV += ((k.turnTo - k.turn) * 52 - k.turnV * 13.2) * dt;
        k.turn += k.turnV * dt;
      }
      let turning = Math.abs(k.turnTo - k.turn) > 0.4 || Math.abs(k.turnV) > 4;
      if (!turning) {
        k.turn = k.turnTo;
        k.turnV = 0;
      }
      const facing: Side = k.turn > 90 ? "b" : "a";
      if (facing !== k.side) {
        k.side = facing;
        root.dataset.side = facing;
        setSide(facing);
        turning = true;
      }

      const away = turning || k.swap;
      const all = lengthOf(k.album, k.side);
      let pos = k.at[k.side];
      if (k.held) {
        k.rate += (k.pull / (SPIN * dt) - k.rate) * 0.5;
        k.angle += k.pull;
        pos += k.pull * BY_HAND;
        k.pull = 0;
      } else {
        const want = k.playing && !away ? 1 : 0;
        k.rate += (want - k.rate) * (1 - Math.exp(-dt / 0.26));
        const off = Math.abs(k.rate - want);
        if (off < 0.004) {
          k.rate = want;
          k.free = false;
        }
        if (!still) k.angle += k.rate * SPIN * dt;
        pos += k.rate * (k.free ? dt * (1 + 5 * Math.min(1, off)) : want ? Math.min(past, 5) : dt);
      }
      k.beat += dt * k.rate * 2.4;
      pos = Math.max(0, Math.min(all, pos));
      if (pos >= all && !k.held && k.playing) {
        k.playing = false;
        setPlaying(false);
        setEnded(true);
      }
      if (!away) k.at[k.side] = pos;
      setSec(Math.floor(k.at[k.side]));

      const out = away || (k.at[k.side] >= all && !k.held);
      const armGoal = armTo(out ? null : k.at[k.side] / all);
      if (still) k.arm = armGoal;
      else {
        k.armV += ((armGoal - k.arm) * 80 - k.armV * 16.5) * dt;
        k.arm += k.armV * dt;
      }
      const sound_ = sound.current;
      sound_?.speed(k.rate);
      if (k.playing)
        sound_?.lay(
          k.album,
          trackAt(records[k.album].sides[k.side].tracks, k.at[k.side]) + (k.side === "b" ? 4 : 0),
          records[k.album].bpm,
        );

      show();
      const busy =
        k.playing ||
        k.held ||
        away ||
        Math.abs(k.rate) > 0.004 ||
        Math.abs(armGoal - k.arm) > 0.02 ||
        Math.abs(k.armV) > 0.1;
      k.frame = busy ? requestAnimationFrame(step) : 0;
      if (!busy) sound_?.rest();
    };
    wake.current = () => {
      if (k.frame) return;
      k.time = performance.now();
      k.frame = requestAnimationFrame(step);
    };

    const fit = () => {
      const css = getComputedStyle(root);
      k.inks = [
        css.getPropertyValue("--sec-accent").trim(),
        css.getPropertyValue("--sec-idle").trim(),
      ];
      const { tracks: list } = records[k.album].sides[k.side];
      if (vinyl.current) paintRecord(vinyl.current, list, vinyl.current.clientWidth);
      const strip = bars.current;
      if (strip) {
        const wide = strip.clientWidth;
        const dpr = Math.min(2, devicePixelRatio || 1);
        strip.width = Math.round(wide * dpr);
        strip.height = Math.round(strip.clientHeight * dpr);
        const count = Math.round(wide / (wide < 700 ? 6 : 9));
        k.heights = loudness(list, count, k.album * 2 + (k.side === "b" ? 1 : 0) + 1);
      }
      show();
    };
    fitRef.current = fit;
    const ro = new ResizeObserver(fit);
    if (vinyl.current) ro.observe(vinyl.current);
    if (bars.current) ro.observe(bars.current);
    // A browser short of memory may drop what is on a canvas, and says when it can be drawn again.
    const drawn = [vinyl.current, bars.current];
    for (const c of drawn) c?.addEventListener("contextrestored", fit);
    return () => {
      for (const c of drawn) c?.removeEventListener("contextrestored", fit);
      ro.disconnect();
      cancelAnimationFrame(k.frame);
      k.frame = 0;
      sound.current?.stop();
    };
  }, []);

  const fitRef = useRef(() => {});
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new side has new grooves and bars
  useEffect(() => fitRef.current(), [album, side]);

  const listen = () => {
    const k = m.current;
    const n = trackAt(records[k.album].sides[k.side].tracks, k.at[k.side]);
    sound.current?.start(k.album, n + (k.side === "b" ? 4 : 0), records[k.album].bpm);
  };
  const play = (on: boolean) => {
    const k = m.current;
    if (on && k.at[k.side] >= lengthOf(k.album, k.side)) k.at[k.side] = 0;
    k.playing = on;
    setPlaying(on);
    setEnded(false);
    if (on) listen();
    wake.current();
  };
  const seek = (to: number) => {
    const k = m.current;
    k.at[k.side] = Math.max(0, Math.min(lengthOf(k.album, k.side) - 1, to));
    setEnded(false);
    wake.current();
  };
  const flip = () => {
    const k = m.current;
    k.turnTo = k.turnTo ? 0 : 180;
    setGoal(k.turnTo ? "b" : "a");
    setEnded(false);
    wake.current();
  };

  /** The old record leaves along the cut, the new one follows it down. */
  const change = async (next: number) => {
    const k = m.current;
    if (k.swap || next === k.album) return;
    k.swap = true;
    wake.current();
    const slide = (frames: Keyframe[], duration: number, easing: string) =>
      calm()
        ? null
        : platter.current?.animate(frames, { duration, easing, fill: "forwards" }).finished;
    const flat = matchMedia("(max-width: 1040px)").matches;
    const gone = { transform: flat ? "translate(-110vw, 48vw)" : "translate(-60vh, 105vh)" };
    const above = { transform: flat ? "translate(110vw, -48vw)" : "translate(60vh, -105vh)" };
    const here = { transform: "none" };
    if (!calm()) await new Promise((r) => setTimeout(r, 160));
    await slide([here, gone], 420, "cubic-bezier(0.6, 0, 0.9, 0.5)");
    k.album = next;
    k.at = { a: 0, b: 0 };
    setAlbum(next);
    setEnded(false);
    await slide([above, here], 720, "cubic-bezier(0.16, 0.9, 0.28, 1)");
    for (const a of platter.current?.getAnimations() ?? []) a.cancel();
    k.swap = false;
    if (k.playing) listen();
    wake.current();
  };

  const bearing = (e: PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) /
      Math.PI
    );
  };
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (e.button || k.swap || k.turn !== k.turnTo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "";
    k.held = true;
    k.pull = 0;
    k.last = bearing(e);
    setEnded(false);
    sound.current?.resume();
    wake.current();
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    const to = bearing(e);
    k.pull += ((to - k.last + 540) % 360) - 180;
    k.last = to;
  };
  const drop = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    delete e.currentTarget.dataset.held;
    k.held = false;
    k.free = true;
    k.rate = Math.max(-9, Math.min(9, k.rate));
  };

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - b.left) / b.width) * total);
  };
  const keys = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: sec + 5,
      ArrowUp: sec + 5,
      ArrowLeft: sec - 5,
      ArrowDown: sec - 5,
      PageUp: from[Math.min(3, song + 1)],
      PageDown: from[Math.max(0, song - 1)],
      Home: 0,
      End: total,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    seek(to[e.key]);
  };

  const love = kept.includes(title);
  return (
    <>
      <div ref={top} className={s.flap} aria-hidden="true" />

      <header className={s.head}>
        <a href="#top" className={s.brand}>
          halfspeed
        </a>
        <button
          type="button"
          className={s.round}
          aria-pressed={muted}
          aria-label="Mute"
          onClick={() => {
            sound.current?.mute(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>
      </header>

      <div className={s.title}>
        <h1>
          Side {side.toUpperCase()}
          <span className={s.srOnly}> of {title}</span>
        </h1>
        <button type="button" onClick={flip} data-call={ended || undefined}>
          <RefreshCw aria-hidden="true" />
          Flip<span className={s.srOnly}> to side {goal === "a" ? "B" : "A"}</span>
        </button>
      </div>

      <ol className={s.tracks}>
        {tracks.map((t, i) => (
          <li key={t.name}>
            <button
              type="button"
              aria-current={i === song || undefined}
              onClick={() => {
                seek(from[i]);
                play(true);
              }}
            >
              <span>{i + 1}</span>
              <span>{t.name}</span>
              <span>{clock(t.length)}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={s.deck}>
        <div ref={platter} className={s.platter}>
          <div className={s.shade} />
          {/* The bars below do the same for the keyboard. */}
          <div
            className={s.record}
            onPointerDown={grab}
            onPointerMove={drag}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <div className={s.spin}>
              <canvas ref={vinyl} />
              <svg viewBox="0 0 100 100" className={s.label} aria-hidden="true">
                <circle cx="50" cy="50" r="50" fill={paper} />
                <circle cx="50" cy="50" r="47.6" fill="none" stroke={ink} strokeWidth=".5" />
                <g fill={ink} textAnchor="middle">
                  <text x="50" y="23" fontSize="10.5" fontWeight="600">
                    {title}
                  </text>
                  <text x="50" y="32" fontSize="6">
                    {artist}
                  </text>
                  <text x="19" y="52.5" fontSize="7.5" fontWeight="600">
                    {side.toUpperCase()}
                  </text>
                  <text x="80" y="52" fontSize="6">
                    33⅓
                  </text>
                  <text x="50" y="78" fontSize="5.4">
                    halfspeed {year}
                  </text>
                </g>
                <circle cx="50" cy="50" r="15" fill="none" stroke={ink} strokeWidth=".4" />
                <circle cx="50" cy="50" r="2.6" fill="#0c0d0e" />
              </svg>
            </div>
            <div className={s.light} />
          </div>
        </div>
        <ToneArm />
      </div>

      <div className={s.controls}>
        <button
          type="button"
          className={s.play}
          onClick={() => play(!playing)}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <p>
          <strong>{ended ? `That was side ${side.toUpperCase()}` : tracks[song].name}</strong>
          <span>
            {ended
              ? "Flip it to hear the rest"
              : `${clock(Math.max(0, sec - from[song]))} of ${clock(tracks[song].length)}`}
          </span>
        </p>
      </div>

      <div className={s.notes}>
        <fieldset className={s.sleeves}>
          <legend className={s.srOnly}>Records</legend>
          {records.map((r, i) => (
            <button
              key={r.title}
              type="button"
              aria-pressed={i === album}
              aria-label={`${r.title} by ${r.artist}`}
              style={{ "--n": (i - album + records.length) % records.length } as CSSProperties}
              onClick={() => change(i)}
            >
              <svg viewBox="0 0 200 200" aria-hidden="true">
                {r.art}
              </svg>
            </button>
          ))}
        </fieldset>
        <div className={s.about}>
          <div>
            <h2>{title}</h2>
            <p>
              {artist}, {year}
            </p>
          </div>
          <button
            type="button"
            className={s.round}
            aria-pressed={love}
            aria-label={`Keep ${title}`}
            onClick={() => setKept(love ? kept.filter((x) => x !== title) : [...kept, title])}
          >
            <Heart aria-hidden="true" />
          </button>
          <p className={s.note}>{note}</p>
        </div>
      </div>

      <div
        className={s.bars}
        role="slider"
        tabIndex={0}
        aria-label="Position on this side"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={sec}
        aria-valuetext={`${tracks[song].name}, ${clock(Math.max(0, sec - from[song]))}`}
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          scrub(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e)}
      >
        <canvas ref={bars} />
      </div>
      <p className={s.srOnly} aria-live="polite">
        {title}, side {side.toUpperCase()}
      </p>
    </>
  );
}
