"use client";

import { type Ref, useImperativeHandle, useRef } from "react";
import { bits, STROKES } from "./segments";
import s from "./synth-deck.module.css";

const COLS = 16;
const ROWS = 8;
const CHARS = 6;
const letters = Array.from({ length: CHARS }, (_, i) => i);
const cols = Array.from({ length: COLS }, (_, i) => i);
const rows = Array.from({ length: ROWS }, (_, i) => i);

export type Screen = {
  write: (text: string) => void;
  step: (n: number) => void;
  bars: (heights: ArrayLike<number>) => void;
  dance: (pads: number[]) => void;
  rest: () => void;
};

const light = (el: Element | undefined, on: boolean) => {
  if (el && el.hasAttribute("data-on") !== on) el.toggleAttribute("data-on", on);
};

const START = "READY ";

type Props = { ref: Ref<Screen>; playing: boolean; armed: boolean; full: number[] };

export function Display({ ref, playing, armed, full }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const pose = useRef({ left: 1, right: 1, foot: 0, sing: 0 });

  useImperativeHandle(ref, () => {
    const all = (q: string) => [...(root.current?.querySelectorAll(q) ?? [])];
    const chars = all("[data-char]").map((g) => [...g.children]);
    const bars = all("[data-col]").map((g) => [...g.children]);
    const ticks = all("[data-tick]");
    const parts = new Map(all("[data-part]").map((e) => [e.getAttribute("data-part"), e]));
    const last = new Array<number>(COLS).fill(-1);
    const show = () => {
      const p = pose.current;
      for (const n of [0, 1, 2]) {
        light(parts.get(`l${n}`), p.left === n);
        light(parts.get(`r${n}`), p.right === n);
      }
      for (const n of [0, 1, 2]) light(parts.get(`f${n}`), p.foot === n);
      light(parts.get("m0"), !p.sing);
      light(parts.get("m1"), !!p.sing);
      light(parts.get("n"), !!p.sing);
    };
    return {
      write(text) {
        const t = text.padEnd(CHARS);
        chars.forEach((segs, i) => {
          const b = bits(t[i]);
          segs.forEach((el, k) => {
            light(el, !!(b & (1 << k)));
          });
        });
      },
      step(n) {
        ticks.forEach((el, i) => {
          light(el, i === n);
        });
      },
      bars(heights) {
        bars.forEach((segs, i) => {
          const h = heights[i];
          if (h === last[i]) return;
          last[i] = h;
          segs.forEach((el, k) => {
            light(el, k < h);
          });
        });
      },
      // Every group of sounds has its own limb.
      dance(pads) {
        const p = pose.current;
        const any = (...list: number[]) => pads.some((i) => list.includes(i));
        if (any(13, 5)) p.foot = p.foot === 1 ? 2 : 1;
        else if (pads.length) p.foot = 0;
        if (any(14, 15, 6, 7)) p.left = p.right = 0;
        else if (any(9, 10, 11)) {
          p.left = p.left === 1 ? 2 : 1;
          p.right = 3 - p.left;
        }
        if (any(1, 2, 3, 0, 4, 8, 12)) p.sing = 1;
        else if (pads.length) p.sing = 0;
        show();
      },
      rest() {
        pose.current = { left: 2, right: 2, foot: 0, sing: 0 };
        show();
      },
    };
  }, []);

  return (
    <div ref={root} className={s.display} aria-hidden="true">
      <svg aria-hidden="true" className={s.word} viewBox="0 0 330 76">
        <g transform="translate(12 8) skewX(-5)">
          {letters.map((i) => (
            <g key={i} data-char transform={`translate(${i * 54} 0)`}>
              {STROKES.map((d, k) => (
                <path key={d} d={d} data-on={bits(START[i]) & (1 << k) ? "" : undefined} />
              ))}
            </g>
          ))}
        </g>
      </svg>

      <svg aria-hidden="true" className={s.signs} viewBox="0 0 330 30">
        <g data-on={playing ? "" : undefined}>
          <path d="M14 5 32 15 14 25Z" />
        </g>
        <g data-on={armed ? "" : undefined} data-hot>
          <circle cx="66" cy="15" r="9" />
        </g>
        <g>
          <path
            d="M100 15a10 10 0 0 1 17-7l3-3v9h-9l3-3a6 6 0 0 0-10 4ZM124 15a10 10 0 0 1-17 7l-3 3v-9h9l-3 3a6 6 0 0 0 10-4Z"
            data-on=""
          />
        </g>
        {cols.map((i) => (
          <rect
            key={i}
            data-tick
            x={150 + i * 10.4 + (i >> 2) * 3}
            y={i % 4 ? 11 : 7}
            width="6.4"
            height={i % 4 ? 8 : 16}
            rx="1"
          />
        ))}
      </svg>

      <svg aria-hidden="true" className={s.bars} viewBox="0 0 400 118" preserveAspectRatio="none">
        {cols.map((i) => (
          <g key={i} data-col>
            {rows.map((r) => (
              <rect
                key={r}
                x={i * 25.2}
                y={108 - r * 15.2}
                width="21"
                height="10"
                rx="1.5"
                data-hot={r > 5 ? "" : undefined}
                data-on={r < full[i] ? "" : undefined}
              />
            ))}
          </g>
        ))}
      </svg>

      <Toast />
    </div>
  );
}

/** A slice of toast. Every limb is drawn in all its places; only one of each is lit. */
function Toast() {
  return (
    <svg aria-hidden="true" className={s.toast} viewBox="0 0 170 130">
      <g className={s.slice} data-on="">
        <path d="M52 41c-9-4-11-24 5-28 12-3 44-3 56 0 16 4 14 24 5 28v40c0 5-3 8-8 8H60c-5 0-8-3-8-8Z" />
      </g>
      <g className={s.face}>
        <circle cx="72" cy="45" r="4.5" />
        <circle cx="98" cy="45" r="4.5" />
        <path data-part="m0" data-on="" d="M75 59h20v4H75Z" />
        <path data-part="m1" d="M75 66h20a10 11 0 0 1-20 0Z" />
      </g>
      <g className={s.limbs}>
        <path data-part="l0" d="M47 52 30 36 34 12" />
        <path data-part="l1" d="M47 58 24 56 8 44" />
        <path data-part="l2" data-on="" d="M47 64 30 76 32 94" />
        <path data-part="r0" d="M123 52 140 36 136 12" />
        <path data-part="r1" d="M123 58 146 56 162 44" />
        <path data-part="r2" data-on="" d="M123 64 140 76 138 94" />
        <path data-part="f0" data-on="" d="M73 93v27H61M97 93v27h12" />
        <path data-part="f1" d="M66 93 50 104 36 96M88 93l3 27h12" />
        <path data-part="f2" d="M104 93l16 11 14-8M82 93l-3 27H67" />
      </g>
      <g data-part="n" data-hot>
        <path d="M150 12v17a5 4 0 1 1-3-3.500V8l14-3v17a5 4 0 1 1-3-3.500V10Z" />
      </g>
    </svg>
  );
}
