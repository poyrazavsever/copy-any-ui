"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Piece } from "./art";
import s from "./butcher-bbq.module.css";
import { useOrder } from "./order";
import { pack } from "./pack";
import { land, turn } from "./sear";

const BARS = Array.from({ length: 23 }, (_, i) => (i - 11) * 29);

/** Rough lumps of coal on a loose grid, worked out once and rounded. */
const COALS = [0, 1, 2].map((tone) => {
  let d = "";
  for (let row = -5; row <= 5; row++) {
    for (let col = -5; col <= 5; col++) {
      const n = Math.abs(row * 7 + col * 13 + 100);
      if (n % 3 !== tone) continue;
      const x = col * 66 + (row % 2) * 33 + ((n * 17) % 15) - 7;
      const y = row * 60 + ((n * 29) % 13) - 6;
      if (Math.hypot(x, y) > 318) continue;
      for (let i = 0; i < 6; i++) {
        const r = 23 + ((n * (i + 3) * 7) % 11);
        const a = (i * Math.PI) / 3 + (n % 5) / 5;
        d += `${i ? "L" : "M"}${Math.round(x + r * Math.cos(a))} ${Math.round(y + r * Math.sin(a))}`;
      }
      d += "Z";
    }
  }
  return d;
});

export function Grill() {
  const { lines, pieces: count } = useOrder();
  const { scale, pieces } = useMemo(() => pack(lines), [lines]);
  const food = useRef<SVGGElement>(null);
  const seen = useRef<Set<string> | null>(null);

  useLayoutEffect(() => {
    const before = seen.current;
    seen.current = new Set(pieces.map((p) => p.key));
    if (!before) return;
    const fresh = [...(food.current?.children ?? [])].filter(
      (el) => !before.has((el as SVGElement).dataset.key ?? ""),
    );
    const gap = Math.min(80, 700 / Math.max(1, fresh.length));
    fresh.forEach((el, i) => {
      land(el, i * gap);
    });
  }, [pieces]);

  const turnAll = useCallback(() => {
    [...(food.current?.children ?? [])].forEach((el, i) => {
      turn(el, i * 25);
    });
  }, []);

  useEffect(() => {
    const id = setTimeout(turnAll, 700);
    return () => clearTimeout(id);
  }, [turnAll]);

  return (
    <div className={s.grill}>
      <svg
        viewBox="-400 -400 800 800"
        role="img"
        aria-label={`Grill from above with ${count} pieces on it`}
      >
        <g transform="rotate(-45)">
          <path d="M-72-372V-436H72V-372" className={s.handleArm} />
          <rect x="-92" y="-462" width="184" height="40" rx="20" className={s.handle} />
        </g>
        <circle r="392" className={s.bowl} />
        <circle r="372" className={s.rim} />
        <circle r="350" className={s.well} />
        <path d={COALS[0]} className={s.coalA} />
        <path d={COALS[1]} className={s.coalB} />
        <path d={COALS[2]} className={s.coalC} />
        <g className={s.bars} transform="rotate(26.57)">
          {BARS.map((x) => {
            const y = Math.round(Math.sqrt(346 * 346 - x * x));
            return <path key={x} d={`M${x} ${-y}V${y}`} />;
          })}
          <path d="M-318-136H318M-318 136H318" />
        </g>
        <circle r="347" className={s.ring} />
        <g ref={food}>
          {pieces.map((p) => (
            <g
              key={p.key}
              data-key={p.key}
              className={s.spot}
              style={{
                transform: `translate(${p.x}px, ${p.y}px) rotate(${p.turn}deg) scale(${scale})`,
              }}
            >
              <Piece food={p.line.food} />
            </g>
          ))}
        </g>
      </svg>
      <button type="button" className={s.turn} onClick={turnAll} aria-label="Turn all the pieces">
        <RefreshCw size={20} strokeWidth={2.25} aria-hidden="true" />
        <span>Turn</span>
      </button>
    </div>
  );
}
