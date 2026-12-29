"use client";

import { type CSSProperties, useId, useMemo } from "react";
import { writeLine } from "./strokes";
import s from "./tutor-maths.module.css";

/** One line of maths. While `writing`, each character is uncovered along the path of the pen. */
export function Written({ text, writing }: { text: string; writing: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { glyphs } = useMemo(() => writeLine(text), [text]);
  return (
    <svg className={s.written} viewBox="-350 -96 700 100" role="img" aria-label={text}>
      {writing && (
        <defs>
          {glyphs.map((g) => (
            <mask
              key={g.id}
              id={`${id}-${g.id.replace(/[^a-z0-9-]/g, (c) => `c${c.charCodeAt(0)}`)}`}
              maskUnits="userSpaceOnUse"
              x={-20}
              y={-110}
              width={110}
              height={150}
            >
              {g.strokes.map((stroke) => (
                <path
                  key={stroke.d}
                  className={s.brush}
                  d={stroke.d}
                  pathLength={1}
                  style={
                    {
                      "--wait": `${stroke.delay}ms`,
                      "--long": `${stroke.duration}ms`,
                    } as CSSProperties
                  }
                />
              ))}
            </mask>
          ))}
        </defs>
      )}
      {glyphs.map((g) => (
        <g key={g.id} transform={`translate(${g.x} 0)`}>
          <text
            mask={
              writing
                ? `url(#${id}-${g.id.replace(/[^a-z0-9-]/g, (c) => `c${c.charCodeAt(0)}`)})`
                : undefined
            }
          >
            {g.char}
          </text>
        </g>
      ))}
    </svg>
  );
}
