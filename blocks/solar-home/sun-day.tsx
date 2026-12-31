"use client";

import { Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { House } from "./house";
import {
  clock,
  DAWN,
  DUSK,
  dayOf,
  estimate,
  MAY,
  power,
  type Roof,
  SEASONS,
  START,
  sunAt,
} from "./model";
import s from "./solar-home.module.css";

const RoofContext = createContext<{ roof: Roof; change: (part: Partial<Roof>) => void } | null>(
  null,
);
export function useRoof() {
  const value = useContext(RoofContext);
  if (!value) throw new Error("useRoof needs a RoofProvider");
  return value;
}
export function RoofProvider({ children }: { children: ReactNode }) {
  const [roof, setRoof] = useState(START);
  return (
    <RoofContext.Provider
      value={{ roof, change: (part) => setRoof((old) => ({ ...old, ...part })) }}
    >
      {children}
    </RoofContext.Provider>
  );
}

/* The sky stays light enough for dark letters at every hour. */
const SKY: [number, number[]][] = [
  [0, [255, 190, 150]],
  [8, [255, 212, 140]],
  [24, [255, 222, 100]],
  [58, [255, 210, 63]],
];
const skyOf = (alt: number) => {
  const a = Math.max(0, Math.min(57.9, alt));
  const i = SKY.findIndex(([at], n) => a >= at && a < SKY[n + 1][0]);
  const [from, one] = SKY[i];
  const [to, two] = SKY[i + 1];
  return `rgb(${one.map((v, n) => Math.round(v + ((two[n] - v) * (a - from)) / (to - from))).join(",")})`;
};

const STEPS = 66;
const RESTS_AT = 10.75;

export function Hero() {
  const { roof } = useRoof();
  const [hour, setHour] = useState(RESTS_AT);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLElement>(null);
  const { kw } = estimate(roof);

  /* One day is shown once by itself, then the page rests. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setPlaying(true), 1400);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setPlaying(false);
    });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = 0;
    /* Once around the clock, back to the hour it started from. */
    let left = DUSK - DAWN;
    let id = requestAnimationFrame(function step(now) {
      const gone = last ? Math.min(50, now - last) / 1000 : 0;
      last = now;
      const move = Math.min(left, gone * 1.2);
      left -= move;
      setHour((h) => (h + move >= DUSK ? h + move - DUSK + DAWN : h + move));
      if (left > 0) id = requestAnimationFrame(step);
      else setPlaying(false);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const now = power(hour, MAY, roof, kw);
  const most = kw * 0.86;
  const points = Array.from({ length: STEPS + 1 }, (_, i) => {
    const h = DAWN + ((DUSK - DAWN) * i) / STEPS;
    return `${(i / STEPS) * 1000},${(100 - (power(h, MAY, roof, kw) / most) * 94).toFixed(1)}`;
  });
  const at = (hour - DAWN) / (DUSK - DAWN);

  return (
    <section
      ref={box}
      className={s.hero}
      style={{ "--sky": skyOf(sunAt(hour, MAY).alt), "--at": at } as CSSProperties}
    >
      <div className={s.heroText}>
        <h1>
          Roof, <span>sun, </span>
          <span>bill</span>
        </h1>
        <p>
          We put panels on homes in Devon. Set your own roof below and see what it could make, in
          kilowatt hours and in pounds.
        </p>
        <a className={s.solid} href="#roof">
          Set my roof
        </a>
      </div>
      <House roof={roof} hour={hour} declination={MAY} className={s.heroHouse} />
      <div className={s.day}>
        <div className={s.now}>
          <button
            type="button"
            aria-label={playing ? "Stop the sun" : "Let the sun travel"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? (
              <Pause size={20} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={20} fill="currentColor" aria-hidden="true" />
            )}
          </button>
          <p>
            <b>{now.toFixed(1)} kW</b>
            <span>at {clock(hour)}, a clear day in May</span>
          </p>
        </div>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="solar-day-so-far">
              <rect width={at * 1000} height="100" />
            </clipPath>
          </defs>
          <polygon points={`0,100 ${points.join(" ")} 1000,100`} className={s.rest} />
          <polygon
            points={`0,100 ${points.join(" ")} 1000,100`}
            className={s.done}
            clipPath="url(#solar-day-so-far)"
          />
        </svg>
        <input
          type="range"
          min={DAWN}
          max={DUSK}
          step={0.05}
          value={hour}
          aria-label="Hour of the day"
          aria-valuetext={`${clock(hour)}, ${now.toFixed(1)} kilowatts`}
          onChange={(e) => {
            setPlaying(false);
            setHour(Number(e.target.value));
          }}
        />
      </div>
    </section>
  );
}

const smooth = (list: number[], most: number) => {
  const p = list.map((v, h) => [((h + 0.5) / 24) * 1000, 300 - (v / most) * 286]);
  let d = `M0 ${p[0][1]}L${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) {
    const a = p[Math.max(0, i - 2)];
    const b = p[Math.min(23, i + 1)];
    const low = (y: number) => Math.min(300, y).toFixed(1);
    d += `C${p[i - 1][0] + (p[i][0] - a[0]) / 6} ${low(p[i - 1][1] + (p[i][1] - a[1]) / 6)} ${p[i][0] - (b[0] - p[i - 1][0]) / 6} ${low(p[i][1] - (b[1] - p[i - 1][1]) / 6)} ${p[i][0]} ${p[i][1]}`;
  }
  return `${d}L1000 ${p[23][1]}`;
};

export function DayCurve() {
  const { roof } = useRoof();
  const [id, setId] = useState<(typeof SEASONS)[number]["id"]>("march");
  const { kw } = estimate(roof);
  const season = SEASONS.find((x) => x.id === id) ?? SEASONS[0];
  const day = dayOf(season, roof, kw);
  const most = Math.max(1, ...SEASONS.flatMap((x) => dayOf(x, roof, kw).made), ...day.used);
  const { made, used, both } = day.sums;
  return (
    <>
      <div className={s.curveTop}>
        <h2 id="curve-title">Noon makes it, evening wants it</h2>
        <fieldset className={s.choice}>
          <legend className={s.hidden}>An average day in</legend>
          {SEASONS.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>
              {x.name}
            </button>
          ))}
        </fieldset>
      </div>
      <div className={s.chart}>
        <svg
          viewBox="0 0 1000 300"
          preserveAspectRatio="none"
          role="img"
          aria-label={`An average day in ${season.name}: ${made} kilowatt hours made, ${used} used, ${both} of them straight from the roof`}
        >
          <path d={`${smooth(day.made, most)}V300H0Z`} className={s.made} />
          <path d={`${smooth(day.both, most)}V300H0Z`} className={s.both} />
          <path d={smooth(day.used, most)} className={s.used} />
        </svg>
        <p aria-hidden="true">
          {["0.00", "6.00", "12.00", "18.00", "24.00"].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </p>
      </div>
      <dl className={s.sums} aria-live="polite">
        <div data-key="made">
          <dt>Made on the roof</dt>
          <dd>{made.toFixed(1)} kWh</dd>
        </div>
        <div data-key="used">
          <dt>Used at home</dt>
          <dd>{used.toFixed(1)} kWh</dd>
        </div>
        <div data-key="both">
          <dt>Straight from roof to kettle</dt>
          <dd>{both.toFixed(1)} kWh</dd>
        </div>
        <div>
          <dt>Still bought</dt>
          <dd>{(used - both).toFixed(1)} kWh</dd>
        </div>
      </dl>
    </>
  );
}
