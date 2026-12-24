"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./bento-toys.module.css";
import { calm, clamp, type Spring, spring } from "./motion";
import { groove, tick } from "./sound";

const KNOB = { x: 241, y: 96 };
const turnOf = (v: number) => -135 + v * 27;

export function Speaker() {
  const [volume, setVolume] = useState(6);
  const [on, setOn] = useState(false);
  const toy = useRef<HTMLDivElement>(null);
  const grille = useRef<HTMLCanvasElement>(null);
  const knob = useRef<SVGGElement>(null);
  const spin = useRef<Spring>(null);
  const music = useRef<ReturnType<typeof groove>>(null);
  const loud = useRef(6);
  const hand = useRef({ held: false, from: 0, at: 0 });
  const waves = useRef<{ t: number; force: number }[]>([]);

  // Holes in a sheet of metal; a beat runs through them from the middle outwards.
  const paint = useRef((_now: number) => {});
  paint.current = (now) => {
    const board = grille.current;
    const pen = board?.getContext("2d");
    if (!board || !pen) return;
    const size = 340;
    if (board.width !== size) {
      board.width = size;
      board.height = size;
    }
    pen.clearRect(0, 0, size, size);
    const gap = 21;
    const list = waves.current;
    while (list.length && now - list[0].t > 900) list.shift();
    let thump = 0;
    for (const w of list) thump += w.force * Math.exp(-(now - w.t) / 90);
    for (let j = -9; j <= 9; j++)
      for (let i = -9; i <= 9; i++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * gap;
        const y = j * gap * 0.866;
        const d = Math.hypot(x, y);
        if (d > 152) continue;
        let swell = 0;
        for (const w of list) {
          const front = (now - w.t) * 0.52;
          swell += w.force * Math.exp(-(((d - front) / 30) ** 2)) * Math.exp(-(now - w.t) / 330);
        }
        const push = 1 + thump * 0.05 * (1 - d / 170);
        const px = size / 2 + x * push;
        const py = size / 2 + y * push;
        const r = Math.min(9.6, 5.2 + swell * 5.4);
        pen.fillStyle = "#ffe59a";
        pen.beginPath();
        pen.arc(px + 0.8, py + 1.6, r + 0.7, 0, 7);
        pen.fill();
        pen.fillStyle = "#4a3305";
        pen.beginPath();
        pen.arc(px, py, r, 0, 7);
        pen.fill();
      }
    if (toy.current)
      toy.current.style.transform = thump > 0.004 ? `scale(${(1 + thump * 0.016).toFixed(4)})` : "";
  };

  useEffect(() => {
    paint.current(0);
    const a = spring(
      (v) => knob.current?.setAttribute("transform", `rotate(${v.toFixed(2)})`),
      420,
      20,
      turnOf(6),
    );
    spin.current = a;
    return () => {
      a.stop();
      music.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    const feel = (force: number) => {
      if (force && loud.current && !calm())
        waves.current.push({ t: performance.now(), force: force * (0.25 + loud.current * 0.09) });
    };
    const tune = groove(loud.current, feel);
    music.current = tune;
    let frame = requestAnimationFrame(function run(now) {
      paint.current(now);
      frame = requestAnimationFrame(run);
    });
    // Nobody wants to look for the tab that is still playing.
    const off = () => document.hidden && setOn(false);
    document.addEventListener("visibilitychange", off);
    return () => {
      tune.stop();
      music.current = null;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", off);
      waves.current = [];
      paint.current(0);
    };
  }, [on]);

  const set = (next: number) => {
    const v = clamp(Math.round(next), 0, 10);
    if (v !== volume) tick(3600);
    loud.current = v;
    setVolume(v);
    music.current?.volume(v);
    if (!hand.current.held) spin.current?.to(turnOf(v));
  };
  const angle = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) /
      Math.PI
    );
  };
  const grab = (e: PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { held: true, from: angle(e), at: turnOf(volume) };
  };
  const turn = (e: PointerEvent) => {
    const h = hand.current;
    if (!h.held) return;
    const now = angle(e);
    let d = now - h.from;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    h.from = now;
    h.at = clamp(h.at + d, -143, 143);
    spin.current?.to(h.at);
    set((h.at + 135) / 27);
  };
  const free = () => {
    if (!hand.current.held) return;
    hand.current.held = false;
    spin.current?.to(turnOf(volume));
  };
  const keys = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: volume + 1,
      ArrowUp: volume + 1,
      ArrowLeft: volume - 1,
      ArrowDown: volume - 1,
      Home: 0,
      End: 10,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    set(to);
  };

  return (
    <div className={`${s.toy} ${s.speaker}`}>
      <div ref={toy} className={s.sway}>
        <svg viewBox="0 0 310 250" aria-hidden="true">
          <defs>
            <linearGradient id="sp-body" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor="#ffd763" />
              <stop offset="1" stopColor="#f3ae12" />
            </linearGradient>
            <radialGradient id="sp-dish" cx="0.4" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#ffd151" />
              <stop offset="1" stopColor="#e39c06" />
            </radialGradient>
            <linearGradient id="sp-knob" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#cfcbc0" />
            </linearGradient>
          </defs>
          <g fill="#b27a02">
            {[14, 12, 10, 8, 6, 4, 2].map((d) => (
              <rect key={d} x={6 + d * 0.8} y={4 + d} width="284" height="226" rx="36" />
            ))}
          </g>
          <rect x="6" y="4" width="284" height="226" rx="36" fill="url(#sp-body)" />
          <rect
            x="7.5"
            y="5.5"
            width="281"
            height="223"
            rx="34.5"
            fill="none"
            stroke="#fff2c2"
            strokeOpacity="0.9"
            strokeWidth="1.8"
          />
          <circle cx="102" cy="117" r="85" fill="#c98a04" />
          <circle cx="102.8" cy="118.4" r="84" fill="url(#sp-dish)" />
          <g transform={`translate(${KNOB.x} ${KNOB.y})`}>
            {Array.from({ length: 11 }, (_, i) => (
              <circle
                // biome-ignore lint/suspicious/noArrayIndexKey: marks 0 to 10
                key={i}
                cx={Math.sin((turnOf(i) * Math.PI) / 180) * 41}
                cy={-Math.cos((turnOf(i) * Math.PI) / 180) * 41}
                r="2.2"
                fill={i <= volume ? "#4a3305" : "#d1940c"}
              />
            ))}
            <circle cx="3" cy="6" r="32" fill="#9c6a00" opacity="0.55" />
            <circle r="32" fill="#a9a497" />
            <circle r="30.5" fill="url(#sp-knob)" />
            <g ref={knob} transform={`rotate(${turnOf(6)})`}>
              {Array.from({ length: 24 }, (_, i) => (
                <path
                  // biome-ignore lint/suspicious/noArrayIndexKey: twenty-four equal grooves
                  key={i}
                  d="M0 -31.500v5"
                  stroke="#8d887b"
                  strokeWidth="1.6"
                  transform={`rotate(${i * 15})`}
                />
              ))}
              <path d="M0 -23v11" stroke="#e2492f" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
          <g className={s.play} data-on={on ? "" : undefined}>
            <rect x="213" y="168" width="56" height="38" rx="13" fill="#4a3305" />
            <g className={s.playTop}>
              <rect x="213" y="163" width="56" height="38" rx="13" fill="#2b2620" />
              <rect x="215" y="164.5" width="52" height="10" rx="5" fill="#fff" opacity="0.1" />
              {on ? (
                <path d="M235 174h4.500v16h-4.500ZM243 174h4.500v16h-4.500Z" fill="#fff6dc" />
              ) : (
                <path d="M235.5 173.500l14 8.500l-14 8.500Z" fill="#fff6dc" />
              )}
            </g>
          </g>
        </svg>
        <canvas ref={grille} className={s.grille} />
        <div
          role="slider"
          tabIndex={0}
          className={`${s.hit} ${s.dial}`}
          style={{
            left: "65.5%",
            top: "23.5%",
            width: "24.5%",
            height: "30.4%",
            borderRadius: "50%",
          }}
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={10}
          aria-valuenow={volume}
          onPointerDown={grab}
          onPointerMove={turn}
          onPointerUp={free}
          onPointerCancel={free}
          onKeyDown={keys}
        />
        <button
          type="button"
          className={s.hit}
          style={{ left: "68%", top: "64%", width: "19.5%", height: "19.5%", borderRadius: 14 }}
          aria-label="Play the drum loop"
          aria-pressed={on}
          onClick={() => setOn(!on)}
        />
      </div>
    </div>
  );
}
