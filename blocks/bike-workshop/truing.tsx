"use client";

import { ArrowLeft, ArrowRight, RotateCw } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./bike-workshop.module.css";
import { spoke, TURN } from "./drive";
import { advice, LIMIT, lean, SPOKES, sideOf, type Turns, turned, wheels, worst } from "./rim";
import { useShop } from "./workshop";

const STEP = TURN / SPOKES;
/** The wave sits outside the tyre. One millimetre of lean is drawn as `SCALE` units, far more than real. */
const LINE = 384;
const SCALE = 26;
const POINTS = SPOKES * 6;
const all = Array.from({ length: SPOKES }, (_, i) => i);

function wave(turns: Turns) {
  let d = "";
  for (let i = 0; i < POINTS; i++) {
    const place = (i / POINTS) * SPOKES;
    const r = LINE + lean(turns, place) * SCALE;
    const a = place * STEP;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }
  return `${d}Z`;
}

const ring = (r: number) => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;
const firstWave = wave(wheels[0].turns);
const START = 2;
/** The angle that brings a spoke to the top. */
const top = (i: number) => -TURN / 4 - i * STEP;
const mod = (n: number) => ((n % SPOKES) + SPOKES) % SPOKES;

export function Truing() {
  const { setRunout } = useShop();
  const [which, setWhich] = useState(0);
  const [turns, setTurns] = useState(wheels[0].turns);
  const [at, setAt] = useState(START);
  const [used, setUsed] = useState(0);
  const root = useRef<HTMLElement>(null);
  const live = useRef({ turns: wheels[0].turns, angle: top(START), goal: top(START), spin: 0 });
  const wake = useRef(() => {});
  const calm = useRef(false);

  const out = worst(turns);
  const done = out <= LIMIT;
  const here = lean(turns, at);
  const word = advice(turns, at);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wheel = box.querySelector<HTMLElement>("[data-wheel]");
    const lines = box.querySelectorAll<SVGPathElement>("[data-wave]");
    const slab = box.querySelector<SVGGElement>("[data-slab]");
    const pads = box.querySelectorAll<SVGElement>("[data-pad]");
    let shown = [...live.current.turns];
    let frame = 0;
    let last = 0;
    let near = false;

    const draw = (dt: number) => {
      const l = live.current;
      if (l.spin) {
        l.angle += l.spin * dt;
        l.spin *= Math.exp(-dt * 0.55);
        const left = l.goal - l.angle;
        // Near the end the spin is handed to the spoke it should stop at.
        if (Math.abs(l.spin) < 1.6 && left < 0.5) l.spin = 0;
      } else l.angle += (l.goal - l.angle) * (1 - Math.exp(-dt * 11));
      let moving = l.spin !== 0 || Math.abs(l.goal - l.angle) > 0.0004;
      if (!moving) l.angle = l.goal;

      let bend = false;
      shown = shown.map((t, i) => {
        const gap = l.turns[i] - t;
        if (!gap) return t;
        bend = true;
        return Math.abs(gap) < 0.01 ? l.turns[i] : t + gap * (1 - Math.exp(-dt * 12));
      });
      if (bend) {
        const d = wave(shown);
        for (const p of lines) p.setAttribute("d", d);
        moving = true;
      }
      if (wheel) wheel.style.transform = `rotate(${l.angle}rad)`;
      const mm = lean(shown, mod((-TURN / 4 - l.angle) / STEP));
      slab?.setAttribute("transform", `translate(${(mm * 34).toFixed(2)} 0)`);
      pads.forEach((p, i) => {
        // A pad that touches is pushed aside by the rim.
        const push = Math.max(0, (i ? mm : -mm) - LIMIT);
        p.dataset.rub = String(push > 0);
        p.setAttribute("transform", `translate(${((i ? push : -push) * 34).toFixed(2)} 0)`);
      });
      return moving;
    };
    const tick = (now: number) => {
      const dt = calm.current ? 10 : Math.min(0.05, (now - last) / 1000);
      last = now;
      if (calm.current) live.current.spin = 0;
      const moving = draw(dt);
      frame = moving && near && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    draw(0);
    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) wake.current();
    });
    seen.observe(box);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => setRunout(out), [out, setRunout]);

  /** Brings a spoke under the gauge, the short way round. */
  const go = (i: number) => {
    const l = live.current;
    const by = Math.round((l.goal - top(i)) / TURN) * TURN;
    l.goal = top(i) + by;
    l.spin = 0;
    setAt(mod(i));
    wake.current();
  };
  /** Three turns, long enough to see the whole rim pass the gauge. */
  const spin = () => {
    const l = live.current;
    if (l.spin) return;
    if (!calm.current) {
      l.goal += TURN * 3;
      l.spin = 11.2;
    }
    wake.current();
  };
  const work = (by: number) => {
    const next = turned(turns, at, by);
    if (next.every((t, i) => t === turns[i])) return;
    live.current.turns = next;
    setTurns(next);
    setUsed(used + 1);
    wake.current();
    if (worst(next) <= LIMIT) setTimeout(spin, 450);
  };
  const load = (i: number) => {
    live.current.turns = wheels[i].turns;
    setWhich(i);
    setTurns(wheels[i].turns);
    setUsed(0);
    go(START);
  };

  const hold = useRef<{ x: number; from: number; moved: boolean; speed: number; t: number } | null>(
    null,
  );
  const drag = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const l = live.current;
      l.spin = 0;
      l.goal = l.angle;
      hold.current = { x: e.clientX, from: l.angle, moved: false, speed: 0, t: e.timeStamp };
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const h = hold.current;
      if (!h) return;
      const by = e.clientX - h.x;
      if (Math.abs(by) > 5) h.moved = true;
      if (!h.moved) return;
      const goal = h.from + by / (e.currentTarget.getBoundingClientRect().width * 0.44);
      live.current.goal = goal;
      live.current.angle = goal;
      setAt(mod(Math.round((-TURN / 4 - goal) / STEP)));
      wake.current();
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      const h = hold.current;
      hold.current = null;
      if (!h) return;
      const l = live.current;
      if (h.moved) {
        go(Math.round((-TURN / 4 - l.goal) / STEP));
        return;
      }
      const r = e.currentTarget.getBoundingClientRect();
      // The strip is as wide as the wheel, so half its width is the way down to the hub.
      const a = Math.atan2(e.clientY - r.top - r.width / 2, e.clientX - r.left - r.width / 2);
      go(Math.round((a - l.angle) / STEP));
    },
    onPointerCancel() {
      hold.current = null;
      go(Math.round((-TURN / 4 - live.current.goal) / STEP));
    },
    onKeyDown(e: KeyboardEvent) {
      const move = { ArrowRight: 1, ArrowLeft: -1, PageUp: 4, PageDown: -4 }[e.key];
      if (move) go(at + move);
      else if (e.key === "ArrowUp" || e.key === "+") work(1);
      else if (e.key === "ArrowDown" || e.key === "-") work(-1);
      else return;
      e.preventDefault();
    },
  };

  const side = sideOf(at) > 0 ? "right" : "left";
  const way = here > 0 ? "right" : "left";
  const say = done
    ? `True. ${used === 1 ? "One quarter turn" : `${used} quarter turns`}, and the pads never touch.`
    : word === "straight"
      ? "Straight here. Roll on to the next bump in the line."
      : word === "tighten"
        ? `The rim leans ${way}. This spoke pulls ${side}, so tighten it.`
        : `The rim leans ${way} and this spoke pulls it there. Loosen it, or tighten a neighbour.`;

  return (
    <section
      className={s.truing}
      id="true"
      aria-labelledby="true-title"
      ref={root}
      data-done={done || undefined}
    >
      <div className={s.trueText}>
        <h2 id="true-title">Get it to run straight</h2>
        <p>
          {wheels[which].story} Thirty-two spokes pull the rim left and right in turn. Roll the
          wheel to where the line leaves the band and turn the spoke under the gauge.
        </p>
      </div>

      <div className={s.trueRead}>
        <p>
          <strong>{out.toFixed(2)}</strong> mm out
        </p>
        <p>0.20 or less is true</p>
      </div>

      <svg className={s.gauge} viewBox="-150 -8 300 118" aria-hidden="true">
        <g data-slab>
          <path className={s.slabTyre} d="M-29 120V34C-29 10 -18 0 0 0S29 10 29 34V120Z" />
          <path className={s.slabTread} d="M0 3V120M-11 8V120M11 8V120" />
        </g>
        <g data-pad className={s.pad}>
          <path d="M-150 44H-56V38C-56 34 -50 32 -46 36L-37 48C-35 51 -35 57 -37 60L-46 72C-50 76 -56 74 -56 70V64H-150Z" />
        </g>
        <g data-pad className={s.pad}>
          <path d="M150 44H56V38C56 34 50 32 46 36L37 48C35 51 35 57 37 60L46 72C50 76 56 74 56 70V64H150Z" />
        </g>
      </svg>

      <div className={s.bigWheel}>
        <div data-wheel style={{ transform: `rotate(${top(START).toFixed(4)}rad)` }}>
          <svg viewBox="-430 -430 860 860" aria-hidden="true">
            <defs>
              <clipPath id="bwBand">
                <path
                  clipRule="evenodd"
                  d={ring(LINE + LIMIT * SCALE + 1.5) + ring(LINE - LIMIT * SCALE - 1.5)}
                />
              </clipPath>
            </defs>
            <circle r={LINE} className={s.band} strokeWidth={LIMIT * SCALE * 2} />
            <path data-wave d={firstWave} className={s.wave} />
            <path data-wave d={firstWave} className={s.waveIn} clipPath="url(#bwBand)" />
            <circle r="325" className={s.nightTyre} />
            <circle r="311" className={s.nightBead} />
            <circle r="301" className={s.rim} />
            <circle r="292.5" className={s.rimEdge} />
            {all.map((i) => {
              const p = spoke(i, 293, 24);
              return (
                <g key={i} data-on={i === at || undefined} className={s.bigSpoke}>
                  <path d={`M${p.x1} ${p.y1}L${p.x2} ${p.y2}`} />
                  <path
                    className={s.nipple}
                    d={`M${p.x1} ${p.y1}L${(p.x1 + (p.x2 - p.x1) * 0.05).toFixed(2)} ${(p.y1 + (p.y2 - p.y1) * 0.05).toFixed(2)}`}
                  />
                </g>
              );
            })}
            <circle r="30" className={s.flange} />
          </svg>
        </div>
        <div
          className={s.roll}
          role="slider"
          tabIndex={0}
          aria-label="Spoke under the gauge. Up tightens it, down loosens it."
          aria-valuemin={1}
          aria-valuemax={SPOKES}
          aria-valuenow={at + 1}
          aria-valuetext={`Spoke ${at + 1}, pulls ${side}. Rim ${Math.abs(here).toFixed(2)} mm ${way}.`}
          {...drag}
        />
      </div>

      <div className={s.trueWork}>
        <p aria-live="polite">{say}</p>
        {done ? (
          <div className={s.key}>
            <button
              type="button"
              className={s.button}
              onClick={() => load((which + 1) % wheels.length)}
            >
              Next wheel
            </button>
            <button type="button" className={s.ghost} onClick={spin}>
              <RotateCw aria-hidden="true" /> Spin it
            </button>
          </div>
        ) : (
          <div className={s.key}>
            <button
              type="button"
              className={s.roundKey}
              onClick={() => go(at - 1)}
              aria-label="Previous spoke"
            >
              <ArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={s.ghost}
              data-hint={word === "loosen" || undefined}
              onClick={() => work(-1)}
            >
              Loosen
            </button>
            <button
              type="button"
              className={s.ghost}
              data-hint={word === "tighten" || undefined}
              onClick={() => work(1)}
            >
              Tighten
            </button>
            <button
              type="button"
              className={s.roundKey}
              onClick={() => go(at + 1)}
              aria-label="Next spoke"
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
