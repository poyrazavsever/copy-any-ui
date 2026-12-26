"use client";

import { type CSSProperties, type RefObject, useEffect, useRef } from "react";
import s from "./game-brew.module.css";
import { makeStage, type Stage, type View, WINDOW } from "./stage";

const glass =
  "M95 176L137 176L157 175L165 169L169 156L169.7 140L168 121L162.5 101.6L148.8 85.7L133.7 72.8L118 61.8L112.4 54L111 41.6L79 41.6L77.6 54L72 61.8L56.3 72.8L41.2 85.7L27.5 101.6L21.8 121L20.3 140L21 156L25 169L33 175L53 176Z";

/** The copper still: pictures of the metal and glass, with the moving things behind them. */
export function Still({
  view,
  tint,
  stage,
}: {
  view: View;
  tint: string;
  stage: RefObject<Stage | null>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const liquid = useRef<HTMLCanvasElement>(null);
  const air = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!root.current || !liquid.current || !air.current) return;
    const made = makeStage(root.current, liquid.current, air.current);
    stage.current = made;
    return () => {
      made.stop();
      stage.current = null;
    };
  }, [stage]);

  useEffect(() => stage.current?.show(view), [stage, view]);

  const top = 176 - view.caught * 92;
  return (
    <div ref={root} className={s.still} style={{ "--tint": tint } as CSSProperties}>
      <canvas ref={air} className={s.air} />
      <canvas
        ref={liquid}
        className={s.liquid}
        style={{
          left: `${(WINDOW.x - WINDOW.r) * 100}%`,
          top: `${WINDOW.y * 100}%`,
          width: `${WINDOW.r * 200}%`,
        }}
      />
      {/* biome-ignore lint/performance/noImgElement: a plain picture, so the block runs without Next.js */}
      <img src="/blocks/game-brew/still.webp" alt="" width={1480} height={1309} />
      <span
        className={s.firelight}
        style={{ opacity: Math.min(1, view.flame / 70) }}
        aria-hidden="true"
      />
      <span className={s.shine} aria-hidden="true" />
      <div className={s.bottle} data-in={view.bottle} aria-hidden="true">
        <svg viewBox="0 0 190 200" aria-hidden="true">
          <clipPath id="brew-glass">
            <path d={glass} />
          </clipPath>
          <g clipPath="url(#brew-glass)" data-some={view.caught > 0}>
            <rect y={0} width="190" height="200" style={{ transform: `translateY(${top}px)` }} />
            <ellipse cx="95" rx="76" ry="4" style={{ transform: `translateY(${top}px)` }} />
          </g>
        </svg>
        {/* biome-ignore lint/performance/noImgElement: a plain picture, so the block runs without Next.js */}
        <img src="/blocks/game-brew/bottle.webp" alt="" width={440} height={463} />
      </div>
    </div>
  );
}
