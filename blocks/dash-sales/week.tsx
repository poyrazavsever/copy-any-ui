import { type CSSProperties, useEffect, useRef } from "react";
import s from "./dash-sales.module.css";
import { days, pounds, TODAY } from "./data";

/** The outline of a full column in a 100 by 100 box. `wave` is how high the surface swings. */
const shape = (level: number, wave: number, phase: number) => {
  let d = "M0 100";
  for (let x = 0; x <= 100; x += 10) {
    const y = 100 - level + Math.sin(x * 0.075 + phase) * Math.min(wave, level);
    d += `L${x} ${y.toFixed(2)}`;
  }
  return `${d}L100 100Z`;
};

/** A column of liquid: it runs to its new level and the surface swings until it is calm. */
function Liquid({ level }: { level: number }) {
  const path = useRef<SVGPathElement>(null);
  const now = useRef({ level, speed: 0, wave: 0, phase: 0 });
  const first = useRef(shape(level, 0, 0));

  useEffect(() => {
    const m = now.current;
    const draw = () => path.current?.setAttribute("d", shape(m.level, m.wave, m.phase));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(m, { level, speed: 0, wave: 0 });
      draw();
      return;
    }
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      const dt = Math.min(0.032, last ? (time - last) / 1000 : 0.016);
      last = time;
      m.speed += ((level - m.level) * 70 - m.speed * 13) * dt;
      m.level += m.speed * dt;
      m.wave += (Math.min(3.4, Math.abs(m.speed) * 0.05) - m.wave) * (1 - Math.exp(-dt * 5));
      m.phase += dt * 9;
      const calm = Math.abs(level - m.level) < 0.05 && Math.abs(m.speed) < 0.1 && m.wave < 0.05;
      if (calm) Object.assign(m, { level, speed: 0, wave: 0 });
      draw();
      if (!calm) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [level]);

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path ref={path} d={first.current} />
    </svg>
  );
}

export function Week({
  totals,
  day,
  onDay,
}: {
  /** Takings of the last fourteen days. */
  totals: number[];
  day: number;
  onDay: (day: number) => void;
}) {
  const top = Math.max(1, ...totals) * 1.04;
  const week = totals.slice(7);
  return (
    <section className={s.week} aria-label="The last seven days">
      <header>
        <h2>Last seven days</h2>
        <p>
          <strong>{pounds(week.reduce((a, b) => a + b, 0))}</strong>
          <span className={s.key}>the week before</span>
        </p>
      </header>
      <div className={s.columns}>
        {week.map((total, i) => {
          const at = i + 7;
          return (
            <button
              key={days[at].date}
              type="button"
              aria-pressed={at === day}
              aria-label={`${days[at].name} ${days[at].date}, ${pounds(total)}, the week before ${pounds(totals[i])}`}
              onClick={() => onDay(at)}
            >
              <span className={s.column}>
                <Liquid level={(total / top) * 100} />
                <span
                  className={s.before}
                  style={{ "--level": totals[i] / top } as CSSProperties}
                />
              </span>
              <b>{at === TODAY ? "Today" : days[at].short}</b>
              <span className={s.amount}>{pounds(total)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
