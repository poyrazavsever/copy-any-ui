"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { type AirState, createAir } from "./air";
import s from "./aircon-install.module.css";
import { AREA } from "./sum";

const SEATED = [62, 120, 178];
const STANDING = [91, 149, 34];

/** Sofa and visitors, one unit is one centimetre. */
function Company({ people }: { people: number }) {
  return (
    <svg className={s.company} viewBox="0 0 240 180" aria-hidden="true">
      {STANDING.map((x, i) => (
        <g key={x} className={s.person} data-here={people > i + 3} fill="var(--draw-mid)">
          <circle cx={x} cy={22 + i * 5} r="11.5" />
          <path d={`M${x - 21} 130V${58 + i * 5}q0-18 18-18h6q18 0 18 18V130z`} />
        </g>
      ))}
      <g fill="var(--draw-white)" stroke="var(--draw-ink)" strokeWidth="2.6">
        <path d="M34 172v8M206 172v8" strokeLinecap="round" />
        <rect x="20" y="98" width="200" height="66" rx="12" />
        <path d="M32 140h176v32H32z" />
        <path d="M32 156h176M90.6 140v16M149.3 140v16" fill="none" />
        <rect x="9" y="118" width="24" height="54" rx="9" />
        <rect x="207" y="118" width="24" height="54" rx="9" />
      </g>
      {SEATED.map((x, i) => (
        <g key={x} className={s.person} data-here={people > i}>
          <circle cx={x} cy={77 + (i % 2) * 4} r="11.5" fill="var(--draw-ink)" />
          <path
            d={`M${x - 20} 146V${113 + (i % 2) * 3}q0-18 17-18h6q17 0 17 18V146z`}
            fill={i === 1 ? "var(--draw-light)" : "var(--draw-ink)"}
          />
          <path
            d={`M${x - 10} 146V175M${x + 10} 146V175`}
            stroke="var(--draw-ink)"
            strokeWidth="13"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

export function House({ state }: { state: AirState }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const column = useRef<HTMLSpanElement>(null);
  const air = useRef<ReturnType<typeof createAir>>(null);
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    if (!canvas.current) return;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      air.current?.destroy();
      if (!canvas.current) return;
      air.current = createAir(canvas.current, latest.current, quiet.matches, (degrees) => {
        if (digits.current) digits.current.textContent = `${degrees.toFixed(1)}°`;
        const part = Math.min(1, Math.max(0.08, (degrees - 18) / 14));
        if (column.current) column.current.style.transform = `scaleY(${part.toFixed(3)})`;
      });
    };
    start();
    quiet.addEventListener("change", start);
    return () => {
      quiet.removeEventListener("change", start);
      air.current?.destroy();
      air.current = null;
    };
  }, []);

  const { area, side, roof, people, on } = state;
  useEffect(() => {
    air.current?.set({ area, side, roof, people, on });
  }, [area, side, roof, people, on]);

  const low = Math.sqrt(AREA.min);
  const grown = (Math.sqrt(area) - low) / (Math.sqrt(AREA.max) - low);

  return (
    <div className={s.slot} aria-hidden="true">
      <div
        className={s.house}
        style={{ "--grown": grown.toFixed(4) } as CSSProperties}
        data-side={side}
        data-on={on}
      >
        <svg
          className={s.roof}
          data-here={roof}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 100L50 0l50 100z" fill="var(--draw-ink)" />
        </svg>
        <div className={s.upstairs} data-here={!roof}>
          <span />
          <span />
          <span />
        </div>

        <div className={s.room}>
          <canvas ref={canvas} className={s.air} />
          <svg
            className={s.beams}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path data-beam="low" d="M100 26V60L46 100H8z" />
            <path data-beam="high" d="M100 26V60L82 100H58z" />
          </svg>
          <Company people={people} />
          <div className={s.thermometer}>
            <span ref={digits} className={s.degrees}>
              28.0°
            </span>
            <span className={s.tube}>
              <span ref={column} />
            </span>
          </div>
          <svg className={s.indoor} viewBox="0 0 40 52" aria-hidden="true">
            <path d="M1.5 1.5H26q12 0 12 13v15q0 8-8 12L18 48H1.5z" />
            <path d="M34 39l-15 8" />
          </svg>
        </div>
        <span className={s.ceiling} />
        <span className={s.wallLeft} />
        <span className={s.wallTop} />
        <span className={s.pane} />
        <span className={s.wallLow} />

        <svg className={s.outdoor} viewBox="0 0 84 66" aria-hidden="true">
          <path className={s.pipe} d="M84 6H70V20" />
          <rect x="2" y="12" width="74" height="48" rx="4" />
          <path d="M12 60v5M66 60v5" />
          <circle cx="32" cy="36" r="18" />
          <g className={s.blades}>
            <path d="M32 36V22M32 36l12 7M32 36l-12 7" />
          </g>
          <path d="M59 24v24M66 24v24" />
        </svg>
        <span className={s.sun} />
      </div>
    </div>
  );
}
