"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import s from "./bike-workshop.module.css";
import { COGS, development, hole, PITCH, pitchRadius, RING, speed, sprocket, TURN } from "./drive";

const RINGS = [50, RING, 40, 34];
const TOP = speed(50, 11, 110);

/** One ring, one cog and a chain with a whole number of links: the axle slides back until it is tight. */
function pair(ring: number, cog: number) {
  const R = pitchRadius(ring);
  const r = pitchRadius(cog);
  const build = (far: number) => {
    const lean = Math.asin((R - r) / far);
    const flat = Math.sqrt(far * far - (R - r) ** 2);
    return { lean, length: 2 * flat + R * (Math.PI + 2 * lean) + r * (Math.PI - 2 * lean) };
  };
  const links = Math.round(build(410).length / PITCH / 2) * 2;
  let [low, high] = [380, 440];
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (build(mid).length > links * PITCH) high = mid;
    else low = mid;
  }
  const { lean } = build(low);
  const f = (n: number) => Math.round(n * 100) / 100;
  // The ring sits at 0,0 and the cog behind it. The chain starts at the top of the ring.
  const a = -Math.PI / 2 - lean;
  const p = (x: number, rad: number, way: number) =>
    `${f(x + Math.cos(a) * rad)} ${f(Math.sin(a) * rad * way)}`;
  const flat = Math.sqrt(low * low - (R - r) ** 2);
  return {
    axle: -low,
    d: `M${p(0, R, 1)}A${f(R)} ${f(R)} 0 1 1 ${p(0, R, -1)}L${p(-low, r, -1)}A${f(r)} ${f(r)} 0 0 1 ${p(-low, r, 1)}Z`,
    /** Angle of the first ring valley and of the cog valley under a roller, with the chain at rest. */
    ring: a,
    cog: a + ((flat % PITCH) / PITCH) * (TURN / cog),
  };
}

export function Gears() {
  const [ring, setRing] = useState(RING);
  const [cog, setCog] = useState(17);
  const [cadence, setCadence] = useState(90);
  const line = useMemo(() => pair(ring, cog), [ring, cog]);
  const art = useRef<SVGSVGElement>(null);
  const now = useRef({ ring, cog, cadence, line });
  now.current = { ring, cog, cadence, line };
  const run = useRef(() => {});
  const kmh = speed(ring, cog, cadence);

  useEffect(() => {
    const svg = art.current;
    if (!svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const big = svg.querySelector<SVGGElement>("[data-ring]");
    const small = svg.querySelector<SVGGElement>("[data-cog]");
    const chain = [...svg.querySelectorAll<SVGPathElement>("[data-chain]")];
    let near = false;
    let frame = 0;
    let last = 0;
    let turn = 0;
    let rate = 0;
    let until = 0;
    const deg = (rad: number) => (rad * 180) / Math.PI;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const c = now.current;
      const goal = t < until ? c.cadence / 60 : 0;
      rate += (goal - rate) * (1 - Math.exp(-dt * (goal ? 5 : 1.6)));
      if (!goal && rate < 0.01) rate = 0;
      // Whole turns of the ring change nothing, so the numbers stay small.
      turn = (turn + rate * dt) % (c.cog * 2);
      const moved = turn * c.ring * PITCH;
      big?.setAttribute("transform", `rotate(${deg(c.line.ring + turn * TURN)})`);
      small?.setAttribute(
        "transform",
        `translate(${c.line.axle} 0) rotate(${deg(c.line.cog + ((turn * c.ring) / c.cog) * TURN)})`,
      );
      for (const p of chain)
        p.style.strokeDashoffset = String(-(moved % (PITCH * 2)) + Number(p.dataset.chain));
      frame = rate || goal ? requestAnimationFrame(tick) : 0;
      if (!near || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    // It pedals for a few seconds after every change, then coasts to a stop.
    run.current = () => {
      until = performance.now() + 4500;
      if (frame || !near || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) run.current();
      },
      { threshold: 0.4 },
    );
    seen.observe(svg);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: every change gives it a new push
  useEffect(() => run.current(), [ring, cog, cadence]);

  const deg = (rad: number) => Math.round(((rad * 180) / Math.PI) * 100) / 100;
  const R = pitchRadius(ring);

  return (
    <section className={s.gears} id="gears" aria-labelledby="gears-title">
      <div className={s.gearsHead}>
        <h2 id="gears-title">Which gear is that?</h2>
        <p>Pick two cogs and turn your legs. No wind, no hill, 28 mm tyres.</p>
      </div>

      <output className={s.kmh} aria-live="polite">
        <strong>{kmh.toFixed(1)}</strong> km/h
      </output>

      <svg ref={art} className={s.pair} viewBox="-470 -112 584 224" aria-hidden="true">
        <g data-ring transform={`rotate(${deg(line.ring)})`}>
          <path d={sprocket(ring) + hole(R - 15)} fillRule="evenodd" />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M0 -14L${R - 13} -7V7L0 14Z`} transform={`rotate(${k * 72 + 20})`} />
          ))}
        </g>
        <g data-cog transform={`translate(${line.axle} 0) rotate(${deg(line.cog)})`}>
          <path d={sprocket(cog) + hole(8)} fillRule="evenodd" />
        </g>
        <path className={s.chainInner} data-chain={PITCH} strokeDashoffset={PITCH} d={line.d} />
        <path className={s.chainOuter} data-chain="0" d={line.d} />
        <path className={s.chainPins} data-chain="0" d={line.d} />
      </svg>

      <fieldset className={s.cogBars}>
        <legend>Cog at the back</legend>
        {COGS.map((c) => {
          const v = speed(ring, c, cadence);
          return (
            <label key={c}>
              <input
                type="radio"
                name="cog"
                checked={cog === c}
                onChange={() => setCog(c)}
                aria-label={`${c} teeth, ${v.toFixed(1)} kilometres an hour`}
              />
              <i style={{ "--up": (v / TOP).toFixed(4) } as React.CSSProperties}>
                <b>{Math.round(v)}</b>
              </i>
              <span>{c}</span>
            </label>
          );
        })}
      </fieldset>

      <div className={s.gearSet}>
        <fieldset className={s.rings}>
          <legend>Ring at the front</legend>
          {RINGS.map((r) => (
            <label key={r}>
              <input type="radio" name="ring" checked={ring === r} onChange={() => setRing(r)} />
              <span>{r}</span>
            </label>
          ))}
        </fieldset>
        <label className={s.cadence}>
          <span>
            Turns of the pedals a minute <b>{cadence}</b>
          </span>
          <input
            type="range"
            min={50}
            max={110}
            step={1}
            value={cadence}
            onChange={(e) => setCadence(Number(e.target.value))}
            style={{ "--at": `${((cadence - 50) / 60) * 100}%` } as React.CSSProperties}
          />
        </label>
        <p>
          {ring} ÷ {cog} × 2.136 m = <b>{development(ring, cog).toFixed(2)} m</b> for every turn
        </p>
      </div>
    </section>
  );
}
