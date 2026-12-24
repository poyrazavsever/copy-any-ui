"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./bento-toys.module.css";
import { calm, type Spring, spring } from "./motion";

type Mood = "hello" | "happy" | "sleepy" | "cross";
const moods: { id: Mood; says: string[] }[] = [
  { id: "hello", says: ["hello,", "you"] },
  { id: "happy", says: ["good", "day!"] },
  { id: "sleepy", says: ["five more", "minutes"] },
  { id: "cross", says: ["who moved", "me?"] },
];
const pokes = [["hey!"], ["that", "tickles"], ["again,", "again"], ["I bruise,", "you know"]];

export function Robot({ word }: { word: { text: string; n: number } }) {
  const [mood, setMood] = useState(0);
  const [says, setSays] = useState(moods[0].says);
  const [squint, setSquint] = useState(false);
  const toy = useRef<HTMLDivElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const ridges = useRef<SVGGElement>(null);
  const body = useRef<Spring>(null);
  const roll = useRef<Spring>(null);
  const drag = useRef({ y: 0, turned: 0, held: false });
  const poked = useRef(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settled = useRef(0);

  useEffect(() => {
    const lean = spring(
      (v) => {
        if (toy.current) toy.current.style.transform = `rotate(${v}deg)`;
      },
      260,
      7,
    );
    const wheel = spring(
      (v) => {
        ridges.current?.setAttribute(
          "transform",
          `translate(0 ${(((v % 11) + 11) % 11).toFixed(2)})`,
        );
      },
      420,
      26,
    );
    body.current = lean;
    roll.current = wheel;

    // The eyes go where the pointer goes, softly.
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let frame = 0;
    const follow = () => {
      look.x += (look.tx - look.x) * 0.16;
      look.y += (look.ty - look.y) * 0.16;
      eyes.current?.setAttribute(
        "transform",
        `translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`,
      );
      frame =
        Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.05
          ? requestAnimationFrame(follow)
          : 0;
    };
    const move = (e: globalThis.PointerEvent) => {
      const box = toy.current?.getBoundingClientRect();
      if (!box || calm()) return;
      const dx = (e.clientX - box.left - box.width * 0.4) / 260;
      const dy = (e.clientY - box.top - box.height * 0.4) / 260;
      const far = Math.max(1, Math.hypot(dx, dy));
      look.tx = (dx / far) * 17;
      look.ty = (dy / far) * 15;
      if (!frame) frame = requestAnimationFrame(follow);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      lean.stop();
      wheel.stop();
      clearTimeout(later.current);
    };
  }, []);

  const say = (lines: string[], back: number, long = 2200) => {
    setSays(lines);
    clearTimeout(later.current);
    later.current = setTimeout(() => {
      setSquint(false);
      setSays(moods[back].says);
    }, long);
  };
  const sayRef = useRef(say);
  sayRef.current = say;
  settled.current = mood;

  // It repeats what is typed on the keyboard next door.
  useEffect(() => {
    if (!word.n) return;
    sayRef.current(
      [word.text.length > 8 ? `${word.text.slice(0, 8)}…` : word.text, "is it?"],
      settled.current,
      3200,
    );
    body.current?.kick(70);
  }, [word]);

  const poke = (e: { clientX: number; detail: number }) => {
    const box = toy.current?.getBoundingClientRect();
    const side = e.detail && box && e.clientX < box.left + box.width * 0.4 ? 1 : -1;
    body.current?.kick(side * 170);
    setSquint(true);
    say(pokes[poked.current++ % pokes.length], mood, 1500);
  };

  const choose = (n: number) => {
    const next = ((n % moods.length) + moods.length) % moods.length;
    clearTimeout(later.current);
    setSquint(false);
    setMood(next);
    setSays(moods[next].says);
    body.current?.kick(45);
  };

  const grab = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, turned: 0, held: true };
  };
  const turn = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.held) return;
    const dy = e.clientY - d.y;
    roll.current?.to(mood * 33 + dy - d.turned);
    if (Math.abs(dy - d.turned) > 26) {
      const way = Math.sign(dy - d.turned);
      d.turned += way * 26;
      choose(mood + way);
    }
  };
  const free = (e: PointerEvent) => {
    if (!drag.current.held) return;
    drag.current.held = false;
    if (e.type === "pointerup" && Math.abs(e.clientY - drag.current.y) < 5) {
      roll.current?.to((mood + 1) * 33);
      choose(mood + 1);
    } else roll.current?.to(mood * 33);
  };

  return (
    <div className={`${s.toy} ${s.robot}`}>
      <div ref={toy} className={s.sway} data-mood={squint ? "squint" : moods[mood].id}>
        <svg viewBox="0 0 300 286" aria-hidden="true">
          <defs>
            <linearGradient id="rb-body" x1="0" y1="0" x2="0.7" y2="1">
              <stop offset="0" stopColor="#4f7dff" />
              <stop offset="1" stopColor="#2450de" />
            </linearGradient>
            <linearGradient id="rb-side" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1c3fb8" />
              <stop offset="1" stopColor="#10267c" />
            </linearGradient>
            <linearGradient id="rb-wheel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d1f66" />
              <stop offset="0.45" stopColor="#7c9dff" />
              <stop offset="1" stopColor="#0d1f66" />
            </linearGradient>
            <clipPath id="rb-screen">
              <rect x="34" y="34" width="160" height="190" rx="20" />
            </clipPath>
            <clipPath id="rb-slot">
              <rect x="211" y="100" width="38" height="70" rx="13" />
            </clipPath>
          </defs>
          <g fill="url(#rb-side)">
            {[16, 14, 12, 10, 8, 6, 4, 2].map((d) => (
              <rect key={d} x={12 + d} y={12 + d * 0.8} width="254" height="236" rx="38" />
            ))}
          </g>
          <rect x="12" y="12" width="254" height="236" rx="38" fill="url(#rb-body)" />
          <rect
            x="13.5"
            y="13.5"
            width="251"
            height="233"
            rx="36.5"
            fill="none"
            stroke="#a9c0ff"
            strokeOpacity="0.75"
            strokeWidth="1.6"
          />
          <rect x="32" y="32" width="164" height="194" rx="22" fill="#1737a8" />
          <rect x="34" y="34" width="160" height="190" rx="20" fill="#171920" />
          <g clipPath="url(#rb-screen)">
            <g ref={eyes}>
              <g className={s.eyes}>
                {[84, 142].map((x, i) => (
                  <g key={x}>
                    <rect className={s.eye} x={x - 15} y="70" width="30" height="46" rx="15" />
                    <circle className={s.cheek} cx={x} cy="132" r="31" />
                    <rect
                      className={s.lid}
                      x={x - 24}
                      y="30"
                      width="48"
                      height="34"
                      style={{ "--way": i ? -1 : 1 } as React.CSSProperties}
                    />
                  </g>
                ))}
              </g>
              <g className={s.squeeze}>
                <path d="M72 80l24 13l-24 13M154 80l-24 13l24 13" />
              </g>
            </g>
            <path d="M34 34h92L34 190Z" fill="#fff" opacity="0.05" />
          </g>
          <text className={s.says} x="50" y={says.length > 1 ? 178 : 202}>
            <tspan x="50">{says[0]}</tspan>
            <tspan x="50" dy="24">
              {says[1]}
            </tspan>
          </text>
          <circle cx="230" cy="62" r="19" fill="#1737a8" />
          <circle cx="230" cy="62" r="14" fill="#0d0f14" />
          <circle cx="230" cy="62" r="7" fill="#24305c" />
          <circle cx="225.5" cy="57" r="3" fill="#c7d6ff" />
          <rect x="207" y="96" width="46" height="78" rx="17" fill="#1737a8" />
          <rect x="211" y="100" width="38" height="70" rx="13" fill="url(#rb-wheel)" />
          <g clipPath="url(#rb-slot)">
            <g ref={ridges} stroke="#0d1f66" strokeOpacity="0.55" strokeWidth="2.4">
              {[90, 101, 112, 123, 134, 145, 156, 167].map((y) => (
                <path key={y} d={`M211 ${y}h38`} />
              ))}
            </g>
            <rect x="211" y="100" width="38" height="14" fill="#0a174d" opacity="0.4" />
            <rect x="211" y="156" width="38" height="14" fill="#0a174d" opacity="0.4" />
          </g>
          <g fill="#1737a8">
            {[196, 206, 216].map((y) => (
              <rect key={y} x="214" y={y} width="32" height="4.4" rx="2.2" />
            ))}
          </g>
        </svg>
        <button
          type="button"
          className={s.hit}
          style={{ left: "11.3%", top: "11.9%", width: "53.4%", height: "66.4%", borderRadius: 20 }}
          aria-label="Poke Pip"
          onClick={poke}
        />
        <button
          type="button"
          className={`${s.hit} ${s.wheel}`}
          style={{ left: "68%", top: "33.5%", width: "17.4%", height: "27.4%", borderRadius: 16 }}
          aria-label={`Turn the mood wheel, now ${moods[mood].id}`}
          onPointerDown={grab}
          onPointerMove={turn}
          onPointerUp={free}
          onPointerCancel={free}
          onClick={(e) => e.detail === 0 && choose(mood + 1)}
        />
      </div>
      <p className={s.quiet} aria-live="polite">
        {says.join(" ")}
      </p>
    </div>
  );
}
