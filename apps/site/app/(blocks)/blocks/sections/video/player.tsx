"use client";

import { Pause, Play, X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Film } from "./film-orbit";
import type { Rect } from "./orbit-scene";
import s from "./video.module.css";

// There is no footage behind this block, so the player runs a stand-in: the still, cut into three
// slow Ken Burns shots along the film's running time. To use real films, swap the <img> for a
// <video>, read `time` from its timeupdate event and set currentTime from the scrubber.
const shots: [from: [number, number, number], to: [number, number, number]][] = [
  [
    [1.04, 0, 0],
    [1.22, -2, 1.5],
  ],
  [
    [1.75, 9, -6],
    [1.6, -7, -3],
  ],
  [
    [1.5, -4, 8],
    [1.06, 0, 0],
  ],
];

function kenBurns(progress: number) {
  const at = Math.min(shots.length - 1, Math.floor(progress * shots.length));
  const shot = shots[at];
  if (!shot) return "none";
  const t = progress * shots.length - at;
  const [k, x, y] = shot[0].map((v, i) => v + ((shot[1][i] ?? v) - v) * t);
  return `scale(${k}) translate(${x}%, ${y}%)`;
}

const clock = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;

interface PlayerProps {
  film: Film;
  card: () => Rect;
  /** The player has covered the card: hide it. */
  onLift: () => void;
  /** The player is about to touch down: show it again. */
  onLand: () => void;
  onClose: () => void;
}

export function Player({ film, card, onLift, onLand, onClose }: PlayerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation | null>(null);
  const leaving = useRef(false);
  const [open, setOpen] = useState(true);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  /** Shrinks and crops the full frame so it sits exactly on the card it came from. */
  const cardPose = () => {
    const el = frame.current;
    if (!el) return null;
    const from = card();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const k = Math.max(from.w / w, from.h / h);
    const cx = (w - from.w / k) / 2;
    const cy = (h - from.h / k) / 2;
    return {
      transform: `translate(${from.x - (el.offsetLeft + w / 2)}px, ${from.y - (el.offsetTop + h / 2)}px) rotate(${from.roll}rad) scale(${k})`,
      clipPath: `inset(${cy}px ${cx}px round ${(from.w * 0.03) / k}px)`,
    };
  };
  const full = {
    transform: "translate(0px, 0px) rotate(0rad) scale(1)",
    clipPath: "inset(0px 0px round 20px)",
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: opens once, from the card it was given
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!dialog.current?.open) dialog.current?.showModal();
    const start = cardPose();
    onLift();
    if (start && !calm) {
      flight.current =
        frame.current?.animate([start, full], {
          duration: 850,
          easing: "cubic-bezier(0.22, 1, 0.3, 1)",
          fill: "both",
        }) ?? null;
    }
    // With reduced motion the film waits for an explicit press on play.
    setPlaying(!calm);
    return () => flight.current?.cancel();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => Math.min(film.secs, t + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, film.secs]);

  const ended = time >= film.secs;
  useEffect(() => {
    if (ended) setPlaying(false);
  }, [ended]);

  const toggle = () => {
    if (ended) setTime(0);
    setPlaying((p) => !p);
  };

  const close = () => {
    if (leaving.current) return;
    leaving.current = true;
    setPlaying(false);
    setOpen(false);
    const el = frame.current;
    const home = cardPose();
    if (!el || !home || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.close();
      return;
    }
    const now = getComputedStyle(el);
    const here = { transform: now.transform, clipPath: now.clipPath };
    flight.current?.cancel();
    const start = here.clipPath === "none" ? full : here;
    flight.current = el.animate([start, home], {
      duration: 560,
      easing: "cubic-bezier(0.32, 0.9, 0.3, 1)",
      fill: "both",
    });
    // The still dissolves into the real card, which is back in place underneath.
    el.animate({ opacity: [1, 0] }, { duration: 200, delay: 360, fill: "forwards" });
    setTimeout(onLand, 340);
    flight.current.onfinish = () => dialog.current?.close();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button cover the keyboard
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={film.name}
      data-open={open || undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div ref={frame} className={s.frame}>
        {/* biome-ignore lint/performance/noImgElement: plain <img>, credits in page.tsx */}
        <img
          src={`/sections/video/${film.file}.jpg`}
          decoding="sync"
          alt={`Still from ${film.name}`}
          style={{
            objectPosition: `50% ${film.focus * 100}%`,
            transform: kenBurns(time / film.secs),
          }}
        />
        <div className={s.controls}>
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
          <span className={s.controlName}>{film.name}</span>
          <input
            type="range"
            min={0}
            max={film.secs}
            step={0.1}
            value={time}
            aria-label="Position"
            aria-valuetext={`${Math.floor(time)} of ${film.secs} seconds`}
            style={{ "--at": `${(time / film.secs) * 100}%` } as CSSProperties}
            onChange={(e) => setTime(Number(e.target.value))}
          />
          <span className={s.time}>
            {clock(time)} / {clock(film.secs)}
          </span>
          <button type="button" onClick={close} aria-label="Close film">
            <X aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
