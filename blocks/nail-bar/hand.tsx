"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { START, useLook } from "./look-context";
import { FINGERS, type Finger, fingerPath, nailForm, nailPath, strokeEnds } from "./nail";
import s from "./nail-bar.module.css";
import { createPainter, glossPath } from "./painter";
import { polishOf, SKINS } from "./studio";

const PALM =
  "M153 526C168 566 160 630 170 690L506 690L540 640L520 553C500 578 488 540 498 486L451 440Q412 500 408 474L365 430Q324 510 320 482L279 450Q232 530 222 502L190 470Z";

const FIRST = polishOf(START.polish).hex;

function DrawnFinger({ finger }: { finger: Finger }) {
  const { id, x, y, turn, long, nail: w, bed, joint } = finger;
  const form = nailForm(w, bed, START.shape, START.length);
  const d = nailPath(w, bed, form);
  const skin = fingerPath(finger);
  const strokes = [0, 1, 2].map((n) => ({ n, ...strokeEnds(w, bed, form[0], n) }));
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <clipPath id={`nb-${id}`}>
        <path d={skin} />
      </clipPath>
      <path d={skin} fill="var(--shade)" />
      <g clipPath={`url(#nb-${id})`}>
        <path d={skin} fill="var(--skin)" transform="rotate(-1.9)" />
      </g>
      {finger.creases.map((c) => (
        <path
          key={c}
          d={`M${-joint * 0.5} ${-long * c - 5}Q0 ${-long * c - 13} ${joint * 0.5} ${-long * c - 5}M${-joint * 0.36} ${-long * c + 9}Q0 ${-long * c + 3} ${joint * 0.36} ${-long * c + 9}`}
          fill="none"
          stroke="var(--shade)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <g data-nail={id} transform={`translate(0 ${-long})`}>
        <clipPath id={`nb-nail-${id}`}>
          <path data-part="outline" d={d} />
        </clipPath>
        <path data-part="outline" d={d} fill="none" stroke="var(--shade)" strokeWidth="4" />
        <g clipPath={`url(#nb-nail-${id})`}>
          <rect data-part="base" x="-50" y="-150" width="100" height="260" fill={FIRST} />
          {(["under", "over"] as const).map((part) =>
            strokes.map(({ n, x: sx, from, to }) => (
              <path
                key={`${part}${n}`}
                data-part={part}
                d={`M${sx} ${from}L${sx} ${to}`}
                pathLength={1}
                strokeDasharray="1 2"
                strokeDashoffset={1}
                visibility="hidden"
                stroke={FIRST}
                strokeWidth={w * 0.96}
                strokeLinecap="round"
              />
            )),
          )}
          <path
            data-part="wet"
            d={glossPath(w, bed, form)}
            stroke="#fff"
            strokeWidth={w * 0.36}
            strokeLinecap="round"
            opacity="0"
          />
          <path
            d={`M${-w * 0.38} ${bed - w * 0.9}L${-w * 0.38} ${bed * 0.1}`}
            stroke="#fff"
            strokeOpacity="0.34"
            strokeWidth={w * 0.2}
            strokeLinecap="round"
          />
        </g>
      </g>
    </g>
  );
}

export function Hand() {
  const { skin, shape, length, polish } = useLook();
  const svg = useRef<SVGSVGElement>(null);
  const painter = useRef<ReturnType<typeof createPainter>>(null);
  const shown = useRef({ polish: START.polish, shape: START.shape, length: START.length });
  const tone = SKINS.find((t) => t.id === skin) ?? SKINS[0];
  const { name, hex } = polishOf(polish);

  useEffect(() => {
    if (!svg.current) return;
    const p = createPainter(svg.current, FIRST, START.shape, START.length);
    painter.current = p;
    // One fresh coat of the colour it already wears, so the first visit sees the brush.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hello = setTimeout(() => {
      if (!still && shown.current.polish === START.polish && scrollY < 200) p.paint(FIRST, false);
    }, 900);
    return () => {
      clearTimeout(hello);
      p.stop();
    };
  }, []);

  useEffect(() => {
    if (shown.current.shape === shape && shown.current.length === length) return;
    shown.current = { ...shown.current, shape, length };
    painter.current?.reshape(shape, length, matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [shape, length]);

  useEffect(() => {
    if (shown.current.polish === polish || !svg.current) return;
    // Picked further down the page: the brush waits until the hand is back in view.
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        shown.current.polish = polish;
        painter.current?.paint(hex, matchMedia("(prefers-reduced-motion: reduce)").matches);
      },
      { threshold: 0.4 },
    );
    watch.observe(svg.current);
    return () => watch.disconnect();
  }, [polish, hex]);

  return (
    <svg
      ref={svg}
      className={s.hand}
      viewBox="92 84 600 600"
      role="img"
      aria-label={`A hand with ${length} ${shape} nails in ${name}`}
      style={{ "--skin": tone.base, "--shade": tone.shade } as CSSProperties}
    >
      {FINGERS.map((f) => (
        <DrawnFinger key={f.id} finger={f} />
      ))}
      <path d={PALM} fill="var(--skin)" />
      <g data-part="brush" opacity="0">
        <path data-part="bristle" d="M-10 -8Q0 8 10 -8L6 -50L-6 -50Z" fill={FIRST} />
        <path d="M-5 -78H5V-48H-5Z" fill="#fff4ee" />
        <path d="M-15 -76L-11 -236Q-10 -246 0 -246Q10 -246 11 -236L15 -76Z" fill="#5c0417" />
        <path
          d="M-7 -92L-4.500 -226"
          stroke="#fff"
          strokeOpacity=".32"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
