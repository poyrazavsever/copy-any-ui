"use client";

import { Minus, Plus } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cutOf, GARMENTS, type GarmentId, headline, quote, sewn } from "./cut";
import { ready } from "./data";
import { GarmentShape } from "./garment";
import { DayPicker, useSlip } from "./slip";
import s from "./tailor-alterations.module.css";

const SEW = 1900;
const STEP = 0.5;
/** The needle sews one side, hops across, then sews the other. */
const FIRST_END = 0.46;
const SECOND_START = 0.54;
const SIDES = ["first", "second"] as const;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

const KEYS: Record<string, number> = {
  ArrowUp: STEP,
  ArrowRight: STEP,
  ArrowDown: -STEP,
  ArrowLeft: -STEP,
  PageUp: 1,
  PageDown: -1,
};

export function Hero() {
  const { put, jobs, day } = useSlip();
  const [id, setId] = useState<GarmentId>("trousers");
  const [lengths, setLengths] = useState(
    () => Object.fromEntries(GARMENTS.map((g) => [g.id, g.start])) as Record<GarmentId, number>,
  );
  /** Null while the cloth is only pinned, then 0 to 1 while the needle runs. */
  const [progress, setProgress] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const timer = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ from: number; cm: number } | null>(null);

  const g = GARMENTS.find((item) => item.id === id) ?? GARMENTS[0];
  const cm = lengths[id];
  const tooFar = cm > g.max;
  const cut = cutOf(id, Math.min(cm, g.max));
  const over = Math.max(0, cm - g.max) * g.unit;
  const pin = g.axis === "y" ? [cut.pin[0], cut.pin[1] - over] : [cut.pin[0] - over, cut.pin[1]];

  const unpick = useCallback(() => {
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    setProgress(null);
  }, []);

  const sewIn = useCallback((delay: number) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setProgress(1);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = clamp((now - start) / SEW, 0, 1);
        setProgress(t);
        if (t < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    }, delay);
  }, []);

  useEffect(() => {
    sewIn(1100);
    return () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
    };
  }, [sewIn]);

  const change = (next: number, delay?: number) => {
    const value = clamp(Math.round(next / STEP) * STEP, 0, g.max + 2);
    if (value === cm) return;
    unpick();
    setLengths((now) => ({ ...now, [id]: value }));
    if (delay && value > 0 && value <= g.max) sewIn(delay);
  };

  const pick = (next: (typeof GARMENTS)[number]) => {
    if (next.id === id) return;
    unpick();
    setId(next.id);
    if (lengths[next.id] > 0 && lengths[next.id] <= next.max) sewIn(700);
  };

  const where = (event: PointerEvent) => (g.axis === "y" ? event.clientY : event.clientX);
  const grab = (event: PointerEvent<SVGGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { from: where(event), cm };
    unpick();
  };
  const pull = (event: PointerEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!drag.current || !matrix) return;
    change(drag.current.cm + (drag.current.from - where(event)) / matrix.a / g.unit);
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    if (cm > 0 && !tooFar) sewIn(180);
  };

  const onKey = (event: KeyboardEvent) => {
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = g.max;
    else if (event.key in KEYS) next = cm + KEYS[event.key];
    else return;
    event.preventDefault();
    change(next, 650);
  };

  const offer = quote(g, cm) ?? g.instead;
  const done = ready(day, offer.days);
  const jobId = `pin-${id}`;
  const jobName = tooFar ? g.instead.name : `${g.name}, ${cm} cm ${g.change}`;
  const kept = jobs.find((job) => job.id === jobId);
  const same = kept?.name === jobName;
  let note = quote(g, cm)?.note ?? g.limit;
  if (cm === 0) note = "It fits already. Pull the red pin to see what a change would cost.";

  const t = progress ?? 0;
  const parts = [
    ease(clamp(t / FIRST_END, 0, 1)),
    ease(clamp((t - SECOND_START) / (1 - SECOND_START), 0, 1)),
  ];
  const runs = cut.seams.map((seam, i) => sewn(seam, parts[i]));
  const hop = ease(clamp((t - FIRST_END) / (SECOND_START - FIRST_END), 0, 1));
  const active = hop < 0.5 ? 0 : 1;
  const start = cut.seams[1][0];
  const needle = hop < 1 ? runs[0].at.map((n, k) => n + (start[k] - n) * hop) : runs[1].at;
  const bob = Math.sin(parts[active] * Math.PI * 14);

  return (
    <section className={s.hero} aria-label="Try an alteration">
      <h1 className={s.title}>
        {headline(g, cm).map((words, i) => (
          <span key={["count", "unit", "end"][i]}>{words} </span>
        ))}
      </h1>

      <fieldset className={s.picker}>
        <legend className={s.hidden}>Garment</legend>
        {GARMENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === id}
            onClick={() => pick(item)}
          >
            {item.name}
          </button>
        ))}
      </fieldset>

      <div className={s.stage} data-garment={id}>
        {/* biome-ignore lint/a11y/useSemanticElements: a labelled drawing that holds a slider */}
        <svg ref={svg} viewBox="0 0 640 840" role="group" aria-label={`${g.name}, from the front`}>
          <GarmentShape id={id} cm={Math.min(cm, g.max)} cut={cut} prefix="hero" />

          {cm > 0 &&
            SIDES.map((side, i) => (
              <g key={`${id}-${side}`}>
                <path className={s.ghost} d={cut.extras[i]} />
                <path
                  className={s.extra}
                  d={cut.extras[i]}
                  data-axis={g.axis}
                  data-left={(g.axis === "y") === (i === 0)}
                  data-off={progress !== null && parts[i] >= 1}
                />
                {parts[i] < 1 && <path className={s.chalk} d={sewn(cut.seams[i], 1).d} />}
                {parts[i] > 0 && <path className={s.stitch} d={runs[i].d} />}
              </g>
            ))}

          {progress !== null && progress < 1 && (
            <g transform={`translate(${needle[0]} ${needle[1]}) rotate(${runs[active].angle})`}>
              <path className={s.tail} d={`M0 0Q-46 ${-34 + bob * 8} -62 ${-20 + bob * 7}`} />
              <g transform={`translate(24 ${bob * 5}) rotate(${12 + bob * 9})`}>
                <path className={s.needle} d="M0 0L-26 -4.5H-82Q-92 -4.5 -92 0T-82 4.5H-26Z" />
                <path className={s.eye} d="M-84 0H-72" />
              </g>
            </g>
          )}

          <g
            className={s.pin}
            role="slider"
            tabIndex={0}
            aria-label={g.what}
            aria-orientation={g.axis === "y" ? "vertical" : "horizontal"}
            aria-valuemin={0}
            aria-valuemax={g.max + 2}
            aria-valuenow={cm}
            aria-valuetext={`${cm} cm ${tooFar ? "is too much" : g.change}`}
            data-axis={g.axis}
            transform={`translate(${pin[0]} ${pin[1]})`}
            onPointerDown={grab}
            onPointerMove={pull}
            onPointerUp={release}
            onPointerCancel={release}
            onKeyDown={onKey}
          >
            <circle className={s.reach} r="50" />
            <path className={s.shaft} d={g.axis === "y" ? "M0 -34V26" : "M-38 0H26"} />
            <g transform={g.axis === "y" ? "translate(0 28)" : "translate(28 0)"}>
              <circle className={s.head} r="17" />
              <circle className={s.glint} cx="-5" cy="-6" r="4.5" />
            </g>
          </g>
        </svg>
      </div>

      <div className={s.result}>
        <div className={s.stepper}>
          <button
            type="button"
            aria-label="Half a centimetre less"
            disabled={cm === 0}
            onClick={() => change(cm - STEP, 650)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output>{cm} cm</output>
          <button
            type="button"
            aria-label="Half a centimetre more"
            disabled={cm >= g.max + 2}
            onClick={() => change(cm + STEP, 650)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <dl className={s.figures}>
          <div>
            <dt>{tooFar ? "Instead" : "Costs"}</dt>
            <dd>£{cm === 0 ? 0 : offer.price}</dd>
          </div>
          <div>
            <dt>{cm === 0 ? "Ready" : `Ready ${done.week}`}</dt>
            <dd>{cm === 0 ? "Now" : done.day}</dd>
          </div>
        </dl>
        <p className={s.note} data-far={tooFar}>
          {note}
        </p>
        <DayPicker label="If I bring it in on" />
        <button
          type="button"
          className={s.red}
          disabled={cm === 0 || same}
          onClick={() => put({ id: jobId, name: jobName, price: offer.price, days: offer.days })}
        >
          {same ? "On your slip" : kept ? "Change it on my slip" : "Put it on my slip"}
        </button>
      </div>
    </section>
  );
}
