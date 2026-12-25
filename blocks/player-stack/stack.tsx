"use client";

import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./player-stack.module.css";
import { dusk, lean, PITCH, pose, YAW } from "./pose";
import { paintRoom } from "./room";
import { Cover, sleeves } from "./sleeves";
import { makeSound, type Sound } from "./sound";

const START = 3;
const LAST = sleeves.length - 1;
/** Pull a record this far (share of its size) and it is out. */
const OUT = 0.2;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const clock = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;

/** Where everything stands before the first frame; from then on the loop writes these. */
const resting = sleeves.map(
  (_, i) =>
    ({
      transform: pose(i - START, lean(i - START), 0),
      "--dusk": dusk(i - START, 0),
    }) as CSSProperties,
);

type Hand = {
  record: number | null;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  time: number;
  way: "" | "flick" | "pull";
};

export function Stack() {
  const [front, setFront] = useState(START);
  const [on, setOn] = useState(START);
  const [playing, setPlaying] = useState(false);
  const [loud, setLoud] = useState(false);
  const [second, setSecond] = useState(48);

  const crate = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLCanvasElement>(null);
  const records = useRef<(HTMLDivElement | null)[]>([]);
  const wake = useRef(() => {});
  const sound = useRef<Sound | null>(null);

  /** Everything that moves lives here, outside React. */
  const live = useRef({
    at: START,
    speed: 0,
    goal: START,
    front: START,
    on: START,
    second: 48,
    playing: false,
    loud: false,
    muted: false,
    pull: 0,
    hand: null as Hand | null,
    body: sleeves.map((_, i) => ({ tip: lean(i - START), tipSpeed: 0, lift: 0, liftSpeed: 0 })),
  });

  const hush = (want: boolean) => {
    const l = live.current;
    l.loud = want;
    setLoud(want);
    if (want)
      try {
        sound.current ??= makeSound();
      } catch {
        // No sound here: the record still plays its time.
      }
    sound.current?.level(want && l.playing);
  };

  const play = (want: boolean) => {
    const l = live.current;
    l.playing = want;
    setPlaying(want);
    sound.current?.level(want && l.loud);
    wake.current();
  };

  const flick = (to: number) => {
    live.current.goal = clamp(to, 0, LAST);
    wake.current();
  };

  /** Pull a record out: it goes on, and the room changes. */
  const pullOut = (i: number) => {
    const l = live.current;
    if (i !== l.on) {
      l.on = i;
      l.second = 0;
      setOn(i);
      setSecond(0);
    }
    flick(i);
    play(true);
  };
  const next = useRef(pullOut);
  next.current = pullOut;

  useEffect(() => {
    const box = crate.current;
    if (!box) return;
    const l = live.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const wall = room.current && paintRoom(room.current, sleeves[l.on].room);
    let frame = 0;
    let last = 0;
    let seen = true;
    let told = Math.floor(l.second);

    const step = (now: number) => {
      const dt = Math.min(0.034, (now - (last || now - 16)) / 1000);
      last = now;
      let busy = l.hand !== null;

      // 1. Through the crate: a spring towards the record it will stop at.
      if (calm.matches) {
        if (!l.hand) l.at = l.goal;
        l.speed = 0;
      } else if (l.hand?.way !== "flick") {
        l.speed += ((l.goal - l.at) * 95 - l.speed * 15) * dt;
        l.at += l.speed * dt;
        if (Math.abs(l.goal - l.at) + Math.abs(l.speed) > 0.002) busy = true;
        else l.at = l.goal;
      }
      const here = clamp(Math.round(l.at), 0, LAST);
      if (here !== l.front) {
        l.front = here;
        setFront(here);
      }

      // 2. Every record has its own weight: it falls over a moment late and bounces.
      const beat = l.playing ? (l.second * sleeves[l.on].tune.pace) / 60 : 0;
      const nod = l.playing && !calm.matches ? 0.012 * Math.exp(-(beat % 1) * 5) : 0;
      l.body.forEach((b, i) => {
        const d = i - l.at;
        const tip = lean(d);
        const near = clamp(1.6 - Math.abs(d) * 2.2, 0, 1);
        const rest = i === l.on ? 0.12 + 0.88 * near : 0;
        const lift = clamp(rest + (i === l.front ? l.pull : 0), -0.05, 1.12);
        if (calm.matches) {
          b.tip = tip;
          b.lift = lift;
        } else {
          b.tipSpeed += ((tip - b.tip) * 210 - b.tipSpeed * 17) * dt;
          b.tip += b.tipSpeed * dt;
          // It lies on the ones before it and cannot fall through them.
          if (b.tip < -80) {
            b.tip = -80;
            b.tipSpeed *= -0.3;
          }
          b.liftSpeed += ((lift - b.lift) * 130 - b.liftSpeed * 16) * dt;
          b.lift += b.liftSpeed * dt;
          const far = Math.abs(tip - b.tip) + Math.abs(b.tipSpeed) * 0.1;
          if (far > 0.03 || Math.abs(lift - b.lift) + Math.abs(b.liftSpeed) > 0.0015) busy = true;
        }
        const el = records.current[i];
        if (!el) return;
        el.style.transform = pose(d, b.tip, b.lift + (i === l.on ? nod * b.lift : 0));
        el.style.setProperty("--dusk", dusk(d, b.lift).toFixed(3));
      });

      // 3. The song.
      if (l.playing) {
        busy = true;
        l.second += dt;
        if (l.second >= sleeves[l.on].seconds) next.current((l.on + 1) % sleeves.length);
        else if (l.loud) sound.current?.at(l.on, l.second);
        if (Math.floor(l.second) !== told) {
          told = Math.floor(l.second);
          setSecond(told);
        }
      }

      // 4. The room.
      wall?.turn(sleeves[l.on].room);
      if (wall?.draw(calm.matches ? 9 : dt, l.playing && !calm.matches)) busy = true;

      frame = busy && seen && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };
    wake.current = () => {
      if (!frame && seen && !document.hidden) frame = requestAnimationFrame(step);
    };
    const attend = () => {
      const here = seen && !document.hidden;
      sound.current?.level(here && l.playing && l.loud);
      wake.current();
    };
    const fit = new ResizeObserver(() => {
      const stage = room.current;
      if (stage && wall) {
        const [w, h] = [stage.clientWidth, stage.clientHeight];
        const c = box.getBoundingClientRect();
        const r = stage.getBoundingClientRect();
        wall.size(
          Math.max(1, Math.round(w / 2)),
          Math.max(1, Math.round(h / 2)),
          ((c.left + c.right) / 2 - r.left) / Math.max(1, w),
          ((c.top + c.bottom) / 2 - r.top) / Math.max(1, h),
        );
      }
      wake.current();
    });
    fit.observe(box);
    if (room.current) fit.observe(room.current);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      attend();
    });
    eye.observe(box);
    document.addEventListener("visibilitychange", attend);

    let rolled = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      rolled += by * (e.deltaMode ? 30 : 1);
      if (Math.abs(rolled) < 60) return;
      l.goal = clamp(l.goal + Math.sign(rolled), 0, LAST);
      rolled = 0;
      wake.current();
    };
    box.addEventListener("wheel", wheel, { passive: false });
    wake.current();
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      fit.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", attend);
      box.removeEventListener("wheel", wheel);
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  const size = () => records.current[0]?.offsetWidth || 400;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-record]");
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current.hand = {
      record: hit ? Number(hit.dataset.record) : null,
      x: e.clientX,
      y: e.clientY,
      fromX: e.clientX,
      fromY: e.clientY,
      time: e.timeStamp,
      way: "",
    };
    e.currentTarget.dataset.held = "";
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const l = live.current;
    const h = l.hand;
    if (!h) return;
    const [dx, dy] = [e.clientX - h.fromX, e.clientY - h.fromY];
    if (!h.way) {
      if (Math.hypot(dx, dy) < 7) return;
      // Up pulls the front record out; left, right and down go through the crate.
      const up = -dy > Math.abs(dx) || (dy > Math.abs(dx) && l.front === l.on);
      h.way = up ? "pull" : "flick";
    }
    if (h.way === "pull") l.pull = clamp(-dy / size() / 0.36, -0.7, 1.1);
    else {
      // Towards you (left and down) brings the next one.
      let by = -(e.clientX - h.x - (e.clientY - h.y) * 0.8) / (size() * 0.3);
      if ((l.at < 0 && by < 0) || (l.at > LAST && by > 0)) by *= 0.3;
      l.at = clamp(l.at + by, -0.45, LAST + 0.45);
      const dt = Math.max(4, e.timeStamp - h.time) / 1000;
      l.speed += (by / dt - l.speed) * 0.45;
    }
    Object.assign(h, { x: e.clientX, y: e.clientY, time: e.timeStamp });
    wake.current();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const l = live.current;
    const h = l.hand;
    if (!h) return;
    l.hand = null;
    delete e.currentTarget.dataset.held;
    if (h.way === "flick") {
      // A held, still finger has no throw left in it.
      if (e.timeStamp - h.time > 90) l.speed = 0;
      l.speed = clamp(l.speed, -26, 26);
      l.goal = clamp(Math.round(l.at + l.speed * 0.17), 0, LAST);
    } else if (h.way === "pull") {
      const far = l.pull * 0.36;
      l.pull = 0;
      if (far > OUT && l.front !== l.on) pullOut(l.front);
    } else if (h.record !== null && e.type === "pointerup") {
      if (h.record !== l.front) flick(h.record);
      else if (h.record !== l.on) pullOut(h.record);
      else if (l.playing) play(false);
      else start();
    }
    wake.current();
  };

  /** The play button (or a tap on the record that is out) may make a sound. */
  const start = () => {
    if (!live.current.muted && !live.current.loud) hush(true);
    play(true);
  };
  const seek = (v: number) => {
    live.current.second = v;
    setSecond(v);
  };

  const shown = sleeves[front];
  const song = sleeves[on];

  return (
    <section className={s.stage} aria-label="Record crate">
      <div aria-hidden="true">
        <canvas className={s.room} ref={room} />
      </div>
      <header className={s.top}>
        <a className={s.brand} href="#shop">
          <svg viewBox="0 0 26 26" aria-hidden="true">
            <path d="M3 8 17 3v15L3 23ZM20 5l3 1v15l-3 1Z" />
          </svg>
          Dogear
        </a>
        <a className={s.visit} href="#visit">
          Visit the shop
        </a>
      </header>

      <div className={s.text}>
        <h1 key={shown.title}>{shown.title}</h1>
        <p className={s.artist}>
          {shown.artist}, {shown.year}
        </p>
        <p className={s.note}>{shown.note}</p>
      </div>

      <div
        className={s.crate}
        ref={crate}
        role="listbox"
        aria-label="Records. Arrow keys to flick, Enter to pull one up and play it."
        aria-activedescendant={`stack-record-${front}`}
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(e) => {
          const l = live.current;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") flick(l.goal + 1);
          else if (e.key === "ArrowLeft" || e.key === "ArrowDown") flick(l.goal - 1);
          else if (e.key === "Home") flick(0);
          else if (e.key === "End") flick(LAST);
          else if (e.key === "Enter" || e.key === " ") {
            if (l.goal !== l.on) pullOut(l.goal);
            else if (l.playing) play(false);
            else start();
          } else return;
          e.preventDefault();
        }}
      >
        <div className={s.scene} style={{ transform: `rotateX(${-PITCH}deg) rotateY(${-YAW}deg)` }}>
          {sleeves.map((r, i) => (
            <div
              key={r.title}
              id={`stack-record-${i}`}
              ref={(el) => {
                records.current[i] = el;
              }}
              className={s.record}
              style={resting[i]}
              data-record={i}
              data-front={i === front || undefined}
              role="option"
              tabIndex={-1}
              aria-selected={i === on}
              aria-label={`${r.title} by ${r.artist}`}
            >
              <div className={s.face}>
                <Cover of={r} />
              </div>
              <div className={s.back} style={{ background: r.card, color: r.print }} />
            </div>
          ))}
        </div>
      </div>

      <div className={s.bar}>
        <div className={s.keys}>
          <button
            type="button"
            aria-label="Previous record"
            onClick={() => pullOut((on + LAST) % (LAST + 1))}
          >
            <ChevronLeft size={26} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.play}
            aria-label={playing ? "Pause" : `Play ${song.title}`}
            onClick={() => (playing ? play(false) : start())}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? "M7 5h3.6v14H7ZM13.4 5H17v14h-3.6Z" : "M8 4.8v14.4L19.6 12Z"} />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next record"
            onClick={() => pullOut((on + 1) % (LAST + 1))}
          >
            <ChevronRight size={26} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <div className={s.song}>
          <Cover of={song} thumb={s.thumb} />
          <p aria-live="polite">
            <b>{song.title}</b>
            <span>{song.artist}</span>
          </p>
        </div>
        <div className={s.line}>
          <span>{clock(second)}</span>
          <input
            type="range"
            aria-label="Position in the song"
            aria-valuetext={`${clock(second)} of ${clock(song.seconds)}`}
            min={0}
            max={song.seconds - 1}
            value={second}
            style={{ "--done": second / (song.seconds - 1) } as CSSProperties}
            onChange={(e) => seek(Number(e.target.value))}
          />
          <span>{clock(song.seconds)}</span>
        </div>
        <button
          type="button"
          className={s.sound}
          aria-label="Sound"
          aria-pressed={loud}
          onClick={() => {
            live.current.muted = loud;
            hush(!loud);
          }}
        >
          {loud ? (
            <Volume2 size={23} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <VolumeX size={23} strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
      </div>
      <p className={s.hint}>Flick through, pull one up to play it.</p>
    </section>
  );
}
