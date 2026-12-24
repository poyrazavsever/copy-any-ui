"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./game-quests.module.css";

type Line = { x: number; y: number; w: number };

/** One pull of the pen: never quite straight, never the same twice. */
const stroke = ({ x, y, w }: Line, n: number, drift = 0) => {
  const bend = Math.sin(n * 2.7 + 1) * 2.6;
  const a = x - 5 + drift;
  const b = x + w + 9 - drift * 2;
  const third = (b - a) / 3;
  return `M${a} ${y + 1.5 + drift * 0.4}C${a + third} ${y - 2.4 + bend} ${a + third * 2} ${y + 2.8 - bend} ${b} ${y - 1.6 - drift * 0.3}`;
};

/** Words that a pen can strike out, line by line, wherever they happen to break. */
export function Inked({ text, done }: { text: string; done: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => {
      const out: Line[] = [];
      for (const word of el.querySelectorAll<HTMLElement>("[data-word]")) {
        const y = word.offsetTop + word.offsetHeight * 0.56;
        const last = out[out.length - 1];
        if (last && Math.abs(last.y - y) < 4) last.w = word.offsetLeft + word.offsetWidth - last.x;
        else out.push({ x: word.offsetLeft, y, w: word.offsetWidth });
      }
      setLines(out);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    document.fonts.ready.then(read);
    return () => ro.disconnect();
  }, []);

  let at = 0;
  return (
    <span ref={host} className={s.inked} data-done={done || undefined}>
      {text.split(" ").map((w, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the words of one fixed sentence
        <span key={i}>
          <span data-word="">{w}</span>{" "}
        </span>
      ))}
      <svg aria-hidden="true">
        {lines.map((l, i) => {
          const time = 140 + l.w * 0.95;
          const style = { "--time": `${time}ms`, "--wait": `${at}ms` } as CSSProperties;
          at += time * 0.86;
          return (
            <g key={l.y} style={style}>
              <path pathLength={1} d={stroke(l, i)} strokeWidth="2.6" />
              <path pathLength={1} d={stroke(l, i + 3, 4)} strokeWidth="1.5" />
              <circle cx={l.x + l.w + 8} cy={l.y - 1.4} r="2.3" />
            </g>
          );
        })}
      </svg>
    </span>
  );
}

const marks = ["M3 2l-1 18", "M9 1l-.6 19", "M15 2.4l-1 17.5", "M21 1l-.8 19", "M-2 16L26 4"];

/** Counting the old way: four strokes, and the fifth goes through them. */
export function Tally({ n, of }: { n: number; of: number }) {
  return (
    <svg className={s.tally} viewBox="-3 0 32 22" aria-hidden="true">
      {marks.slice(0, of).map((d, i) => (
        <path key={d} d={d} pathLength={1} data-on={i < n || undefined} />
      ))}
    </svg>
  );
}

export function Star({ on }: { on: boolean }) {
  return (
    <svg className={s.star} data-on={on || undefined} viewBox="0 0 28 28" aria-hidden="true">
      <path d="M14 2c1.4 7.6 4.4 10.6 12 12-7.6 1.4-10.6 4.4-12 12-1.4-7.6-4.4-10.6-12-12 7.6-1.4 10.6-4.4 12-12z" />
      <path d="M14 7.5c1 4.4 2.1 5.5 6.5 6.5-4.4 1-5.5 2.1-6.5 6.5-1-4.4-2.1-5.5-6.5-6.5 4.4-1 5.5-2.1 6.5-6.5z" />
    </svg>
  );
}

const blob =
  "M61 5c13-2 22 6 32 11s17 13 17 25 6 19 2 31-13 17-22 25-17 13-29 12-21-3-31-10S11 83 8 71 3 50 8 39s12-19 22-25S48 7 61 5z";

export function Wax() {
  return (
    <svg className={s.wax} viewBox="0 0 120 116" aria-hidden="true">
      <path d={blob} fill="var(--gq-wax-deep)" transform="translate(0 3)" />
      <path d={blob} fill="var(--sec-accent)" />
      <path
        d="M24 24C36 12 56 8 72 13M99 42c4 11 5 22 1 31"
        fill="none"
        stroke="var(--gq-wax-light)"
        strokeLinecap="round"
        strokeWidth="4"
        opacity="0.75"
      />
      <circle cx="59" cy="57" r="35" fill="var(--gq-wax-deep)" />
      <circle cx="60.5" cy="59" r="33.5" fill="var(--sec-accent)" />
      <Sprig />
    </svg>
  );
}

const leaf = "M0 0c-2-7-9-11-16-10 1 7 7 12 16 10z";

function Sprig() {
  const twig = (
    <>
      <path d="M60 82C58 68 60 50 66 36" fill="none" strokeLinecap="round" strokeWidth="3" />
      <g stroke="none">
        <path d={leaf} transform="translate(59 74)" />
        <path d={leaf} transform="translate(59.5 62)" />
        <path d={leaf} transform="translate(62 50) scale(.86)" />
        <path d={leaf} transform="translate(60 70) scale(-1 1) rotate(-14)" />
        <path d={leaf} transform="translate(61 57) scale(-1 1) rotate(-14)" />
        <path d={leaf} transform="translate(65 46) scale(-.86 .86) rotate(-14)" />
        <path d={leaf} transform="translate(66 38) rotate(56) scale(.8)" />
      </g>
    </>
  );
  return (
    <>
      <g stroke="var(--gq-wax-light)" fill="var(--gq-wax-light)" transform="translate(1.2 1.6)">
        {twig}
      </g>
      <g stroke="var(--gq-wax-deep)" fill="var(--gq-wax-deep)">
        {twig}
      </g>
    </>
  );
}

/** The stamp, seen from above and in front: turned wood on a brass foot. */
export function Stamp() {
  return (
    <svg className={s.stamp} viewBox="0 0 120 220" aria-hidden="true">
      <path
        d="M60 4c17 0 27 13 27 29 0 18-13 26-13 44 0 26 14 42 14 70v18H32v-18c0-28 14-44 14-70 0-18-13-26-13-44C33 17 43 4 60 4z"
        fill="var(--gq-wood)"
      />
      <path
        d="M66 4c13 2 21 14 21 29 0 18-13 26-13 44 0 26 14 42 14 70v18H70c4-60-14-70-6-104 4-18 8-34 2-57z"
        fill="var(--gq-wood-deep)"
      />
      <path
        d="M43 26c1-6 5-11 11-13"
        fill="none"
        stroke="var(--gq-brass-light)"
        strokeLinecap="round"
        strokeWidth="4"
        opacity="0.6"
      />
      <rect x="27" y="160" width="66" height="13" rx="4" fill="var(--gq-brass-light)" />
      <path d="M22 172h76l4 26c0 8-19 14-42 14s-42-6-42-14z" fill="var(--gq-brass)" />
      <path d="M68 172h30l4 26c0 8-19 14-42 14 10-10 12-24 8-40z" fill="var(--gq-brass-deep)" />
    </svg>
  );
}
